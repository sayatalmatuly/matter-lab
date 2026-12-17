import {
  ArrowRight,
  Atom,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Info,
  Settings2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import { useLab, ping, startExperiment, scenarios } from "@/lib/store";

export default function Menu() {
  const { sound, high, model } = useLab();
  const [title, set] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  function open(t: string) {
    set(t);
    dialog.current?.showModal();
  }
  function toggle() {
    useLab.setState({ sound: !sound });
    ping();
  }
  function start() {
    ping();
    useLab.setState({ active: true });
  }
  return (
    <>
      <header>
        <div className="flex items-center gap-2 text-2xl tracking-tight">
          <Atom size={36} color="var(--accent)" />
          Matter
        </div>
        <nav className="flex items-center sm:gap-3">
          <button onClick={() => open("How to Play")}>
            <BookOpen />
            How to Play
          </button>
          <button aria-label="Settings" onClick={() => open("Settings")}>
            <Settings2 />
            <span className="hidden sm:inline">Settings</span>
          </button>
          <button
            aria-label="Toggle sound"
            className="outlineBtn"
            onClick={toggle}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
        </nav>
      </header>
      <section className="hero">
        <small className="inline-flex items-center gap-3">
          <span className="w-8 h-px bg-[var(--accent)]" />
          Virtual simulator
        </small>
        <h1>
          Chemistry
          <br /> Lab
        </h1>
        <div className="flex gap-3">
          <button className="primary" onClick={start}>
            Start Lab
            <ArrowRight />
          </button>
          <button className="outlineBtn" onClick={() => open("Experiments")}>
            <FlaskConical />
            Experiments
          </button>
        </div>
      </section>
      <footer>
        <button onClick={() => open("About")}>
          <Info />
          About
        </button>
        <div className="flex items-center gap-2">
          <small className="hidden sm:inline">0{model + 1} / 03</small>
          <span className="mx-2 sm:mx-4">
            {["Erlenmeyer flask", "Round-bottom flask", "Beaker"][model]}
          </span>
          {[-1, 1].map((i) => (
            <button
              key={i}
              aria-label={i < 0 ? "Previous vessel" : "Next vessel"}
              className="outlineBtn"
              onClick={() => useLab.setState({ model: (model + i + 3) % 3 })}
            >
              {i < 0 ? <ChevronLeft /> : <ChevronRight />}
            </button>
          ))}
        </div>
      </footer>
      <dialog ref={dialog}>
        <div className="flex items-center justify-between mb-5">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        {title === "Settings" ? (
          <div className="grid gap-3">
            <button
              className="outlineBtn"
              onClick={() => useLab.setState({ high: !high })}
            >
              Quality · {high ? "High" : "Low"}
            </button>
            <button className="outlineBtn" onClick={toggle}>
              Sound · {sound ? "On" : "Off"}
            </button>
          </div>
        ) : title === "Experiments" ? (
          <div className="grid gap-2">
            {scenarios.map(([name], i) => (
              <button
                key={name}
                className="outlineBtn justify-between!"
                onClick={() => startExperiment(i)}
              >
                {name} <ArrowRight />
              </button>
            ))}
          </div>
        ) : (
          <p>
            {title === "About"
              ? "Matter is a virtual chemistry lab for exploring reactions. Results are simplified classroom models."
              : "Select a vessel and choose a reagent. Drag one vessel onto another to pour. Drag the background to orbit and scroll to zoom."}
          </p>
        )}
      </dialog>
    </>
  );
}
