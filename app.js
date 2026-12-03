/* Monster Code — browser version.
   The game logic is the original Python package running in Pyodide (see pysrc.js / monster/webapi.py).
   This file only draws screens and passes the player's input to Python. Progress lives in localStorage. */
"use strict";

const SAVE_KEY = "monster-code-save-v1";
const $ = (s, el = document) => el.querySelector(s);
const main = $("#main");
let W = null;          // the Python module monster.webapi
let lang = "en";
let ov = null;         // last overview
let timerRAF = 0;

// ───────────────────────── interface strings ─────────────────────────
const T = {
  en: {
    loadingPy: "Loading Python into your browser… (first visit: about 10 MB)", loadingGame: "Loading the game…",
    loadFail: "Could not load Python. Check your internet connection and reload the page.",
    home: "Home", training: "Training", boss: "Boss fight", rust: "Remove rust", cards: "Technique cards",
    atlas: "Pattern atlas", settings: "Settings", overall: "Overall rank", stagesCleared: "stages cleared",
    solved: "tasks solved", accuracy: "accuracy", continue: "Continue", startTraining: "Start training",
    continueHint: "Your unfinished task is waiting:", stage: "Stage", locked: n => `Locked — beat the boss of stage ${n}`,
    st_open: "open", st_ready: "boss ready", st_cleared: "cleared", st_locked: "locked",
    mixed: "Mixed training", stageCard: "Stage card", card: "Technique card", giveUp: "Give up", answer: "Answer",
    next: "Next task", menu: "Menu", back: "Back", backTo: "← Back", correct: "Correct", correctSlow: "Correct, but slow",
    wrong: "Wrong", gaveUp: "Gave up", correctAnswer: "Correct answer:", limit: "limit", noLimit: "no time limit",
    sec: "s", last10: "last 10", runTests: "Run tests", checking: "Checking…",
    testsPassed: (p, n) => `Tests passed: ${p} of ${n}`, attempt: (a, b) => `Attempt ${a} of ${b}`,
    inputLabel: "Input — when checking, other values are put here", yourCode: "Your code",
    expected: "expected:", got: "got:", error: "error:", test: "test:", solutionCmp: "Reference solution to compare",
    allPassed: "All tests passed!", notAccepted: "Not accepted", explanation: "Explanation",
    answerPh: "Your answer", typeChar: "type the character itself",
    keyHint: "Enter — answer", codeHint: "Ctrl+Enter — run tests · Tab — indent",
    bossTitle: "Boss of stage", bossIntro: "8 quick timed tasks: you need 7 correct and to stay within the total time limit. Then the final: write code (stages 1–2 have a big task instead). Lost? Try again right away.",
    fight: "Fight", defeated: "defeated", needB: "every skill needs rank B; missing:", bossCorrect: "correct",
    bossTime: "time", bossFinal: "FINAL", bossWon: "BOSS DEFEATED", bossLost: "THE BOSS STOOD FIRM",
    bossFinalLost: "The final was not taken. You can start the fight again any time.",
    bossReplace: n => `You have an unfinished boss fight for stage ${n}. Start a new one instead?`,
    toBoss: "Back to bosses", rustEmpty: (a, b) => `No rust — all skills are fresh. A skill starts rusting after ${a} days without training and is fully rusted after ${b}.`,
    rustIntro: "To remove the rust from a skill: 4 correct out of 5 tasks. Rust never lowers the rank.", rustStart: "Start removing rust",
    rustDone: "All the rust is gone!", rusting: "rusting", rusted: "rusted",
    cardsIntro: "Short explanations with the main pattern of each skill. They open before a new skill and from any task.",
    atlasIntro: "Column — main part of the pattern, row — secondary part. ● — the pattern has skills or stages.",
    why: "Why this one:", mainPattern: "Main pattern", stageLocked: n => `stage ${n} is still locked`, noSkills: "No skill has this as its main pattern.",
    language: "Language", rust1: "A skill starts rusting after (days)", rust2: "A skill is fully rusted after (days)",
    save: "Save", saved: "Saved", progress: "Progress", exportBtn: "Download progress", importBtn: "Load progress from file",
    importOk: "Progress loaded.", importBad: "This file is not a Monster Code save.",
    resetTitle: "Reset all progress", resetWord: "reset", resetHint: w => `Type «${w}» to confirm`, resetBtn: "Erase progress",
    resetDone: "Progress reset.", storageNote: "Progress is saved in this browser only. Download it to move it to another device.",
    welcomeTitle: "Drill the basics until they're automatic.",
    welcomeBullets: [
      "10 stages: from bits to graphs. Each one opens when you beat the boss of the previous one.",
      "Every skill has its own rank: F → E → D → C → B → A → S → … → XXX+, then stars ★.",
      "The rank is decided by your last 10 tasks: 9+ correct within the time limit — up, 6 or fewer — down. From rank C a timer appears.",
      "Before a new skill you get a technique card. It is one click away in every task.",
      "Haven't trained a skill for a week — it starts rusting. The rank stays, but the rust has to be removed."],
    welcomeStart: "Start", further: "For more languages, ask Claude.", trailer: "Watch the trailer",
    rank: "rank", tasks: "tasks", empty: "—",
  },
  de: {
    loadingPy: "Python wird in deinen Browser geladen… (erster Besuch: etwa 10 MB)", loadingGame: "Das Spiel wird geladen…",
    loadFail: "Python konnte nicht geladen werden. Prüfe deine Internetverbindung und lade die Seite neu.",
    home: "Start", training: "Training", boss: "Bosskampf", rust: "Rost entfernen", cards: "Technikkarten",
    atlas: "Musteratlas", settings: "Einstellungen", overall: "Gesamtrang", stagesCleared: "Stufen geschafft",
    solved: "Aufgaben gelöst", accuracy: "Genauigkeit", continue: "Fortsetzen", startTraining: "Training starten",
    continueHint: "Deine unfertige Aufgabe wartet:", stage: "Stufe", locked: n => `Gesperrt — besiege den Boss von Stufe ${n}`,
    st_open: "offen", st_ready: "Boss bereit", st_cleared: "geschafft", st_locked: "gesperrt",
    mixed: "Gemischtes Training", stageCard: "Stufenkarte", card: "Technikkarte", giveUp: "Aufgeben", answer: "Antworten",
    next: "Nächste Aufgabe", menu: "Menü", back: "Zurück", backTo: "← Zurück", correct: "Richtig", correctSlow: "Richtig, aber langsam",
    wrong: "Falsch", gaveUp: "Aufgegeben", correctAnswer: "Richtige Antwort:", limit: "Limit", noLimit: "ohne Zeitlimit",
    sec: "s", last10: "letzte 10", runTests: "Tests starten", checking: "Wird geprüft…",
    testsPassed: (p, n) => `Tests bestanden: ${p} von ${n}`, attempt: (a, b) => `Versuch ${a} von ${b}`,
    inputLabel: "Eingabe — beim Prüfen werden hier andere Werte eingesetzt", yourCode: "Dein Code",
    expected: "erwartet:", got: "erhalten:", error: "Fehler:", test: "Test:", solutionCmp: "Musterlösung zum Vergleich",
    allPassed: "Alle Tests bestanden!", notAccepted: "Nicht anerkannt", explanation: "Erklärung",
    answerPh: "Deine Antwort", typeChar: "tippe das Zeichen selbst",
    keyHint: "Enter — antworten", codeHint: "Strg+Enter — Tests starten · Tab — einrücken",
    bossTitle: "Boss der Stufe", bossIntro: "8 schnelle Aufgaben auf Zeit: 7 richtig und das Gesamtlimit einhalten. Dann das Finale: Code schreiben (Stufen 1–2 haben stattdessen eine große Aufgabe). Verloren? Sofort neu versuchen.",
    fight: "Kämpfen", defeated: "besiegt", needB: "alle Fähigkeiten brauchen Rang B; es fehlen:", bossCorrect: "richtig",
    bossTime: "Zeit", bossFinal: "FINALE", bossWon: "BOSS BESIEGT", bossLost: "DER BOSS HAT STANDGEHALTEN",
    bossFinalLost: "Das Finale wurde nicht geschafft. Der Kampf kann jederzeit neu beginnen.",
    bossReplace: n => `Du hast einen unfertigen Bosskampf für Stufe ${n}. Stattdessen einen neuen beginnen?`,
    toBoss: "Zurück zu den Bossen", rustEmpty: (a, b) => `Kein Rost — alle Fähigkeiten sind frisch. Eine Fähigkeit rostet nach ${a} Tagen ohne Training und ist nach ${b} Tagen verrostet.`,
    rustIntro: "Um den Rost zu entfernen: 4 richtige von 5 Aufgaben. Rost senkt den Rang nie.", rustStart: "Rost entfernen",
    rustDone: "Der ganze Rost ist weg!", rusting: "rostet", rusted: "verrostet",
    cardsIntro: "Kurze Erklärungen mit dem Hauptmuster jeder Fähigkeit. Sie öffnen sich vor einer neuen Fähigkeit und in jeder Aufgabe.",
    atlasIntro: "Spalte — Hauptteil des Musters, Zeile — Nebenteil. ● — das Muster hat Fähigkeiten oder Stufen.",
    why: "Warum dieses:", mainPattern: "Hauptmuster", stageLocked: n => `Stufe ${n} ist noch gesperrt`, noSkills: "Keine Fähigkeit hat dies als Hauptmuster.",
    language: "Sprache", rust1: "Eine Fähigkeit beginnt zu rosten nach (Tagen)", rust2: "Eine Fähigkeit ist verrostet nach (Tagen)",
    save: "Speichern", saved: "Gespeichert", progress: "Fortschritt", exportBtn: "Fortschritt herunterladen", importBtn: "Fortschritt aus Datei laden",
    importOk: "Fortschritt geladen.", importBad: "Diese Datei ist kein Monster-Code-Spielstand.",
    resetTitle: "Gesamten Fortschritt zurücksetzen", resetWord: "reset", resetHint: w => `Tippe «${w}» zur Bestätigung`, resetBtn: "Fortschritt löschen",
    resetDone: "Fortschritt zurückgesetzt.", storageNote: "Der Fortschritt wird nur in diesem Browser gespeichert. Lade ihn herunter, um ihn auf ein anderes Gerät zu bringen.",
    welcomeTitle: "Grundlagen trainieren, bis sie automatisch sitzen.",
    welcomeBullets: [
      "10 Stufen: von Bits bis Graphen. Jede öffnet sich, wenn du den Boss der vorigen besiegst.",
      "Jede Fähigkeit hat ihren eigenen Rang: F → E → D → C → B → A → S → … → XXX+, danach Sterne ★.",
      "Den Rang bestimmen die letzten 10 Aufgaben: 9+ richtig im Zeitlimit — hoch, 6 oder weniger — runter. Ab Rang C gibt es einen Timer.",
      "Vor einer neuen Fähigkeit bekommst du eine Technikkarte. In jeder Aufgabe ist sie einen Klick entfernt.",
      "Eine Woche nicht trainiert — die Fähigkeit rostet. Der Rang bleibt, aber der Rost muss weg."],
    welcomeStart: "Los geht's", further: "Für weitere Sprachen frag Claude.", trailer: "Trailer ansehen",
    rank: "Rang", tasks: "Aufgaben", empty: "—",
  },
  ru: {
    loadingPy: "Загружаю Python в браузер… (при первом заходе около 10 МБ)", loadingGame: "Загружаю игру…",
    loadFail: "Не удалось загрузить Python. Проверь подключение к интернету и обнови страницу.",
    home: "Главная", training: "Тренировка", boss: "Бой с боссом", rust: "Счистить ржавчину", cards: "Карточки техник",
    atlas: "Атлас паттернов", settings: "Настройки", overall: "Общий ранг", stagesCleared: "этапов пройдено",
    solved: "задач решено", accuracy: "точность", continue: "Продолжить", startTraining: "Начать тренировку",
    continueHint: "Тебя ждёт незаконченная задача:", stage: "Этап", locked: n => `Закрыт — победи босса этапа ${n}`,
    st_open: "открыт", st_ready: "босс доступен", st_cleared: "пройден", st_locked: "закрыт",
    mixed: "Смешанная тренировка", stageCard: "Карточка этапа", card: "Карточка техники", giveUp: "Сдаться", answer: "Ответить",
    next: "Следующая задача", menu: "Меню", back: "Назад", backTo: "← Назад", correct: "Верно", correctSlow: "Верно, но медленно",
    wrong: "Неверно", gaveUp: "Сдался", correctAnswer: "Правильный ответ:", limit: "лимит", noLimit: "без лимита времени",
    sec: "с", last10: "последние 10", runTests: "Запустить тесты", checking: "Проверяю…",
    testsPassed: (p, n) => `Тестов пройдено: ${p} из ${n}`, attempt: (a, b) => `Попытка ${a} из ${b}`,
    inputLabel: "Входные данные — при проверке сюда подставятся другие значения", yourCode: "Твой код",
    expected: "ожидалось:", got: "получено:", error: "ошибка:", test: "тест:", solutionCmp: "Эталон для сравнения",
    allPassed: "Все тесты пройдены!", notAccepted: "Не засчитано", explanation: "Разбор",
    answerPh: "Твой ответ", typeChar: "введи сам символ",
    keyHint: "Enter — ответить", codeHint: "Ctrl+Enter — запустить тесты · Tab — отступ",
    bossTitle: "Босс этапа", bossIntro: "8 быстрых задач на время: нужно 7 верных и уложиться в общий лимит. Затем финал: написать код (на этапах 1–2 вместо кода большая задача). Проиграл — можно сразу снова.",
    fight: "В бой", defeated: "побеждён", needB: "нужен ранг B у всех навыков; не хватает:", bossCorrect: "верно",
    bossTime: "время", bossFinal: "ФИНАЛ", bossWon: "БОСС ПОВЕРЖЕН", bossLost: "БОСС УСТОЯЛ",
    bossFinalLost: "Финал не взят. Бой можно начать заново в любой момент.",
    bossReplace: n => `У тебя не закончен бой с боссом этапа ${n}. Начать новый вместо него?`,
    toBoss: "К боссам", rustEmpty: (a, b) => `Ржавчины нет — все навыки свежие. Навык ржавеет через ${a} дн. без тренировки и заржавеет через ${b} дн.`,
    rustIntro: "Чтобы снять ржавчину с навыка — 4 верных из 5 задач. Ранг от ржавчины не падает.", rustStart: "Счищать ржавчину",
    rustDone: "Вся ржавчина счищена!", rusting: "ржавеет", rusted: "заржавел",
    cardsIntro: "Короткие объяснения с главным паттерном каждого навыка. Открываются перед новым навыком и из любой задачи.",
    atlasIntro: "Столбец — главная часть паттерна, строка — вторичная. ● — у паттерна есть навыки или этапы.",
    why: "Почему он:", mainPattern: "Главный паттерн", stageLocked: n => `этап ${n} ещё закрыт`, noSkills: "Ни один навык не назначен на этот паттерн главным.",
    language: "Язык", rust1: "Навык начинает ржаветь через (дней)", rust2: "Навык полностью заржавел через (дней)",
    save: "Сохранить", saved: "Сохранено", progress: "Прогресс", exportBtn: "Скачать прогресс", importBtn: "Загрузить прогресс из файла",
    importOk: "Прогресс загружен.", importBad: "Это не файл сохранения «Монстра кода».",
    resetTitle: "Сбросить весь прогресс", resetWord: "сброс", resetHint: w => `Напиши «${w}», чтобы подтвердить`, resetBtn: "Стереть прогресс",
    resetDone: "Прогресс сброшен.", storageNote: "Прогресс хранится только в этом браузере. Скачай его, чтобы перенести на другое устройство.",
    welcomeTitle: "Доводим базу до автоматизма.",
    welcomeBullets: [
      "10 этапов: от битов до графов. Каждый открывается победой над боссом прошлого.",
      "У каждого навыка свой ранг: F → E → D → C → B → A → S → … → XXX+, дальше — звёзды ★.",
      "Ранг решают последние 10 задач: 9+ верных в лимит времени — вверх, 6 и меньше — вниз. С ранга C появляется таймер.",
      "Перед новым навыком — карточка техники. В любой задаче она в одном клике.",
      "Не тренировал навык неделю — он ржавеет. Ранг не теряется, но ржавчину надо счистить."],
    welcomeStart: "Начать", further: "Для дальнейших языков попросите Claude.", trailer: "Смотреть трейлер",
    rank: "ранг", tasks: "задач", empty: "—",
  },
};
const t = (k, ...a) => { const v = T[lang][k] ?? T.en[k]; return typeof v === "function" ? v(...a) : v; };
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ───────────────────────── Python bridge ─────────────────────────
function call(fn, ...args) { return JSON.parse(W[fn](...args)); }
function persist() { try { localStorage.setItem(SAVE_KEY, W.dump()); } catch (e) { /* private mode: play without saving */ } }
function api(fn, ...args) { const r = call(fn, ...args); persist(); return r; }

function setLoad(p, text) {
  const bar = $("#loadbar"); if (bar) bar.style.width = p + "%";
  const tx = $("#loading-text"); if (tx && text) tx.textContent = text;
}

async function boot() {
  try {
    setLoad(15, t("loadingPy"));
    const pyodide = await loadPyodide();
    setLoad(75, t("loadingGame"));
    pyodide.FS.mkdirTree("/home/pyodide/monster");
    for (const [path, code] of Object.entries(window.PYSRC)) pyodide.FS.writeFile("/home/pyodide/" + path, code);
    pyodide.runPython("import sys; sys.path.insert(0, '/home/pyodide')");
    W = pyodide.pyimport("monster.webapi");
    let saved = ""; try { saved = localStorage.getItem(SAVE_KEY) || ""; } catch (e) { saved = ""; }
    ov = api("init", saved);
    lang = ov.lang;
    setLoad(100);
    applyChrome();
    if (!location.hash || !ov.welcomed) location.hash = ov.welcomed ? "#home" : "#welcome";
    route();
  } catch (e) {
    console.error(e);
    setLoad(100, t("loadFail"));
  }
}

// ───────────────────────── small views ─────────────────────────
function lift(hex) {           // the darkest rank colours (X, XX, XXX) get brighter so they read on dark
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (0.3 * r + 0.59 * g + 0.11 * b >= 70) return hex;
  const c = v => Math.min(255, Math.round(v));
  return `rgb(${c(r * 1.9 + 30)},${c(g * 1.6 + 10)},${c(b * 1.6 + 10)})`;
}
function bar(r, lg = false) {
  const rustN = r.rust === 1 ? Math.max(1, Math.floor(r.main / 2)) : r.rust >= 2 ? r.main : 0;
  let s = `<span class="bar${lg ? " lg" : ""}" style="color:${lift(r.color)}" aria-hidden="true">`;
  for (let i = 0; i < r.main; i++) s += `<i${i >= r.main - rustN ? ' class="rust"' : ""}></i>`;
  for (let i = 0; i < r.extra; i++) s += `<i class="x"></i>`;
  return s + "</span>";
}
function rank(r, lg = false, withRust = true) {
  const name = r.name.replace(/ ★\d+$/, "");
  return `<span class="rank" title="${esc(t("rank"))} ${esc(r.name)}">${bar(r, lg)}` +
    `<span class="rank-name${lg ? " lg" : ""}" style="color:${lift(r.color)}">${esc(name)}</span>` +
    (r.stars ? `<span class="stars">★${r.stars}</span>` : "") +
    (withRust && r.rust ? `<span class="chip rust">${r.rust >= 2 ? t("rusted") : t("rusting")}</span>` : "") + `</span>`;
}
function marks(m) {
  const g = { ok: "✔", slow: "◷", bad: "✘" };
  let s = `<span class="marks" aria-label="${esc(t("last10"))}">`;
  for (const x of m) s += `<span class="${x}">${g[x]}</span>`;
  for (let i = m.length; i < 10; i++) s += `<span class="empty">·</span>`;
  return s + "</span>";
}
function statusChip(st) {
  const cls = { cleared: "good", ready: "gold", open: "", locked: "lock" }[st];
  const ico = { cleared: "✔ ", ready: "⚔ ", open: "", locked: "🔒 " }[st];
  return `<span class="chip ${cls}">${ico}${esc(t("st_" + st))}</span>`;
}
function patChip(p) { return `<span class="pat" style="color:${p.color}">${esc(p.label)}</span>`; }
const fmt = x => (Math.round(x * 10) / 10).toFixed(1);

function applyChrome() {
  document.documentElement.lang = lang;
  document.querySelectorAll("#lang button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  $("#settings-btn").title = $("#settings-btn").ariaLabel = t("settings");
  $("#logo").ariaLabel = t("home");
  const o = $("#overall");
  if (ov && ov.welcomed) { o.hidden = false; o.innerHTML = `${esc(t("overall"))} ${rank(ov.overall, false, false)}`; }
  else o.hidden = true;
}
function refresh() { ov = call("overview"); applyChrome(); }

// ───────────────────────── router ─────────────────────────
function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
window.addEventListener("hashchange", route);

function route() {
  if (!W) return;
  cancelAnimationFrame(timerRAF);
  closeModal();
  refresh();
  const [name, arg] = location.hash.slice(1).split("/");
  const views = { welcome: vWelcome, home: vHome, training: vTraining, stage: vStage, task: vTask, boss: vBoss,
                  rust: vRust, cards: vCards, atlas: vAtlas, settings: vSettings };
  if (!ov.welcomed && name !== "welcome") return go("#welcome");
  window.scrollTo(0, 0);
  main.focus({ preventScroll: true });   // first, so a view can move focus to its own field (answer, editor)
  (views[name] || vHome)(arg);
}
function render(html) { main.innerHTML = `<div class="fade-in">${html}</div>`; }
const backBtn = (hash, label) => `<button class="btn ghost back" type="button" data-go="${hash}">${esc(label || t("backTo"))}</button>`;

main.addEventListener("click", e => {
  const el = e.target.closest("[data-go]"); if (el) { go(el.dataset.go); return; }
  const c = e.target.closest("[data-card]"); if (c) { showCard(c.dataset.card); return; }
  const sc = e.target.closest("[data-stagecard]"); if (sc) { showStageCard(sc.dataset.stagecard); return; }
  const pt = e.target.closest("[data-pattern]"); if (pt) { showPattern(pt.dataset.pattern); }
});

// ───────────────────────── screens ─────────────────────────
function vWelcome() {
  render(`
    <section class="stack" style="max-width:680px;margin:0 auto">
      <div class="big-logo">MONSTER CODE</div>
      <div class="row" role="group" aria-label="Language">
        ${["en", "de", "ru"].map(l => `<button class="btn${l === lang ? " primary" : ""}" type="button" data-wl="${l}">${{ en: "English", de: "Deutsch", ru: "Русский" }[l]}</button>`).join("")}
      </div>
      <h1>${esc(t("welcomeTitle"))}</h1>
      <ul class="stack-8" style="padding-left:20px;margin:0">${t("welcomeBullets").map(b => `<li>${esc(b)}</li>`).join("")}</ul>
      <div class="row"><button class="btn primary" type="button" id="w-start">${esc(t("welcomeStart"))}</button></div>
    </section>`);
  main.querySelectorAll("[data-wl]").forEach(b => b.onclick = () => { setLang(b.dataset.wl); });
  $("#w-start").onclick = () => { api("set_welcomed"); go("#home"); };
  $("#w-start").focus();
}

function vHome() {
  const s = ov.stats;
  const acc = s.solved ? Math.round(100 * s.correct / s.solved) + "%" : t("empty");
  const ready = ov.stages.filter(x => x.status === "ready").length;
  render(`
    <section class="panel hero">
      <div>
        <div class="label">${esc(t("overall"))}</div>
        <div style="margin-top:8px">${rank(ov.overall, true, false)}</div>
        <div class="stats">
          <div class="stat"><b>${ov.cleared}/${ov.total}</b><span>${esc(t("stagesCleared"))}</span></div>
          <div class="stat"><b>${s.solved}</b><span>${esc(t("solved"))}</span></div>
          <div class="stat"><b>${acc}</b><span>${esc(t("accuracy"))}</span></div>
        </div>
      </div>
      <div>${ov.current ? "" : `<button class="btn primary" type="button" data-go="#training">${esc(t("startTraining"))}</button>`}</div>
    </section>
    ${ov.current ? `<div class="continue"><div><div class="small muted">${esc(t("continueHint"))}</div><b>${esc(ov.current)}</b></div>
      <button class="btn primary" type="button" data-go="#task" id="cont">${esc(t("continue"))}</button></div>` : ""}
    <div class="tiles">
      ${tile("#training", "▶", t("training"), ov.stages.filter(x => x.status !== "locked").map(x => x.name).slice(-1)[0] || "")}
      ${tile("#boss", "⚔", t("boss"), ready ? `<span class="chip gold">⚔ ${esc(t("st_ready"))}: ${ov.stages.filter(x => x.status === "ready").map(x => x.num).join(", ")}</span>` : "", true)}
      ${tile("#rust", "▓", t("rust"), ov.rusted.length ? `<span class="chip rust">${ov.rusted.length}</span>` : "", true)}
      ${tile("#cards", "?", t("cards"), "")}
      ${tile("#atlas", "▦", t("atlas"), "")}
    </div>
    <p class="muted small section-gap">${esc(t("further"))}</p>`);
  const c = $("#cont"); (c || main.querySelector(".btn.primary"))?.focus();
}
function tile(hash, glyph, title, sub, raw = false) {
  return `<button class="tile" type="button" data-go="${hash}"><h3><span class="glyph" aria-hidden="true">${glyph}</span>${esc(title)}</h3>
    <div class="small muted">${raw ? sub : esc(sub)}</div></button>`;
}

function vTraining() {
  render(`${backBtn("#home")}<h1>${esc(t("training"))}</h1>
    <div class="list section-gap" style="margin-top:24px">${ov.stages.map(s => `
      <button class="item" type="button" ${s.status === "locked" ? "disabled" : `data-go="#stage/${s.num}"`}>
        <span class="num">${s.num}</span>
        <span><b>${esc(s.name)}</b><span class="meta"><span class="small muted">${esc(s.status === "locked" ? t("locked", s.num - 1) : s.desc)}</span></span></span>
        <span class="item-right">${statusChip(s.status)}${s.status === "locked" ? "" : rank(s.rank)}</span>
      </button>`).join("")}</div>
    <p class="muted small section-gap">${esc(t("further"))}</p>`);
}

function vStage(num) {
  const d = call("stage", num);
  const s = d.stage;
  if (s.status === "locked") return go("#training");
  render(`${backBtn("#training")}
    <div class="stack">
      <h1>${esc(t("stage"))} ${s.num} · ${esc(s.name)}</h1>
      <p class="muted">${esc(s.desc)} · <button class="btn ghost" style="min-height:auto;padding:0 4px" type="button" data-pattern="${s.pattern.n}">${patChip(s.pattern)}</button></p>
      <div class="row"><button class="btn primary" type="button" id="mixed">${esc(t("mixed"))}</button>
        <button class="btn" type="button" data-stagecard="${s.num}">${esc(t("stageCard"))}</button></div>
    </div>
    <div class="list" style="margin-top:24px">${d.skills.map((k, i) => `
      <button class="item" type="button" data-skill="${k.id}">
        <span class="num">${i + 1}</span>
        <span><b>${esc(k.name)}</b><span class="meta">${rank(k.rank)} ${marks(k.marks)}</span></span>
        <span class="item-right">${patChip(k.pattern)}</span>
      </button>`).join("")}</div>`);
  $("#mixed").onclick = () => startPractice(d.skills.map(k => k.id), "practice");
  main.querySelectorAll("[data-skill]").forEach(b => b.onclick = () => {
    const k = d.skills.find(x => x.id === b.dataset.skill);
    if (!k.seen) { showCard(k.id, () => { api("mark_seen", k.id); startPractice([k.id], "practice"); }); }
    else startPractice([k.id], "practice");
  });
}

function startPractice(pool, mode) {
  const r = api("start_practice", JSON.stringify(pool), mode);
  if (r && r.done) return vRustDone();
  go("#task");
}

// ───────────────────────── task screen ─────────────────────────
let curTask = null, t0 = 0, answered = false;

function vTask() {
  const v = call("current");
  if (!v) return go("#home");
  curTask = v; answered = false;
  render(taskHTML(v));
  wireTask(v);
}

function taskHeader(v, skillOverride) {
  if (v.mode === "boss") {
    const b = v.boss;
    return `<section class="panel boss-head stack-8" id="thead">
      <div class="task-head"><div><div class="boss-title">⚔ ${esc(t("bossTitle"))} ${b.stage} · ${esc(b.stage_name)}${b.final ? " · " + esc(t("bossFinal")) : ""}</div>
        <div class="small muted mono" style="margin-top:4px">${esc(t("bossCorrect"))}: <b style="color:var(--good)">${b.ok}</b>/${b.total}
        · ${esc(t("bossTime"))}: ${fmt(b.time)} / ${esc(t("limit"))} ${fmt(b.limit)} ${esc(t("sec"))}</div></div>
        ${b.final ? "" : `<div class="pips" aria-hidden="true">${bossPips(b)}</div>`}</div></section>`;
  }
  const k = skillOverride || v.skill;
  return `<section class="panel stack-8" id="thead">
    <div class="task-head"><div><h2>${esc(k.name)}</h2><div class="small muted">${esc(t("stage"))} ${k.stage}</div></div>
      <div class="stack-8" style="justify-items:end">${rank(k.rank)}<span class="small muted">${esc(t("last10"))}: ${marks(k.marks)}</span></div></div></section>`;
}
let bossHistory = [];   // ok/bad marks of the current boss fight (for the pips)
function bossPips(b) {
  let s = "";
  for (let i = 0; i < b.total; i++) s += `<i class="${bossHistory[i] || ""}${i === b.idx ? " now" : ""}"></i>`;
  return s;
}

function taskHTML(v) {
  const lim = v.limit ? `${esc(t("limit"))} ${fmt(v.limit)} ${esc(t("sec"))}` : esc(t("noLimit"));
  const head = taskHeader(v);
  const chips = `<div class="row"><span class="chip">${esc(v.kind_name)}</span>${v.kind === "write" ? "" : `<span class="chip">${lim}</span>`}
     ${v.kind === "write" ? `<span class="chip" id="tries">${esc(t("attempt", v.tries + 1, v.max_tries))}</span>` : `<span style="flex:1"></span><span class="timer" id="timer">0.0 ${esc(t("sec"))}</span>`}</div>
     ${v.limit ? `<div class="timebar"><span id="timebar"></span></div>` : ""}`;
  const back = v.mode === "boss" ? "#boss" : (v.skill ? `#stage/${v.skill.stage}` : "#home");
  let body;
  if (v.kind === "write") {
    const w = v.write;
    body = `<pre class="prompt">${esc(v.prompt)}</pre>
      ${!w.is_func && w.header ? `<div class="stack-8"><div class="label">${esc(t("inputLabel"))}</div><pre class="code-block">${esc(w.header)}</pre></div>` : ""}
      <div class="stack-8"><label class="label" for="editor">${esc(t("yourCode"))}</label>
        <textarea class="editor" id="editor" spellcheck="false" autocapitalize="off" autocomplete="off">${esc(w.code)}</textarea>
        <div class="small muted">${esc(t("codeHint"))}</div></div>
      <div id="fail"></div>
      <div class="row" id="actions"><button class="btn primary" type="button" id="run">${esc(t("runTests"))}</button>
        ${v.skill ? `<button class="btn" type="button" data-card="${v.skill.id}">${esc(t("card"))}</button>` : ""}
        <button class="btn ghost" type="button" id="giveup">${esc(t("giveUp"))}</button>
        <button class="btn ghost" type="button" data-go="${back}">${esc(t("menu"))}</button></div>`;
  } else {
    body = `<pre class="prompt">${esc(v.prompt)}</pre>
      <div id="answer-zone" class="stack-8">
        <div class="answer-row"><input id="answer" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"
          placeholder="${esc(v.check === "char" ? t("typeChar") : t("answerPh"))}" aria-label="${esc(t("answerPh"))}">
          <button class="btn primary" type="button" id="submit">${esc(t("answer"))}</button></div>
        <div class="row small muted"><span>${esc(t("keyHint"))}</span><span style="flex:1"></span>
          ${v.skill ? `<button class="btn ghost" type="button" data-card="${v.skill.id}">${esc(t("card"))}</button>` : ""}
          <button class="btn ghost" type="button" id="giveup">${esc(t("giveUp"))}</button>
          <button class="btn ghost" type="button" data-go="${back}">${esc(t("menu"))}</button></div>
      </div>`;
  }
  return `<div class="stack">${head}${chips}${body}<div id="result"></div></div>`;
}

function startTimer(v) {
  t0 = performance.now();
  const tick = () => {
    if (answered) return;
    const el = (performance.now() - t0) / 1000;
    const tm = $("#timer"); if (tm) tm.textContent = `${fmt(el)} ${t("sec")}`;
    const tb = $("#timebar");
    if (tb && v.limit) { tb.style.width = Math.min(100, 100 * el / v.limit) + "%"; tb.classList.toggle("over", el > v.limit); }
    timerRAF = requestAnimationFrame(tick);
  };
  timerRAF = requestAnimationFrame(tick);
}

function wireTask(v) {
  const gu = $("#giveup");
  if (v.kind === "write") {
    const ed = $("#editor");
    let saveT = 0;
    ed.addEventListener("keydown", e => {
      if (e.key === "Tab") {
        e.preventDefault();
        const a = ed.selectionStart, b = ed.selectionEnd;
        ed.setRangeText("    ", a, b, "end");
      } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); runTests(v); }
    });
    ed.addEventListener("input", () => { clearTimeout(saveT); saveT = setTimeout(() => api("save_code", ed.value), 500); });
    $("#run").onclick = () => runTests(v);
    gu.onclick = () => { answered = true; showResult(api("submit_code", "", true), v); };
    ed.focus();
    return;
  }
  const inp = $("#answer");
  const send = () => {
    if (answered) return;
    const val = inp.value;
    if (!val.trim() && v.check !== "char") { inp.focus(); return; }
    answered = true;
    const el = (performance.now() - t0) / 1000;
    showResult(api("submit", val, el, false), v);
  };
  inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); send(); } });
  $("#submit").onclick = send;
  gu.onclick = () => { if (answered) return; answered = true; showResult(api("submit", "", 0, true), v); };
  startTimer(v);
  inp.focus();
}

function runTests(v) {
  const btn = $("#run"), ed = $("#editor");
  btn.disabled = true; btn.textContent = t("checking");
  setTimeout(() => {            // let the "Checking…" label paint before Python runs
    const r = api("submit_code", ed.value, false);
    btn.disabled = false; btn.textContent = t("runTests");
    if (r.retry) {
      $("#tries").textContent = t("attempt", r.tries + 1, r.max_tries);
      $("#fail").innerHTML = `<div class="result bad"><div class="result-title">✘ ${esc(t("testsPassed", r.passed, r.total))}</div>${failBox(r.fail)}</div>`;
      ed.focus();
      return;
    }
    answered = true;
    showResult(r, v);
  }, 30);
}
function failBox(f) {
  if (!f) return "";
  return `<div class="fail-box" style="margin-top:8px"><div><b>${esc(t("test"))}</b>${esc(f.show)}</div>
    <div><b>${esc(t("expected"))}</b>${esc(f.expected)}</div><div><b>${esc(t("got"))}</b>${esc(f.got)}</div>
    ${f.error ? `<div><b>${esc(t("error"))}</b><span style="color:var(--bad)">${esc(f.error)}</span></div>` : ""}</div>`;
}

function noteHTML(n) {
  if (n.type === "rankup" || n.type === "rankdown") {
    return `<div class="note ${n.type}"><div class="rank-change">${n.type === "rankup" ? "▲" : "▼"} ${esc(n.text)} ${rank(n.old, false, false)} → ${rank(n.new, false, false)}</div></div>`;
  }
  return `<div class="note ${n.type}">${esc(n.text)}</div>`;
}

function showResult(r, v) {
  cancelAnimationFrame(timerRAF);
  const tm = $("#timer"); if (tm && r.time != null) { tm.textContent = `${fmt(r.time)} ${t("sec")}`; tm.classList.add("done"); }
  const zone = $("#answer-zone") || $("#actions");
  if (zone) zone.remove();
  const failEl = $("#fail"); if (failEl) failEl.innerHTML = "";
  if ($("#editor")) $("#editor").readOnly = true;
  if (v.mode === "boss" && r.boss && v.boss && !v.boss.final) bossHistory[v.boss.idx] = r.ok ? "ok" : "bad";

  const tm2 = r.time != null ? ` (${fmt(r.time)} ${t("sec")}${r.limit ? ` / ${t("limit")} ${fmt(r.limit)} ${t("sec")}` : ""})` : "";
  let cls, title;
  if (r.kind === "write") { cls = r.ok ? "ok" : "bad"; title = r.ok ? "✔ " + t("allPassed") : (r.gave_up ? "✘ " + t("gaveUp") : "✘ " + t("notAccepted")); }
  else if (r.ok) { cls = r.slow ? "ok slow" : "ok"; title = "✔ " + (r.slow ? t("correctSlow") : t("correct")) + tm2; }
  else { cls = "bad"; title = r.gave_up ? "✘ " + t("gaveUp") : "✘ " + t("wrong") + tm2; }

  let html = `<div class="result ${cls} stack-8"><div class="result-title">${esc(title)}</div>`;
  if (r.kind !== "write" && !r.ok) html += `<div>${esc(t("correctAnswer"))} <b class="mono" style="color:var(--good)">${esc(r.answer)}</b></div>`;
  if (r.kind === "write" && r.fail) html += failBox(r.fail);
  if (r.kind === "write" && r.solution) html += `<div class="label" style="margin-top:8px">${esc(t("solutionCmp"))}</div><pre class="code-block">${esc(r.solution.split("\n").slice(1).join("\n"))}</pre>`;
  else if (!r.ok && r.explain) html += `<div class="label" style="margin-top:8px">${esc(t("explanation"))}</div><pre class="code-block">${esc(r.explain)}</pre>`;
  html += `</div>`;
  for (const n of r.notes || []) html += noteHTML(n);

  let nextLabel = t("next"), nextAct;
  if (r.boss_over) {
    const won = r.boss_over === "won";
    html += `<div class="panel big-win"><div class="glow${won ? "" : " lost"}">${won ? "★ ★ ★  " + esc(t("bossWon")) + "  ★ ★ ★" : "☠ " + esc(t("bossLost"))}</div>
      <p style="margin-top:16px">${esc(r.boss_over === "final_lost" ? t("bossFinalLost") : (r.boss_text || ""))}</p></div>`;
    bossHistory = [];
    nextLabel = won ? t("home") : t("toBoss");
    nextAct = () => go(won ? "#home" : "#boss");
  } else if (v.mode === "boss") {
    nextAct = () => vTask();
  } else {
    nextAct = () => {
      const n = api("next_practice", JSON.stringify(r.pool || v.pool || []), r.mode || v.mode);
      if (n && n.done) return vRustDone();
      vTask();
    };
  }
  html += `<div class="row"><button class="btn primary" type="button" id="next">${esc(nextLabel)}</button>
    <button class="btn ghost" type="button" data-go="#home">${esc(t("menu"))}</button></div>`;
  $("#result").innerHTML = html;
  if (r.skill && $("#thead")) $("#thead").outerHTML = taskHeader(v, r.skill);
  if (r.boss && v.mode === "boss" && $("#thead") && !r.boss_over) $("#thead").outerHTML = taskHeader({ mode: "boss", boss: r.boss });
  refresh();
  const nb = $("#next");
  nb.onclick = nextAct;
  nb.focus({ preventScroll: true });
  $("#result").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function vRustDone() {
  render(`<section class="panel big-win"><div class="glow">✦ ${esc(t("rustDone"))}</div>
    <div class="row" style="justify-content:center;margin-top:24px"><button class="btn primary" type="button" data-go="#home">${esc(t("home"))}</button></div></section>`);
}

// ───────────────────────── boss, rust, cards, atlas, settings ─────────────────────────
function vBoss() {
  const rows = ov.stages.filter(s => s.status !== "locked").map(s => {
    if (s.status === "cleared") return `<div class="item" style="cursor:default"><span class="num">${s.num}</span><span><b>${esc(s.name)}</b></span><span class="item-right">${statusChip("cleared")}</span></div>`;
    if (s.status === "ready") return `<div class="item" style="cursor:default"><span class="num">${s.num}</span><span><b>${esc(s.name)}</b><span class="meta">${statusChip("ready")}</span></span>
      <span class="item-right"><button class="btn primary" type="button" data-fight="${s.num}">⚔ ${esc(t("fight"))}</button></span></div>`;
    const weak = call("stage", s.num).skills.filter(k => k.rank.idx < 4).map(k => k.name);
    return `<div class="item" style="cursor:default"><span class="num">${s.num}</span><span><b>${esc(s.name)}</b>
      <span class="meta small muted">${esc(t("needB"))} ${esc(weak.join(", "))}</span></span><span class="item-right">${rank(s.rank)}</span></div>`;
  }).join("");
  render(`${backBtn("#home")}<h1>${esc(t("boss"))}</h1><p class="muted" style="margin-top:8px;max-width:680px">${esc(t("bossIntro"))}</p>
    <div class="list" style="margin-top:24px">${rows}</div>`);
  main.querySelectorAll("[data-fight]").forEach(b => b.onclick = () => {
    const n = Number(b.dataset.fight);
    if (ov.current_mode === "boss" && !ov.current.includes(String(n)) && !confirm(t("bossReplace", ov.current))) return;
    bossHistory = [];
    api("boss_start", n);
    go("#task");
  });
}

function vRust() {
  const d1 = ov.settings.rust1, d2 = ov.settings.rust2;
  if (!ov.rusted.length) {
    render(`${backBtn("#home")}<h1>${esc(t("rust"))}</h1><div class="panel" style="margin-top:24px"><p>${esc(t("rustEmpty", d1, d2))}</p></div>`);
    return;
  }
  render(`${backBtn("#home")}<h1>${esc(t("rust"))}</h1><p class="muted" style="margin-top:8px">${esc(t("rustIntro"))}</p>
    <div class="list" style="margin-top:24px">${ov.rusted.map(k => `<div class="item" style="cursor:default"><span class="num">${k.stage}</span><span><b>${esc(k.name)}</b></span><span class="item-right">${rank(k.rank)}</span></div>`).join("")}</div>
    <div class="row" style="margin-top:24px"><button class="btn primary" type="button" id="rstart">${esc(t("rustStart"))}</button></div>`);
  $("#rstart").onclick = () => startPractice(ov.rusted.map(k => k.id), "rust");
}

function vCards() {
  const open = ov.stages.filter(s => s.status !== "locked");
  render(`${backBtn("#home")}<h1>${esc(t("cards"))}</h1><p class="muted" style="margin-top:8px">${esc(t("cardsIntro"))}</p>
    ${open.map(s => {
      const d = call("stage", s.num);
      return `<h2 class="section-gap" style="font-size:18px;line-height:28px;margin-bottom:12px"><button class="btn ghost" style="padding:0;min-height:auto" type="button" data-stagecard="${s.num}">${esc(t("stage"))} ${s.num}: ${esc(s.name)}</button></h2>
        <div class="list">${d.skills.map(k => `<button class="item" type="button" data-card="${k.id}"><span class="num" aria-hidden="true">?</span><span><b>${esc(k.name)}</b></span><span class="item-right">${patChip(k.pattern)}</span></button>`).join("")}</div>`;
    }).join("")}`);
}

function vAtlas() {
  const a = call("atlas");
  let g = `<div class="h"></div>` + a.main.map(m => `<div class="h" style="color:${m.color}">${esc(m.local)}</div>`).join("");
  for (let row = 0; row < 7; row++) {
    g += `<div class="rl" style="color:${a.main[row].color}">${esc(a.main[row].local)}</div>`;
    for (let col = 0; col < 7; col++) {
      const c = a.cells[col * 7 + row];
      g += `<button class="cell${c.used ? " used" : ""}" type="button" data-pattern="${c.n}" style="${c.used ? `color:${c.color}` : ""}" title="${esc(c.label)}">
        <span class="n">${c.n}</span> <span style="color:${c.used ? c.color : "var(--muted)"}">${esc(c.short)}</span></button>`;
    }
  }
  render(`${backBtn("#home")}<h1>${esc(t("atlas"))}</h1><p class="muted" style="margin:8px 0 24px">${esc(t("atlasIntro"))}</p>
    <div class="atlas-wrap"><div class="atlas">${g}</div></div><p class="muted small" style="margin-top:16px">PatternDynamics™</p>`);
}

function vSettings() {
  const s = ov.settings;
  render(`${backBtn("#home")}<h1>${esc(t("settings"))}</h1>
    <section class="panel stack section-gap" style="margin-top:24px">
      <h2 style="font-size:18px;line-height:28px">${esc(t("language"))}</h2>
      <div class="row">${["en", "de", "ru"].map(l => `<button class="btn${l === lang ? " primary" : ""}" type="button" data-sl="${l}">${{ en: "English", de: "Deutsch", ru: "Русский" }[l]}</button>`).join("")}</div>
      <p class="muted small">${esc(t("further"))}</p>
    </section>
    <section class="panel stack" style="margin-top:16px">
      <h2 style="font-size:18px;line-height:28px">${esc(t("rust"))}</h2>
      <div class="row"><div class="field"><label class="small muted" for="r1">${esc(t("rust1"))}</label><input id="r1" type="number" min="1" value="${s.rust1}"></div>
        <div class="field"><label class="small muted" for="r2">${esc(t("rust2"))}</label><input id="r2" type="number" min="1" value="${s.rust2}"></div></div>
      <div class="row"><button class="btn" type="button" id="rsave">${esc(t("save"))}</button><span class="small muted" id="rsaved"></span></div>
    </section>
    <section class="panel stack" style="margin-top:16px">
      <h2 style="font-size:18px;line-height:28px">${esc(t("progress"))}</h2>
      <p class="muted small">${esc(t("storageNote"))}</p>
      <div class="row"><button class="btn" type="button" id="exp">${esc(t("exportBtn"))}</button>
        <label class="btn" for="imp">${esc(t("importBtn"))}</label><input id="imp" type="file" accept=".json,application/json" hidden></div>
      <p class="small" id="impmsg" role="status"></p>
    </section>
    <section class="panel stack" style="margin-top:16px;border-color:#5a2a2a">
      <h2 style="font-size:18px;line-height:28px">${esc(t("resetTitle"))}</h2>
      <div class="row"><div class="field"><label class="small muted" for="rw">${esc(t("resetHint", t("resetWord")))}</label><input id="rw" type="text" autocomplete="off"></div></div>
      <div class="row"><button class="btn danger" type="button" id="rbtn" disabled>${esc(t("resetBtn"))}</button><span class="small muted" id="rdone" role="status"></span></div>
    </section>`);
  main.querySelectorAll("[data-sl]").forEach(b => b.onclick = () => setLang(b.dataset.sl));
  $("#rsave").onclick = () => { api("set_rust_days", Number($("#r1").value) || 7, Number($("#r2").value) || 21); refresh(); $("#rsaved").textContent = t("saved"); };
  $("#exp").onclick = () => {
    const blob = new Blob([W.dump()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "monster-code-save.json"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $("#imp").onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    const text = await f.text();
    try { const d = JSON.parse(text); if (!d.skills || !d.settings) throw new Error("bad"); }
    catch (err) { $("#impmsg").textContent = t("importBad"); return; }
    ov = api("init", text); lang = ov.lang; applyChrome();
    $("#impmsg").textContent = t("importOk");
  };
  const rw = $("#rw");
  rw.oninput = () => { $("#rbtn").disabled = rw.value.trim().toLowerCase() !== t("resetWord"); };
  $("#rbtn").onclick = () => { api("reset"); refresh(); rw.value = ""; $("#rbtn").disabled = true; $("#rdone").textContent = t("resetDone"); };
}

function setLang(l) {
  ov = api("set_lang", l);
  lang = ov.lang;
  applyChrome();
  route();
}

// ───────────────────────── modal ─────────────────────────
let modalAfter = null, lastFocus = null;
function openModal(html, after) {
  lastFocus = document.activeElement;
  modalAfter = after || null;
  $("#modal-body").innerHTML = html;
  $("#modal").hidden = false;
  ($("#modal-go") || $("#modal-close")).focus();
}
function closeModal(run = false) {
  const m = $("#modal"); if (m.hidden) return;
  m.hidden = true;
  const after = modalAfter; modalAfter = null;
  if (run && after) after();
  else if (curTask && location.hash === "#task" && !answered && curTask.kind !== "write") { startTimer(curTask); $("#answer")?.focus(); }
  else lastFocus?.focus?.();
}
$("#modal-close").onclick = () => closeModal();
$("#modal").addEventListener("click", e => { if (e.target.id === "modal") closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

function patternBlock(p, why) {
  return `<p class="pattern-line" style="color:${p.color};margin-top:16px">${esc(t("mainPattern"))}: ${esc(p.full)}</p>
    <p class="muted small" style="margin-top:4px">«${esc(p.local)}» — ${esc(p.desc)}</p>
    <p style="margin-top:12px"><b style="color:${p.color}">${esc(t("why"))}</b> ${esc(why)}</p>`;
}
function showCard(id, startAfter) {
  cancelAnimationFrame(timerRAF);
  const c = call("card", id);
  openModal(`<h2 id="modal-title">${esc(c.title)}</h2><div class="small muted">${esc(t("stage"))} ${c.stage_num}: ${esc(c.stage)} · ${rank(c.rank)}</div>
    ${patternBlock(c.pattern, c.why)}<pre class="code-block" style="margin-top:16px">${esc(c.text)}</pre>
    ${startAfter ? `<div class="row" style="margin-top:24px"><button class="btn primary" type="button" id="modal-go">${esc(t("startTraining"))}</button></div>` : ""}`, startAfter);
  const g = $("#modal-go"); if (g) g.onclick = () => closeModal(true);
}
function showStageCard(num) {
  const c = call("stage_card", num);
  openModal(`<h2 id="modal-title">${esc(t("stage"))} ${c.stage_num} · ${esc(c.title)}</h2><p class="muted" style="margin-top:4px">${esc(c.desc)}</p>
    ${patternBlock(c.pattern, c.why)}
    <div class="list" style="margin-top:16px">${c.skills.map(k => `<div class="item" style="cursor:default;grid-template-columns:1fr auto"><b>${esc(k.name)}</b><span class="item-right">${rank(k.rank)}</span></div>`).join("")}</div>`);
}
function showPattern(n) {
  const d = call("pattern", n), p = d.pattern;
  let body = "";
  if (!d.stages.length && !d.skills.length) body = `<p class="muted" style="margin-top:16px">${esc(t("noSkills"))}</p>`;
  for (const s of d.stages) body += `<div style="margin-top:16px"><b>${esc(t("stage"))} ${s.num}: ${esc(s.name)}</b><p class="muted small">${esc(s.why)}</p></div>`;
  for (const k of d.skills) body += `<div style="margin-top:16px"><b>${esc(k.name)}</b> ${k.locked ? `<span class="chip lock">🔒 ${esc(t("stageLocked", k.stage))}</span>` : rank(k.rank)}<p class="muted small">${esc(k.why)}</p></div>`;
  openModal(`<h2 id="modal-title" style="color:${p.color}">${p.n} · ${esc(p.label)}</h2><p class="small muted">${esc(p.full)}</p>
    <p style="margin-top:12px">«${esc(p.local)}» — ${esc(p.desc)}</p>${body}`);
}

// ───────────────────────── header ─────────────────────────
$("#logo").onclick = () => go(ov && ov.welcomed ? "#home" : "#welcome");
$("#settings-btn").onclick = () => go("#settings");
document.querySelectorAll("#lang button").forEach(b => b.onclick = () => { if (W) setLang(b.dataset.lang); });
// Global Enter for "Next" when the answer field is gone
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.ctrlKey && $("#next") && document.activeElement?.tagName !== "TEXTAREA" &&
      document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "BUTTON") { e.preventDefault(); $("#next").click(); }
});

window.MonsterCode = { call: (...a) => call(...a), api: (...a) => api(...a) };   // handle for debugging in the console
boot();
