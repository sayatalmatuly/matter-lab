import { useText } from "@/lib/locale";
import { reagents, dose } from "@/lib/reactions";
import { add, useLab } from "@/lib/store";
export default function Shelf() {
  const { t, lang, substance } = useText();
  const busy = useLab((s) => !!s.pending);
  return (
    <div
      className="shelf"
      onWheel={(e) => {
        if (!e.deltaX) e.currentTarget.scrollLeft += e.deltaY;
      }}
    >
      {reagents.map((name) => {
        const m = dose(name);
        return (
          <button
            className="outlineBtn flex-col gap-1! px-2!"
            key={name}
            disabled={busy}
            draggable={!busy}
            onDragStart={(e) => e.dataTransfer.setData("text/plain", name)}
            onClick={() => add(name)}
          >
            {substance(name)}
            <span className="text-xs whitespace-nowrap text-neutral-400">
              {m.ml
                ? "20 " + t("ml")
                : m.amount[name].toLocaleString(lang) + " " + t("mmol")}
            </span>
          </button>
        );
      })}
    </div>
  );
}
