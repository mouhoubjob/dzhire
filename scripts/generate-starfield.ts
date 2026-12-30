/**
 * Draws the still star background used on every page except the home page: public/bg/stars.svg
 * Same stars, links and colours as the live one (src/components/constellation). Run: npx tsx scripts/generate-starfield.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { ConstellationSim, FIELD_DEFAULTS, type Star } from "../src/components/constellation/simulation";

const W = 1920;
const H = 1200;
const COLORS = ["#2b7d5e", "#378e6d", "#46a37d", "#54b889", "#74cba1", "#9adbbb"];
const ALPHA = [0.12, 0.22, 0.32, 0.42, 0.52, 0.62];

// A fixed seed: the picture is the same each time it is generated.
let seed = 20261230;
const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const sim = new ConstellationSim({ ...FIELD_DEFAULTS, density: 6.5, maxStars: 150, linkDistance: 165 }, random);
sim.resize(W, H);

const n = (v: number) => String(Math.round(v));
const groups: string[][] = COLORS.map(() => []);
sim.eachLink((a: Star, b: Star, near) => groups[Math.min(5, Math.floor(near * 7.5))].push(`M${n(a.x)} ${n(a.y)}L${n(b.x)} ${n(b.y)}`));

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
<defs><radialGradient id="g"><stop stop-color="#b9f0d3"/><stop offset=".25" stop-color="#54b889" stop-opacity=".45"/><stop offset="1" stop-color="#54b889" stop-opacity="0"/></radialGradient><radialGradient id="w"><stop stop-color="#fff"/><stop offset=".25" stop-color="#dcebe2" stop-opacity=".45"/><stop offset="1" stop-color="#dcebe2" stop-opacity="0"/></radialGradient></defs>
${groups.map((g, i) => (g.length ? `<path stroke="${COLORS[i]}" stroke-opacity="${ALPHA[i]}" d="${g.join("")}"/>` : "")).join("\n")}
${sim.stars.map((s) => `<circle cx="${n(s.x)}" cy="${n(s.y)}" r="${(s.size * 4.5).toFixed(1)}" fill="url(#${s.white ? "w" : "g"})"/>`).join("\n")}
</svg>`;
mkdirSync("public/bg", { recursive: true });
writeFileSync("public/bg/stars.svg", svg);
console.log("public/bg/stars.svg", svg.length, "bytes,", sim.stars.length, "stars,", groups.flat().length, "lines");
