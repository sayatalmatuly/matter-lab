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

import Language from "./Language";
import { useText, type Key } from "@/lib/locale";
export default function Menu() {
  const { t } = useText();
  const { sound, high, model } = useLab();
  const [title, set] = useState<Key>("help");
  const dialog = useRef<HTMLDialogElement>(null);
  function open(t: Key) {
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
          <Language />
          <button aria-label={t("help")} onClick={() => open("help")}>
            <BookOpen />
            <span className="hidden sm:inline">{t("help")}</span>
          </button>
          <button aria-label={t("settings")} onClick={() => open("settings")}>
            <Settings2 />
            <span className="hidden sm:inline">{t("settings")}</span>
          </button>
          <button
            aria-label={t("sound")}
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
          {t("simulator")}
        </small>
        <h1>
          {t("chemistry")}
          <br /> {t("lab")}
        </h1>
        <div className="flex gap-3">
          <button className="primary" onClick={start}>
            {t("start")}
            <ArrowRight />
          </button>
          <button className="outlineBtn" onClick={() => open("experiments")}>
            <FlaskConical />
            {t("experiments")}
          </button>
        </div>
      </section>
      <footer>
        <button onClick={() => open("about")}>
          <Info />
          {t("about")}
        </button>
        <div className="flex items-center gap-2">
          <small className="hidden sm:inline">0{model + 1} / 03</small>
          <span className="mx-2 sm:mx-4">
            {[t("flask"), t("round"), t("beaker")][model]}
          </span>
          {[-1, 1].map((i) => (
            <button
              key={i}
              aria-label={t(i < 0 ? "prev" : "next")}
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
          <h2>{t(title)}</h2>
          <button
            aria-label={t("close")}
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        {title === "settings" ? (
          <div className="grid gap-3">
            <button
              className="outlineBtn"
              onClick={() => useLab.setState({ high: !high })}
            >
              {t("quality")} · {t(high ? "high" : "low")}
            </button>
            <button className="outlineBtn" onClick={toggle}>
              {t("sound")} · {t(sound ? "on" : "off")}
            </button>
          </div>
        ) : title === "experiments" ? (
          <div className="grid gap-2">
            {scenarios.map(([name], i) => (
              <button
                key={name}
                className="outlineBtn justify-between!"
                onClick={() => startExperiment(i)}
              >
                {t(name)} <ArrowRight />
              </button>
            ))}
          </div>
        ) : (
          <p>{t(title === "about" ? "aboutText" : "helpText")}</p>
        )}
      </dialog>
    </>
  );
}
