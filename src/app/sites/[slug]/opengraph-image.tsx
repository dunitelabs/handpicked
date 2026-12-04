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
  const accent = site?.accent ?? "#3b82f6";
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
          top: -200,
          right: -120,
          width: 620,
          height: 620,
          borderRadius: 999,
          background: accent,
          opacity: 0.2,
          filter: "blur(50px)",
        }}
      />

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 44,
              height: 44,
              borderRadius: 10,
              background: "#3b82f6",
            }}
          >
            <svg width="23" height="23" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2c.55 4.7 2.3 7.45 8 8-5.7.55-7.45 3.3-8 8-.55-4.7-2.3-7.45-8-8 5.7-.55 7.45-3.3 8-8Z"
                fill="#ffffff"
              />
            </svg>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 20,
              letterSpacing: 5,
              textTransform: "uppercase",
              color: "#9b9ba5",
            }}
          >
            Handpicked
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            border: "1px solid #26262d",
            borderRadius: 8,
            padding: "8px 16px",
            fontSize: 20,
            color: "#fafafa",
          }}
        >
          <div
            style={{
              display: "flex",
              width: 10,
              height: 10,
              borderRadius: 999,
              background: accent,
            }}
          />
          {categoryLabel}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div
          style={{
            display: "flex",
            maxWidth: 1000,
            fontSize: 88,
            fontWeight: 700,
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
            fontSize: 32,
            lineHeight: 1.3,
            color: "#9b9ba5",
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
          borderTop: "1px solid #26262d",
          paddingTop: 24,
          fontSize: 22,
          color: "#9b9ba5",
        }}
      >
        <span style={{ display: "flex" }}>{host}</span>
        <span style={{ display: "flex", color: "#3b82f6" }}>A hand-picked site</span>
      </div>
    </div>,
    { ...size },
  );
}
