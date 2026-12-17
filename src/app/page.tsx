"use client";
import { useEffect } from "react";
import { restoreLanguage } from "@/components/Language";
import dynamic from "next/dynamic";
import Panel from "@/components/Panel";
import Menu from "@/components/Menu";
import { useLab } from "@/lib/store";
const Scene = dynamic(() => import("@/components/Scene"), { ssr: false });
export default function Home() {
  useEffect(restoreLanguage, []);
  const active = useLab((s) => s.active);
  return (
    <main key={String(active)} className="home">
      <div className={active ? "stage" : "art"}>
        <Scene />
      </div>
      {active ? <Panel /> : <Menu />}
    </main>
  );
}
