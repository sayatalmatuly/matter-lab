# Matter · 3D Chemistry Lab

Explore reactions at an interactive 3D bench. Start with a guided experiment or mix reagents freely, then follow the balanced equation, pH and temperature as the contents change.

**Русский · Қазақша · English** &nbsp; | &nbsp; 10 experiments · 38 reagents · 118 elements

[Quick start](#run) · [First experiment](#try-it) · [Chemistry model](#model) · [Contributing](#extend)

A client-side chemistry simulator built with Next.js App Router, React Three Fiber, Drei, Three.js, TypeScript, Tailwind and Zustand. See [DESIGN.md](DESIGN.md) for the visual brief.

## Run

Use Node 24 and npm. Run `npm install` and `npm run dev`, then open http://localhost:3000. Run `npm test`, `npm run lint` and `npm run build` to check changes. Vercel can use its Next.js defaults with Node 24. No keys or runtime downloads are needed. Use a WebGL 2 browser.

## Try it

Use RU / ҚАЗ / EN in the menu or lab to switch languages. The browser remembers the choice. Choose Experiments and Neutralization. Drag Flask B to Beaker A, or select Flask B and press Pour into A. The pink liquid loses its color at the endpoint. The pane shows 40 mL, pH near 7 at room temperature and the equation. Reset clears all three vessels. Back to Menu pauses the current experiment. Starting a preset replaces it.

The periodic table also lets you add Li, Na, K, Ag, Zn, Mg, Cu or Fe. Warnings flag alkali metals in water and hydrogen release, including subsequent reaction steps. These warnings are not a comprehensive safety assessment.

Choose **Mix → Try three substances → Mix (3)** in an empty vessel. The simulator treats all selected doses as simultaneous inputs. The example converts bicarbonate and hydroxide to carbonate and water, then precipitates calcium carbonate. Earlier steps remain available under Earlier reactions. Adding doses separately can give different results because each transfer consumes reagents before the next one.

Select a vessel to add a dose by clicking, or drag the reagent onto the glass. Scroll the shelf horizontally on phones. The burner follows the selected vessel. Orbit by dragging empty space. Settings changes resolution, shadows and sound for this session.

## Model

- Amounts use mmol, volume uses mL. Solution doses carry 2 mmol in 20 mL. The volume includes implicit solvent. H2O in the contents lists only explicitly added or produced water. Indicator volume is ignored. Each pour transfers everything, including solids, up to 120 mL.
- There are 38 shelf entries and 10 presets. The 118-element reference table is broader than the reaction model. Names and symbols use local data. Blocks and oxidation states follow [PubChem](https://pubchem.ncbi.nlm.nih.gov/periodic-table/). The heaviest elements include predictions. [CIAAW 2024](https://ciaaw.org/abridged-atomic-weights.htm) gives 84 abridged atomic weights. Missing standard weights are left unset. Indicator element highlighting approximates litmus as a mixture containing C, H, N and O.
- pH uses a concentration-based proton balance including water, bisulfate and first hydrolysis of Mg²⁺, Cu²⁺, Zn²⁺ and Fe²⁺. The water constant interpolates values from [IAPWS](https://iapws.org/technical-guidance/release/Ionization). Metal hydroxide suspensions use an approximate saturation estimate. Clear liquid is tinted for visibility. Litmus takes visual priority.
- Ion products are checked against approximate [solubility products](https://openstax.org/books/chemistry-2e/pages/j-solubility-products). Silver sulfate retains dissolved equivalents and can redissolve on dilution with a nitrate counterion. Other precipitates are treated as complete once supersaturated. Selected solids react with acid. The engine uses rule priorities for competing reactions and rechecks the remaining mixture after every step. It shows individual equations, including released gases, and cancels intermediates for simple overall balances. The pH calculation includes carbonate speciation and a [closed-system calcite estimate](https://www.aqion.de/site/164).
- Heat is positive for energy released in the engine. The model uses Hess’s law with rounded [formation enthalpies](https://openstax.org/books/chemistry-2e/pages/g-standard-thermodynamic-properties-for-selected-substances) and treats [NaCl dissolution](https://chem.libretexts.org/Bookshelves/Physical_and_Theoretical_Chemistry_Textbook_Maps/Supplemental_Modules_%28Physical_and_Theoretical_Chemistry%29/Thermodynamics/Energies_and_Potentials/Enthalpy/Enthalpy_Change_of_Solution) separately. The burner supplies 50 simulated joules per tick. Solutions use water density and heat capacity. Temperature is capped at 100 °C.
- Estimates are educational. The model omits activity coefficients, most simultaneous equilibria, complex formation, gas retention, container heat capacity, heat loss and phase changes. Only the water constant varies with temperature. Reaction times are illustrative. The model does not predict every reaction of every element. A missing rule means that the model found no transformation. It does not establish real-world compatibility.

## Extend

1. Maintain the rows of `src/lib/elements.ts` in atomic number order. Supply the symbol, names in English, Russian and Kazakh, nullable weight, block and oxidation states. Period and grid position are derived.
2. Add ionic charge in `src/lib/ions.ts`. The compound generator pairs opposite charges. Formula parsing supports one level of parentheses. Check the generated formula and molar mass.
3. In `src/lib/reactions.ts`, extend the solids color table or activity series, or add a rule returning products and optional gas or solid. Include formation enthalpies and solubility constants for new species. Use a uniquely balanceable equation with positive coefficients and ensure the transformation terminates. Add shelf inputs to reagents and dose.
4. Add an expected result and conservation check in `src/lib/reactions.test.ts`. Run the checks above. Optional presets live in `src/lib/store.ts`.

The menu uses the supplied local font files. Verify webfont redistribution rights before public publication.
