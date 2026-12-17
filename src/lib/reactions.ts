import { gcd, balance, compound, salts, charge } from "./ions.ts";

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
  "NaHCO3",
  "Na2CO3",
  "CaCl2",
  "CaCO3",
  "Ca(NO3)2",
  "KCl",
  "NaNO3",
  "KNO3",
  "MgCl2",
  "ZnCl2",
  "CuCl2",
  "NaBr",
  "KHCO3",
  "K2CO3",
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
  steps?: Result[];
  history?: Result[];
  overall?: string;
};
export const solids: Record<string, string> = {
  CaCO3: "#fff",
  CaSO4: "#eeeeff",
  "Ca(OH)2": "#fff",
  Ag2CO3: "#fff395",
  FeCO3: "#cbe0b8",
  ZnCO3: "#f6f6fe",
  "Cu2(OH)2CO3": "#209973",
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
  CaCO3: 3.3e-9,
  CaSO4: 2.4e-5,
  "Ca(OH)2": 5.5e-6,
  Ag2CO3: 8.1e-12,
  FeCO3: 3.1e-11,
  ZnCO3: 1.5e-10,
  MgCO3: 6.8e-6,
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
  const carbonate = (totals.CO3 || 0) / ml,
    bicarbonate = (totals.HCO3 || 0) / ml;
  const metals = Object.keys(pKa).filter((k) => totals[k]);
  // Solve the proton balance including water, bisulfate and first hydrolysis.
  let lo = -2,
    hi = 17;
  for (let j = 0; j < 60; j++) {
    const p = (lo + hi) / 2,
      h = 10 ** -p;
    let residual = h - 10 ** (p - pKw) - excess;
    residual += (((totals.SO4 || 0) / ml) * h) / (0.012 + h);
    // Carbonate proton balance relative to the two shelf forms.
    const k1 = 4.47e-7,
      k2 = 4.68e-11;
    const denominator = h * h + k1 * h + k1 * k2;
    let carbon = carbonate + bicarbonate;
    if (amount.CaCO3) {
      // Closed system: (Ca + x)(C + x) times the carbonate fraction equals Ksp.
      const ca = (totals.Ca || 0) / ml;
      const saturation = (ksp.CaCO3 * denominator) / (k1 * k2);
      const dissolved =
        (Math.sqrt((ca - carbon) ** 2 + 4 * saturation) - ca - carbon) / 2;
      carbon += Math.min(amount.CaCO3 / ml, Math.max(0, dissolved));
    }
    residual += (carbon * (2 * h * h + k1 * h)) / denominator - bicarbonate;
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
  Ca: -542.8,
  CO3: -677.1,
  HCO3: -692,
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
  CaCO3: -1206.9,
  CaSO4: -1434.1,
  "Ca(OH)2": -986.1,
  Ag2CO3: -505.8,
  FeCO3: -740,
  ZnCO3: -812.8,
  "Cu2(OH)2CO3": -1051,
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
type Path = Omit<Rule, "heat"> & { water?: boolean; priority?: number };
function rule(a: string, b: string): Path | undefined {
  if (alkali.includes(a) && b === "H2O")
    return { products: [compound(a, "OH"), "H2"], gas: "H2", priority: 0 };
  if (!salts[b] || solids[b]) return;
  const [c, y] = salts[b];
  if (c === "H" && solids[a]) {
    if (a === "Cu2(OH)2CO3" || salts[a]?.[1] === "CO3") {
      const salt = compound(a === "Cu2(OH)2CO3" ? "Cu" : salts[a][0], y);
      return {
        products: [salt, "CO2", "H2O"],
        gas: "CO2",
        solid: solids[salt] ? salt : undefined,
      };
    }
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
  if (z === "HCO3" && y === "OH" && alkali.includes(c)) {
    const saltsOut = [...new Set([compound(x, "CO3"), compound(c, "CO3")])];
    return { products: [...saltsOut, "H2O"], priority: 3 };
  }
  if (c === "H" && z === "CO3")
    return { products: [compound(x, "HCO3"), compound(x, y)], priority: 2 };
  if (c === "H" && z === "HCO3")
    return {
      products: [compound(x, y), "H2O", "CO2"],
      gas: "CO2",
      priority: 3,
    };
  if (x === c || z === y) return;
  if (x === "Cu" && (y === "CO3" || y === "HCO3")) {
    return {
      products: [
        "Cu2(OH)2CO3",
        compound(c, z),
        "CO2",
        ...(y === "HCO3" ? ["H2O"] : []),
      ],
      gas: "CO2",
      solid: "Cu2(OH)2CO3",
      water: y === "CO3",
    };
  }
  if (y === "HCO3" && solids[compound(x, "CO3")]) {
    const solid = compound(x, "CO3");
    return {
      products: [solid, compound(c, z), "CO2", "H2O"],
      gas: "CO2",
      solid,
      priority: 7,
    };
  }
  const product = compound(x, y),
    other = compound(c, z);
  if (product === "H2O") return { products: [other, product], priority: 1 };
  if (product === "AgOH")
    return { products: ["Ag2O", "H2O", other], solid: "Ag2O" };
  if (solids[product])
    return {
      products: [product, other],
      solid: product,
      priority:
        product === "AgBr"
          ? 4
          : product === "AgCl" || product === "CaCO3"
            ? 5
            : 6,
    };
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

// Assemble the charge once, before deciding which transformations can proceed.
export function combine(inputs: Mixture[]): Mixture {
  const amount: Mixture["amount"] = {};
  let ml = 0,
    thermal = 0;
  for (const input of inputs) {
    ml += input.ml;
    thermal += input.temp * input.ml;
    for (const [s, n] of Object.entries(input.amount))
      amount[s] = (amount[s] || 0) + n;
  }
  return { amount, ml, temp: ml ? thermal / ml : 22 };
}
function equation(terms: string[], split: number) {
  return (
    terms.slice(0, split).join(" + ") + " → " + terms.slice(split).join(" + ")
  );
}
// Cancel intermediates only for simple stoichiometric ratios. Partial equilibria can have irrational extents.
function overall(net: Record<string, number>) {
  const names = Object.keys(net)
    .filter((s) => Math.abs(net[s]) > 1e-8)
    .sort();
  const left = names.filter((s) => net[s] < 0),
    right = names.filter((s) => net[s] > 0);
  if (!left.length || !right.length) return;
  const counts = names.map((s) => Math.abs(net[s]) * 1e6);
  const unit = counts.map(Math.round).reduce(gcd);
  if (
    !unit ||
    counts.some((n) => Math.abs(n - Math.round(n)) > 1e-4 || n / unit > 24)
  )
    return;
  return equation(
    [...left, ...right].map((s) => {
      const n = Math.round((Math.abs(net[s]) * 1e6) / unit);
      return (n === 1 ? "" : n) + s;
    }),
    left.length,
  );
}
function candidates(amount: Mixture["amount"]) {
  const keys = Object.keys(amount).sort();
  const paths: { a: string; b: string; path: Path }[] = [];
  for (const a of keys)
    for (const b of keys) {
      if (a === b) continue;
      const path = rule(a, b);
      if (path) paths.push({ a, b, path });
    }
  // Neutralization and selective precipitation take precedence over slower exchanges.
  return paths.sort((x, y) => (x.path.priority ?? 8) - (y.path.priority ?? 8));
}

export function mix(
  first: Mixture,
  second: Mixture,
  ...others: Mixture[]
): Mixture {
  const inputs = [first, second, ...others];
  const result = combine(inputs);
  const { amount, ml } = result;
  const steps: Result[] = [];
  result.steps = steps;
  result.history = inputs.flatMap((m) => [
    ...(m.history ?? []),
    ...(m.steps ?? []),
  ]);
  if (!ml) return result;
  const salt = inputs.reduce((n, m) => n + (!m.ml ? m.amount.NaCl || 0 : 0), 0);
  if (salt) {
    result.temp -= (3.9 * salt) / (4.18 * ml);
    steps.push({
      products: ["Na+", "Cl-"],
      heat: -3.9,
      equation: "NaCl(s) → Na⁺(aq) + Cl⁻(aq)",
    });
  }
  let implicit = Math.max(0, 55.5 * ml - (amount.H2O || 0));
  const net: Record<string, number> = {};
  let solventUsed = 0,
    hydrogen = 0;
  let danger: Result["danger"];
  while (true) {
    const start = steps.length;
    // Water is a reactant even when it entered as the solvent of a solution.
    const pool = implicit
      ? { ...amount, H2O: (amount.H2O || 0) + implicit }
      : amount;
    for (const { a, b, path } of candidates(pool)) {
      const { products, gas, solid } = path;
      const left = path.water ? [a, b, "H2O"] : [a, b];
      const coefficients = balance(left, products);
      let extent = Math.min(...left.map((s, i) => pool[s] / coefficients[i]));
      if (solid && ksp[solid] && !solids[a] && salts[b]?.[1] !== "HCO3") {
        const count = coefficients[left.length + products.indexOf(solid)];
        extent = precipitate(amount, ml, solid, extent * count) / count;
      }
      if (a === "Ag2SO4" && !solid)
        extent = -precipitate(amount, ml, a, -extent);
      if (extent < 1e-9) continue;
      let heat = 0;
      const terms = [...left, ...products].map((s, i) => {
        const signed = (i < left.length ? -1 : 1) * coefficients[i];
        heat -= signed * formation(s);
        net[s] = (net[s] || 0) + extent * signed;
        if (s !== gas) amount[s] = (amount[s] || 0) + extent * signed;
        if (s === "H2O" && amount[s] < 0) {
          solventUsed -= amount[s];
          implicit = Math.max(0, implicit + amount[s]);
          delete amount[s];
        }
        if (Math.abs(amount[s]) < 1e-9) delete amount[s];
        return (coefficients[i] === 1 ? "" : coefficients[i]) + s;
      });
      result.temp += (heat * extent) / (4.18 * ml);
      const step: Result = {
        products,
        gas,
        solid,
        heat,
        gasAmount: gas
          ? extent * coefficients[left.length + products.indexOf(gas)]
          : undefined,
        equation:
          a === "Ag2SO4" && !solid
            ? "Ag2SO4(s) → 2Ag⁺(aq) + SO4²⁻(aq)"
            : equation(terms, left.length),
      };
      if (gas === "H2") {
        hydrogen += step.gasAmount ?? 0;
        step.danger = alkali.includes(a) ? "alkali" : "hydrogenRisk";
        if (!danger || step.danger === "alkali") danger = step.danger;
      }
      steps.push(step);
      break;
    }
    if (steps.length === start) break;
  }
  result.temp = Math.min(100, result.temp);
  const last = steps.at(-1);
  if (last) {
    result.last = {
      ...last,
      solventUsed,
      danger,
      before: color(first),
      after: color(result),
    };
    if (hydrogen)
      Object.assign(result.last, { gas: "H2", gasAmount: hydrogen });
    if (steps.length > 1 && !salt) result.overall = overall(net);
  }
  return result;
}
