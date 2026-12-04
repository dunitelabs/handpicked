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
        background: "#07080a",
        color: "#f4f2ec",
        padding: "64px 72px",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -200,
          left: -140,
          width: 640,
          height: 640,
          borderRadius: 999,
          background: "#d8ff4f",
          opacity: 0.14,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -240,
          right: -120,
          width: 580,
          height: 580,
          borderRadius: 999,
          background: "#9f8cff",
          opacity: 0.13,
        }}
      />

      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 42,
            height: 42,
            borderRadius: 12,
            background: "#d8ff4f",
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2c.55 4.7 2.3 7.45 8 8-5.7.55-7.45 3.3-8 8-.55-4.7-2.3-7.45-8-8 5.7-.55 7.45-3.3 8-8Z"
              fill="#07080a"
            />
          </svg>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 24,
            letterSpacing: 5,
            textTransform: "uppercase",
            color: "#9ba1ad",
          }}
        >
          Handpicked
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div
          style={{
            display: "flex",
            maxWidth: 980,
            fontSize: 86,
            lineHeight: 1.05,
            letterSpacing: -3,
          }}
        >
          The web is still full of wonder.
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#9ba1ad" }}>
          A curated, open-source gallery of the internet&apos;s best sites.
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "1px solid #242830",
          paddingTop: 24,
          fontSize: 22,
          color: "#9ba1ad",
        }}
      >
        <span style={{ display: "flex" }}>{host}</span>
        <span style={{ display: "flex" }}>Design · Experiments · Data · Science · Music</span>
      </div>
    </div>,
    { ...size },
  );
}
