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
   <div class="play" data-title="…" data-h="260" [data-submit]> <textarea data-part="html|css|js">…</textarea> … </div> */
const BASE_CSS = "html{font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#1f2421;line-height:1.5}body{margin:12px}";
let playSeq = 0;
const plays = {};
addEventListener("message", (e) => {
  const d = e.data;
  if (!d || d.__play == null || !plays[d.__play]) return;
  const con = plays[d.__play];
  const line = document.createElement("div");
  if (d.level === "error") line.className = "err";
  line.textContent = d.text;
  con.append(line);
  con.scrollTop = con.scrollHeight;
});
function buildPlay(el) {
  const id = ++playSeq;
  const parts = $$("textarea[data-part]", el).map((ta) => ({ part: ta.dataset.part, code: dedent(ta.value) }));
  const orig = parts.map((p) => p.code);
  const hasJs = parts.some((p) => p.part === "js") || el.hasAttribute("data-console");
  const label = { html: "HTML", css: "CSS", js: "JS" };
  el.style.setProperty("--ph", (el.dataset.h || 240) + "px");
  el.innerHTML = `<div class="play-head"><span class="pt">${esc(el.dataset.title || "Sửa code và xem kết quả")}</span>
    <div class="seg">${parts.map((p, i) => `<button type="button" data-i="${i}" class="${i === 0 ? "on" : ""}">${label[p.part]}</button>`).join("")}</div>
    <button class="btn sm" type="button" data-reset>↺ Khôi phục</button></div>
    <div class="play-body"><div class="play-ed">${parts.map((p, i) => `<textarea spellcheck="false" aria-label="${label[p.part]}" data-i="${i}" ${i ? "hidden" : ""}>${esc(p.code)}</textarea>`).join("")}</div>
    <div class="play-pv"><iframe sandbox="allow-scripts allow-modals allow-forms" title="Kết quả"></iframe>${hasJs ? `<div class="play-con" aria-live="polite"><div class="muted">Console</div></div>` : ""}</div></div>
    ${el.dataset.note ? `<div class="play-note">${el.dataset.note}</div>` : ""}`;
  const tas = $$(".play-ed textarea", el), iframe = $("iframe", el), con = $(".play-con", el);
  if (con) plays[id] = con;
  const hook = `<script>(function(){var id=${id};function s(v){try{if(typeof v==='string')return v;if(v instanceof Element)return v.outerHTML.slice(0,120);return JSON.stringify(v)}catch(e){return String(v)}}
['log','info','warn','error','table'].forEach(function(k){console[k]=function(){parent.postMessage({__play:id,level:k,text:[].map.call(arguments,s).join(' ')},'*')}});
addEventListener('error',function(e){parent.postMessage({__play:id,level:'error',text:'Lỗi: '+e.message},'*')});
${el.hasAttribute("data-submit") ? "" : `document.addEventListener('submit',function(e){e.preventDefault();var f=e.target,fd=new FormData(f),q=new URLSearchParams(fd).toString();parent.postMessage({__play:id,level:'log',text:'Gửi form → '+(f.method||'get').toUpperCase()+' '+(f.getAttribute('action')||'(trang hiện tại)')+(q?'  dữ liệu: '+q:'')},'*')},true);`}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(a&&!a.getAttribute('href').startsWith('#')){e.preventDefault();parent.postMessage({__play:id,level:'log',text:'Bấm link → '+a.getAttribute('href')},'*')}},true);})();<\/script>`;
  function run() {
    const get = (p) => parts.map((x, i) => (x.part === p ? tas[i].value : "")).join("\n");
    if (con) con.innerHTML = `<div class="muted">Console</div>`;
    iframe.srcdoc = `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}${get("css")}</style>${hook}</head><body>${get("html")}${get("js") ? `<script>${get("js").replace(/<\/script/gi, "<\\/script")}<\/script>` : ""}</body></html>`;
  }
  let t = 0;
  tas.forEach((ta) => {
    ta.addEventListener("input", () => { clearTimeout(t); t = setTimeout(run, 350); });
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText("  ", s, ta.selectionEnd, "end"); ta.dispatchEvent(new Event("input")); }
    });
  });
  $(".seg", el).addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    $$(".seg button", el).forEach((x) => x.classList.toggle("on", x === b));
    tas.forEach((ta) => (ta.hidden = ta.dataset.i !== b.dataset.i));
  });
  $("[data-reset]", el).addEventListener("click", () => { tas.forEach((ta, i) => (ta.value = orig[i])); run(); });
  run();
}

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
// topics after LAST_READY have no page yet: send "next" to the week page instead of a 404
const LAST_READY = "12", nextHref = next && (next.n <= LAST_READY ? `${next.file}.html` : "../Tuan04_JavaScript_Advanced.html");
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

window.T = { $, $$, esc, hl, codeBlock, dedent, store, topic, TOPICS, PHASES };
})();
