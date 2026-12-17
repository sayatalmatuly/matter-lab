import { useRef, useState } from "react";
import { FlaskConical, X } from "lucide-react";
import { useText } from "@/lib/locale";
import { reagents, dose } from "@/lib/reactions";
import { add, names, useLab } from "@/lib/store";

export default function Shelf() {
  const { t, lang, substance } = useText();
  const busy = useLab((s) => !!s.pending);
  const selected = useLab((s) => s.selected);
  const ml = useLab((s) => s.items[s.selected].ml);
  const ref = useRef<HTMLDialogElement>(null);
  const [batch, setBatch] = useState<string[]>([]);
  const total = batch.reduce((v, s) => v + dose(s).ml, ml);
  function choices(picking: boolean) {
    return reagents.map((name) => {
      const m = dose(name),
        included = batch.includes(name);
      return (
        <button
          className="outlineBtn flex-col gap-1! px-2!"
          key={name}
          disabled={busy}
          aria-pressed={picking ? included : undefined}
          draggable={!picking && !busy}
          onDragStart={(e) => e.dataTransfer.setData("text/plain", name)}
          onClick={() =>
            picking
              ? setBatch(
                  included ? batch.filter((s) => s !== name) : [...batch, name],
                )
              : add(name)
          }
        >
          {substance(name)}
          <span className="text-xs whitespace-nowrap">
            {m.ml
              ? "20 " + t("ml")
              : m.amount[name].toLocaleString(lang) + " " + t("mmol")}
          </span>
        </button>
      );
    });
  }
  return (
    <div className="flex gap-2">
      <button
        className="primary flex-col"
        disabled={busy}
        onClick={() => {
          setBatch([]);
          ref.current?.showModal();
        }}
      >
        <FlaskConical />
        {t("batch")}
      </button>
      <div
        className="shelf min-w-0"
        onWheel={(e) => {
          if (!e.deltaX) e.currentTarget.scrollLeft += e.deltaY;
        }}
      >
        {choices(false)}
      </div>
      <dialog ref={ref} className="batch" aria-label={t("batch")}>
        <div className="flex justify-between items-center">
          <h2>{t("batch")}</h2>
          <button aria-label={t("close")} onClick={() => ref.current?.close()}>
            <X />
          </button>
        </div>
        <p>
          {t("batchIntro")} {names[selected]}.
        </p>
        {batch.length > 0 && (
          <div
            className="text-sm truncate"
            title={batch.map(substance).join(" + ")}
          >
            {batch.map(substance).join(" + ")}
          </div>
        )}
        <div className="batchGrid">{choices(true)}</div>
        <div className="flex flex-wrap gap-2 items-center">
          <button
            className="outlineBtn"
            onClick={() => setBatch(["NaHCO3", "NaOH", "CaCl2"])}
          >
            {t("example")}
          </button>
          <span className="ml-auto">
            {total} / 120 {t("ml")}
          </span>
          <button
            className="primary"
            disabled={busy || !batch.length || total > 120}
            onClick={() => {
              add(batch);
              ref.current?.close();
            }}
          >
            {t("batch")} ({batch.length})
          </button>
        </div>
        {total > 120 && <p role="alert">{t("capacity")}</p>}
      </dialog>
    </div>
  );
}
