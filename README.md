# Matter

A client-side chemistry simulator built with Next.js App Router, React Three Fiber, Drei, Three.js, TypeScript, Tailwind and Zustand. See [DESIGN.md](DESIGN.md) for the visual brief.

## Run

Use Node 24 and npm. Run `npm install` and `npm run dev`, then open http://localhost:3000. Run `npm test`, `npm run lint` and `npm run build` to check changes. Vercel can use its Next.js defaults with Node 24. No keys or runtime downloads are needed. Use a WebGL 2 browser.

## Try it

Choose Experiments and Neutralization. Drag Flask B to Beaker A, or select Flask B and press Pour into A. The pink liquid loses its color at the endpoint. The pane shows 40 mL, pH 7 and the equation. Reset clears all three vessels. Back to Menu pauses the current experiment. Starting a preset replaces it.

Select a vessel to add a dose by clicking, or drag the reagent onto the glass. Scroll the shelf horizontally on phones. The burner follows the selected vessel. Orbit by dragging empty space. Settings changes resolution, shadows and sound for this session.

## Model

- Amounts use mmol, volume uses mL. Solution doses carry 2 mmol in 20 mL. The volume includes implicit solvent. H2O in the contents lists only explicitly added or produced water. Indicator volume is ignored. Each pour transfers everything, including solids, up to 120 mL.
- The engine uses ideal strong acid/base excess, fixed water ion product, simplified indicator thresholds, complete precipitation and a short activity series. Clear liquids have a pale blue tint. Litmus takes visual priority. The compact periodic table shows only modeled elements and represents indicators by C, H and O.
- The model resolves successive rules in order and reports the last equation. It omits equilibrium, complex ions, hydrolysis, detailed redissolution, boiling and evaporation. Heat values and time scales are illustrative. The burner changes reaction completion time. Salt dissolution uses the [enthalpy of solution](https://chem.libretexts.org/Bookshelves/Physical_and_Theoretical_Chemistry_Textbook_Maps/Supplemental_Modules_%28Physical_and_Theoretical_Chemistry%29/Thermodynamics/Energies_and_Potentials/Enthalpy/Enthalpy_Change_of_Solution) sign convention converted to released heat. This is an educational simulation.

## Extend

1. Add an element tuple in `src/lib/elements.ts` with symbol, name, number, mass, group, period, oxidation states and metal flag. Adjust the compact grid in PeriodicTable for groups 3–10.
2. Add ionic charge in `src/lib/ions.ts`. The compound generator pairs opposite charges. Formula parsing supports one level of parentheses. Check the generated formula and molar mass.
3. In `src/lib/reactions.ts`, extend the solids color table or activity series, or add a rule returning products, heat released per balanced reaction and optional gas or solid. Use a uniquely balanceable equation with positive coefficients and ensure the transformation terminates. Add shelf inputs to reagents and dose.
4. Add an expected result and conservation check in `src/lib/reactions.test.ts`. Run the checks above. Optional presets live in `src/lib/store.ts`.

The menu uses the supplied local font files. Verify webfont redistribution rights before public publication.
