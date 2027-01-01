import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SLOGAN } from "@/lib/site";

export const alt = "DZHire — Gulf jobs and scholarships for Algerians";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const svg = async (path: string) => `data:image/svg+xml;base64,${(await readFile(join(process.cwd(), "public", path))).toString("base64")}`;

const font = (weight: 500 | 800) => readFile(join(process.cwd(), `node_modules/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-${weight}-normal.woff`));

export default async function OgImage() {
  const [logo, stars, medium, bold] = await Promise.all([svg("brand/logo-dark.svg"), svg("bg/stars.svg"), font(500), font(800)]);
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
          fontFamily: "Jakarta", fontWeight: 500,
        }}
      >
        <img src={stars} width={1200} height={750} alt="" style={{ position: "absolute", left: 0, top: -60, opacity: 0.75 }} />
        <div style={{ width: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 68 }}>
          <img src={logo} width={427} height={120} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 80, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, maxWidth: 900 }}>{SLOGAN.main}</div>
            <div style={{ fontSize: 48, fontWeight: 500, marginTop: 14, color: "#FFBD4A" }}>{SLOGAN.sub}</div>
            <div style={{ fontSize: 30, marginTop: 22, color: "#DCEBE2" }}>Emplois dans le Golfe · Bourses d'études · CV gratuit</div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Jakarta", data: medium, weight: 500 },
        { name: "Jakarta", data: bold, weight: 800 },
      ],
    },
  );
}
