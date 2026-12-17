import { create } from "zustand";
import { empty, dose, mix, speed, type Mixture } from "./reactions";
export const names = ["Beaker A", "Flask B", "Beaker C"];
function clean() {
  return {
    selected: 0,
    items: names.map(empty),
    drag: -1,
    heat: false,
    pending: null as { index: number; result: Mixture; time: number } | null,
    hint: "Select a vessel and add a reagent. Drag between vessels to pour.",
  };
}
export const useLab = create(() => ({
  ...clean(),
  active: false,
  high: true,
  sound: true,
  model: 0,
}));
let audio: AudioContext | undefined;
export function ping() {
  if (!useLab.getState().sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  const tone = audio.createOscillator(),
    gain = audio.createGain();
  tone.connect(gain).connect(audio.destination);
  gain.gain.value = 0.06;
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.18);
  tone.start();
  tone.stop(audio.currentTime + 0.2);
}
export function reset() {
  useLab.setState(clean());
}
export const scenarios = [
  ["Neutralization", "NaOH", "HCl", "Watch the pink indicator at pH 7."],
  ["Silver chloride", "NaCl", "AgNO3", "Look for a white precipitate."],
  ["Copper hydroxide", "CuSO4", "NaOH", "Watch a blue solid settle."],
  ["Hydrogen bubbles", "HCl", "Zn", "Look for bubbles of hydrogen."],
  ["Metal displacement", "CuSO4", "Mg", "Watch copper form."],
];
export function startExperiment(i = 0) {
  const [, a, b, goal] = scenarios[i];
  const state = clean();
  state.items[0] =
    i === 0
      ? mix(dose(a), dose("Phenolphthalein"))
      : i === 1
        ? mix(dose(a), dose("H2O"))
        : dose(a);
  state.items[1] = dose(b);
  state.hint = "Pour Flask B into Beaker A. " + goal;
  useLab.setState({ ...state, active: true });
  ping();
}
function transfer(m: Mixture, to: number, from = -1) {
  const state = useLab.getState();
  if (state.pending) return;
  const items = [...state.items];
  if (m.ml + items[to].ml > 120) {
    useLab.setState({
      hint: "Capacity is 120 mL. Choose another vessel.",
      drag: -1,
    });
    return;
  }
  const base = items[to],
    result = mix(base, m);
  const reacts =
    result.last && result.last !== base.last && result.last !== m.last;
  const pending = reacts ? { index: to, result, time: 1.25 } : null;
  if (pending) {
    const amount = { ...base.amount };
    for (const [s, n] of Object.entries(m.amount))
      amount[s] = (amount[s] || 0) + n;
    items[to] = {
      amount,
      ml: result.ml,
      temp: (base.temp * base.ml + m.temp * m.ml) / result.ml,
    };
  } else items[to] = result;
  if (from >= 0) items[from] = empty();
  useLab.setState({
    items,
    pending,
    selected: to,
    drag: -1,
    hint: "Drag the background to orbit. Scroll to zoom.",
  });
  ping();
}
export function add(name: string, to = useLab.getState().selected) {
  transfer(dose(name), to);
}
export function pour(to: number, from = useLab.getState().drag) {
  if (useLab.getState().pending) {
    useLab.setState({ drag: -1 });
    return;
  }
  if (from >= 0 && from !== to)
    transfer(useLab.getState().items[from], to, from);
  else useLab.setState({ selected: to, drag: -1 });
}
export function tick() {
  const { items, heat, selected, pending } = useLab.getState();
  const updated = [...items];
  if (heat && items[selected].ml && items[selected].temp < 100) {
    const m = items[selected];
    updated[selected] = { ...m, temp: Math.min(100, m.temp + 0.6) };
  }
  if (!pending && updated[selected] === items[selected]) return;
  let next = pending;
  if (pending) {
    const { index, result, time } = pending;
    const remaining = time - 0.1 * speed(updated[index].temp);
    const warmed = {
      ...result,
      temp: Math.min(
        100,
        result.temp + updated[index].temp - items[index].temp,
      ),
    };
    if (remaining <= 0) {
      updated[index] = warmed;
      next = null;
      ping();
    } else next = { index, result: warmed, time: remaining };
  }
  useLab.setState({ items: updated, pending: next });
}
