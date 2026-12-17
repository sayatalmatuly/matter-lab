import { ArrowLeft, RotateCcw, Flame, TriangleAlert } from "lucide-react";
import { useLab, names, reset, pour, tick } from "@/lib/store";
import { ph } from "@/lib/reactions";
import PeriodicTable from "./PeriodicTable";
import { useEffect, useRef } from "react";
import { scenarios } from "@/lib/store";
import Language from "./Language";
import { useText } from "@/lib/locale";
import Shelf from "./Shelf";
export default function Panel() {
  const { selected, items, hint, heat, pending } = useLab();
  const { t, substance, num, lang } = useText();
  const message = pending
    ? t("reacting")
    : typeof hint === "number"
      ? t("instruction") + " " + t(scenarios[hint][3])
      : t(hint);
  const busy = !!pending;
  useEffect(() => {
    if (!heat && !busy) return;
    const timer = setInterval(tick, 100);
    return () => clearInterval(timer);
  }, [heat, busy]);
  const m = items[selected];
  const danger = (pending?.index === selected ? pending.result : m).last
    ?.danger;
  const warning = useRef<HTMLDivElement>(null);
  const report = useRef<HTMLElement>(null);
  useEffect(() => {
    if (m.steps?.length && !danger)
      report.current?.scrollIntoView({ block: "nearest" });
  }, [m.steps, danger]);
  useEffect(() => {
    warning.current?.scrollIntoView({ block: "nearest" });
  }, [danger, selected, busy]);
  return (
    <div className="hud">
      <nav className="flex justify-between items-center">
        <button
          aria-label={t("back")}
          onClick={() => useLab.setState({ active: false })}
        >
          <ArrowLeft />
          <span>{t("back")}</span>
        </button>
        <p>{message}</p>
        <Language />
        <PeriodicTable m={m} />
        <button aria-label={t("reset")} onClick={reset}>
          <RotateCcw />
          <span>{t("reset")}</span>
        </button>
      </nav>
      <aside className="panel">
        <div className="flex gap-1 mb-3">
          {names.map((name, i) => (
            <button
              key={name}
              aria-pressed={selected === i}
              onClick={() => useLab.setState({ selected: i })}
            >
              {t(i === 1 ? "bottle" : "beaker")} {name}
            </button>
          ))}
        </div>
        <section className="flex justify-between">
          <span>
            {m.ml} {t("ml")}
          </span>
          <span>
            pH {m.ml && pending?.index !== selected ? "≈ " + num(ph(m)) : "—"}
          </span>
          <span>{num(m.temp, 1)} °C</span>
        </section>
        <section>
          <button
            className="outlineBtn w-full mb-3"
            aria-pressed={heat}
            onClick={() => useLab.setState({ heat: !heat })}
          >
            <Flame />
            {t("burner")} · {t(heat ? "on" : "off")}
          </button>
          <small>
            {t("contents")} · {t("mmol")}
          </small>
          {Object.keys(m.amount).length ? (
            Object.entries(m.amount).map(([k, v]) => (
              <div className="flex justify-between" key={k}>
                {substance(k)}
                <span>
                  {(+v.toFixed(4)).toLocaleString(lang, {
                    maximumFractionDigits: 4,
                  })}
                </span>
              </div>
            ))
          ) : (
            <p>{t("empty")}</p>
          )}
        </section>
        <section ref={report} aria-live="polite">
          <small>{t("last")}</small>
          {pending?.index === selected ? (
            <p>{t("reacting")}</p>
          ) : m.steps?.length ? (
            <ol className="steps">
              {m.steps.map((s, i) => (
                <li key={i}>
                  <div>{s.equation}</div>
                  <p>
                    {t(s.heat > 0 ? "exo" : "endo")}
                    {s.gas &&
                      " · " +
                        s.gas +
                        " " +
                        t("gas") +
                        " · " +
                        num(s.gasAmount ?? 0) +
                        " " +
                        t("mmol")}
                    {s.solid && " · " + s.solid + " " + t("solid")}
                  </p>
                </li>
              ))}
            </ol>
          ) : (
            <p>
              {t(
                !Object.keys(m.amount).length
                  ? "empty"
                  : !m.ml
                    ? "dry"
                    : Object.keys(m.amount).length === 1 && !m.history?.length
                      ? "none"
                      : "noChange",
              )}
            </p>
          )}
          {danger && (
            <div ref={warning} role="alert" className="warning">
              <strong>
                <TriangleAlert size={18} />
                {t("danger")}
              </strong>
              {t(danger)}
            </div>
          )}
          {m.overall && (
            <div className="mt-2">
              <small>{t("total")}</small>
              <div>{m.overall}</div>
            </div>
          )}
          {!!m.history?.length && (
            <details className="mt-2 cursor-pointer w-full">
              <summary>
                {t("previous")} ({m.history.length})
              </summary>
              <ol className="steps">
                {m.history.map((s, i) => (
                  <li key={i}>{s.equation}</li>
                ))}
              </ol>
            </details>
          )}
        </section>
        {!pending && Object.keys(m.amount).length > 0 && (
          <div className="flex gap-2">
            {names.map(
              (n, i) =>
                i !== selected && (
                  <button
                    className="outlineBtn"
                    key={n}
                    onClick={() => pour(i, selected)}
                  >
                    {t("pour")} {n}
                  </button>
                ),
            )}
          </div>
        )}
      </aside>
      <div>
        <p className="mobileHint text-center text-xs">{message}</p>
        <Shelf />
      </div>
    </div>
  );
}
