import { useLab } from "./store";
export type Language = "ru" | "kk" | "en";
const labels = {
  addMetal: ["Добавить", "Қосу", "Add"],
  available: [
    "Доступные простые вещества",
    "Қолжетімді жай заттар",
    "Available elements",
  ],
  danger: ["Опасная реакция", "Қауіпті реакция", "Dangerous reaction"],
  alkali: [
    "Возможны воспламенение водорода и брызги едкой щёлочи. Не повторяйте опыт вживую.",
    "Сутек тұтанып, күйдіргіш сілті шашырауы мүмкін. Тәжірибені іс жүзінде қайталамаңыз.",
    "Hydrogen may ignite and caustic solution can splash. Do not attempt this in real life.",
  ],
  hydrogenRisk: [
    "Выделяется легковоспламеняющийся водород.",
    "Оңай тұтанатын сутек бөлінеді.",
    "Highly flammable hydrogen is released.",
  ],
  help: ["Как играть", "Қалай ойнау керек", "How to Play"],
  settings: ["Настройки", "Баптаулар", "Settings"],
  sound: ["Звук", "Дыбыс", "Sound"],
  simulator: [
    "Виртуальный симулятор",
    "Виртуалды симулятор",
    "Virtual simulator",
  ],
  chemistry: ["Химическая", "Химия", "Chemistry"],
  lab: ["лаборатория", "зертханасы", "Lab"],
  start: ["Начать", "Бастау", "Start Lab"],
  experiments: ["Опыты", "Тәжірибелер", "Experiments"],
  about: ["О проекте", "Жоба туралы", "About"],
  aboutText: [
    "Matter — виртуальная лаборатория. Расчёты приближённые. Модель учитывает температуру воды и гидролиз некоторых солей, но не все равновесия в смеси.",
    "Matter — виртуалды зертхана. Есептеулер жуық мәндер береді. Модель су температурасын және кейбір тұздардың гидролизін ескереді. Қоспадағы барлық тепе-теңдіктер қамтылмаған.",
    "Matter is a virtual laboratory. Estimates account for water temperature and hydrolysis of selected salts. Some equilibria are omitted.",
  ],
  helpText: [
    "Выберите сосуд и нажмите на реагент. Кнопка «Смешать» позволяет добавить несколько веществ одновременно. Прокрутите полку вбок, чтобы увидеть все вещества. Перетащите сосуд на другой, чтобы перелить всё содержимое. Для поворота камеры тяните фон, для приближения используйте колёсико.",
    "Ыдысты таңдап, реагентті басыңыз. Бірнеше затты бірге қосу үшін «Араластыру» батырмасын басыңыз. Барлық заттарды көру үшін сөрені көлденең жылжытыңыз. Ішіндегісін толық құю үшін ыдысты екіншісіне сүйреңіз. Көріністі бұру үшін фонды сүйреңіз, жақындату үшін тінтуір дөңгелегін айналдырыңыз.",
    "Select a vessel, then click a reagent. Use Mix to add several together. Scroll the shelf sideways for more. Drag one vessel onto another to pour everything. Drag the background to orbit and scroll to zoom.",
  ],
  flask: ["Колба Эрленмейера", "Эрленмейер колбасы", "Erlenmeyer flask"],
  round: ["Круглодонная колба", "Түбі дөңгелек колба", "Round-bottom flask"],
  beaker: ["Стакан", "Стақан", "Beaker"],
  bottle: ["Колба", "Колба", "Flask"],
  prev: ["Предыдущий сосуд", "Алдыңғы ыдыс", "Previous vessel"],
  next: ["Следующий сосуд", "Келесі ыдыс", "Next vessel"],
  close: ["Закрыть", "Жабу", "Close"],
  quality: ["Качество", "Сапа", "Quality"],
  high: ["Высокое", "Жоғары", "High"],
  low: ["Низкое", "Төмен", "Low"],
  on: ["Вкл.", "Қосулы", "On"],
  off: ["Выкл.", "Өшірулі", "Off"],
  back: ["В меню", "Мәзір", "Back to Menu"],
  reset: ["Сброс", "Қалпына келтіру", "Reset"],
  reacting: ["Идёт реакция…", "Реакция жүріп жатыр…", "Reacting…"],
  burner: ["Горелка", "Жанарғы", "Burner"],
  contents: ["Состав", "Құрамы", "Contents"],
  empty: ["Сосуд пуст", "Ыдыс бос", "Empty vessel"],
  last: ["Этапы реакции", "Реакция кезеңдері", "Reaction steps"],
  batch: ["Смешать", "Араластыру", "Mix"],
  batchIntro: [
    "Выберите вещества для одновременного добавления в сосуд",
    "Бір уақытта қосылатын заттарды таңдаңыз. Ыдыс",
    "Choose substances to add together to vessel",
  ],
  example: [
    "Пример с тремя веществами",
    "Үш заттан тұратын мысал",
    "Try three substances",
  ],
  total: ["Суммарное уравнение", "Жалпы теңдеу", "Overall equation"],
  previous: ["Ранее в смеси", "Алдыңғы реакциялар", "Earlier reactions"],
  noChange: [
    "Модель не нашла новой реакции в этих условиях.",
    "Модель осы жағдайда жаңа реакция таппады.",
    "The model found no new reaction under these conditions.",
  ],
  dry: [
    "Сухая смесь. Модель рассчитывает реакции в водном растворе.",
    "Құрғақ қоспа. Модель сулы ерітіндідегі реакцияларды есептейді.",
    "Dry mixture. The model simulates aqueous reactions.",
  ],
  reference: [
    "Элемент доступен только для справки.",
    "Элемент тек анықтама үшін берілген.",
    "This element is for reference only.",
  ],
  related: ["Вещества на полке", "Сөредегі заттар", "On the shelf"],
  none: ["Реакций пока нет", "Әзірге реакция жоқ", "No reaction yet"],
  exo: ["Выделение теплоты", "Жылу бөлінеді", "Exothermic"],
  endo: ["Поглощение теплоты", "Жылу сіңіріледі", "Endothermic"],
  gas: ["газ", "газ", "gas"],
  solid: ["твёрдое вещество", "қатты зат", "solid"],
  pour: ["Перелить в", "Құю →", "Pour into"],
  ml: ["мл", "мл", "mL"],
  mmol: ["ммоль", "ммоль", "mmol"],
  Phenolphthalein: ["Фенолфталеин", "Фенолфталеин", "Phenolphthalein"],
  Litmus: ["Лакмус", "Лакмус", "Litmus"],
  table: ["Таблица Менделеева", "Периодтық кесте", "Periodic table"],
  present: [
    "Фиолетовым отмечены элементы в выбранном сосуде.",
    "Таңдалған ыдыстағы элементтер күлгін түспен белгіленген.",
    "Violet marks elements in the selected vessel.",
  ],
  group: ["Группа", "Топ", "Group"],
  period: ["Период", "Период", "Period"],
  metal: ["Металл", "Металл", "Metal"],
  nonmetal: ["Неметалл", "Бейметалл", "Non-metal"],
  metalloid: ["Металлоид", "Жартылай металл", "Metalloid"],
  predicted: [
    "Возможны прогнозные значения",
    "Болжамды мәндер болуы мүмкін",
    "May include predicted values",
  ],
  states: ["Степени окисления", "Тотығу дәрежелері", "Oxidation states"],
  noMass: [
    "Нет стандартной атомной массы",
    "Стандартты атомдық массасы жоқ",
    "No standard atomic weight",
  ],
  lanthanide: ["Лантаноиды", "Лантаноидтар", "Lanthanides"],
  actinide: ["Актиноиды", "Актиноидтар", "Actinides"],
  select: [
    "Выберите сосуд и реагент. Перетащите сосуд, чтобы перелить содержимое.",
    "Ыдыс пен реагентті таңдаңыз. Құю үшін ыдысты сүйреңіз.",
    "Choose a vessel and a reagent. Drag between vessels to pour.",
  ],
  capacity: [
    "Предел 120 мл. Выберите другой сосуд.",
    "Шегі 120 мл. Басқа ыдысты таңдаңыз.",
    "Capacity is 120 mL. Choose another vessel.",
  ],
  orbit: [
    "Тяните фон для поворота, прокручивайте для масштаба.",
    "Бұру үшін фонды сүйреңіз, масштабты дөңгелекпен өзгертіңіз.",
    "Drag the background to orbit. Scroll to zoom.",
  ],
  instruction: [
    "Перенесите содержимое B в A.",
    "B ыдысының ішіндегісін A ыдысына құйыңыз.",
    "Transfer B into A.",
  ],
  neutral: ["Нейтрализация", "Бейтараптану", "Neutralization"],
  silver: ["Хлорид серебра", "Күміс хлориді", "Silver chloride"],
  blue: ["Гидроксид меди(II)", "Мыс(II) гидроксиді", "Copper(II) hydroxide"],
  hydrogen: ["Выделение водорода", "Сутектің бөлінуі", "Hydrogen bubbles"],
  displacement: ["Вытеснение меди", "Мысты ығыстыру", "Copper displacement"],
  bromide: ["Бромид серебра", "Күміс бромиді", "Silver bromide"],
  carbonate: [
    "Выделение углекислого газа",
    "Көмірқышқыл газының бөлінуі",
    "Carbon dioxide evolution",
  ],
  oxide: [
    "Растворение оксида меди(II)",
    "Мыс(II) оксидінің еруі",
    "Dissolving copper(II) oxide",
  ],
  iron: ["Гидроксид железа(II)", "Темір(II) гидроксиді", "Iron(II) hydroxide"],
  coating: [
    "Осаждение серебра на меди",
    "Мыстың бетіне күмістің тұнуы",
    "Silver deposition on copper",
  ],
  fade: [
    "Следите за розовой окраской.",
    "Қызғылт түстің өзгеруін бақылаңыз.",
    "Watch the pink color fade.",
  ],
  white: [
    "Найдите белый осадок.",
    "Ақ тұнбаны табыңыз.",
    "Look for a white precipitate.",
  ],
  precipitate: [
    "Обратите внимание на цвет осадка.",
    "Тұнбаның түсіне назар аударыңыз.",
    "Observe the precipitate color.",
  ],
  bubbles: [
    "Наблюдайте за пузырьками газа.",
    "Газ көпіршіктерін бақылаңыз.",
    "Watch for gas bubbles.",
  ],
  deposit: [
    "Наблюдайте за выделением металла.",
    "Металдың бөлінуін бақылаңыз.",
    "Watch the metal deposit form.",
  ],
  dissolve: [
    "Проследите за изменением цвета раствора.",
    "Ерітінді түсінің өзгеруін бақылаңыз.",
    "Watch the solution change color.",
  ],
} as const;
export type Key = keyof typeof labels;
export function useText() {
  const lang = useLab((s) => s.lang);
  const index = { ru: 0, kk: 1, en: 2 }[lang];
  const t = (key: Key) => labels[key][index];
  const substance = (s: string) =>
    s === "Litmus" || s === "Phenolphthalein" ? t(s) : s;
  const num = (value: number, digits = 2) =>
    value.toLocaleString(lang, {
      maximumFractionDigits: digits,
      minimumFractionDigits: digits,
    });
  return { lang, t, substance, num };
}
