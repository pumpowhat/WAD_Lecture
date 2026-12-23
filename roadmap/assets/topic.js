/* Shared runtime for roadmap topic pages.
   Page contract: <body class="pN" data-topic="NN">, <main> holds .hero + section.sec[id][data-title] (+ data-kind="ex"|"qz").
   Widgets are declarative (see PLAN in each block below). Exposes window.T helpers for page-specific scripts. */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } },
};
const DONE_KEY = "wad-roadmap-done", THEME_KEY = "wad-roadmap-theme";

const PHASES = ["Nền tảng HTML & CSS", "Thiết kế & CSS Layout", "JavaScript", "ReactJS", "Backend với Node.js"];
const TOPICS = [
  ["01", "01-html-co-ban", "HTML cơ bản", 1, 1], ["02", "02-css-co-ban", "CSS cơ bản", 1, 1], ["03", "03-semantic-html", "Semantic HTML", 1, 3], ["04", "04-html-form", "HTML Form", 1, 3],
  ["05", "05-nguyen-ly-thiet-ke", "Nguyên lý thiết kế web", 2, 2], ["06", "06-css-layout-nen-tang", "CSS Layout nền tảng", 2, 2], ["07", "07-flexbox", "Flexbox", 2, 2], ["08", "08-css-grid", "CSS Grid", 2, 2], ["09", "09-responsive", "Responsive Web Design", 2, 2], ["10", "10-css-framework", "CSS Framework", 2, 2],
  ["11", "11-javascript-co-ban", "JavaScript cơ bản", 3, 3], ["12", "12-dom-su-kien", "DOM & Sự kiện", 3, 3], ["13", "13-javascript-nang-cao", "JavaScript nâng cao", 3, 4], ["14", "14-bat-dong-bo-ajax", "Bất đồng bộ & AJAX", 3, 4],
  ["15", "15-tu-duy-react-vite", "Tư duy React & Vite", 4, 5], ["16", "16-components-jsx-props", "Components, JSX & Props", 4, 5], ["17", "17-usestate", "State với useState", 4, 5], ["18", "18-vong-doi-render", "Vòng đời & cơ chế render", 4, 6], ["19", "19-hooks-useeffect", "Hooks & useEffect", 4, 6], ["20", "20-flux-context-usereducer", "Flux, Context, useReducer", 4, 7], ["21", "21-ui-library-forms", "UI Library & Forms", 4, 7], ["22", "22-state-redux", "State dùng chung & Redux", 4, 8], ["23", "23-spa-react-router", "SPA & React Router", 4, 8],
  ["24", "24-nodejs-runtime", "Node.js runtime", 5, 9], ["25", "25-express-middleware", "Express & Middleware", 5, 9], ["26", "26-routing", "Routing", 5, 9], ["27", "27-template-layout", "Template engine & Layout", 5, 9], ["28", "28-mvc", "Mô hình MVC", 5, 9],
].map(([n, file, t, phase, week]) => ({ n, file, t, phase, week }));

/* ================= syntax highlight ================= */
const RE = {
  js: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(import|from|export|default|const|let|var|function|async|await|return|if|else|switch|case|break|continue|for|while|do|of|in|new|throw|try|catch|finally|typeof|instanceof|null|undefined|true|false|this|class|extends|super|static|get|set|yield|delete|void)\b|\b(\d[\d_]*(?:\.\d+)?)\b/g,
  jsx: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|\{\/\*[\s\S]*?\*\/\})|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(import|from|export|default|const|let|var|function|async|await|return|if|else|switch|case|break|for|while|of|in|new|throw|try|catch|finally|typeof|null|undefined|true|false|this|class|extends)\b|\b(\d[\d_]*(?:\.\d+)?)\b|(<\/?[A-Za-z][\w.]*|\/?>)/g,
  html: /(<!--[\s\S]*?-->)|("(?:[^"\n])*"|'(?:[^'\n])*')|(<\/?[a-zA-Z][\w-]*|\/?>|<!DOCTYPE[^>]*>)|(&[#\w]+;)|(\s[a-zA-Z-:@]+(?==))/g,
  css: /(\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(@[\w-]+|!important)|(#[0-9a-fA-F]{3,8}\b|-?\b\d+(?:\.\d+)?(?:px|rem|em|%|fr|vw|vh|vmin|vmax|ch|s|ms|deg|dvh)?\b)|([\w-]+(?=\s*:[^;{]*[;}\n]))/g,
  bash: /(#[^\n]*)|("(?:[^"\\\n]|\\.)*"|'[^'\n]*')|(^|\s)(npm|npx|node|cd|mkdir|git|curl|pnpm|yarn)\b/gm,
  json: /("(?:[^"\\\n]|\\.)*"(?=\s*:))|("(?:[^"\\\n]|\\.)*")|\b(true|false|null)\b|(-?\b\d+(?:\.\d+)?\b)/g,
};
const CLS = { js: ["c", "s", "k", "n"], jsx: ["c", "s", "k", "n", "t"], html: ["c", "s", "t", "n", "a"], css: ["c", "s", "k", "n", "p"], bash: ["c", "s", null, "k"], json: ["p", "s", "k", "n"] };
function hl(code, lang) {
  lang = { ejs: "html", hbs: "html", xml: "html", ts: "js", mjs: "js", tsx: "jsx", sh: "bash", text: "text" }[lang] || lang || "js";
  const re = RE[lang], cls = CLS[lang];
  if (!re) return esc(code);
  re.lastIndex = 0;
  let out = "", last = 0;
  for (const m of code.matchAll(re)) {
    out += esc(code.slice(last, m.index));
    let gi = m.slice(1).findIndex((x) => x !== undefined);
    if (lang === "bash" && gi === 2) { out += esc(m[3]); out += `<span class="hl-k">${esc(m[4])}</span>`; last = m.index + m[0].length; continue; }
    out += cls[gi] ? `<span class="hl-${cls[gi]}">${esc(m[0])}</span>` : esc(m[0]);
    last = m.index + m[0].length;
  }
  return out + esc(code.slice(last));
}
async function copyText(text, btn) {
  try { await navigator.clipboard.writeText(text); }
  catch (e) { const ta = document.createElement("textarea"); ta.value = text; document.body.append(ta); ta.select(); try { document.execCommand("copy"); } catch (e2) { /* ignore */ } ta.remove(); }
  if (btn) { const o = btn.textContent; btn.textContent = "Đã chép ✓"; setTimeout(() => (btn.textContent = o), 1200); }
}
function codeBlock(code, lang, title, marks) {
  const box = document.createElement("div");
  box.className = "codebox";
  if (title) box.innerHTML = `<div class="ctitle">${esc(title)}</div>`;
  const pre = document.createElement("pre");
  pre.className = "code";
  let h = hl(code, lang);
  if (marks) h = h.split("\n").map((l, i) => (marks.includes(i + 1) ? `<mark>${l}</mark>` : l)).join("\n");
  pre.innerHTML = h;
  const btn = document.createElement("button");
  btn.className = "copy"; btn.type = "button"; btn.textContent = "Sao chép";
  btn.addEventListener("click", () => copyText(code, btn));
  box.append(pre, btn);
  return box;
}
function dedent(s) {
  s = s.replace(/^\n/, "").replace(/\s+$/, "");
  const ind = Math.min(...s.split("\n").filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
  return s.split("\n").map((l) => l.slice(ind)).join("\n");
}
$$("textarea.code-src").forEach((ta) => {
  const marks = ta.dataset.mark ? ta.dataset.mark.split(",").map(Number) : null;
  const box = codeBlock(dedent(ta.value), ta.dataset.lang, ta.dataset.title, marks);
  if (ta.id) box.id = ta.id;
  ta.replaceWith(box);
});

/* ================= live playground =================
   <div class="play" data-title="…" data-h="260" [data-submit] [data-lib="jquery"] [data-tailwind] [data-strict]>
     <textarea data-part="html|css|js|jsx">…</textarea>   editable tabs
     <textarea data-part="lib">…</textarea>               helper code that runs first (tab "API")
     <textarea data-part="test">check("…", (t) => …)</textarea>   auto-graded checks, hidden
     <textarea data-part="sol">…</textarea>               solution for the first js/jsx tab, behind a button
   </div>
   jsx: "import … from 'react'" / "export default" lines are accepted; <App /> is rendered automatically. */
const BASE_CSS = "html{font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#1f2421;line-height:1.5}body{margin:12px}";
const CDN = {
  babel: "https://unpkg.com/@babel/standalone@7.26.4/babel.min.js",
  react: ["https://unpkg.com/react@18.3.1/umd/react.development.js", "https://unpkg.com/react-dom@18.3.1/umd/react-dom.development.js"],
  jquery: "https://ajax.googleapis.com/ajax/libs/jquery/3.7.1/jquery.min.js",
  tailwind: "https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4.1.11",
};
let babelP = null;
const loadBabel = () => babelP || (babelP = new Promise((ok, no) => {
  const sc = document.createElement("script");
  sc.src = CDN.babel; sc.onload = () => ok(window.Babel);
  sc.onerror = () => { babelP = null; no(new Error("Không tải được bộ biên dịch JSX (cần kết nối mạng)")); };
  document.head.append(sc);
}));
const compileJSX = async (code) => (await loadBabel()).transform(code, { presets: [["react", { runtime: "classic" }]], sourceType: "script" }).code;
const stripModules = (c) => c.replace(/^[ \t]*import\s[^;\n]*;?[ \t]*$/gm, "").replace(/^([ \t]*)export default (?=function|class)/gm, "$1").replace(/^[ \t]*export default \w+;?[ \t]*$/gm, "").replace(/^([ \t]*)export (?=function|const|let|class)/gm, "$1");
// runs inside the sandboxed iframe: forwards console, errors and check results to this page
function frameHook(id, run, keepSubmit) {
  const post = (level, text, ok) => parent.postMessage({ __play: id, run, level, text, ok }, "*");
  const show = (v, d = 0) => {
    if (typeof v === "string") return d ? JSON.stringify(v) : v;
    if (v === null || typeof v !== "object") return typeof v === "function" ? `ƒ ${v.name || "ẩn danh"}()` : String(v);
    if (v instanceof Error) return String(v);
    if (v instanceof Element) return v.outerHTML.slice(0, 120);
    if (d > 3) return "…";
    if (v instanceof Map) return `Map(${v.size}) {${[...v].map(([k, x]) => show(k, d + 1) + " => " + show(x, d + 1)).join(", ")}}`;
    if (v instanceof Set) return `Set(${v.size}) {${[...v].map((x) => show(x, d + 1)).join(", ")}}`;
    if (v instanceof Date) return v.toISOString();
    if (v instanceof RegExp || v instanceof Promise) return String(v);
    if (Array.isArray(v)) return `[${v.map((x) => show(x, d + 1)).join(", ")}]`;
    const name = v.constructor && v.constructor !== Object ? v.constructor.name + " " : "";
    return `${name}{${Object.keys(v).slice(0, 20).map((k) => `${k}: ${show(v[k], d + 1)}`).join(", ")}}`;
  };
  const logs = [];
  ["log", "info", "warn", "error", "debug", "table", "group"].forEach((k) => {
    console[k] = (...a) => {
      if (typeof a[0] === "string" && a[0].includes("%s")) { const f = a.shift().replace(/%s/g, () => String(a.shift() ?? "")); a = [f]; }
      const text = a.map((x) => show(x)).join(" ");
      if (text.startsWith("The browser build of Tailwind")) return;
      logs.push(text); post(k, text);
    };
  });
  addEventListener("error", (e) => post("error", e.message ? "Lỗi: " + e.message : "Không tải được: " + (e.target.src || "")), true);
  addEventListener("unhandledrejection", (e) => post("error", "Promise bị từ chối mà không có catch: " + show(e.reason)));
  try { void localStorage; } catch (e) {
    const m = new Map();
    Object.defineProperty(window, "localStorage", { value: { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(String(k), String(v)); }, removeItem: (k) => { m.delete(k); }, clear: () => m.clear() } });
  }
  if (!keepSubmit) document.addEventListener("submit", (e) => {
    const handled = e.defaultPrevented; e.preventDefault(); if (handled) return;
    const f = e.target, q = new URLSearchParams(new FormData(f)).toString();
    post("log", "Gửi form → " + (f.method || "get").toUpperCase() + " " + (f.getAttribute("action") || "(trang hiện tại)") + (q ? "  dữ liệu: " + q : ""));
  });
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("a[href]"); if (a && !a.getAttribute("href").startsWith("#")) { e.preventDefault(); post("log", "Bấm link → " + a.getAttribute("href")); } }, true);
  const wait = (ms = 40) => new Promise((r) => setTimeout(r, ms));
  const el = (x) => { const n = typeof x === "string" ? document.querySelector(x) : x; if (!n) throw new Error("không tìm thấy phần tử " + x); return n; };
  const t = {
    logs, wait, q: (s) => document.querySelector(s), qa: (s) => [...document.querySelectorAll(s)], text: (s = "body") => el(s).textContent,
    btn: (label) => { const b = [...document.querySelectorAll("button")].find((x) => x.textContent.includes(label)); if (!b) throw new Error("không có nút " + label); return b; },
    click: async (x) => { el(x).click(); await wait(); },
    type: async (x, v) => { const n = el(x); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(n), "value").set.call(n, v); n.dispatchEvent(new Event(n.tagName === "SELECT" ? "change" : "input", { bubbles: true })); await wait(); },
  };
  window.__runTests = async (fn, delay) => {
    const list = [];
    fn((name, f) => list.push([name, f]));
    await wait(delay);
    for (const [name, f] of list) {
      let ok = false, why = "";
      try { ok = !!(await f(t)); } catch (e) { why = " (" + e.message + ")"; }
      post("check", name + why, ok);
    }
    post("checked", "");
  };
}
let playSeq = 0;
const plays = {};
addEventListener("message", (e) => {
  const d = e.data, pl = d && d.__play != null && plays[d.__play];
  if (!pl) return;
  if (d.run === pl.run + "t") {                       // hidden grading frame: only its check results matter
    if (d.level === "check") pl.results.push([d.ok, d.text]);
    if (d.level === "checked") { pl.showChecks(); pl.dropGrader(); }
    return;
  }
  if (d.run !== pl.run) return;
  if (pl.con) pl.log(d.text, d.level);
});
function buildPlay(el) {
  const id = ++playSeq;
  const raw = $$("textarea[data-part]", el).map((ta) => ({ part: ta.dataset.part, code: dedent(ta.value) }));
  const pick = (p) => (raw.find((x) => x.part === p) || {}).code;
  const test = pick("test"), sol = pick("sol");
  const parts = raw.filter((p) => p.part !== "test" && p.part !== "sol");
  const orig = parts.map((p) => p.code);
  const isReact = parts.some((p) => p.part === "jsx");
  const mainIdx = parts.findIndex((p) => p.part === "js" || p.part === "jsx");
  const hasCon = mainIdx >= 0 || el.hasAttribute("data-console");
  const label = { html: "HTML", css: "CSS", js: "JS", jsx: "JSX", lib: "API" };
  el.style.setProperty("--ph", (el.dataset.h || 240) + "px");
  if (test) el.classList.add("challenge");
  el.innerHTML = `<div class="play-head"><span class="pt">${esc(el.dataset.title || "Sửa code và xem kết quả")}</span>
    <div class="seg">${parts.map((p, i) => `<button type="button" data-i="${i}" class="${i === 0 ? "on" : ""}">${label[p.part]}</button>`).join("")}</div>
    ${sol ? `<button class="btn sm" type="button" data-sol>Xem lời giải</button>` : ""}
    <button class="btn sm" type="button" data-reset>↺ Khôi phục</button></div>
    <div class="play-body"><div class="play-ed">${parts.map((p, i) => `<textarea spellcheck="false" aria-label="${label[p.part]}" data-i="${i}" ${i ? "hidden" : ""}>${esc(p.code)}</textarea>`).join("")}</div>
    <div class="play-pv"><iframe sandbox="allow-scripts allow-modals allow-forms" title="Kết quả"></iframe>${hasCon ? `<div class="play-con" aria-live="polite"><div class="muted">Console</div></div>` : ""}</div></div>
    ${test ? `<div class="play-checks" aria-live="polite"></div>` : ""}
    ${el.dataset.note ? `<div class="play-note">${el.dataset.note}</div>` : ""}`;
  const tas = $$(".play-ed textarea", el), iframe = $("iframe", el), con = $(".play-con", el), chk = $(".play-checks", el);
  const pl = (plays[id] = {
    run: 0, con, results: [], grader: null,
    dropGrader() { if (pl.grader) pl.grader.remove(); pl.grader = null; },
    log(text, level) {
      const line = document.createElement("div");
      if (level === "error") line.className = "err";
      line.textContent = text;
      con.append(line);
      while (con.children.length > 200) con.children[1].remove();
      con.scrollTop = con.scrollHeight;
    },
    showChecks() {
      const ok = pl.results.filter((r) => r[0]).length, n = pl.results.length;
      el.classList.toggle("passed", ok === n);
      chk.innerHTML = `<b>${ok === n ? "Đạt hết yêu cầu" : "Yêu cầu cần đạt"} · ${ok}/${n}</b><ul>${pl.results.map(([o, t]) => `<li class="${o ? "ok" : ""}">${esc(t)}</li>`).join("")}</ul>`;
    },
  });
  const tag = (code) => `<script>${code.replace(/<\/script/gi, "<\\/script")}<\/script>`;
  async function run() {
    const my = ++pl.run;
    pl.results = [];
    pl.dropGrader();
    const get = (p) => parts.map((x, i) => (x.part === p ? tas[i].value : "")).join("\n").trim();
    if (con) con.innerHTML = `<div class="muted">Console</div>`;
    if (chk) chk.innerHTML = `<b>Đang kiểm tra…</b>`;
    let js = get("js"), libs = "", html = get("html");
    if (el.dataset.lib) libs += `<script src="${CDN[el.dataset.lib]}"><\/script>`;
    if (el.hasAttribute("data-tailwind")) libs += `<script src="${CDN.tailwind}"><\/script>`;
    if (isReact) {
      const src = stripModules(get("jsx"));
      try { js = await compileJSX(src); }
      catch (e) { if (my === pl.run) { pl.log(e.message.replace(/^unknown: /, "Lỗi cú pháp JSX: "), "error"); if (chk) chk.innerHTML = `<b>Sửa lỗi cú pháp để được kiểm tra</b>`; } return; }
      if (my !== pl.run) return;
      libs += CDN.react.map((u) => `<script crossorigin src="${u}"><\/script>`).join("") + tag("const {useState,useEffect,useLayoutEffect,useRef,useReducer,useMemo,useCallback,useContext,createContext,memo,useId,useTransition,useDeferredValue,Fragment,StrictMode}=React;const {createRoot}=ReactDOM;");
      html = html || `<div id="root"></div>`;
      if (!/createRoot\s*\(/.test(src)) js += `\n;if(typeof App!=="undefined")ReactDOM.createRoot(document.getElementById("root")).render(${el.hasAttribute("data-strict") ? "React.createElement(React.StrictMode,null,React.createElement(App))" : "React.createElement(App)"});`;
    }
    const lib = get("lib");
    const page = (runId, checks) => `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}${get("css")}</style>${tag(`(${frameHook})(${id},${JSON.stringify(runId)},${el.hasAttribute("data-submit")})`)}${libs}</head><body>${html}${lib ? tag(lib) : ""}${js ? tag(js) : ""}${checks ? tag(`__runTests(function(check){${test}\n},${isReact ? 150 : 30})`) : ""}</body></html>`;
    iframe.srcdoc = page(my, false);
    if (test) {                                        // grade a separate copy so the visible one stays untouched
      const g = (pl.grader = document.createElement("iframe"));
      g.className = "grader"; g.tabIndex = -1; g.setAttribute("aria-hidden", "true"); g.setAttribute("sandbox", "allow-scripts allow-forms");
      g.srcdoc = page(my + "t", true);
      iframe.after(g);
    }
  }
  let t = 0;
  tas.forEach((ta) => {
    ta.addEventListener("input", () => { clearTimeout(t); t = setTimeout(run, isReact ? 600 : 350); });
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText("  ", s, ta.selectionEnd, "end"); ta.dispatchEvent(new Event("input")); }
    });
  });
  const tab = (i) => { $$(".play-head .seg button", el).forEach((x) => x.classList.toggle("on", +x.dataset.i === i)); tas.forEach((ta) => (ta.hidden = +ta.dataset.i !== i)); };
  $(".seg", el).addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) tab(+b.dataset.i); });
  const solBtn = $("[data-sol]", el);
  let mine = null;
  if (solBtn) solBtn.addEventListener("click", () => {
    if (mine == null) { mine = tas[mainIdx].value; tas[mainIdx].value = sol; solBtn.textContent = "Về bài của tôi"; }
    else { tas[mainIdx].value = mine; mine = null; solBtn.textContent = "Xem lời giải"; }
    tab(mainIdx); run();
  });
  $("[data-reset]", el).addEventListener("click", () => { tas.forEach((ta, i) => (ta.value = orig[i])); mine = null; if (solBtn) solBtn.textContent = "Xem lời giải"; run(); });
  // React playgrounds are heavy: start each one only when it comes near the viewport
  if (isReact) { const seen = new IntersectionObserver((en) => { if (en.some((x) => x.isIntersecting)) { seen.disconnect(); run(); } }, { rootMargin: "300px" }); seen.observe(el); }
  else run();
}

/* ================= step-by-step simulator =================
   sim("#id", [{ name, lang, code: [lines], panels: [["key","Tên"]], steps: [{ l: line|[lines], n: "ghi chú (HTML)", p: { key: ["chip", ["chip","ok|bad|pc"]] } }] }])
   Panel contents carry over until a step replaces them. */
function sim(sel, scenarios) {
  const el = $(sel);
  el.classList.add("sim");
  el.innerHTML = `${scenarios.length > 1 ? `<div class="seg sim-tabs">${scenarios.map((s, i) => `<button type="button" data-i="${i}">${esc(s.name)}</button>`).join("")}</div>` : ""}
    <div class="sim-grid"><div class="sim-code"></div><div class="sim-panels"></div></div><div class="sim-note" aria-live="polite"></div>
    <div class="row"><button class="btn sm" type="button" data-a="prev">← Lùi</button><button class="btn sm primary" type="button" data-a="next">Bước tiếp →</button><button class="btn sm" type="button" data-a="auto">▶ Tự chạy</button><button class="btn sm" type="button" data-a="reset">↺ Từ đầu</button><span class="small muted" data-pos></span></div>`;
  let cur = 0, i = 0, timer = 0;
  const stop = () => { clearInterval(timer); timer = 0; $('[data-a="auto"]', el).textContent = "▶ Tự chạy"; };
  function draw() {
    const s = scenarios[cur], st = s.steps[i], state = {};
    for (let k = 0; k <= i; k++) Object.assign(state, s.steps[k].p);
    const on = [].concat(st.l ?? []);
    $$(".sim-tabs button", el).forEach((b, k) => b.classList.toggle("on", k === cur));
    const code = $(".sim-code", el);
    code.hidden = !s.code;
    $(".sim-grid", el).classList.toggle("nocode", !s.code);
    if (s.code) code.innerHTML = s.code.map((c, k) => `<div class="${on.includes(k + 1) ? "hl" : ""}">${hl(c, s.lang || "js") || " "}</div>`).join("");
    $(".sim-panels", el).innerHTML = s.panels.map(([k, name]) => `<div class="sim-panel${st.p && k in st.p ? " chg" : ""}"><b>${esc(name)}</b><div>${(state[k] || []).map((c) => (Array.isArray(c) ? `<span class="bx ${c[1]}">${esc(c[0])}</span>` : `<span class="bx">${esc(c)}</span>`)).join("") || '<span class="muted small">trống</span>'}</div></div>`).join("");
    $(".sim-note", el).innerHTML = st.n;
    $("[data-pos]", el).textContent = `Bước ${i + 1}/${s.steps.length}`;
    $('[data-a="prev"]', el).disabled = i === 0;
    $('[data-a="next"]', el).disabled = i === s.steps.length - 1;
  }
  el.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const last = () => scenarios[cur].steps.length - 1;
    if (b.dataset.i) { cur = +b.dataset.i; i = 0; stop(); }
    else if (b.dataset.a === "next") { i = Math.min(last(), i + 1); stop(); }
    else if (b.dataset.a === "prev") { i = Math.max(0, i - 1); stop(); }
    else if (b.dataset.a === "reset") { i = 0; stop(); }
    else if (b.dataset.a === "auto") {
      if (timer) stop();
      else { if (i === last()) i = 0; b.textContent = "⏸ Dừng"; timer = setInterval(() => { if (i >= last()) return stop(); i++; draw(); }, 1800); }
    }
    draw();
  });
  draw();
}

/* ================= order exercise =================
   <div class="order"><script type="application/json">{"q":"…","code":"…","lang":"js","items":["A","B"],"ans":[1,0],"why":"…"}</script></div>
   items are shown as written; ans lists item indexes in the right order. */
$$(".order").forEach((el) => {
  const d = JSON.parse($("script", el).textContent);
  el.innerHTML = `<div class="qt">${d.q}</div><div data-code></div><div class="row ord-src">${d.items.map((x, i) => `<button class="btn sm mono" type="button" data-i="${i}">${esc(x)}</button>`).join("")}</div>
    <div class="ord-out" aria-live="polite"></div><div class="row"><button class="btn sm" type="button" data-clear>Xóa chọn</button></div><div class="qwhy">${d.why}</div>`;
  if (d.code) $("[data-code]", el).append(codeBlock(d.code, d.lang || "js"));
  let sel = [];
  const draw = () => {
    const full = sel.length === d.ans.length;
    $$(".ord-src button", el).forEach((b) => (b.disabled = sel.includes(+b.dataset.i)));
    $(".ord-out", el).innerHTML = d.ans.map((a, k) => `<span class="${k < sel.length ? (full ? (d.items[sel[k]] === d.items[a] ? "ok" : "bad") : "set") : ""}">${k + 1}. ${k < sel.length ? esc(d.items[sel[k]]) : "?"}</span>`).join("");
    el.classList.toggle("answered", full);
  };
  el.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.i) sel.push(+b.dataset.i); else if ("clear" in b.dataset) sel = []; else return; draw(); });
  draw();
});

/* ================= quiz =================
   <div class="quiz"><script type="application/json">[{"q":"…","o":["…"],"a":0,"why":"…"}]</script></div>  (q/o/why may contain HTML) */
$$(".quiz").forEach((qz) => {
  let data = [];
  try { data = JSON.parse($("script", qz).textContent); } catch (e) { qz.textContent = "Lỗi dữ liệu quiz"; return; }
  qz.innerHTML = data.map((d, i) => `<div class="qq" data-a="${d.a}"><div class="qt"><span class="qn">${i + 1}</span>${d.q}</div>
    <div class="qo">${d.o.map((o, j) => `<button type="button" data-j="${j}">${String.fromCharCode(65 + j)}. ${o}</button>`).join("")}</div>
    <div class="qwhy">${d.why || ""}</div></div>`).join("") +
    `<div class="qscore"><span data-score>Đã làm 0/${data.length}</span><button class="btn sm" type="button" data-qreset>Làm lại</button></div>`;
  const score = () => {
    const qs = $$(".qq", qz), ans = qs.filter((q) => q.classList.contains("answered")), ok = ans.filter((q) => $(".right.picked", q));
    $("[data-score]", qz).textContent = `Đã làm ${ans.length}/${qs.length} · đúng ${ok.length}`;
  };
  qz.addEventListener("click", (e) => {
    if (e.target.closest("[data-qreset]")) { $$(".qq", qz).forEach((q) => { q.classList.remove("answered"); $$("button", q).forEach((b) => { b.disabled = false; b.className = ""; }); }); score(); return; }
    const b = e.target.closest(".qo button"); if (!b) return;
    const q = b.closest(".qq"), a = +q.dataset.a;
    $$(".qo button", q).forEach((x) => { x.disabled = true; if (+x.dataset.j === a) x.classList.add("right"); });
    b.classList.add("picked"); if (+b.dataset.j !== a) b.classList.add("wrong");
    q.classList.add("answered"); score();
  });
});

/* ================= stepper =================
   <div class="stepper" [data-title]> <div class="step" data-title="…">…</div> … </div>  — fires "stepchange" {detail:{i}} on the stepper */
$$(".stepper").forEach((sp) => {
  const steps = $$(":scope > .step", sp);
  const head = document.createElement("div");
  head.className = "st-head";
  head.innerHTML = `<span class="st-title"></span><div class="st-dots">${steps.map((_, i) => `<button type="button" aria-label="Bước ${i + 1}" data-i="${i}"></button>`).join("")}</div>
    <button class="btn sm" type="button" data-prev>← Trước</button><button class="btn sm primary" type="button" data-next>Tiếp →</button>`;
  sp.prepend(head);
  let cur = 0;
  function show(i) {
    cur = Math.max(0, Math.min(steps.length - 1, i));
    steps.forEach((s, k) => (s.hidden = k !== cur));
    $$(".st-dots button", head).forEach((d, k) => { d.classList.toggle("on", k === cur); d.classList.toggle("past", k < cur); });
    $(".st-title", head).innerHTML = `<span class="n">${cur + 1}/${steps.length}</span>${esc(steps[cur].dataset.title || "")}`;
    $("[data-prev]", head).disabled = cur === 0;
    $("[data-next]", head).disabled = cur === steps.length - 1;
    sp.dispatchEvent(new CustomEvent("stepchange", { detail: { i: cur } }));
  }
  head.addEventListener("click", (e) => {
    if (e.target.closest("[data-prev]")) show(cur - 1);
    else if (e.target.closest("[data-next]")) show(cur + 1);
    else if (e.target.closest(".st-dots button")) show(+e.target.dataset.i);
  });
  sp.showStep = show;
  show(0);
});

/* ================= tabs ================= */
$$(".tabset").forEach((ts) => {
  const panes = $$(":scope > div[data-tab]", ts);
  const seg = document.createElement("div");
  seg.className = "seg";
  seg.innerHTML = panes.map((p, i) => `<button type="button" data-i="${i}" class="${i ? "" : "on"}">${esc(p.dataset.tab)}</button>`).join("");
  ts.prepend(seg);
  panes.forEach((p, i) => (p.hidden = i !== 0));
  seg.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    $$("button", seg).forEach((x) => x.classList.toggle("on", x === b));
    panes.forEach((p, i) => (p.hidden = String(i) !== b.dataset.i));
  });
});

/* ================= flash cards ================= */
$$(".fc").forEach((c) => {
  c.setAttribute("role", "button"); c.tabIndex = 0;
  const flip = () => c.classList.toggle("flip");
  c.addEventListener("click", flip);
  c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } });
});

/* ================= chrome: rail, progress, pager ================= */
const body = document.body;
const topic = TOPICS.find((t) => t.n === body.dataset.topic) || TOPICS[0];
const idx = TOPICS.indexOf(topic);
const ROOT = "../index.html";
const secs = $$("main section.sec[id]");
let done = new Set(store.get(DONE_KEY, []));
const save = () => store.set(DONE_KEY, [...done]);
const keyOf = (s) => `${topic.n}#${s.id}`;

const rail = document.createElement("aside");
rail.className = "rail"; rail.id = "rail";
rail.innerHTML = `<a class="back" href="${ROOT}">← Lộ trình</a>
  <div><div class="tp">Giai đoạn ${topic.phase} · Tuần ${String(topic.week).padStart(2, "0")}</div><div class="tt">${esc(topic.t)}</div></div>
  <div><div class="rprog"><i class="rfill"></i></div><div class="rprogtxt" id="rprogtxt"></div></div>
  <ul class="toc">${secs.map((s) => `<li><a href="#${s.id}" data-sec="${s.id}">${esc(s.dataset.title || $("h2", s)?.textContent || s.id)}${s.dataset.kind === "ex" ? '<span class="k">BÀI TẬP</span>' : s.dataset.kind === "qz" ? '<span class="k">ÔN TẬP</span>' : ""}</a></li>`).join("")}</ul>
  <div class="rail-tools"><button class="btn sm" type="button" data-theme>◐ Sáng/Tối</button></div>`;
const top = document.createElement("div");
top.className = "topbar";
top.innerHTML = `<button class="btn sm" type="button" id="menuBtn">☰ Mục lục</button><div class="rprog"><i class="rfill"></i></div><a class="btn sm" href="${ROOT}">Lộ trình</a><button class="btn sm" type="button" data-theme aria-label="Đổi giao diện">◐</button>`;
const scrim = document.createElement("div"); scrim.className = "scrim";
const main = $("main");
const app = document.createElement("div"); app.className = "app";
main.before(app); app.append(rail, main);
// build playgrounds only after <main> has moved: moving an iframe reloads it and logs everything twice
$$(".play").forEach(buildPlay);
body.prepend(top, scrim);
$("#menuBtn").addEventListener("click", () => { rail.classList.add("open"); scrim.classList.add("on"); });
scrim.addEventListener("click", () => { rail.classList.remove("open"); scrim.classList.remove("on"); });
$$(".toc a", rail).forEach((a) => a.addEventListener("click", () => { rail.classList.remove("open"); scrim.classList.remove("on"); }));

// section numbering + done buttons
secs.forEach((s, i) => {
  const h2 = $("h2", s);
  if (h2 && !$(".sec-eyebrow", s)) {
    const eb = document.createElement("div");
    eb.className = "sec-eyebrow";
    eb.innerHTML = `Mục ${i + 1}/${secs.length}${s.dataset.kind === "ex" ? '<span class="kind">Bài tập</span>' : s.dataset.kind === "qz" ? '<span class="kind">Ôn tập</span>' : ""}`;
    h2.before(eb);
  }
  const b = document.createElement("button");
  b.type = "button"; b.className = "btn done-sec"; b.dataset.sec = s.id;
  s.append(b);
});
const finish = document.createElement("div");
const prev = TOPICS[idx - 1], next = TOPICS[idx + 1];
// topics after LAST_READY have no page yet: send "next" to that week's page instead of a 404
const LAST_READY = "19", nextHref = next && (next.n <= LAST_READY ? `${next.file}.html` : "../Tuan07_ReactJS_Part3.html#flux");
finish.innerHTML = `<div class="finish"><p><b>Xong chủ đề “${esc(topic.t)}”?</b><br><span class="muted small">Đánh dấu để roadmap tô xanh ô chủ đề này.</span></p><button class="btn" type="button" id="doneTopic"></button><a class="btn primary" href="${ROOT}">Về lộ trình</a></div>
  <nav class="pager">${prev ? `<a href="${prev.file}.html"><small>← Chủ đề trước</small><b>${esc(prev.t)}</b></a>` : ""}${next ? `<a class="nx" href="${nextHref}"><small>Chủ đề tiếp →</small><b>${esc(next.t)}</b></a>` : ""}</nav>`;
main.append(finish);

function render() {
  secs.forEach((s) => {
    const d = done.has(keyOf(s));
    const b = $(`.done-sec[data-sec="${s.id}"]`, s);
    b.classList.toggle("is-done", d);
    b.textContent = d ? "✓ Đã hiểu mục này (bấm để bỏ)" : "☐ Tôi đã hiểu mục này";
    const a = $(`.toc a[data-sec="${s.id}"]`, rail); if (a) a.classList.toggle("done", d);
  });
  const n = secs.filter((s) => done.has(keyOf(s))).length;
  $$(".rfill").forEach((i) => (i.style.width = (secs.length ? (n / secs.length) * 100 : 0) + "%"));
  $("#rprogtxt").textContent = `${n}/${secs.length} mục đã hiểu`;
  const td = done.has(topic.n);
  $("#doneTopic").textContent = td ? "✓ Đã học xong chủ đề" : "☐ Đánh dấu đã học xong";
  $("#doneTopic").classList.toggle("is-done", td);
}
document.addEventListener("click", (e) => {
  const b = e.target.closest(".done-sec");
  if (b) { const k = `${topic.n}#${b.dataset.sec}`; done.has(k) ? done.delete(k) : done.add(k); save(); render(); return; }
  if (e.target.closest("#doneTopic")) { done.has(topic.n) ? done.delete(topic.n) : done.add(topic.n); save(); render(); }
});
addEventListener("storage", (e) => { if (e.key === DONE_KEY) { done = new Set(store.get(DONE_KEY, [])); render(); } });
render();

// active section
const links = $$(".toc a", rail);
const io = new IntersectionObserver((ents) => {
  ents.forEach((en) => { if (en.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.dataset.sec === en.target.id)); });
}, { rootMargin: "-30% 0px -60% 0px" });
secs.forEach((s) => io.observe(s));

// theme
function applyTheme(t) { if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; }
applyTheme(store.get(THEME_KEY, null));
document.addEventListener("click", (e) => {
  if (!e.target.closest("[data-theme]")) return;
  const cur = document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const nt = cur === "dark" ? "light" : "dark";
  applyTheme(nt); store.set(THEME_KEY, nt);
});
document.title = document.title || topic.t;
// widgets change the page height after the browser picked its scroll target: land exactly on the #section once loaded
addEventListener("load", () => {
  const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (target) target.scrollIntoView();
  setTimeout(() => document.documentElement.classList.add("smooth"), 300);   // smooth only for later in-page jumps
});

window.T = { $, $$, esc, hl, codeBlock, dedent, store, topic, TOPICS, PHASES, sim, compileJSX };
})();
