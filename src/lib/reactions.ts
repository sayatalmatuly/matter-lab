import { balance, compound, salts, charge } from "./ions.ts";

const alkali = ["Li", "Na", "K"];
export const metals = [...alkali, "Ag", "Zn", "Mg", "Cu", "Fe"];
export const reagents = [
  "H2O",
  ...metals,
  "NaOH",
  "Phenolphthalein",
  "HCl",
  "CuSO4",
  "AgNO3",
  "NaCl",
  "Litmus",
  "KOH",
  "KBr",
  "MgSO4",
  "ZnSO4",
  "Na2SO4",
  "FeSO4",
  "CuO",
  "MgCO3",
];
export type Rule = {
  products: string[];
  heat: number;
  solid?: string;
  gas?: string;
};
type Result = Rule & {
  equation: string;
  danger?: "alkali" | "hydrogenRisk";
  solventUsed?: number;
  gasAmount?: number;
  before?: string;
  after?: string;
};
export type Mixture = {
  amount: Record<string, number>;
  ml: number;
  temp: number;
  last?: Result;
};
export const solids: Record<string, string> = {
  AgCl: "#ffffff",
  AgBr: "#fff3ad",
  Ag2SO4: "#eeeefa",
  Ag2O: "#70412c",
  "Cu(OH)2": "#39afff",
  "Zn(OH)2": "#eeeeff",
  "Mg(OH)2": "#ffffff",
  "Fe(OH)2": "#8bb693",
  CuO: "#211e20",
  MgCO3: "#fafafa",
};
// Approximate 25 °C solubility products and first aquo ion pKa.
const ksp: Record<string, number> = {
  AgCl: 1.8e-10,
  AgBr: 5.4e-13,
  Ag2SO4: 1.2e-5,
  Ag2O: 3.8e-16,
  "Cu(OH)2": 4.8e-20,
  "Zn(OH)2": 3e-17,
  "Mg(OH)2": 7.1e-12,
  "Fe(OH)2": 4.9e-17,
};
const pKa: Record<string, number> = { Cu: 8, Zn: 9, Mg: 11.4, Fe: 9.5 };
const series = ["Mg", "Zn", "Fe", "H", "Cu", "Ag"];
export function empty(): Mixture {
  return { amount: {}, ml: 0, temp: 22 };
}
export function dose(name: string): Mixture {
  if (!reagents.includes(name)) throw Error("Unknown reagent");
  const trace = name === "Phenolphthalein" || name === "Litmus";
  const solid = metals.includes(name) || !!solids[name];
  return {
    ...empty(),
    amount: { [name]: trace ? 0.01 : solid ? 1 : name === "H2O" ? 1110 : 2 },
    ml: trace || solid || name === "NaCl" ? 0 : 20,
  };
}
function ions(amount: Mixture["amount"]) {
  const totals: Record<string, number> = {};
  for (const [s, n] of Object.entries(amount)) {
    if (!salts[s] || solids[s]) continue;
    const [c, a] = salts[s];
    const ratio = charge[c] / -charge[a];
    totals[c] = (totals[c] || 0) + n * Math.max(1, 1 / ratio);
    totals[a] = (totals[a] || 0) + n * Math.max(1, ratio);
  }
  return totals;
}
export function ph({ amount, ml, temp }: Mixture) {
  if (!ml) return NaN;
  // IAPWS 2024, table 3. Linear interpolation over the bench temperature range.
  const pk = [14.95, 14.53, 14.17, 13.99, 13.83, 13.54, 13.26, 12.7, 12.25];
  const degrees = [0, 10, 20, 25, 30, 40, 50, 75, 100];
  const i = degrees.findIndex((x) => x >= Math.max(1, Math.min(temp, 100)));
  const pKw =
    pk[i - 1] +
    ((pk[i] - pk[i - 1]) * (temp - degrees[i - 1])) /
      (degrees[i] - degrees[i - 1]);
  const totals = ions(amount);
  const excess = ((totals.H || 0) - (totals.OH || 0)) / ml;
  const metals = Object.keys(pKa).filter((k) => totals[k]);
  // Solve the proton balance including water, bisulfate and first hydrolysis.
  let lo = -2,
    hi = 17;
  for (let j = 0; j < 60; j++) {
    const p = (lo + hi) / 2,
      h = 10 ** -p;
    let residual = h - 10 ** (p - pKw) - excess;
    residual += (((totals.SO4 || 0) / ml) * h) / (0.012 + h);
    for (const c of metals) residual -= totals[c] / ml / (1 + h * 10 ** pKa[c]);
    if (residual > 0) lo = p;
    else hi = p;
  }
  let value = (lo + hi) / 2;
  // A hydroxide solid buffers OH- even at stoichiometric equivalence.
  if (excess === 0)
    for (const s in amount) {
      if (!s.endsWith("(OH)2") || !ksp[s]) continue;
      const metal = totals[salts[s][0]] || 0;
      const oh = metal
        ? Math.sqrt((ksp[s] * ml) / metal)
        : Math.cbrt(2 * ksp[s]);
      value = pKw + Math.log10(oh);
    }
  return value;
}
export function color(m: Mixture) {
  if (m.ml && m.amount.Litmus)
    return ph(m) < 4.5 ? "#ef3054" : ph(m) > 8.3 ? "#294bff" : "#952cec";
  if (m.ml && m.amount.Phenolphthalein && ph(m) > 8.2) return "#ff319f";
  const dissolved = ions(m.amount);
  return dissolved.Cu ? "#008aff" : dissolved.Fe ? "#8bb693" : "#88d4ff";
}
export function displaces(a: string, b: string) {
  return series.includes(a) && series.indexOf(a) < series.indexOf(b);
}
export function speed(temp: number) {
  return 2 ** ((temp - 22) / 24);
}

// Rounded formation enthalpies (kJ/mol, 298 K). Dissolved salts are ionic.
const ionH: Record<string, number> = {
  Li: -278.5,
  Mg: -466.9,
  Zn: -153.9,
  Fe: -89.1,
  H: 0,
  Cu: 64.4,
  Ag: 105.6,
  OH: -230,
  Cl: -167.2,
  Br: -121.6,
  SO4: -909.3,
  NO3: -207.4,
  K: -252.4,
  Na: -240.1,
};
const phaseH: Record<string, number> = {
  H2O: -285.83,
  H2: 0,
  CO2: -393.5,
  AgCl: -127,
  AgBr: -100.4,
  Ag2SO4: -715.9,
  Ag2O: -31.1,
  "Cu(OH)2": -450,
  "Zn(OH)2": -642,
  "Mg(OH)2": -924.7,
  "Fe(OH)2": -574,
  CuO: -155.2,
  MgCO3: -1095.8,
};
function formation(s: string) {
  if (metals.includes(s)) return 0;
  if (s in phaseH) return phaseH[s];
  if (!salts[s]) throw Error("No enthalpy for " + s);
  return Object.entries(ions({ [s]: 1 })).reduce(
    (sum, [ion, n]) => sum + n * ionH[ion],
    0,
  );
}
function rule(a: string, b: string): Omit<Rule, "heat"> | undefined {
  if (alkali.includes(a) && b === "H2O")
    return { products: [compound(a, "OH"), "H2"], gas: "H2" };
  if (!salts[b] || solids[b]) return;
  const [c, y] = salts[b];
  if (c === "H" && solids[a]) {
    if (a === "MgCO3")
      return { products: [compound("Mg", y), "CO2", "H2O"], gas: "CO2" };
    if (a === "CuO") return { products: [compound("Cu", y), "H2O"] };
    if (a.endsWith("(OH)2"))
      return { products: [compound(salts[a][0], y), "H2O"] };
    if (a === "Ag2O") {
      const silver = compound("Ag", y);
      return {
        products: [silver, "H2O"],
        solid: solids[silver] ? silver : undefined,
      };
    }
  }
  if (a === "Ag2SO4" && y === "NO3" && c !== "Ag")
    return { products: ["AgNO3", compound(c, "SO4")] };
  if (
    (a === "AgCl" && y === "Br") ||
    (a === "Ag2SO4" && (y === "Cl" || y === "Br"))
  ) {
    const silver = compound("Ag", y);
    return { products: [silver, compound(c, salts[a][1])], solid: silver };
  }
  if (a !== "H" && b !== "HNO3" && displaces(a, c)) {
    const gas = c === "H" ? "H2" : undefined;
    return {
      products: [compound(a, y), gas ?? c],
      gas,
      solid: gas ? undefined : c,
    };
  }
  if (!salts[a] || solids[a]) return;
  const [x, z] = salts[a];
  if (x === c || z === y) return;
  const product = compound(x, y),
    other = compound(c, z);
  if (product === "H2O") return { products: [other, product] };
  if (product === "AgOH")
    return { products: ["Ag2O", "H2O", other], solid: "Ag2O" };
  if (solids[product]) return { products: [product, other], solid: product };
}

// Limit precipitation by ion product. Retain soluble precursor equivalents.
function precipitate(
  amount: Mixture["amount"],
  ml: number,
  s: string,
  limit: number,
) {
  const [c, a] = s === "Ag2O" ? ["Ag", "OH"] : salts[s];
  const nc = s === "Ag2O" ? 2 : Math.max(1, -charge[a] / charge[c]);
  const na = s === "Ag2O" ? 2 : Math.max(1, charge[c] / -charge[a]);
  const t = ions(amount);
  const q = (n: number) =>
    ((t[c] - nc * n) / ml) ** nc * ((t[a] - na * n) / ml) ** na;
  // Negative limits represent dissolution. Stop at saturation or when all solid is gone.
  if (limit < 0) {
    if (q(0) >= ksp[s] * (1 - 1e-9)) return 0;
    if (q(limit) <= ksp[s]) return limit;
  } else {
    if (q(0) <= ksp[s] * (1 + 1e-9)) return 0;
    // shortcut: near-complete precipitation except Ag2SO4, refine for trace analyses.
    if (s !== "Ag2SO4" || q(limit) >= ksp[s]) return limit;
  }
  let lo = Math.min(0, limit),
    hi = Math.max(0, limit);
  for (let i = 0; i < 45; i++) {
    const n = (lo + hi) / 2;
    if (q(n) > ksp[s]) lo = n;
    else hi = n;
  }
  return hi;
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
  // Solution doses carry implicit solvent. Expose only the water needed for this transfer.
  const demand = alkali.reduce((n, s) => n + (amount[s] || 0), 0);
  const solventUsed = Math.min(
    Math.max(0, demand - (amount.H2O || 0)),
    Math.max(0, 55.5 * ml - (amount.H2O || 0)),
  );
  if (solventUsed) amount.H2O = (amount.H2O || 0) + solventUsed;
  let warning: Result | undefined;
  let hydrogen = 0;
  let changed = true;
  while (changed) {
    changed = false;
    const keys = Object.keys(amount).sort();
    pairs: for (const a of keys)
      for (const b of keys) {
        if (a === b) continue;
        const reaction = rule(a, b);
        if (!reaction) continue;
        const { products, gas, solid } = reaction;
        const coefficients = balance([a, b], products);
        let extent = Math.min(
          amount[a] / coefficients[0],
          amount[b] / coefficients[1],
        );
        if (solid && ksp[solid] && !solids[a]) {
          const count = coefficients[2 + products.indexOf(solid)];
          extent = precipitate(amount, ml, solid, extent * count) / count;
        }
        if (a === "Ag2SO4" && !solid)
          extent = -precipitate(amount, ml, a, -extent);
        if (extent < 1e-9) continue;
        let heat = 0;
        const terms = [a, b, ...products].map((s, i) => {
          const signed = (i < 2 ? -1 : 1) * coefficients[i];
          heat -= signed * formation(s);
          if (s !== gas) amount[s] = (amount[s] || 0) + extent * signed;
          if (Math.abs(amount[s]) < 1e-9) delete amount[s];
          return (coefficients[i] === 1 ? "" : coefficients[i]) + s;
        });
        temp += (heat * extent) / (4.18 * ml);
        changed = true;
        last = {
          ...reaction,
          heat,
          gasAmount: gas
            ? extent * coefficients[2 + products.indexOf(gas)]
            : undefined,
          equation:
            a === "Ag2SO4" && !solid
              ? "Ag2SO4(s) → 2Ag⁺(aq) + SO4²⁻(aq)"
              : terms.slice(0, 2).join(" + ") +
                " → " +
                terms.slice(2).join(" + "),
        };
        if (gas === "H2") {
          hydrogen += last.gasAmount ?? 0;
          last.danger = alkali.includes(a) ? "alkali" : "hydrogenRisk";
          if (!warning || last.danger === "alkali") warning = last;
        }
        break pairs;
      }
  }
  if (warning && last) {
    last = {
      ...last,
      danger: warning.danger,
      solventUsed,
      gas: warning.gas,
      gasAmount: hydrogen,
      equation:
        warning === last
          ? last.equation
          : warning.equation + " · " + last.equation,
    };
  }
  const result = { amount, temp: Math.min(100, temp), ml, last };
  if (last && last !== first.last && last !== second.last)
    result.last = { ...last, before: color(first), after: color(result) };
  return result;
}
