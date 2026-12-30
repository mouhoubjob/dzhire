/** Checks the Constellation Field physics: npx tsx scripts/test-constellation.ts */
import { ConstellationSim, FIELD_DEFAULTS } from "../src/components/constellation/simulation";

let seed = 7;
const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const W = 1366;
const H = 700;
const sim = new ConstellationSim(FIELD_DEFAULTS, random);
sim.resize(W, H);
const run = (seconds: number, each?: (t: number) => void) => {
  for (let t = 0; t < seconds; t += 1 / 60) {
    each?.(t);
    sim.step(1 / 60);
  }
};
const links = () => {
  const set = new Set<string>();
  sim.eachLink((a, b) => set.add(`${sim.stars.indexOf(a)}-${sim.stars.indexOf(b)}`));
  return set;
};
const within = (x: number, y: number, r: number) => sim.stars.filter((p) => Math.hypot(p.x - x, p.y - y) < r).length;
const maxSpeed = () => Math.max(...sim.stars.map((p) => Math.hypot(p.vx, p.vy)));
let bad = 0;
const check = (name: string, ok: boolean, info: unknown) => {
  if (!ok) bad++;
  console.log(ok ? "PASS" : "FAIL", name, info);
};

const start = sim.stars.map((p) => ({ x: p.x, y: p.y }));
run(4);
const moved = sim.stars.map((p, i) => Math.hypot(p.x - start[i].x, p.y - start[i].y)).sort((a, b) => a - b);
check("stars drift on their own, each differently", moved[5] > 5 && moved.at(-1)! < 120, moved.filter((_, i) => i % 25 === 0).map(Math.round));

const [cx, cy] = [W / 2, H / 2];
const beforeNear = within(cx, cy, 110);
const beforeLinks = links();
run(1.5, () => sim.setPointer({ x: cx, y: cy }));
const during = links();
check("pointer empties the area around it", beforeNear > 0 && within(cx, cy, 110) === 0, { before: beforeNear, after: within(cx, cy, 110) });
const broken = [...beforeLinks].filter((l) => !during.has(l)).length;
const formed = [...during].filter((l) => !beforeLinks.has(l)).length;
check("lines break and new ones form", broken > 3 && formed > 3, { broken, formed });
run(2, () => sim.setPointer({ x: cx, y: cy }));
check("stars settle while the pointer rests (their own drift is up to 22 px/s)", maxSpeed() < 40, Math.round(maxSpeed()));

sim.setPointer(null);
run(5);
check("stars come back when it leaves", within(cx, cy, 110) > 0, within(cx, cy, 110));

run(0.12, (t) => sim.setPointer({ x: 100 + (t / 0.12) * 1150, y: cy }));
check("a fast flick pushes smoothly, without explosions", maxSpeed() > 60 && maxSpeed() < 900, Math.round(maxSpeed()));
check("stars stay inside", sim.stars.every((p) => p.x >= 0 && p.x <= W && p.y >= 0 && p.y <= H), sim.stars.length);
sim.resize(375, 600);
check("resizing adapts the number of stars", sim.stars.length === Math.round((375 * 600) / 1e5 * FIELD_DEFAULTS.density), sim.stars.length);
process.exit(bad ? 1 : 0);
