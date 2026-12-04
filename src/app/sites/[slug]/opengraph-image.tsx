import { ImageResponse } from "next/og";

import { siteConfig } from "@/lib/config";
import { getCategory, getSite } from "@/lib/sites";

export const alt = "Handpicked — site preview";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

type ImageProps = {
  params: Promise<{ slug: string }>;
};

export default async function Image({ params }: ImageProps) {
  const { slug } = await params;
  const site = getSite(slug);
  const category = site ? getCategory(site.category) : undefined;

  const name = site?.name ?? siteConfig.name;
  const tagline = site?.tagline ?? siteConfig.tagline;
  const accent = site?.accent ?? "#d8ff4f";
  const categoryLabel = category?.name ?? "Curated";
  const host = site
    ? new URL(site.url).hostname.replace(/^www\./, "")
    : new URL(siteConfig.url).hostname;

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
          top: -220,
          right: -160,
          width: 680,
          height: 680,
          borderRadius: 999,
          background: accent,
          opacity: 0.16,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -260,
          left: -140,
          width: 560,
          height: 560,
          borderRadius: 999,
          background: accent,
          opacity: 0.08,
        }}
      />

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 40,
              height: 40,
              borderRadius: 11,
              background: "#d8ff4f",
            }}
          >
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2c.55 4.7 2.3 7.45 8 8-5.7.55-7.45 3.3-8 8-.55-4.7-2.3-7.45-8-8 5.7-.55 7.45-3.3 8-8Z"
                fill="#07080a"
              />
            </svg>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 20,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: "#9ba1ad",
            }}
          >
            Handpicked
          </div>
        </div>
        <div
          style={{
            display: "flex",
            border: "1px solid rgba(255,255,255,0.16)",
            borderRadius: 999,
            padding: "8px 18px",
            fontSize: 20,
            color: "#f4f2ec",
          }}
        >
          {categoryLabel}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div
          style={{
            display: "flex",
            maxWidth: 1000,
            fontSize: 92,
            lineHeight: 1,
            letterSpacing: -4,
          }}
        >
          {name}
        </div>
        <div
          style={{
            display: "flex",
            maxWidth: 900,
            fontSize: 34,
            lineHeight: 1.3,
            color: "#c7ccd5",
          }}
        >
          {tagline}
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
        <span style={{ display: "flex" }}>A hand-picked site worth your attention</span>
      </div>
    </div>,
    { ...size },
  );
}
