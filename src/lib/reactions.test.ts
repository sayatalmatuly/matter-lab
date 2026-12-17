import test from "node:test";
import assert from "node:assert/strict";
import { mix, dose, ph, color } from "./reactions.ts";
import { balance } from "./ions.ts";
test("neutralization and endpoint", () => {
  const base = mix(dose("NaOH"), dose("Phenolphthalein"));
  assert.ok(Math.abs(ph(base) - 13.1) < 0.03);
  assert.equal(color(base), "#ff319f");
  const result = mix(base, dose("HCl"));
  assert.ok(Math.abs(ph(result) - 7.04) < 0.02);
  assert.equal(result.amount.NaCl, 2);
  assert.equal(result.amount.H2O, 2);
  assert.ok(result.temp > 22);
  assert.equal(color(result), color(dose("HCl")));
  assert.ok(Math.abs(ph(dose("HCl")) - 1) < 1e-8);
});
test("balances grouped ions", () =>
  assert.deepEqual(
    balance(["CuSO4", "NaOH"], ["Cu(OH)2", "Na2SO4"]),
    [1, 2, 1, 1],
  ));
import { compound, mass } from "./ions.ts";
import { displaces, solids, speed } from "./reactions.ts";
test("ionic formulas and solubility", () => {
  assert.equal(compound("Cu", "OH"), "Cu(OH)2");
  assert.ok(Math.abs(mass("CuSO4") - 159.61) < 0.02);
  assert.equal(solids.AgCl, "#ffffff");
  assert.equal(solids.NaCl, undefined);
  const m = mix(dose("AgNO3"), dose("NaCl"));
  assert.equal(m.amount.AgCl, 2);
  assert.equal(m.last?.solid, "AgCl");
  assert.equal(mix(dose("CuSO4"), dose("NaOH")).amount["Cu(OH)2"], 1);
  assert.equal(mix(dose("AgNO3"), dose("NaOH")).amount.Ag2O, 1);
});
test("activity and heat", () => {
  for (const metal of ["Zn", "Mg"]) {
    assert.equal(mix(dose(metal), dose("HCl")).last?.gas, "H2");
    assert.equal(mix(dose("CuSO4"), dose(metal)).amount.Cu, 1);
  }
  assert.ok(!displaces("Cu", "H"));
  assert.ok(speed(60) > speed(20));
  assert.ok(mix(dose("H2O"), dose("NaCl")).temp < 22);
});
import { reagents } from "./reactions.ts";
import { atoms } from "./ions.ts";
test("all shelf pairs conserve atoms including escaped gas", () => {
  function totals(m: ReturnType<typeof dose>) {
    const result: Record<string, number> = {};
    for (const [s, n] of Object.entries(m.amount))
      for (const [e, count] of Object.entries(atoms(s)))
        result[e] = (result[e] || 0) + count * n;
    return result;
  }
  for (const a of reagents)
    for (const b of reagents) {
      const first = dose(a),
        second = dose(b),
        out = mix(first, second);
      assert.deepEqual(out.amount, mix(second, first).amount, a + " + " + b);
      if (out.last?.gas) out.amount[out.last.gas] = out.last.gasAmount!;
      const expected = totals(first);
      for (const [k, n] of Object.entries(totals(second)))
        expected[k] = (expected[k] || 0) + n;
      if (out.last?.solventUsed) {
        expected.H = (expected.H || 0) + 2 * out.last.solventUsed;
        expected.O = (expected.O || 0) + out.last.solventUsed;
      }
      const actual = totals(out);
      for (const el of new Set([
        ...Object.keys(actual),
        ...Object.keys(expected),
      ]))
        assert.ok(
          Math.abs((actual[el] || 0) - (expected[el] || 0)) < 1e-8,
          a + " + " + b + " " + el,
        );
    }
});
test("acid remains after chloride precipitation", () => {
  const m = mix(dose("HCl"), dose("AgNO3"));
  assert.equal(m.amount.HNO3, 2);
  assert.ok(Math.abs(ph(m) - 1.30103) < 0.00001);
  assert.ok(Math.abs(ph(mix(m, dose("NaOH"))) - 7.04) < 0.02);
});
import { elements } from "./elements.ts";
test("118 distinct elements and localized names", () => {
  assert.equal(elements.length, 118);
  assert.equal(new Set(elements.map((e) => e.symbol)).size, 118);
  elements.forEach((e, i) => {
    assert.equal(e.number, i + 1);
    assert.ok(e.ru && e.kk && e.name);
  });
  assert.equal(elements[25].kk, "Темір");
});
test("water ionization, salt hydrolysis and strong base excess", () => {
  const hot = { ...dose("H2O"), temp: 50 };
  assert.ok(Math.abs(ph(hot) - 6.63) < 0.01);
  assert.ok(Math.abs(ph({ ...hot, temp: 100 }) - 6.13) < 0.02);
  assert.ok(ph(dose("CuSO4")) < 5.5);
  assert.ok(ph(dose("MgSO4")) > 5 && ph(dose("MgSO4")) < 7);
  const dilute = mix(dose("KOH"), dose("H2O"));
  assert.ok(Math.abs(ph(dilute) - 12.8) < 0.03);
  assert.ok(Number.isNaN(ph(dose("Zn"))));
});
test("precipitation depends on concentration and acid can dissolve hydroxides", () => {
  const clear = mix(dose("AgNO3"), {
    ...dose("Na2SO4"),
    amount: { Na2SO4: 0.001 },
  });
  assert.equal(clear.amount.Ag2SO4, undefined);
  const white = mix(dose("AgNO3"), dose("Na2SO4"));
  assert.ok(white.amount.Ag2SO4 > 0 && white.amount.Ag2SO4 < 1);
  const blue = mix(dose("CuSO4"), dose("KOH"));
  assert.equal(blue.amount["Cu(OH)2"], 1);
  const dissolved = mix(blue, dose("HCl"));
  assert.equal(dissolved.amount["Cu(OH)2"], undefined);
  assert.equal(dissolved.amount.CuCl2, 1);
});
test("new gases, metal and halide products", () => {
  assert.equal(mix(dose("MgCO3"), dose("HCl")).last?.gas, "CO2");
  assert.equal(mix(dose("Cu"), dose("AgNO3")).amount.Ag, 2);
  assert.equal(mix(dose("Fe"), dose("CuSO4")).amount.FeSO4, 1);
  assert.equal(mix(dose("KBr"), dose("AgNO3")).amount.AgBr, 2);
  assert.equal(mix(dose("CuO"), dose("HCl")).amount.CuCl2, 1);
});
test("silver sulfate redissolves when diluted below saturation", () => {
  const white = mix(dose("AgNO3"), dose("Na2SO4"));
  const diluted = mix(white, { ...dose("H2O"), ml: 80, amount: { H2O: 4440 } });
  assert.equal(diluted.amount.Ag2SO4, undefined);
  assert.ok(Math.abs(diluted.amount.AgNO3 - 2) < 1e-8);
  assert.ok(Math.abs(diluted.amount.Na2SO4 - 2) < 1e-8);
});
test("gas amount follows the limiting reactant", () => {
  const acid = { ...dose("HCl"), amount: { HCl: 0.5 } };
  const result = mix(acid, dose("MgCO3"));
  assert.equal(result.last?.gasAmount, 0.25);
  assert.equal(result.amount.MgCO3, 0.75);
  assert.equal(result.amount.MgCl2, 0.25);
});
test("a hot solution and twice as much cold water reach the weighted temperature", () => {
  const cold = dose("H2O");
  assert.equal(mix({ ...cold, temp: 82 }, mix(cold, cold)).temp, 42);
});
test("heat follows the balanced stoichiometry and metal identity", () => {
  const silver = mix(dose("Cu"), dose("AgNO3"));
  assert.ok(Math.abs(silver.last!.heat - 146.8) < 0.2);
  const magnesium = mix(dose("MgSO4"), dose("NaOH"));
  assert.ok(magnesium.last!.heat < 0);
  assert.ok(
    mix(dose("HCl"), dose("Mg")).temp > mix(dose("HCl"), dose("Zn")).temp,
  );
});
test("alkali metals react with water in either order and retain a warning across later steps", () => {
  for (const metal of ["Li", "Na", "K"]) {
    const water = mix(dose(metal), dose("H2O"));
    assert.equal(
      water.last?.equation,
      "2" + metal + " + 2H2O → 2" + metal + "OH + H2",
    );
    assert.equal(water.last?.danger, "alkali");
    assert.equal(water.amount.H2O, 1109);
    assert.equal(water.last?.gasAmount, 0.5);
    assert.equal(water.amount[metal + "OH"], 1);
    assert.ok(ph(water) > 12);
    assert.equal(mix(dose("HCl"), dose(metal)).last?.danger, "alkali");
  }
  assert.equal(mix(dose("Zn"), dose("HCl")).last?.danger, "hydrogenRisk");
  assert.equal(mix(dose("NaCl"), dose("H2O")).last?.danger, undefined);
  assert.equal(mix(dose("NaOH"), dose("HCl")).last?.danger, undefined);
});
test("multiple dry metals retain total hydrogen release", () => {
  const out = mix(mix(dose("Li"), dose("Na")), dose("H2O"));
  assert.equal(out.last?.gasAmount, 1);
  assert.equal(out.amount.H2O, 1108);
});
test("three inputs produce two linked steps and one overall balance", () => {
  const a = dose("NaHCO3"),
    b = dose("NaOH"),
    c = dose("CaCl2");
  for (const inputs of [
    [a, b, c],
    [b, c, a],
    [c, a, b],
  ] as const) {
    const out = mix(...inputs);
    assert.equal(out.ml, 60);
    assert.deepEqual(out.amount, { H2O: 2, CaCO3: 2, NaCl: 4 });
    assert.equal(out.steps?.length, 2);
    assert.ok(out.steps?.[0].products.includes("Na2CO3"));
    assert.equal(out.steps?.[1].solid, "CaCO3");
    assert.equal(out.overall, "CaCl2 + NaHCO3 + NaOH → CaCO3 + H2O + 2NaCl");
  }
});
test("the third addition can consume an earlier product, or leave everything unchanged", () => {
  const precipitate = mix(dose("CuSO4"), dose("NaOH"));
  const clear = mix(precipitate, dose("HCl"));
  assert.equal(clear.history?.length, 1);
  assert.equal(clear.steps?.length, 1);
  assert.ok(clear.steps?.[0].equation.includes("Cu(OH)2"));
  const diluted = mix(clear, dose("H2O"));
  assert.equal(diluted.last, undefined);
  assert.equal(diluted.history?.length, 2);
  assert.equal(mix(dose("KCl"), dose("NaNO3"), dose("H2O")).steps?.length, 0);
});
test("competition for silver prioritizes the less soluble bromide", () => {
  const m = mix(dose("NaCl"), dose("KBr"), dose("AgNO3"));
  assert.equal(m.amount.AgBr, 2);
  assert.ok(!m.amount.AgCl);
  assert.equal(m.steps?.length, 2);
  assert.equal(m.steps?.[1].solid, "AgBr");
});
test("multiple gases and warnings survive follow-up reactions", () => {
  const m = mix(dose("Na"), dose("HCl"), dose("NaHCO3"));
  assert.ok(m.steps?.some((s) => s.gas === "H2" && s.danger === "alkali"));
  assert.ok(m.steps?.some((s) => s.gas === "CO2"));
  assert.ok(m.last?.danger);
});
test("carbonate acidification proceeds in stages", () => {
  const a = mix(dose("Na2CO3"), dose("HCl"));
  assert.equal(a.amount.NaHCO3, 2);
  assert.equal(a.last?.gas, undefined);
  assert.equal(mix(a, dose("HCl")).last?.gasAmount, 2);
  assert.ok(ph(dose("NaHCO3")) > 8 && ph(dose("NaHCO3")) < 9);
  assert.ok(ph(dose("Na2CO3")) > 11);
});
test("copper salt, carbonate and water share a single three-reactant equation", () => {
  const m = mix(dose("Na2CO3"), dose("CuSO4"), dose("H2O"));
  assert.equal(m.amount["Cu2(OH)2CO3"], 1);
  assert.equal(m.amount.H2O, 1109);
  assert.equal(m.last?.gasAmount, 1);
  assert.equal(
    m.last?.equation,
    "2CuSO4 + 2Na2CO3 + H2O → Cu2(OH)2CO3 + 2Na2SO4 + CO2",
  );
});
test("a closed calcite suspension is mildly alkaline", () => {
  const m = mix(dose("CaCO3"), dose("H2O"));
  assert.ok(Math.abs(ph({ ...m, temp: 25 }) - 9.91) < 0.08);
});
test("every unordered shelf triple conserves atoms across steps including gases and solvent", () => {
  const doses = reagents.map(dose);
  for (let i = 0; i < doses.length; i++)
    for (let j = i; j < doses.length; j++)
      for (let k = j; k < doses.length; k++) {
        const inputs = [doses[i], doses[j], doses[k]] as const;
        const out = mix(...inputs);
        const delta: Record<string, number> = {};
        function count(formula: string, n: number) {
          for (const [e, c] of Object.entries(atoms(formula)))
            delta[e] = (delta[e] || 0) + n * c;
        }
        for (const m of inputs)
          for (const [s, n] of Object.entries(m.amount)) count(s, n);
        count("H2O", out.last?.solventUsed || 0);
        for (const [s, n] of Object.entries(out.amount)) count(s, -n);
        for (const step of out.steps ?? [])
          if (step.gas) count(step.gas, -step.gasAmount!);
        assert.ok(
          Object.values(delta).every((n) => Math.abs(n) < 1e-7),
          [reagents[i], reagents[j], reagents[k]].join(" + "),
        );
      }
});
