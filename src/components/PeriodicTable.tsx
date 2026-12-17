import { useRef, useState } from "react";
import { X, Grid3x3 } from "lucide-react";
import { elements } from "@/lib/elements";
import { atoms } from "@/lib/ions";
import type { Mixture } from "@/lib/reactions";

export default function PeriodicTable({ m }: { m: Mixture }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [el, set] = useState(elements[0]);
  const present = new Set(
    Object.keys(m.amount).flatMap((f) =>
      Object.keys(atoms(f === "Phenolphthalein" || f === "Litmus" ? "CHO" : f)),
    ),
  );
  if (m.ml) {
    present.add("H");
    present.add("O");
  }
  return (
    <>
      <button className="outlineBtn" onClick={() => ref.current?.showModal()}>
        <Grid3x3 />
        Periodic table
      </button>
      <dialog
        ref={ref}
        style={{ width: "min(620px,96vw)", pointerEvents: "auto" }}
      >
        <div className="flex justify-between">
          <h2>Periodic table</h2>
          <button aria-label="Close" onClick={() => ref.current?.close()}>
            <X />
          </button>
        </div>
        <p>Violet marks elements in the selected vessel.</p>
        <div
          className="grid gap-1 my-5"
          style={{ gridTemplateColumns: "repeat(9,1fr)" }}
        >
          {elements.map((e) => (
            <button
              key={e.symbol}
              style={{
                gridRow: e.period,
                gridColumn: e.group > 2 ? e.group - 8 : e.group,
                padding: "8px 0",
              }}
              className="outlineBtn"
              aria-pressed={present.has(e.symbol)}
              onClick={() => set(e)}
            >
              {e.symbol}
            </button>
          ))}
        </div>
        <h2>
          {el.number} · {el.name}
        </h2>
        <p>
          {el.mass} u · Group {el.group} · {el.metal ? "Metal" : "Non-metal"}
        </p>
        <p>
          Oxidation states{" "}
          {el.states.map((n) => (n > 0 ? "+" + n : n)).join(", ")}
        </p>
      </dialog>
    </>
  );
}
