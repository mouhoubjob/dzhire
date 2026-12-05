import { ImageResponse } from "next/og";

export const alt = "DZHire — AI CV Builder, ATS Resume Checker & CV Optimizer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "linear-gradient(135deg, #145A45 0%, #0B3B30 70%, #072A22 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 72, height: 72, borderRadius: 20, background: "#0B3B30", border: "2px solid #54B889", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 22, height: 22, borderRadius: 11, background: "#54B889" }} />
          </div>
          <div style={{ fontSize: 52, fontWeight: 800, display: "flex" }}>
            DZ<span style={{ color: "#54B889" }}>Hire</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>Your Next Job Starts</div>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, color: "#54B889" }}>With a Better CV.</div>
          <div style={{ fontSize: 30, marginTop: 28, color: "rgba(255,255,255,0.75)" }}>
            Free ATS CV checker · CV builder · AI CV optimizer
          </div>
        </div>
      </div>
    ),
    size,
  );
}
