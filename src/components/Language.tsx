import { useLab } from "@/lib/store";
import type { Language } from "@/lib/locale";
export function setLanguage(lang: Language) {
  useLab.setState({ lang });
  document.documentElement.lang = lang;
  document.title =
    "Matter · " +
    {
      ru: "Химическая лаборатория",
      kk: "Химия зертханасы",
      en: "Chemistry Lab",
    }[lang];
  try {
    localStorage.setItem("matter-language", lang);
  } catch {}
}
export function restoreLanguage() {
  let lang = navigator.language.slice(0, 2);
  try {
    lang = localStorage.getItem("matter-language") ?? lang;
  } catch {}
  setLanguage(lang === "ru" || lang === "kk" ? lang : "en");
}
export default function Language() {
  const lang = useLab((s) => s.lang);
  return (
    <div className="language">
      {(["ru", "kk", "en"] as const).map((id) => (
        <button
          key={id}
          lang={id}
          title={{ ru: "Русский", kk: "Қазақша", en: "English" }[id]}
          aria-pressed={lang === id}
          onClick={() => setLanguage(id)}
        >
          {{ ru: "RU", kk: "ҚАЗ", en: "EN" }[id]}
        </button>
      ))}
    </div>
  );
}
