import { balance, compound, salts } from "./ions.ts";
export const reagents = [
  "NaOH",
  "Phenolphthalein",
  "HCl",
  "CuSO4",
  "AgNO3",
  "NaCl",
  "Litmus",
  "Zn",
  "Mg",
  "H2O",
];
export type Rule = {
  products: string[];
  heat: number;
  solid?: string;
  gas?: string;
};
type Result = Rule & { equation: string; before?: string; after?: string };
export type Mixture = {
  amount: Record<string, number>;
  ml: number;
  temp: number;
  last?: Result;
};
export function empty(): Mixture {
  return { amount: {}, ml: 0, temp: 22 };
}
export function dose(name: string): Mixture {
  const trace = name === "Phenolphthalein" || name === "Litmus";
  const metal = name === "Zn" || name === "Mg";
  return {
    ...empty(),
    amount: { [name]: trace ? 0.01 : metal ? 1 : name === "H2O" ? 1110 : 2 },
    ml: trace || metal || name === "NaCl" ? 0 : 20,
  };
}
export function ph({ amount, ml }: Mixture) {
  const acid = (amount.HCl || 0) + (amount.HNO3 || 0) + 2 * (amount.H2SO4 || 0);
  const excess = (acid - (amount.NaOH || 0)) / (ml || 1);
  return excess === 0
    ? 7
    : excess > 0
      ? -Math.log10(excess)
      : 14 + Math.log10(-excess);
}
export function color(m: Mixture) {
  if (m.amount.Litmus)
    return ph(m) < 4.5 ? "#ef3054" : ph(m) > 8.3 ? "#294bff" : "#952cec";
  if (m.amount.Phenolphthalein && ph(m) > 8.2) return "#ff319f";
  return Object.keys(m.amount).some((s) => salts[s]?.[0] === "Cu" && !solids[s])
    ? "#008aff"
    : "#88d4ff";
}
export const solids: Record<string, string> = {
  AgCl: "#ffffff",
  Ag2SO4: "#eeeefa",
  Ag2O: "#70412c",
  "Cu(OH)2": "#39afff",
  "Zn(OH)2": "#eeeeff",
  "Mg(OH)2": "#ffffff",
};
const series = ["Mg", "Zn", "H", "Cu", "Ag"];
export function displaces(a: string, b: string) {
  return series.includes(a) && series.indexOf(a) < series.indexOf(b);
}
export function speed(temp: number) {
  return 2 ** ((temp - 22) / 24);
}
function rule(a: string, b: string): Rule | undefined {
  if (!salts[b] || solids[b]) return;
  const [c, y] = salts[b];
  // Nitric acid oxidizes metals outside this activity-series model.
  if (a !== "H" && b !== "HNO3" && displaces(a, c)) {
    const gas = c === "H" ? "H2" : undefined;
    return {
      products: [compound(a, y), gas ?? c],
      gas,
      solid: gas ? undefined : c,
      heat: 150,
    };
  }
  if (!salts[a] || solids[a]) return;
  const [x, z] = salts[a];
  if (x === c || z === y) return;
  const product = compound(x, y),
    other = compound(c, z);
  if (product === "H2O") return { products: [other, product], heat: 57 };
  if (product === "AgOH")
    return { products: ["Ag2O", "H2O", other], solid: "Ag2O", heat: 24 };
  if (solids[product])
    return { products: [product, other], solid: product, heat: 32 };
}
export function mix(first: Mixture, second: Mixture): Mixture {
  const amount = { ...first.amount },
    ml = first.ml + second.ml;
  for (const [key, value] of Object.entries(second.amount))
    amount[key] = (amount[key] || 0) + value;
  let temp = ml ? (first.ml * first.temp + second.ml * second.temp) / ml : 22;
  let last = first.last ?? second.last;
  if (!ml) return { amount, ml, temp, last };
  const salt = (!first.ml ? first : !second.ml ? second : undefined)?.amount
    .NaCl;
  if (salt) {
    temp -= (3.9 * salt) / (4.18 * ml);
    last = {
      products: ["Na+", "Cl-"],
      heat: -3.9,
      equation: "NaCl(s) → Na⁺(aq) + Cl⁻(aq)",
    };
  }
  let changed = true;
  while (changed) {
    changed = false;
    pairs: for (const a of Object.keys(amount))
      for (const b of Object.keys(amount)) {
        if (a === b || !amount[a] || !amount[b]) continue;
        const reaction = rule(a, b);
        if (!reaction) continue;
        const { products, heat, gas } = reaction;
        const coefficients = balance([a, b], products);
        const extent = Math.min(
          amount[a] / coefficients[0],
          amount[b] / coefficients[1],
        );
        const terms = [a, b, ...products].map((s, i) => {
          if (s !== gas)
            amount[s] =
              (amount[s] || 0) + (i < 2 ? -1 : 1) * extent * coefficients[i];
          if (Math.abs(amount[s]) < 1e-9) delete amount[s];
          return (coefficients[i] === 1 ? "" : coefficients[i]) + s;
        });
        temp += (heat * extent) / (4.18 * ml);
        changed = true;
        last = {
          ...reaction,
          equation:
            terms.slice(0, 2).join(" + ") + " → " + terms.slice(2).join(" + "),
        };
        break pairs;
      }
  }
  const result = { amount, temp: Math.min(100, temp), ml, last };
  if (last && last !== first.last && last !== second.last)
    result.last = { ...last, before: color(first), after: color(result) };
  return result;
}
