import { useRef, useState } from "react";
import { X, Grid3x3 } from "lucide-react";
import { elements, type ElementData } from "@/lib/elements";
import { atoms } from "@/lib/ions";
import { useText } from "@/lib/locale";
import type { Mixture } from "@/lib/reactions";

export default function PeriodicTable({ m }: { m: Mixture }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [el, set] = useState(elements[0]);
  const { t, lang } = useText();
  const name = (e: ElementData) => (lang === "en" ? e.name : e[lang]);
  const present = new Set(
    Object.keys(m.amount).flatMap((f) =>
      Object.keys(
        atoms(
          f === "Phenolphthalein" ? "C20H12O4" : f === "Litmus" ? "CHNO" : f,
        ),
      ),
    ),
  );
  if (m.ml) {
    present.add("H");
    present.add("O");
  }
  return (
    <>
      <button
        className="outlineBtn"
        aria-label={t("table")}
        onClick={() => ref.current?.showModal()}
      >
        <Grid3x3 />
        <span>{t("table")}</span>
      </button>
      <dialog ref={ref} className="periodic" aria-label={t("table")}>
        <div className="flex items-center justify-between">
          <h2>{t("table")}</h2>
          <button aria-label={t("close")} onClick={() => ref.current?.close()}>
            <X />
          </button>
        </div>
        <p>{t("present")}</p>
        <div className="overflow-auto my-4">
          <div className="elementGrid">
            {elements.map((e) => (
              <button
                key={e.symbol}
                style={{ gridRow: e.row, gridColumn: e.column }}
                className="outlineBtn"
                title={name(e)}
                aria-label={name(e)}
                aria-pressed={present.has(e.symbol)}
                aria-current={el === e}
                onClick={() => set(e)}
              >
                <span>{e.number}</span>
                {e.symbol}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-x-4 items-baseline">
          <h2>
            {el.number} · {name(el)} ({el.symbol})
          </h2>
          <p>
            {el.mass === null
              ? t("noMass")
              : el.mass.toLocaleString(lang, { maximumFractionDigits: 6 }) +
                " u"}
          </p>
        </div>
        <p>
          {t("period")} {el.period} ·{" "}
          {el.group
            ? t("group") + " " + el.group
            : t(el.period === 6 ? "lanthanide" : "actinide")}{" "}
          ·{" "}
          {t(
            el.metal
              ? "metal"
              : el.block === "Metalloid"
                ? "metalloid"
                : "nonmetal",
          )}
        </p>
        <p>
          {t("states")}{" "}
          {el.states.map((n) => (n > 0 ? "+" + n : n)).join(", ") || "—"}
          {el.number >= 104 && " · " + t("predicted")}
        </p>
      </dialog>
    </>
  );
}
