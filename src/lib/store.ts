import { create } from "zustand";
import { combine, empty, dose, mix, speed, type Mixture } from "./reactions";
import type { Language, Key } from "./locale";
export const names = ["A", "B", "C"];
function clean() {
  return {
    selected: 0,
    items: names.map(empty),
    drag: -1,
    heat: false,
    pending: null as { index: number; result: Mixture; time: number } | null,
    hint: "select" as "select" | "capacity" | "orbit" | number,
  };
}
export const useLab = create(() => ({
  ...clean(),
  lang: "en" as Language,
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
export const scenarios: [Key, string, string, Key][] = [
  ["neutral", "NaOH", "HCl", "fade"],
  ["silver", "NaCl", "AgNO3", "white"],
  ["blue", "CuSO4", "NaOH", "precipitate"],
  ["hydrogen", "HCl", "Zn", "bubbles"],
  ["displacement", "CuSO4", "Mg", "deposit"],
  ["bromide", "KBr", "AgNO3", "precipitate"],
  ["carbonate", "HCl", "MgCO3", "bubbles"],
  ["oxide", "HCl", "CuO", "dissolve"],
  ["iron", "FeSO4", "KOH", "precipitate"],
  ["coating", "AgNO3", "Cu", "deposit"],
];
export function startExperiment(i = 0) {
  const [name, a, b] = scenarios[i];
  const state = clean();
  state.items[0] =
    name === "neutral"
      ? mix(dose(a), dose("Phenolphthalein"))
      : a === "NaCl"
        ? mix(dose(a), dose("H2O"))
        : dose(a);
  state.items[1] = dose(b);
  state.hint = i;
  useLab.setState({ ...state, active: true });
  ping();
}
function transfer(doses: Mixture[], to: number, from = -1) {
  const state = useLab.getState();
  if (state.pending) return;
  const items = [...state.items];
  const base = items[to];
  const combined = combine([base, ...doses]);
  if (combined.ml > 120) {
    useLab.setState({
      hint: "capacity",
      drag: -1,
    });
    return;
  }
  // Transferring into clean glassware preserves the original reaction record.
  const move = from >= 0 && !Object.keys(base.amount).length;
  const result = move ? doses[0] : mix(base, doses[0], ...doses.slice(1));
  const pending =
    !move && result.steps?.length ? { index: to, result, time: 1.25 } : null;
  items[to] = pending ? combined : result;
  if (from >= 0) items[from] = empty();
  useLab.setState({
    items,
    pending,
    selected: to,
    drag: -1,
    hint: "orbit",
  });
  ping();
}
export function add(name: string | string[], to = useLab.getState().selected) {
  const list = typeof name === "string" ? [name] : name;
  if (list.length) transfer(list.map(dose), to);
}
export function pour(to: number, from = useLab.getState().drag) {
  if (useLab.getState().pending) {
    useLab.setState({ drag: -1 });
    return;
  }
  if (from >= 0 && from !== to)
    transfer([useLab.getState().items[from]], to, from);
  else useLab.setState({ selected: to, drag: -1 });
}
export function tick() {
  const { items, heat, selected, pending } = useLab.getState();
  const updated = [...items];
  if (heat && items[selected].ml && items[selected].temp < 100) {
    const m = items[selected];
    updated[selected] = {
      ...m,
      temp: Math.min(100, m.temp + 50 / (4.18 * m.ml)),
    };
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
