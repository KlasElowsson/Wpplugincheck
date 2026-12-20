import { ImageResponse } from "next/og";

export const alt = "WP Plugin Check — WordPress plugin health and replacements";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f6f4ef",
          color: "#1c1917",
          padding: "64px",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 28,
            letterSpacing: 2,
            textTransform: "uppercase",
            color: "#0f766e",
            fontWeight: 700,
          }}
        >
          WP Plugin Check
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", fontSize: 68, lineHeight: 1.1, fontWeight: 700 }}>
            Closed and stale WordPress plugins, with safer replacements.
          </div>
          <div style={{ display: "flex", fontSize: 30, color: "#44403c" }}>
            Security closures, abandoned plugins, and vetted WordPress.org alternatives.
          </div>
        </div>
      </div>
    ),
    size,
  );
}
