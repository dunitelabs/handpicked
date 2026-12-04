import { spawn, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

/**
 * Screenshot capture for previews, driven by a local headless Chrome/Edge over
 * the DevTools protocol.
 *
 * This runs on the operator's machine, never in CI: previews stay something a
 * human chooses to generate, and sites that block bots simply fall back to the
 * monogram on the card.
 *
 * The protocol is used rather than `--screenshot` because an animated or WebGL
 * page never goes idle, so the flag-based capture waits forever. Asking for a
 * frame directly returns immediately once the page has had time to paint.
 *
 * Output is a 1280×960 PNG — the frame `optimizePreviews()` expects, so it is
 * resized, compressed to WebP, and written next to the other previews.
 */

export type CaptureResult = {
  ok: boolean;
  /** Absolute path of the written PNG. */
  file: string;
  ms: number;
  reason?: string;
};

const TARGET_WIDTH = 1280;
const TARGET_HEIGHT = 960;

/** A plausible desktop Chrome UA — many sites serve a bot wall to HeadlessChrome. */
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) " +
  "Chrome/131.0.0.0 Safari/537.36";

function candidateBrowsers(): string[] {
  const fromEnv = [process.env.CHROME_PATH, process.env.CHROMIUM_PATH].filter(
    (value): value is string => Boolean(value),
  );

  if (process.platform === "win32") {
    const programFiles = process.env["ProgramFiles"] ?? "C:\\Program Files";
    const programFilesX86 = process.env["ProgramFiles(x86)"] ?? "C:\\Program Files (x86)";
    const localAppData = process.env.LOCALAPPDATA ?? "";
    return [
      ...fromEnv,
      path.join(programFiles, "Google", "Chrome", "Application", "chrome.exe"),
      path.join(programFilesX86, "Google", "Chrome", "Application", "chrome.exe"),
      path.join(localAppData, "Google", "Chrome", "Application", "chrome.exe"),
      path.join(programFiles, "Microsoft", "Edge", "Application", "msedge.exe"),
      path.join(programFilesX86, "Microsoft", "Edge", "Application", "msedge.exe"),
    ];
  }

  if (process.platform === "darwin") {
    return [
      ...fromEnv,
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      "/Applications/Chromium.app/Contents/MacOS/Chromium",
      "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    ];
  }

  return [
    ...fromEnv,
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/microsoft-edge",
  ];
}

let cachedBrowser: string | null | undefined;

/** The first installed Chrome-family browser, or `null` when there is none. */
export function findBrowser(): string | null {
  if (cachedBrowser !== undefined) {
    return cachedBrowser;
  }
  cachedBrowser = candidateBrowsers().find((candidate) => fs.existsSync(candidate)) ?? null;
  return cachedBrowser;
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function killTree(child: ChildProcess) {
  child.kill();
  // Chrome spawns children; make sure the whole tree goes down on Windows.
  if (process.platform === "win32" && child.pid) {
    spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
      windowsHide: true,
      stdio: "ignore",
    });
  }
}

/** Waits for `DevToolsActivePort`, which Chrome writes once the port is open. */
async function waitForDevToolsPort(profile: string, timeoutMs: number): Promise<number> {
  const portFile = path.join(profile, "DevToolsActivePort");
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      if (fs.existsSync(portFile)) {
        const [line] = fs.readFileSync(portFile, "utf8").split("\n");
        const port = Number.parseInt(line, 10);
        if (Number.isFinite(port) && port > 0) {
          return port;
        }
      }
    } catch {
      // Chrome may still be writing the file on Windows; retry briefly.
    }
    await delay(120);
  }
  throw new Error("browser did not open a debugging port");
}

type Pending = {
  resolve: (value: unknown) => void;
  reject: (reason: unknown) => void;
};

/** A minimal DevTools-protocol client over the browser's own WebSocket. */
class DevTools {
  private socket: WebSocket;
  private nextId = 1;
  private pending = new Map<number, Pending>();
  private listeners = new Map<string, Array<(params: unknown) => void>>();

  private constructor(socket: WebSocket) {
    this.socket = socket;
    socket.addEventListener("message", (event: MessageEvent) => {
      const message = JSON.parse(String(event.data)) as {
        id?: number;
        method?: string;
        params?: unknown;
        result?: unknown;
        error?: { message: string };
      };
      if (typeof message.id === "number") {
        const entry = this.pending.get(message.id);
        if (entry) {
          this.pending.delete(message.id);
          if (message.error) {
            entry.reject(new Error(message.error.message));
          } else {
            entry.resolve(message.result);
          }
        }
        return;
      }
      if (message.method) {
        for (const listener of this.listeners.get(message.method) ?? []) {
          listener(message.params);
        }
      }
    });
  }

  static async connect(wsUrl: string, timeoutMs = 10_000): Promise<DevTools> {
    const socket = new WebSocket(wsUrl);
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("debugger socket timed out")), timeoutMs);
      socket.addEventListener("open", () => {
        clearTimeout(timer);
        resolve();
      });
      socket.addEventListener("error", () => {
        clearTimeout(timer);
        reject(new Error("debugger socket failed"));
      });
    });
    return new DevTools(socket);
  }

  send<T = unknown>(method: string, params: Record<string, unknown> = {}): Promise<T> {
    const id = this.nextId++;
    return new Promise<T>((resolve, reject) => {
      this.pending.set(id, { resolve: resolve as (value: unknown) => void, reject });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }

  once(method: string): Promise<unknown> {
    return new Promise((resolve) => {
      const list = this.listeners.get(method) ?? [];
      const handler = (params: unknown) => {
        this.listeners.set(
          method,
          (this.listeners.get(method) ?? []).filter((entry) => entry !== handler),
        );
        resolve(params);
      };
      list.push(handler);
      this.listeners.set(method, list);
    });
  }

  close() {
    try {
      this.socket.close();
    } catch {
      // Already gone.
    }
  }
}

/**
 * Captures `url` to a PNG at `outPath`. Resolves with `ok: false` rather than
 * throwing for the usual failures (no browser, timeout, blocked page), so a
 * batch can keep going.
 */
export async function captureScreenshot(
  url: string,
  outPath: string,
  { timeoutMs = 45_000, settleMs = 2_500 }: { timeoutMs?: number; settleMs?: number } = {},
): Promise<CaptureResult> {
  const browser = findBrowser();
  const started = Date.now();
  if (!browser) {
    return { ok: false, file: outPath, ms: 0, reason: "no Chrome or Edge found" };
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.rmSync(outPath, { force: true });

  // A throwaway profile keeps the run out of the operator's real browser state.
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "handpicked-shot-"));
  const child = spawn(
    browser,
    [
      "--headless=new",
      "--hide-scrollbars",
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-extensions",
      "--disable-background-networking",
      "--mute-audio",
      // Software WebGL keeps canvas and 3D scenes from rendering blank.
      "--enable-unsafe-swiftshader",
      "--use-angle=swiftshader",
      "--force-device-scale-factor=1",
      `--window-size=${TARGET_WIDTH},${TARGET_HEIGHT}`,
      "--remote-debugging-port=0",
      `--user-agent=${USER_AGENT}`,
      `--user-data-dir=${profile}`,
      "about:blank",
    ],
    { windowsHide: true, stdio: "ignore" },
  );

  let client: DevTools | undefined;
  const deadline = started + timeoutMs;
  const leftover = () => Math.max(1_000, deadline - Date.now());
  const withTimeout = <T>(promise: Promise<T>): Promise<T> =>
    Promise.race([
      promise,
      delay(leftover()).then(() => {
        throw new Error("timed out");
      }),
    ]);

  try {
    const port = await waitForDevToolsPort(profile, Math.min(15_000, leftover()));

    const targets = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()) as Array<{
      type: string;
      webSocketDebuggerUrl?: string;
    }>;
    const page = targets.find((target) => target.type === "page" && target.webSocketDebuggerUrl);
    if (!page?.webSocketDebuggerUrl) {
      throw new Error("no page target");
    }

    client = await DevTools.connect(page.webSocketDebuggerUrl, Math.min(10_000, leftover()));
    await withTimeout(client.send("Page.enable"));
    await withTimeout(
      client.send("Emulation.setDeviceMetricsOverride", {
        width: TARGET_WIDTH,
        height: TARGET_HEIGHT,
        deviceScaleFactor: 1,
        mobile: false,
      }),
    );

    const loaded = client.once("Page.loadEventFired");
    await withTimeout(client.send("Page.navigate", { url })).catch(() => undefined);
    await Promise.race([loaded, delay(Math.min(20_000, leftover()))]);

    // Give fonts, images and WebGL a moment to paint before grabbing the frame.
    await delay(Math.min(settleMs, leftover()));

    const shot = await withTimeout(
      client.send<{ data: string }>("Page.captureScreenshot", {
        format: "png",
        captureBeyondViewport: false,
        fromSurface: true,
      }),
    );
    if (!shot?.data) {
      throw new Error("empty screenshot");
    }

    fs.writeFileSync(outPath, Buffer.from(shot.data, "base64"));
    return { ok: true, file: outPath, ms: Date.now() - started };
  } catch (error) {
    return {
      ok: false,
      file: outPath,
      ms: Date.now() - started,
      reason: error instanceof Error ? error.message : String(error),
    };
  } finally {
    client?.close();
    killTree(child);
    await delay(150);
    try {
      fs.rmSync(profile, { recursive: true, force: true });
    } catch {
      // Chrome can hold the profile open for a moment on Windows; harmless.
    }
  }
}
