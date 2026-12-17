import { elements } from "./elements.ts";
export const charge: Record<string, number> = {
  H: 1,
  Na: 1,
  Li: 1,
  Ca: 2,
  CO3: -2,
  HCO3: -1,
  K: 1,
  Br: -1,
  Fe: 2,
  OH: -1,
  Cl: -1,
  Ag: 1,
  Cu: 2,
  Zn: 2,
  Mg: 2,
  SO4: -2,
  NO3: -1,
};
export function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : Math.abs(a);
}
export function atoms(formula: string) {
  const counts: Record<string, number> = {};
  const flat = formula.replace(
    /\(([A-Za-z0-9]+)\)(\d+)/g,
    (_, group: string, n: string) => group.repeat(Number(n)),
  );
  for (const [, s, n] of flat.matchAll(/([A-Z][a-z]?)(\d*)/g))
    counts[s] = (counts[s] ?? 0) + Number(n || 1);
  return counts;
}
// Reduce the atom conservation matrix, leaving the final coefficient free.
export function balance(left: string[], right: string[]) {
  const species = [...left, ...right].map(atoms);
  const rows = [...new Set(species.flatMap((s) => Object.keys(s)))].map((e) =>
    species.map((s, i) => (s[e] || 0) * (i < left.length ? 1 : -1)),
  );
  const n = species.length - 1;
  for (let i = 0; i < n; i++) {
    const j = rows.findIndex((r, k) => k >= i && r[i] !== 0);
    if (j < 0) throw Error("Ambiguous equation");
    const pivot = rows[j];
    rows[j] = rows[i];
    rows[i] = pivot;
    rows.forEach((r, k) => {
      if (k !== i) rows[k] = r.map((v, c) => v * pivot[i] - pivot[c] * r[i]);
    });
  }
  const scale = rows
    .slice(0, n)
    .reduce((p, r, i) => Math.abs(p * r[i]) / gcd(p, r[i]), 1);
  const result = [
    ...rows.slice(0, n).map((r, i) => (-r[n] * scale) / r[i]),
    scale,
  ];
  if (result.some((x) => x <= 0) || rows.slice(n).some((r) => r[n]))
    throw Error("Impossible equation");
  return result.map((x) => x / result.reduce(gcd));
}
export function compound(c: string, a: string) {
  if (c === "H" && a === "OH") return "H2O";
  const d = gcd(charge[c], charge[a]);
  const n = charge[c] / d;
  return (
    c +
    (-charge[a] / d === 1 ? "" : -charge[a] / d) +
    (n === 1 ? a : (a.length > 2 || a === "OH" ? "(" + a + ")" : a) + n)
  );
}
export function mass(formula: string) {
  return Object.entries(atoms(formula)).reduce((sum, [s, n]) => {
    const el = elements.find((e) => e.symbol === s);
    if (!el) throw Error("Unknown element " + s);
    if (el.mass === null) throw Error("No standard atomic weight for " + s);
    return sum + el.mass * n;
  }, 0);
}
export const salts: Record<string, [string, string]> = {};
for (const c in charge)
  for (const a in charge)
    if (charge[c] > 0 && charge[a] < 0) {
      const f = compound(c, a);
      if (f !== "H2O") salts[f] = [c, a];
    }
