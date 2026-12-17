import { reagents, dose } from "@/lib/reactions";
import { add, useLab } from "@/lib/store";
export default function Shelf() {
  const busy = useLab((s) => !!s.pending);
  return (
    <div className="shelf">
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
            {name}
            <span className="text-xs whitespace-nowrap text-neutral-400">
              {m.ml ? "20 mL" : m.amount[name] + " mmol"}
            </span>
          </button>
        );
      })}
    </div>
  );
}
