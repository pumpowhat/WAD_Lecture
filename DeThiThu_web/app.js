(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bộ nhớ bị chặn */ } },
};
const KEY = "wad-de-thi-thu", MINUTES = 60, DE = window.DE;
const PAGE = { 4: "Tuan04_JavaScript_Advanced.html", 6: "Tuan06_ReactJS_Part2.html", 7: "Tuan07_ReactJS_Part3.html", 8: "Tuan08_ReactJS_Part4.html", 9: "Tuan09-Nodejs-HocTap.html", 10: "Tuan10_Backend_ExpressJS.html", 11: "Tuan11_Adv_Backend_ExpressJS.html" };
const PARTS = [["a", "0,75 điểm"], ["b", "0,75 điểm"], ["c", "0,5 điểm"]];
/* all[id] = { start, done, open: {câu: true}, ans: {"1a": ""}, chk: {"1a0": true} } */
const all = store.get(KEY, {});
const save = () => store.set(KEY, all);
let cur = null;
const st = () => (all[cur.id] ??= { start: 0, done: false, open: {}, ans: {}, chk: {} });
const running = () => st().start > 0 && !st().done;
const fmt = (n) => n.toLocaleString("vi-VN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const toast = (m) => { const t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), 2600); };
const score = (id, q) => Object.entries((all[id] || {}).chk || {}).filter(([k, v]) => v && (!q || k[0] === String(q))).length * 0.25;

const theme = store.get("wad-theme-lab", null) || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
document.documentElement.dataset.theme = theme;
$("#themeBtn").onclick = () => { const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = t; store.set("wad-theme-lab", t); };
$("#printBtn").onclick = () => window.print();
const menu = (o) => { $("#sidebar").classList.toggle("open", o); $("#menuBtn").setAttribute("aria-expanded", o); };
$("#menuBtn").onclick = () => menu(!$("#sidebar").classList.contains("open"));
$("#nav").addEventListener("click", () => menu(false));

const qHTML = (c, i) => `<article class="q" id="de-${cur.id}-cau-${i}" data-q="${i}">
  <h2>Câu ${i}. ${c.t}</h2><p class="hint">2,0 điểm · Gợi ý chủ đề: ${c.goiy}</p><div class="situation">${c.ds}</div>
  ${PARTS.map(([k, p]) => `<div class="sub"><p><b>${k})</b> <span class="pt">(${p})</span> ${esc(c[k])}</p>
    <textarea data-ans="${i}${k}" aria-label="Bài làm câu ${i}${k}" placeholder="Bài làm (tự lưu trong trình duyệt)">${esc(st().ans[i + k] || "")}</textarea>
    <div class="key" data-key hidden>${c.da[k].map((d, n) => `<label><input type="checkbox" data-chk="${i}${k}${n}"${st().chk[`${i}${k}${n}`] ? " checked" : ""}><span>${d}</span></label>`).join("")}</div></div>`).join("")}
  <div class="after" data-key hidden><div class="note warn"><strong>Dễ mất điểm:</strong> ${c.bay}</div><p>Học lại: ${c.link.map((l) => { const [h, t] = l.split("|"), [w, a] = h.split("#"); return `<a href="${PAGE[w]}#${a}">${t}</a>`; }).join(" · ")}</p></div>
  <div class="qfoot"><button type="button" data-open="${i}"></button><span class="score" data-score="${i}"></span></div></article>`;

function render() {
  $("#tabs").innerHTML = DE.map((d) => `<a href="#de-${d.id}"${d === cur ? ' aria-current="page"' : ""}><b>Đề ${d.id}</b><small>${d.ten}</small><small>${d.dokho}</small></a>`).join("");
  $("#barTitle").textContent = `Đề ${cur.id} · ${cur.ten}`;
  $("#nav").innerHTML = cur.cau.map((c, i) => `<li><a href="#de-${cur.id}-cau-${i + 1}"><span class="navnum">${i + 1}</span>${c.t}</a></li>`).join("");
  $("#exam").innerHTML = `<section id="de-${cur.id}" style="scroll-margin-top:85px"><h2>Đề ${cur.id}. ${cur.ten}</h2><p class="lede">${cur.mota}</p>
    <div class="bar"><p id="barText"></p><span class="total" id="total" hidden></span><button type="button" class="primary" id="go"></button><button type="button" id="reset">Xóa bài làm đề này</button></div>
    <h3 class="part-title">Phần I. Cơ bản (6,0 điểm)</h3>${cur.cau.slice(0, 3).map((c, i) => qHTML(c, i + 1)).join("")}
    <h3 class="part-title">Phần II. Nâng cao (4,0 điểm)</h3>${cur.cau.slice(3).map((c, i) => qHTML(c, i + 4)).join("")}</section>`;
  $("#go").onclick = () => {
    const s = st();
    if (running()) { s.done = true; toast("Đã nộp bài. Mở từng câu để tự chấm theo barem."); }
    else { s.start = Date.now(); s.done = false; s.open = {}; s.chk = {}; $$("[data-chk]").forEach((x) => (x.checked = false)); toast("Bắt đầu tính giờ: 60 phút."); }
    save(); update();
  };
  let armed = 0;
  $("#reset").onclick = (e) => {
    if (Date.now() - armed > 4000) { armed = Date.now(); const b = e.currentTarget; b.textContent = "Nhấn lần nữa để xóa"; setTimeout(() => { b.textContent = "Xóa bài làm đề này"; }, 4000); return; }
    delete all[cur.id]; save(); render(); toast("Đã xóa bài làm.");
  };
  update();
}
function update() {
  const s = st(), run = running();
  $$(".q").forEach((q) => {
    const i = q.dataset.q, open = !run && !!s.open[i], b = $("[data-open]", q);
    $$("[data-key]", q).forEach((k) => (k.hidden = !open));
    b.hidden = run; b.textContent = open ? "Ẩn đáp án" : "Xem đáp án và chấm điểm"; b.setAttribute("aria-expanded", open);
    $("[data-score]", q).textContent = open ? `${fmt(score(cur.id, i))} / 2,00` : "";
  });
  $("#go").textContent = run ? "Nộp bài" : s.done ? "Làm lại 60 phút" : "Bắt đầu tính giờ";
  $("#barText").textContent = run ? "Đang làm bài. Đáp án bị khóa cho tới khi nộp hoặc hết giờ."
    : s.done ? "Đã nộp. Mở đáp án từng câu, tích các ý bạn đã nêu được; mỗi ý 0,25 điểm."
    : "Tính giờ để làm như thi thật, hoặc xem từng câu và mở đáp án khi cần. Khoảng 12 phút mỗi câu.";
  const any = Object.values(s.open).some(Boolean);
  $("#total").hidden = run || !any; $("#total").textContent = `${fmt(score(cur.id))} / 10`;
  tick();
}
function tick() {
  const c = $("#clock"); if (!cur) return;
  if (!running()) { c.hidden = true; return; }
  const left = Math.ceil((st().start + MINUTES * 60000 - Date.now()) / 1000);
  if (left <= 0) { st().done = true; save(); toast("Hết giờ. Bài đã được nộp."); update(); return; }
  c.hidden = false; c.classList.toggle("low", left <= 300);
  c.textContent = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
}
setInterval(tick, 1000);
$("#exam").addEventListener("input", (e) => { const k = e.target.dataset.ans; if (k) { st().ans[k] = e.target.value; save(); } });
$("#exam").addEventListener("change", (e) => { const k = e.target.dataset.chk; if (k) { st().chk[k] = e.target.checked; save(); update(); } });
$("#exam").addEventListener("click", (e) => { const b = e.target.closest("[data-open]"); if (b) { st().open[b.dataset.open] = !st().open[b.dataset.open]; save(); update(); } });

function route() {
  const m = location.hash.match(/^#de-(\d+)/), d = DE.find((x) => m && x.id === +m[1]) || cur || DE[0];
  if (d !== cur) { cur = d; render(); }
  if (m) { const el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); }
}
addEventListener("hashchange", route);
route();
})();
