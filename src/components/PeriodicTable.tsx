import { useRef, useState } from "react";
import { X, Grid3x3 } from "lucide-react";
import { elements, type ElementData } from "@/lib/elements";
import { atoms } from "@/lib/ions";
import { useText } from "@/lib/locale";
import { add, useLab } from "@/lib/store";
import { metals, reagents, dose, type Mixture } from "@/lib/reactions";

export default function PeriodicTable({ m }: { m: Mixture }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [el, set] = useState(elements[10]);
  const busy = useLab((s) => !!s.pending);
  const { t, lang } = useText();
  const name = (e: ElementData) => (lang === "en" ? e.name : e[lang]);
  const related = reagents.filter(
    (s) =>
      s !== "Litmus" &&
      s !== "Phenolphthalein" &&
      s !== el.symbol &&
      atoms(s)[el.symbol],
  );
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
        <div className="flex flex-wrap gap-2 items-center mt-3">
          <small>{t("available")}</small>
          {metals.map((s) => (
            <button
              key={s}
              className="outlineBtn"
              aria-pressed={el.symbol === s}
              onClick={() => set(elements.find((e) => e.symbol === s)!)}
            >
              {s}
            </button>
          ))}
        </div>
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
          {metals.includes(el.symbol) && (
            <button
              disabled={busy}
              className="primary"
              onClick={() => {
                add(el.symbol);
                ref.current?.close();
              }}
            >
              {t("addMetal")} {el.symbol}
            </button>
          )}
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
        {related.length ? (
          <div className="mt-3 flex gap-2 flex-wrap items-center">
            <small>{t("related")}</small>
            {related.map((s) => (
              <button
                key={s}
                disabled={busy || dose(s).ml + m.ml > 120}
                className="outlineBtn"
                aria-label={t("addMetal") + " " + s}
                onClick={() => {
                  add(s);
                  ref.current?.close();
                }}
              >
                {s}
              </button>
            ))}
          </div>
        ) : (
          !metals.includes(el.symbol) && <p>{t("reference")}</p>
        )}
      </dialog>
    </>
  );
}
