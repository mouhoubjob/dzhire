import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "DZHire — AI CV Builder, ATS Resume Checker & CV Optimizer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const svg = async (path: string) => `data:image/svg+xml;base64,${(await readFile(join(process.cwd(), "public", path))).toString("base64")}`;

export default async function OgImage() {
  const [logo, stars] = await Promise.all([svg("brand/logo-dark.svg"), svg("bg/stars.svg")]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "linear-gradient(135deg, #0B3B30 0%, #062019 60%, #04130F 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <img src={stars} width={1200} height={750} alt="" style={{ position: "absolute", left: 0, top: -60, opacity: 0.75 }} />
        <div style={{ width: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 68 }}>
          <img src={logo} width={427} height={120} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>Your Next Job Starts</div>
            <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, color: "#FFBD4A" }}>With a Better CV.</div>
            <div style={{ fontSize: 30, marginTop: 28, color: "#DCEBE2" }}>CV builder · 60-second video · Jobs in Algeria</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
