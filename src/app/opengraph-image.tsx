import { ImageResponse } from "next/og";

import { siteConfig } from "@/lib/config";

export const alt = `${siteConfig.name} — ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const host = new URL(siteConfig.url).hostname;

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        position: "relative",
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
        background: "#09090b",
        color: "#fafafa",
        padding: "68px 76px",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: -160,
          right: -80,
          width: 520,
          height: 520,
          borderRadius: 999,
          background: "#3b82f6",
          opacity: 0.16,
          filter: "blur(40px)",
        }}
      />

      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 46,
            height: 46,
            borderRadius: 10,
            background: "#3b82f6",
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2c.55 4.7 2.3 7.45 8 8-5.7.55-7.45 3.3-8 8-.55-4.7-2.3-7.45-8-8 5.7-.55 7.45-3.3 8-8Z"
              fill="#ffffff"
            />
          </svg>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 22,
            letterSpacing: 6,
            textTransform: "uppercase",
            color: "#9b9ba5",
          }}
        >
          Handpicked
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div
          style={{
            display: "flex",
            maxWidth: 940,
            fontSize: 84,
            fontWeight: 700,
            lineHeight: 1.03,
            letterSpacing: -3,
          }}
        >
          The handpicked index.
        </div>
        <div style={{ display: "flex", fontSize: 27, color: "#9b9ba5" }}>
          A fast, open-source index of the internet&apos;s best sites.
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "1px solid #26262d",
          paddingTop: 24,
          fontSize: 22,
          color: "#9b9ba5",
        }}
      >
        <span>{host}</span>
        <span style={{ color: "#3b82f6" }}>{`${siteConfig.launchYear} · curated by hand`}</span>
      </div>
    </div>,
    { ...size },
  );
}
