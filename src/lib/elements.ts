export type ElementData = {
  symbol: string;
  name: string;
  number: number;
  mass: number;
  group: number;
  period: number;
  states: number[];
  metal: boolean;
};
const data: [
  string,
  string,
  number,
  number,
  number,
  number,
  number[],
  boolean,
][] = [
  ["H", "Hydrogen", 1, 1.008, 1, 1, [-1, 1], false],
  ["C", "Carbon", 6, 12.011, 14, 2, [-4, 2, 4], false],
  ["N", "Nitrogen", 7, 14.007, 15, 2, [-3, 3, 5], false],
  ["O", "Oxygen", 8, 15.999, 16, 2, [-2, -1], false],
  ["Na", "Sodium", 11, 22.99, 1, 3, [1], true],
  ["Mg", "Magnesium", 12, 24.305, 2, 3, [2], true],
  ["S", "Sulfur", 16, 32.06, 16, 3, [-2, 4, 6], false],
  ["Cl", "Chlorine", 17, 35.45, 17, 3, [-1, 1, 3, 5, 7], false],
  ["Cu", "Copper", 29, 63.546, 11, 4, [1, 2], true],
  ["Zn", "Zinc", 30, 65.38, 12, 4, [2], true],
  ["Ag", "Silver", 47, 107.8682, 11, 5, [1], true],
];
export const elements: ElementData[] = data.map(
  ([symbol, name, number, mass, group, period, states, metal]) => ({
    symbol,
    name,
    number,
    mass,
    group,
    period,
    states,
    metal,
  }),
);
