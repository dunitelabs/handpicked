import { getSites } from "../src/lib/sites";

const red = (value: string) => `\x1b[31m${value}\x1b[0m`;
const green = (value: string) => `\x1b[32m${value}\x1b[0m`;
const yellow = (value: string) => `\x1b[33m${value}\x1b[0m`;
const dim = (value: string) => `\x1b[2m${value}\x1b[0m`;

const TIMEOUT_MS = 15_000;
const CONCURRENCY = 6;

type Result = {
  name: string;
  url: string;
  status: number;
  verdict: "ok" | "dead" | "unknown";
  error?: string;
};

async function checkSite(url: string): Promise<{ status: number; error?: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "user-agent": "HandpickedLinkChecker/1.0 (+https://github.com/dunitelabs/handpicked)",
        accept: "text/html,application/xhtml+xml",
      },
    });

    await response.body?.cancel();
    return { status: response.status };
  } catch (error) {
    return { status: 0, error: (error as Error).message };
  } finally {
    clearTimeout(timer);
  }
}

function verdictFor(status: number): Result["verdict"] {
  if (status === 404 || status === 410) {
    return "dead";
  }
  if (status >= 200 && status < 400) {
    return "ok";
  }
  // 401/403/429/5xx and network errors are often bot protection, not dead links.
  return "unknown";
}

async function main() {
  const sites = getSites();
  const queue = [...sites];
  const results: Result[] = [];

  console.log(`\n${dim(`Checking ${sites.length} links (${CONCURRENCY} at a time)…`)}\n`);

  async function worker() {
    while (queue.length > 0) {
      const site = queue.shift();
      if (!site) {
        continue;
      }

      const { status, error } = await checkSite(site.url);
      const verdict = verdictFor(status);
      results.push({ name: site.name, url: site.url, status, verdict, error });

      if (verdict === "ok") {
        console.log(`${green("✓")} ${status} ${site.name}`);
      } else if (verdict === "dead") {
        console.log(`${red("✗")} ${status} ${site.name} ${dim(site.url)}`);
      } else {
        console.log(
          `${yellow("?")} ${status || "ERR"} ${site.name} ${dim(error ?? "could not verify")}`,
        );
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, sites.length) }, () => worker()));

  const dead = results.filter((result) => result.verdict === "dead");
  const unknown = results.filter((result) => result.verdict === "unknown");

  console.log("");
  console.log(
    `${results.length} checked · ${green(`${results.length - dead.length - unknown.length} ok`)} · ${yellow(
      `${unknown.length} unverified`,
    )} · ${red(`${dead.length} dead`)}`,
  );

  if (dead.length > 0) {
    console.log(`\n${red("Dead links:")}`);
    for (const result of dead) {
      console.log(`  ${result.name} — ${result.url}`);
    }
    process.exit(1);
  }

  console.log("");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
