import test from "node:test";
import assert from "node:assert/strict";
import { mix, dose, ph, color } from "./reactions.ts";
import { balance } from "./ions.ts";
test("neutralization and endpoint", () => {
  const base = mix(dose("NaOH"), dose("Phenolphthalein"));
  assert.equal(ph(base), 13);
  assert.equal(color(base), "#ff319f");
  const result = mix(base, dose("HCl"));
  assert.equal(ph(result), 7);
  assert.equal(result.amount.NaCl, 2);
  assert.equal(result.amount.H2O, 2);
  assert.ok(result.temp > 22);
  assert.equal(color(result), color(dose("HCl")));
  assert.equal(ph(dose("HCl")), 1);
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
      if (out.last?.gas) out.amount.H2 = 1;
      const expected = totals(first);
      for (const [k, n] of Object.entries(totals(second)))
        expected[k] = (expected[k] || 0) + n;
      assert.deepEqual(totals(out), expected, a + " + " + b);
    }
});
test("acid remains after chloride precipitation", () => {
  const m = mix(dose("HCl"), dose("AgNO3"));
  assert.equal(m.amount.HNO3, 2);
  assert.ok(Math.abs(ph(m) - 1.30103) < 0.00001);
  assert.equal(ph(mix(m, dose("NaOH"))), 7);
});
