/* ============================================================
   Tuần 07 · ReactJS part 3 — mã tương tác của trang học
   ============================================================ */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } },
  };
  const pretty = (o) => JSON.stringify(o, null, 2);
  const flash = (el) => { if (!el) return; el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); };
  function logTo(el, html, cls) {
    const line = document.createElement("div");
    if (cls) line.className = cls;
    line.innerHTML = html;
    el.appendChild(line);
    el.scrollTop = el.scrollHeight;
  }

  /* ---------------- Code blocks ---------------- */
  const LANG = { javascript: "javascript", jsx: "jsx", tsx: "tsx", typescript: "typescript", json: "json", css: "css", bash: "bash" };
  function dedent(text) {
    const lines = text.replace(/^\n+/, "").replace(/\s+$/, "").split("\n");
    const ind = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
    return lines.map((l) => l.slice(ind)).join("\n");
  }
  $$('script[type="text/x-code"]').forEach((s) => {
    const lang = s.dataset.lang || "javascript";
    const code = dedent(s.textContent);
    const wrap = document.createElement("div");
    wrap.className = "code" + (s.dataset.variant === "good" ? " good" : s.dataset.variant === "bad" ? " badc" : "");
    wrap.innerHTML = `<div class="code-head"><span class="lang">${esc(lang)}</span>${s.dataset.title ? `<span class="title">${esc(s.dataset.title)}</span>` : ""}<span class="sp"></span><button type="button">Sao chép</button></div><pre><code class="language-${LANG[lang] || "javascript"}"></code></pre>`;
    const codeEl = $("code", wrap);
    codeEl.textContent = code;
    $("button", wrap).addEventListener("click", (e) => {
      const done = () => { e.target.textContent = "Đã chép ✓"; setTimeout(() => (e.target.textContent = "Sao chép"), 1400); };
      if (navigator.clipboard) navigator.clipboard.writeText(code).then(done, () => {});
    });
    s.replaceWith(wrap);
    if (window.Prism) { try { window.Prism.highlightElement(codeEl); } catch { /* ignore */ } }
  });

  /* ---------------- Theme ---------------- */
  const root = document.documentElement;
  const savedTheme = store.get("t07:theme", null);
  if (savedTheme) root.dataset.theme = savedTheme;
  $("#themeBtn").addEventListener("click", () => {
    const isDark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = isDark ? "light" : "dark";
    store.set("t07:theme", root.dataset.theme);
  });

  /* ---------------- TOC + scrollspy + progress ---------------- */
  const nav = $("#sidebar");
  const done = store.get("t07:done", {});
  const parts = $$("section.part");
  parts.forEach((sec) => {
    const h2 = $(".part-head h2", sec);
    const num = $(".part-head .num", sec).textContent;
    const a = document.createElement("a");
    a.href = "#" + sec.id; a.dataset.part = sec.id;
    a.innerHTML = `<span class="done-dot"></span><span>${esc(num)}. ${esc(sec.dataset.short || h2.textContent)}</span>`;
    if (done[sec.id]) a.classList.add("done");
    nav.appendChild(a);
    $$("h3[id]", sec).forEach((h3) => {
      const s = document.createElement("a");
      s.href = "#" + h3.id; s.className = "sub";
      s.textContent = h3.childNodes[0].textContent.trim();
      nav.appendChild(s);
    });
  });
  const links = $$("a", nav);
  const targets = links.map((a) => document.getElementById(a.getAttribute("href").slice(1)));
  function onScroll() {
    const y = window.scrollY + 90;
    let idx = 0;
    targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top + window.scrollY <= y) idx = i; });
    links.forEach((l, i) => l.classList.toggle("active", i === idx));
    const h = document.documentElement.scrollHeight - innerHeight;
    $("#progress").style.width = (h > 0 ? (scrollY / h) * 100 : 0) + "%";
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  $("#menuBtn").addEventListener("click", () => nav.classList.toggle("open"));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) nav.classList.remove("open"); });

  $$("[data-done]").forEach((b) => {
    const id = b.dataset.done;
    const label = b.textContent.slice(2);
    const paint = () => { b.classList.toggle("on", !!done[id]); b.textContent = (done[id] ? "☑ " : "☐ ") + label; $(`a[data-part="${id}"]`, nav)?.classList.toggle("done", !!done[id]); };
    paint();
    b.addEventListener("click", () => { done[id] = !done[id]; store.set("t07:done", done); paint(); });
  });

  /* ---------------- 1.5 Lifecycle stepper ---------------- */
  (function () {
    const box = $("#lifecycleDemo"); if (!box) return;
    const steps = [
      "<b>① View dispatch.</b> Người dùng bấm “Thêm vào giỏ” trong <code>ProductCard</code>. View KHÔNG sửa giỏ, chỉ gọi <code>dispatcher.dispatch(...)</code>.",
      "<b>② Action creator</b> <code>itemAdded('p1')</code> tạo object <code>{ type: 'cart/itemAdded', payload: { productId: 'p1', qty: 1 } }</code> — mô tả điều đã xảy ra.",
      "<b>③ Dispatcher</b> bật cờ <code>isDispatching</code> rồi gọi callback của <b>mọi</b> store (CartStore, AnalyticsStore…). Mỗi store tự quyết định có xử lý action đó không.",
      "<b>④ CartStore cập nhật</b>: thấy type khớp → tạo mảng <code>items</code> MỚI (bất biến) → gọi <code>emit()</code> báo cho các listener.",
      "<b>⑤ View render lại</b>: <code>CartBadge</code> (đã subscribe) đọc <code>getItems()</code> mới và hiển thị số lượng mới. Vòng kết thúc, state ổn định — chờ tương tác tiếp theo.",
    ];
    let i = -1;
    const paint = () => {
      $$(".lc-node", box).forEach((n) => n.classList.toggle("on", +n.dataset.i === i));
      $$(".lc-edge", box).forEach((n) => n.classList.toggle("on", +n.dataset.i === i));
      $("#lcDesc").innerHTML = i < 0 ? "Bấm “Bước tiếp” để bắt đầu." : steps[i];
      $("#lcCounter").textContent = i < 0 ? "" : `Bước ${i + 1}/${steps.length}`;
    };
    box.addEventListener("click", (e) => {
      const a = e.target.dataset.lc; if (!a) return;
      if (a === "next") i = Math.min(steps.length - 1, i + 1);
      if (a === "prev") i = Math.max(-1, i - 1);
      if (a === "reset") i = -1;
      paint();
    });
    paint();
  })();

  /* ---------------- 1.6 Flux tối giản chạy thật ---------------- */
  (function () {
    const box = $("#fluxDemo"); if (!box) return;
    const log = $("#fxLog");
    // Dispatcher — y như slide
    const callbacks = []; let isDispatching = false;
    const dispatcher = {
      register: (cb) => callbacks.push(cb),
      dispatch(action) {
        if (isDispatching) throw new Error("Không được dispatch lồng nhau");
        isDispatching = true;
        try { callbacks.forEach((cb) => cb(action)); } finally { isDispatching = false; }
      },
    };
    // CartStore — y như slide
    let items = []; const listeners = new Set(); const emit = () => listeners.forEach((l) => l());
    dispatcher.register((action) => {
      if (action.type === "cart/itemAdded") {
        const { productId, qty } = action.payload;
        const exists = items.some((i) => i.productId === productId);
        items = exists ? items.map((i) => (i.productId === productId ? { ...i, qty: i.qty + qty } : i)) : [...items, { productId, qty }];
        emit();
      }
      if (action.type === "cart/cleared") { items = []; emit(); }
    });
    // Một store "xấu" cố phát action trong lúc đang dispatch
    dispatcher.register((action) => {
      if (action.type === "debug/nestedAttempt") dispatcher.dispatch({ type: "analytics/tracked" });
    });
    const cartStore = { getItems: () => items, subscribe(l) { listeners.add(l); return () => listeners.delete(l); } };
    const itemAdded = (productId, qty = 1) => ({ type: "cart/itemAdded", payload: { productId, qty } });

    // View (mô phỏng useSyncExternalStore: chỉ render khi snapshot đổi tham chiếu)
    let snapshot = cartStore.getItems(); let renders = 0;
    const render = () => {
      renders++;
      $("#fxRender").textContent = "render: " + renders;
      $("#fxBadge").textContent = snapshot.reduce((s, i) => s + i.qty, 0);
      flash($("#fxBadge").parentElement);
    };
    cartStore.subscribe(() => { const next = cartStore.getItems(); if (!Object.is(next, snapshot)) { snapshot = next; render(); } });
    const showState = () => { $("#fxState").textContent = pretty(cartStore.getItems()); };
    render(); showState();

    box.addEventListener("click", (e) => {
      const k = e.target.dataset.fx; if (!k) return;
      try {
        if (k === "p1" || k === "p2") {
          const a = itemAdded(k);
          logTo(log, `dispatch(<span class="l-act">${esc(JSON.stringify(a))}</span>)`);
          dispatcher.dispatch(a);
        } else if (k === "clear") {
          logTo(log, `dispatch(<span class="l-act">{"type":"cart/cleared"}</span>)`);
          dispatcher.dispatch({ type: "cart/cleared" });
        } else if (k === "nested") {
          logTo(log, `dispatch(<span class="l-act">{"type":"debug/nestedAttempt"}</span>) → một store cố dispatch tiếp…`);
          dispatcher.dispatch({ type: "debug/nestedAttempt" });
        } else if (k === "direct") {
          cartStore.getItems().push({ productId: "p9", qty: 5 });
          logTo(log, `⚠ cartStore.getItems().push({productId:'p9', qty:5}) — không qua action, không emit, cùng tham chiếu → UI KHÔNG biết. Dữ liệu và UI đã lệch nhau! (Lần dispatch hợp lệ kế tiếp sẽ làm số nhảy “bất ngờ”.)`, "l-err");
        }
      } catch (err) {
        logTo(log, `✖ Error: ${esc(err.message)} — Dispatcher chặn cập nhật dây chuyền.`, "l-err");
      }
      showState();
    });
  })();

  /* ---------------- 1.7 Object.is ---------------- */
  (function () {
    const box = $("#objisDemo"); if (!box) return;
    let items, rendered;
    const log = $("#oiLog");
    const paint = () => { $("#oiReal").textContent = pretty(items); $("#oiUi").textContent = rendered; };
    const reset = () => { items = [{ productId: "p1", qty: 1 }]; rendered = pretty(items); log.innerHTML = ""; paint(); };
    function commit(prev, next) {
      const same = Object.is(prev, next);
      if (same) logTo(log, `Object.is(cũ, mới) = <b>true</b> → React bỏ qua render. UI vẫn hiển thị dữ liệu cũ!`, "l-err");
      else { rendered = pretty(next); logTo(log, `Object.is(cũ, mới) = <b>false</b> → React render lại với dữ liệu mới.`, "l-ok"); flash($("#oiUi")); }
      paint();
    }
    $("#oiMutate").onclick = () => { const prev = items; items[0].qty += 1; commit(prev, items); };
    $("#oiImmut").onclick = () => { const prev = items; items = items.map((i) => (i.productId === "p1" ? { ...i, qty: i.qty + 1 } : i)); commit(prev, items); };
    $("#oiReset").onclick = reset;
    reset();
  })();

  /* ---------------- 2.1 Prop drilling toggle ---------------- */
  (function () {
    const box = $("#drillDemo"); if (!box) return;
    const desc = {
      props: "Với props: <code>theme</code> và <code>user</code> phải đi qua <b>Layout, Main, Header, ProductList</b> (khung cam) dù các component này không dùng chúng. Thêm <code>locale</code>? Sửa cả 4 component.",
      ctx: "Với Context: App bọc cây trong <code>&lt;ThemeContext value={theme}&gt;</code>. <b>Chỉ</b> UserMenu và ProductCard gọi <code>useContext</code> để “bắt sóng” trực tiếp. Các tầng trung gian không còn biết gì về theme/user.",
    };
    const set = (m) => {
      $$("[data-drill]", box).forEach((b) => b.classList.toggle("on", b.dataset.drill === m));
      $$(".drill-mid", box).forEach((r) => r.setAttribute("class", (m === "props" ? "n-warn" : "n-box") + " drill-mid"));
      $("#drillPropsLabels").style.display = m === "props" ? "" : "none";
      $("#drillCtxLines").style.display = m === "ctx" ? "" : "none";
      $("#drillCtxFrame").style.display = m === "ctx" ? "" : "none";
      $("#drillDesc").innerHTML = desc[m];
    };
    box.addEventListener("click", (e) => { const m = e.target.dataset.drill; if (m) set(m); });
    set("props");
  })();

  /* ---------------- 2.4 Nested providers ---------------- */
  (function () {
    const box = $("#nestDemo"); if (!box) return;
    const style = (el, t) => {
      el.style.background = t === "dark" ? "#1e2230" : "#ffffff";
      el.style.color = t === "dark" ? "#eef0f6" : "#1c2233";
      el.style.borderColor = t === "dark" ? "#3a4258" : "#dfe3ee";
      $(".nv", el).textContent = t;
    };
    const set = (t) => {
      $$("[data-nest]", box).forEach((b) => b.classList.toggle("on", b.dataset.nest === t));
      $$('[data-nest-box="outer"]', box).forEach((el) => { style(el, t); flash(el); });
      $$('[data-nest-box="inner"]', box).forEach((el) => style(el, "dark"));
    };
    box.addEventListener("click", (e) => { const t = e.target.dataset.nest; if (t) set(t); });
    set("light");
  })();

  /* ---------------- 2.5 Re-render visualizer ---------------- */
  (function () {
    const box = $("#rrDemo"); if (!box) return;
    let mode = "one", count = 0;
    const rc = { provider: 1, header: 1, badge: 1, btn1: 1, btn2: 1 };
    const paintRc = () => Object.keys(rc).forEach((k) => ($(`[data-rc="${k}"]`, box).textContent = "render: " + rc[k]));
    const desc = {
      one: "<b>Một context</b>, <code>value={{ items, addItem }}</code> tạo object mới mỗi lần Provider render → <b>mọi consumer</b> (CartBadge và cả 2 nút) đều render lại, dù 2 nút chỉ dùng <code>addItem</code>. Header là <code>children</code>, không phải consumer → không bị kéo theo.",
      split: "<b>Tách 2 context</b>: <code>CartItemsContext</code> (đổi khi items đổi) và <code>CartActionsContext</code> (value = <code>actions</code> tạo bằng <code>useMemo(..., [])</code> → cùng tham chiếu mãi mãi). Bấm thêm → chỉ CartBadge render lại.",
    };
    const set = (m) => {
      mode = m;
      $$("[data-rr]", box).forEach((b) => b.classList.toggle("on", b.dataset.rr === m));
      $("#rrProvLabel").textContent = m === "one" ? "<CartProvider> · <CartContext value={{ items, addItem }}>" : "<CartProvider> · <CartActionsContext value={actions}> + <CartItemsContext value={items}>";
      $("#rrDesc").innerHTML = desc[m];
      Object.keys(rc).forEach((k) => (rc[k] = 1)); count = 0; $("#rrCount").textContent = 0; paintRc();
    };
    box.addEventListener("click", (e) => {
      if (e.target.dataset.rr) return set(e.target.dataset.rr);
      if (!e.target.dataset.rrAdd) return;
      count++; $("#rrCount").textContent = count;
      const hit = mode === "one" ? ["provider", "badge", "btn1", "btn2"] : ["provider", "badge"];
      hit.forEach((k) => { rc[k]++; flash($(`[data-comp="${k}"]`, box)); });
      paintRc();
    });
    set("one");
  })();

  /* ---------------- 3.2 Counter reducer ---------------- */
  (function () {
    const box = $("#counterDemo"); if (!box) return;
    function counterReducer(state, action) {
      switch (action.type) {
        case "incremented": return { count: state.count + 1 };
        case "decremented": return { count: state.count - 1 };
        case "reset": return { count: 0 };
        default: throw new Error(`Unknown action: ${action.type}`);
      }
    }
    let state = { count: 0 }; const actions = [];
    const log = $("#ctLog");
    box.addEventListener("click", (e) => {
      const t = e.target.dataset.ct; if (!t) return;
      const action = { type: t === "unknown" ? "gõ_sai" : t };
      try {
        const next = counterReducer(state, action);
        actions.push(action);
        logTo(log, `<span class="l-act">${esc(JSON.stringify(action))}</span>  →  ${esc(JSON.stringify(next))}`);
        state = next;
        $("#ctState").textContent = `{ count: ${state.count} }`; flash($("#ctState"));
      } catch (err) { logTo(log, `✖ ${esc(err.message)} — default case ném lỗi giúp phát hiện gõ sai type ngay.`, "l-err"); }
    });
    $("#ctReplay").onclick = () => {
      const r = actions.reduce(counterReducer, { count: 0 });
      $("#ctReplayOut").textContent = `${actions.length} action → ${JSON.stringify(r)}  ${r.count === state.count ? "✓ khớp state hiện tại" : ""}`;
    };
  })();

  /* ---------------- 3.3 Fetch: boolean vs status ---------------- */
  (function () {
    const box = $("#fetchDemo"); if (!box) return;
    let b, r;
    const reset = () => { b = { isLoading: false, isError: false, products: [] }; r = { status: "idle", products: [], error: null }; paint(); };
    function reducer(s, a) {
      switch (a.type) {
        case "products/fetchStarted": return { ...s, status: "loading", error: null };
        case "products/fetchSucceeded": return { status: "success", products: a.payload, error: null };
        case "products/fetchFailed": return { ...s, status: "error", error: a.payload };
        default: return s;
      }
    }
    function paint() {
      $("#fdBoolState").textContent = pretty({ isLoading: b.isLoading, isError: b.isError, products: b.products.length + " sp" });
      $("#fdRedState").textContent = pretty({ status: r.status, error: r.error, products: r.products.length + " sp" });
      let ui = "";
      if (b.isLoading) ui += '<div class="tag blue">⏳ Đang tải…</div> ';
      if (b.isError) ui += '<div class="tag bad">❌ Có lỗi xảy ra</div> ';
      if (b.products.length) ui += '<div class="tag ok">✅ 3 sản phẩm</div>';
      if (b.isLoading && b.isError) ui += '<p style="color:var(--bad);font-size:.85rem;margin:6px 0 0">Spinner và lỗi cùng lúc — tổ hợp vô nghĩa!</p>';
      if (b.isError && b.products.length) ui += '<p style="color:var(--bad);font-size:.85rem;margin:6px 0 0">Đã có dữ liệu mà vẫn báo lỗi!</p>';
      $("#fdBoolUi").innerHTML = ui || '<span style="color:var(--muted)">(trống)</span>';
      const map = { idle: '<span style="color:var(--muted)">(chưa tải)</span>', loading: '<div class="tag blue">⏳ Đang tải…</div>', error: '<div class="tag bad">❌ Có lỗi xảy ra</div>', success: '<div class="tag ok">✅ 3 sản phẩm</div>' };
      $("#fdRedUi").innerHTML = map[r.status];
    }
    $("#fdLoad").onclick = () => {
      b.isLoading = true; r = reducer(r, { type: "products/fetchStarted" }); paint();
      setTimeout(() => { b.isError = true; b.isLoading = false; r = reducer(r, { type: "products/fetchFailed", payload: "Network error" }); paint(); }, 700);
    };
    $("#fdRetry").onclick = () => { b.isLoading = true; /* quên setIsError(false) */ r = reducer(r, { type: "products/fetchStarted" }); paint(); };
    $("#fdOk").onclick = () => { b.products = [1, 2, 3]; b.isLoading = false; r = reducer(r, { type: "products/fetchSucceeded", payload: [1, 2, 3] }); paint(); };
    $("#fdReset").onclick = reset;
    reset();
  })();

  /* ---------------- 3.4 Cart reducer ---------------- */
  (function () {
    const box = $("#cartDemo"); if (!box) return;
    const PRODUCTS = { p1: { name: "Áo thun", price: 150000 }, p2: { name: "Quần jean", price: 250000 }, p3: { name: "Mũ lưỡi trai", price: 90000 } };
    const initialCart = { items: [] };
    function cartReducer(state, action) {
      switch (action.type) {
        case "cart/itemAdded": {
          const { productId } = action.payload;
          const exists = state.items.some((i) => i.productId === productId);
          return { ...state, items: exists ? state.items.map((i) => (i.productId === productId ? { ...i, qty: i.qty + 1 } : i)) : [...state.items, { productId, qty: 1 }] };
        }
        case "cart/itemRemoved": return { ...state, items: state.items.filter((i) => i.productId !== action.payload.productId) };
        case "cart/quantityChanged": {
          const { productId, qty } = action.payload;
          if (qty <= 0) return cartReducer(state, { type: "cart/itemRemoved", payload: { productId } });
          return { ...state, items: state.items.map((i) => (i.productId === productId ? { ...i, qty } : i)) };
        }
        case "cart/cleared": return initialCart;
        default: throw new Error(`Unknown action: ${action.type}`);
      }
    }
    let state = initialCart;
    const log = $("#cdLog");
    const vnd = (n) => n.toLocaleString("vi-VN") + " đ";
    function dispatch(action) {
      const prev = state;
      state = cartReducer(state, action);
      const sameItems = prev.items === state.items;
      logTo(log, `<span class="l-act">${esc(JSON.stringify(action))}</span>\n<span class="l-muted">  next !== prev: ${prev !== state} · items mới: ${!sameItems}</span>`);
      paint();
    }
    $("#cdProducts").innerHTML = Object.entries(PRODUCTS).map(([id, p]) => `<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--border);padding-bottom:6px"><span>${p.name} · <b>${vnd(p.price)}</b></span><button class="btn primary" data-add="${id}">Thêm</button></div>`).join("");
    function paint() {
      $("#cdState").textContent = pretty(state);
      $("#cdCart").innerHTML = state.items.length ? state.items.map((i) => `<div class="row"><span style="flex:1">${PRODUCTS[i.productId].name}</span><input type="number" value="${i.qty}" data-qty="${i.productId}" style="width:64px" class="field" aria-label="Số lượng"><button class="btn" data-rm="${i.productId}">Xóa</button></div>`).join("") : '<p style="color:var(--muted);font-size:.9rem">Giỏ trống</p>';
      $$("input[data-qty]", box).forEach((inp) => { inp.style.cssText = "width:64px;padding:4px 6px;border-radius:6px;border:1px solid var(--border);background:var(--surface);color:var(--text)"; });
      const total = state.items.reduce((s, i) => s + i.qty * PRODUCTS[i.productId].price, 0);
      $("#cdTotal").textContent = "Tổng (dẫn xuất): " + vnd(total);
    }
    box.addEventListener("click", (e) => {
      if (e.target.dataset.add) dispatch({ type: "cart/itemAdded", payload: { productId: e.target.dataset.add } });
      if (e.target.dataset.rm) dispatch({ type: "cart/itemRemoved", payload: { productId: e.target.dataset.rm } });
    });
    box.addEventListener("change", (e) => {
      if (e.target.dataset.qty) dispatch({ type: "cart/quantityChanged", payload: { productId: e.target.dataset.qty, qty: Number(e.target.value) } });
    });
    $("#cdClear").onclick = () => dispatch({ type: "cart/cleared" });
    paint();
  })();

  /* ---------------- 4.4 cva playground ---------------- */
  (function () {
    const box = $("#cvaDemo"); if (!box) return;
    const V = { default: "bg-primary text-primary-foreground", destructive: "bg-destructive text-white", outline: "border bg-background", ghost: "hover:bg-accent" };
    const S = { sm: "h-8 px-3", default: "h-9 px-4", lg: "h-10 px-6" };
    const sel = { variant: "default", size: "default", extra: new Set() };
    function paint() {
      const btn = $("#cvaBtn");
      const extraMap = { "w-full": "x-wide", "rounded-full": "x-round", "shadow-lg": "x-shadow" };
      btn.className = `ui-btn v-${sel.variant} s-${sel.size} ` + [...sel.extra].map((x) => extraMap[x]).join(" ");
      btn.textContent = sel.variant === "destructive" ? "Hủy đăng ký" : "Xem chi tiết";
      const extra = [...sel.extra].join(" ");
      $("#cvaOut").textContent =
        `<Button variant="${sel.variant}" size="${sel.size}"${extra ? ` className="${extra}"` : ""}>\n\n` +
        `cn(buttonVariants({ variant: "${sel.variant}", size: "${sel.size}" })${extra ? `, "${extra}"` : ""})\n= "inline-flex items-center rounded-md …  ← ① nền\n   ${V[sel.variant]}  ← ② variant\n   ${S[sel.size]}  ← ② size` + (extra ? `\n   ${extra}  ← ③ className (thắng khi trùng)` : "") + `"`;
    }
    box.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-v]"); if (!b) return;
      const g = b.parentElement.dataset.cva;
      if (g === "extra") { sel.extra.has(b.dataset.v) ? sel.extra.delete(b.dataset.v) : sel.extra.add(b.dataset.v); b.classList.toggle("on"); }
      else { sel[g] = b.dataset.v; $$("button", b.parentElement).forEach((x) => x.classList.toggle("on", x === b)); }
      paint();
    });
    paint();
  })();

  /* ---------------- 4.5 Theme tokens ---------------- */
  (function () {
    const box = $("#themeDemo"); if (!box) return;
    let mode = "light";
    function paint() {
      const h = $("#tdHue").value; $("#tdHueVal").textContent = h;
      const t = mode === "light"
        ? { bg: "oklch(1 0 0)", fg: "oklch(0.2 0 0)", primary: `oklch(0.55 0.2 ${h})`, pfg: "oklch(0.985 0 0)", border: "oklch(0.9 0 0)" }
        : { bg: "oklch(0.145 0 0)", fg: "oklch(0.96 0 0)", primary: `oklch(0.72 0.15 ${h})`, pfg: "oklch(0.145 0 0)", border: "oklch(0.32 0 0)" };
      const el = $("#tdBox");
      Object.assign(el.style, { background: t.bg, color: t.fg, borderColor: t.border });
      const p = $('[data-tdbtn="p"]', box); Object.assign(p.style, { background: t.primary, color: t.pfg });
      const o = $('[data-tdbtn="o"]', box); Object.assign(o.style, { background: t.bg, color: t.fg, borderColor: t.border });
      const bd = $('[data-tdbtn="badge"]', box); Object.assign(bd.style, { background: t.primary, color: t.pfg });
      $$("code", el).forEach((c) => Object.assign(c.style, { background: "transparent", color: t.fg }));
      $("#tdVars").textContent = `${mode === "light" ? ":root" : ".dark"} {\n  --background: ${t.bg};\n  --primary: ${t.primary};\n  --primary-foreground: ${t.pfg};\n}`;
    }
    $("#tdHue").addEventListener("input", paint);
    box.addEventListener("click", (e) => { const m = e.target.dataset.td; if (!m) return; mode = m; $$("[data-td]", box).forEach((b) => b.classList.toggle("on", b.dataset.td === m)); paint(); });
    paint();
  })();

  /* ---------------- 5.2 Controlled vs uncontrolled ---------------- */
  (function () {
    if (!$("#ctrlDemo")) return;
    let r1 = 1;
    $("#cdIn1").addEventListener("input", (e) => { r1++; $("#cdRc1").textContent = "render: " + r1; $("#cdV1").textContent = JSON.stringify(e.target.value); flash($("#cdRc1").parentElement); });
    $("#cdRead").addEventListener("click", () => { $("#cdV2").textContent = "inputRef.current.value = " + JSON.stringify($("#cdIn2").value); });
  })();

  /* ---------------- Validation helpers (mô phỏng Zod) ---------------- */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const registerRules = {
    username: (v) => (v.trim().length < 3 ? "Username tối thiểu 3 ký tự" : !/^[a-zA-Z0-9_]+$/.test(v.trim()) ? "Chỉ gồm chữ, số, dấu _" : null),
    email: (v) => (!EMAIL_RE.test(v) ? "Email không hợp lệ" : null),
    password: (v) => (v.length < 6 ? "Mật khẩu tối thiểu 6 ký tự" : null),
    confirmPassword: (v, all) => (v !== all.password ? "Mật khẩu xác nhận không khớp" : null),
  };

  /* ---------------- 5.3 RHF mode simulator ---------------- */
  (function () {
    const form = $("#regForm"); if (!form) return;
    const fields = ["username", "email", "password", "confirmPassword"];
    const idOf = { username: "rf-username", email: "rf-email", password: "rf-password", confirmPassword: "rf-confirm" };
    const defaults = { username: "", email: "", password: "", confirmPassword: "" };
    let mode = "onTouched", st;
    const log = $("#rfLog");
    const reset = () => { st = { values: { ...defaults }, touched: {}, dirty: {}, errors: {}, isSubmitted: false, isSubmitting: false, submitCount: 0, root: null }; fields.forEach((f) => ($("#" + idOf[f]).value = "")); log.innerHTML = ""; paint(); };
    function validateField(f) {
      const msg = registerRules[f](st.values[f], st.values);
      if (msg) st.errors[f] = { type: "zod", message: msg }; else delete st.errors[f];
    }
    function paint() {
      fields.forEach((f) => {
        const inp = $("#" + idOf[f]);
        inp.setAttribute("aria-invalid", st.errors[f] ? "true" : "false");
        $("#" + idOf[f] + "-err").textContent = st.errors[f] ? st.errors[f].message : "";
      });
      $("#rfRoot").innerHTML = st.root ? `<div class="${st.root.ok ? "root-ok" : "root-err"}" role="alert">${esc(st.root.message)}</div>` : "";
      $("#rfSubmit").disabled = st.isSubmitting;
      $("#rfSubmit").textContent = st.isSubmitting ? "Đang đăng ký…" : "Register";
      const errs = {}; Object.entries(st.errors).forEach(([k, v]) => (errs[k] = v.message));
      $("#rfState").textContent = pretty({ mode, isDirty: Object.keys(st.dirty).length > 0, dirtyFields: Object.keys(st.dirty), touchedFields: Object.keys(st.touched), errors: errs, isSubmitted: st.isSubmitted, isSubmitting: st.isSubmitting, submitCount: st.submitCount });
    }
    const fieldOf = (el) => fields.find((f) => idOf[f] === el.id);
    form.addEventListener("input", (e) => {
      const f = fieldOf(e.target); if (!f) return;
      st.values[f] = e.target.value;
      if (st.values[f] !== defaults[f]) st.dirty[f] = true; else delete st.dirty[f];
      const should = mode === "onChange" || mode === "all" || (mode === "onTouched" && st.touched[f]) || (st.isSubmitted && (mode === "onSubmit" || mode === "onBlur"));
      if (should) validateField(f);
      if (should && st.errors.email?.type === "server" && f === "email") delete st.errors.email;
      paint();
    });
    form.addEventListener("focusout", (e) => {
      const f = fieldOf(e.target); if (!f) return;
      const first = !st.touched[f];
      st.touched[f] = true;
      const should = mode === "onBlur" || mode === "all" || (mode === "onTouched" && first) || (mode === "onTouched");
      if (should && !(st.isSubmitted && mode === "onSubmit")) { validateField(f); logTo(log, `blur(${f}) → validate`, "l-muted"); }
      paint();
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      st.isSubmitted = true; st.submitCount++; st.root = null;
      fields.forEach((f) => { st.touched[f] = true; validateField(f); });
      const firstErr = fields.find((f) => st.errors[f]);
      if (firstErr) {
        logTo(log, `handleSubmit → không hợp lệ (${Object.keys(st.errors).join(", ")}) → onSubmit KHÔNG chạy, focus “${firstErr}”`, "l-err");
        paint(); $("#" + idOf[firstErr]).focus(); return;
      }
      const data = { ...st.values, username: st.values.username.trim() };
      logTo(log, `handleSubmit → hợp lệ → onSubmit(${esc(JSON.stringify({ username: data.username, email: data.email }))}) · isSubmitting = true`, "l-ok");
      st.isSubmitting = true; paint();
      setTimeout(() => {
        st.isSubmitting = false;
        if (data.email.toLowerCase() === "an@example.com") {
          st.errors.email = { type: "server", message: "Email này đã được đăng ký" };
          logTo(log, `server → 409 → setError('email', …, { shouldFocus: true })`, "l-err");
          paint(); $("#rf-email").focus();
        } else {
          st.root = { ok: true, message: `Đăng ký thành công tài khoản “${data.username}”!` };
          logTo(log, `server → 201 Created`, "l-ok"); paint();
        }
      }, 900);
    });
    $("#fdMode").addEventListener("click", (e) => {
      const m = e.target.dataset.m; if (!m) return;
      mode = m; $$("#fdMode button").forEach((b) => b.classList.toggle("on", b.dataset.m === m));
      reset(); logTo(log, `useForm({ mode: "${m}" }) — form đã reset`, "l-muted");
    });
    reset();
  })();

  /* ---------------- 6.1 Shop preview ---------------- */
  (function () {
    const rootEl = $("#shopRoot"); if (!rootEl) return;
    const BASE = ["Mens Cotton Jacket", "Mens Casual Slim Fit", "Fjallraven Backpack", "Mens Casual T-Shirt", "John Hardy Bracelet", "Solid Gold Petite", "White Gold Plated", "Pierced Owl Rose", "WD 2TB External HDD", "SanDisk SSD 1TB", "Silicon Power SSD", "Acer 21.5\" Monitor", "Samsung 49\" Gaming", "Womens Snowboard Jacket", "Rain Jacket Women"];
    const PRODUCTS = [];
    for (let i = 0; i < 45; i++) {
      const b = BASE[i % BASE.length];
      PRODUCTS.push({ id: i + 1, title: i < BASE.length ? b : `${b} ${["v2", "Pro"][Math.floor(i / BASE.length) - 1]}`, price: Math.round((9.99 + ((i * 37) % 120) + (i % 3) * 0.5) * 100) / 100, description: "Mô tả ngắn của sản phẩm, lấy từ trường description trong data.json…", rating: { rate: (2.5 + ((i * 7) % 25) / 10).toFixed(1), count: 50 + ((i * 113) % 600) } });
    }
    const PAGE_SIZE = 6;
    const S = { users: [{ id: 1, username: "nguyenvana", email: "vana@example.com", password: "123456", fullName: "Nguyễn Văn A", phone: "0901234567" }], session: null, view: "login", page: 1, msg: null, busy: false };
    const actionsLog = [];
    const initials = (n) => n.split(" ").filter(Boolean).map((w) => w[0]).slice(-2).join("").toUpperCase();
    const pub = ({ password, ...u }) => u;
    const loginRules = { email: (v) => (!EMAIL_RE.test(v) ? "Email không hợp lệ" : null), password: (v) => (!v ? "Vui lòng nhập mật khẩu" : null) };
    const profileRules = { fullName: (v) => (v.trim().length < 2 ? "Họ tên tối thiểu 2 ký tự" : null), phone: (v) => (!/^(0\d{9})?$/.test(v) ? "SĐT gồm 10 chữ số, bắt đầu bằng 0" : null) };

    function authDispatch(action) { actionsLog.push(action.type); if (action.type === "auth/loggedIn" || action.type === "auth/profileUpdated") S.session = action.payload.user; if (action.type === "auth/loggedOut") S.session = null; }
    const field = (id, label, type = "text", val = "") => `<div class="field"><label for="sp-${id}">${label}</label><input id="sp-${id}" name="${id}" type="${type}" value="${esc(val)}" autocomplete="off" aria-describedby="sp-${id}-err"><p class="err" id="sp-${id}-err" role="alert"></p></div>`;
    const card = (inner) => `<div style="max-width:380px;margin:10px auto;border:1px solid var(--border);border-radius:12px;padding:18px;background:var(--surface)">${inner}</div>`;

    function render() {
      const v = S.view;
      const flowLine = `<p style="font-size:.78rem;color:var(--muted);margin:0 0 8px">URL giả lập: <code>${v === "products" ? "/?page=" + S.page : "/" + v}</code> · Action đã dispatch: <code>${esc(actionsLog.slice(-3).join(" → ") || "—")}</code></p>`;
      if (!S.session && (v === "products" || v === "profile")) S.view = "login";
      if (S.view === "login") {
        rootEl.innerHTML = flowLine + card(`<h4 style="margin:0">Đăng nhập</h4><p style="color:var(--muted);font-size:.85rem;margin-top:2px">Đăng nhập để xem sản phẩm.</p>${S.msg ? `<div class="root-ok" style="margin-bottom:8px">${esc(S.msg)}</div>` : ""}<form class="form" novalidate data-form="login">${field("email", "Email", "email", S.prefill || "")}${field("password", "Password", "password")}<div data-root></div><button class="btn primary" type="submit">Đăng nhập</button><p style="font-size:.85rem;text-align:center;margin:0">Chưa có tài khoản? <a href="#" data-go="register">Đăng ký</a></p></form>`);
        bind("login", loginRules, (vals, ui) => {
          const u = S.users.find((x) => x.email.toLowerCase() === vals.email.toLowerCase());
          if (!u || u.password !== vals.password) return ui.root("Sai email hoặc mật khẩu (401)");
          authDispatch({ type: "auth/loggedIn", payload: { user: pub(u) } }); S.view = "products"; S.page = 1; S.msg = null; S.prefill = ""; render();
        });
      } else if (S.view === "register") {
        rootEl.innerHTML = flowLine + card(`<h4 style="margin:0">Sign Up</h4><p style="color:var(--muted);font-size:.85rem;margin-top:2px">Create an account to access all features.</p><form class="form" novalidate data-form="register">${field("username", "Username")}${field("email", "Email", "email")}${field("password", "Password", "password")}${field("confirmPassword", "Confirm Password", "password")}<div data-root></div><button class="btn primary" type="submit">Register</button><p style="font-size:.85rem;text-align:center;margin:0">Đã có tài khoản? <a href="#" data-go="login">Đăng nhập</a></p></form>`);
        bind("register", registerRules, (vals, ui) => {
          if (S.users.some((x) => x.email.toLowerCase() === vals.email.toLowerCase())) return ui.fieldErr("email", "Email này đã được đăng ký (409)");
          const u = { id: S.users.length + 1, username: vals.username.trim(), email: vals.email, password: vals.password, fullName: vals.username.trim(), phone: "" };
          S.users.push(u); S.view = "login"; S.msg = "Đăng ký thành công! Hãy đăng nhập."; S.prefill = u.email; render();
        });
      } else {
        const u = S.session;
        const side = ["Dashboard", "Products", "Orders", "Profile"].map((n) => `<div class="${(n === "Dashboard" && S.view === "products") || (n === "Profile" && S.view === "profile") ? "on" : ""}" ${n === "Dashboard" ? 'data-go="products" style="cursor:pointer"' : n === "Profile" ? 'data-go="profile" style="cursor:pointer"' : 'style="opacity:.5"'}>${n}</div>`).join("");
        const header = `<div class="row" style="border-bottom:1px solid var(--border);padding:8px 12px;margin:0;background:var(--surface)"><b>🏪 MyShop</b><span style="color:var(--muted);font-size:.8rem">Product showcase</span><span style="margin-left:auto;display:flex;align-items:center;gap:8px;cursor:pointer" data-go="profile"><span style="width:30px;height:30px;border-radius:50%;background:var(--primary-soft);color:var(--primary);display:grid;place-items:center;font-weight:800;font-size:.75rem">${esc(initials(u.fullName))}</span><span style="font-size:.85rem;font-weight:600">${esc(u.fullName)}</span></span><button class="btn" data-logout style="padding:3px 10px;font-size:.8rem">Đăng xuất</button></div>`;
        let main;
        if (S.view === "products") {
          const total = Math.ceil(PRODUCTS.length / PAGE_SIZE);
          S.page = Math.min(Math.max(1, S.page), total);
          const start = (S.page - 1) * PAGE_SIZE;
          const cards = PRODUCTS.slice(start, start + PAGE_SIZE).map((p) => `<div class="p-card"><div class="row" style="margin:0;justify-content:space-between;flex-wrap:nowrap"><span class="t" title="${esc(p.title)}">${esc(p.title)}</span>${p.rating.count >= 400 ? '<span class="tag bad">Hot</span>' : ""}</div><div class="img">300 × 150</div><div style="color:var(--muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(p.description)}</div><div class="price">${p.price.toLocaleString("vi-VN")} đ</div><div>⭐ ${p.rating.rate} · ${p.rating.count} đánh giá</div></div>`).join("");
          const set = new Set([1, total, S.page - 1, S.page, S.page + 1]);
          const nums = [...set].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
          let pager = `<button data-page="${S.page - 1}" ${S.page === 1 ? "disabled" : ""} aria-label="Trang trước">‹</button>`;
          nums.forEach((p, i) => { if (i && p - nums[i - 1] > 1) pager += `<span style="padding:0 4px;color:var(--muted)">…</span>`; pager += `<button data-page="${p}" class="${p === S.page ? "on" : ""}" ${p === S.page ? 'aria-current="page"' : ""}>${p}</button>`; });
          pager += `<button data-page="${S.page + 1}" ${S.page === total ? "disabled" : ""} aria-label="Trang sau">›</button>`;
          main = `<h4 style="margin:0">Sản phẩm nổi bật</h4><p style="font-size:.82rem;color:var(--muted);margin:2px 0 10px">Đang hiển thị trang ${S.page}/${total} — mỗi trang ${PAGE_SIZE} sản phẩm, dữ liệu từ data.json.</p><div class="shop-grid">${cards}</div><div class="pager">${pager}</div><p style="font-size:.75rem;color:var(--muted);text-align:center;margin:6px 0 0">slice(${start}, ${start + PAGE_SIZE}) · totalPages = ceil(${PRODUCTS.length} / ${PAGE_SIZE}) = ${total}</p>`;
        } else {
          main = `<h4 style="margin:0 0 8px">Hồ sơ của tôi</h4><p style="font-size:.85rem;color:var(--muted);margin:0 0 10px">@${esc(u.username)} · ${esc(u.email)}</p><form class="form" novalidate data-form="profile">${field("fullName", "Họ tên", "text", u.fullName)}${field("phone", "Số điện thoại", "text", u.phone || "")}<div data-root></div><div class="row"><button class="btn primary" type="submit" data-save disabled>Lưu thay đổi</button><span style="font-size:.78rem;color:var(--muted)">(nút chỉ bật khi isDirty)</span></div></form>`;
        }
        rootEl.innerHTML = flowLine + `<div class="shop"><div class="shop-side"><div style="font-size:.7rem;font-weight:700;color:var(--muted);padding:0 9px 6px">NAVIGATION</div>${side}</div><div style="min-width:0">${header}<div class="shop-main">${main}</div></div></div>`;
        if (S.view === "profile") {
          const f = $('[data-form="profile"]', rootEl);
          const orig = { fullName: u.fullName, phone: u.phone || "" };
          f.addEventListener("input", () => { $("[data-save]", f).disabled = ["fullName", "phone"].every((k) => f.elements[k].value === orig[k]); });
          bind("profile", profileRules, (vals, ui) => {
            const changes = { fullName: vals.fullName.trim(), phone: vals.phone };
            const i = S.users.findIndex((x) => x.id === u.id);
            S.users[i] = { ...S.users[i], ...changes };
            authDispatch({ type: "auth/profileUpdated", payload: { user: pub(S.users[i]) } });
            render(); const r = $("[data-root]", rootEl); if (r) r.innerHTML = '<div class="root-ok">Đã lưu — để ý tên trên header cũng đổi theo (cùng đọc từ store).</div>';
          });
        }
      }
    }
    function bind(name, rules, onValid) {
      const f = $(`[data-form="${name}"]`, rootEl);
      const touched = {};
      const vals = () => Object.fromEntries(Object.keys(rules).map((k) => [k, f.elements[k].value]));
      const show = (k, msg) => { f.elements[k].setAttribute("aria-invalid", msg ? "true" : "false"); $(`#sp-${k}-err`, f).textContent = msg || ""; };
      const check = (k) => { const m = rules[k](f.elements[k].value, vals()); show(k, m); return !m; };
      f.addEventListener("focusout", (e) => { const k = e.target.name; if (rules[k]) { touched[k] = true; check(k); } });
      f.addEventListener("input", (e) => { const k = e.target.name; if (rules[k] && touched[k]) check(k); });
      f.addEventListener("submit", (e) => {
        e.preventDefault();
        const keys = Object.keys(rules); keys.forEach((k) => (touched[k] = true));
        const ok = keys.map(check).every(Boolean);
        $("[data-root]", f).innerHTML = "";
        if (!ok) { f.elements[keys.find((k) => f.elements[k].getAttribute("aria-invalid") === "true")].focus(); return; }
        const btn = $('button[type="submit"]', f); const label = btn.textContent; btn.disabled = true; btn.textContent = "Đang xử lý…";
        setTimeout(() => {
          btn.disabled = false; btn.textContent = label;
          onValid(vals(), { root: (m) => ($("[data-root]", f).innerHTML = `<div class="root-err" role="alert">${esc(m)}</div>`), fieldErr: (k, m) => { show(k, m); f.elements[k].focus(); } });
        }, 600);
      });
    }
    rootEl.addEventListener("click", (e) => {
      const go = e.target.closest("[data-go]"); if (go) { e.preventDefault(); S.view = go.dataset.go; if (S.view !== "login") S.msg = null; render(); return; }
      const pg = e.target.closest("[data-page]"); if (pg && !pg.disabled) { S.page = +pg.dataset.page; render(); return; }
      if (e.target.closest("[data-logout]")) { authDispatch({ type: "auth/loggedOut" }); S.view = "login"; S.msg = null; render(); }
    });
    render();
  })();

  /* ---------------- 6.11 Checklist ---------------- */
  (function () {
    const el = $("#btChecklist"); if (!el) return;
    const items = [
      "Dự án Vite + Tailwind 4 + shadcn (alias @ hoạt động)",
      "lib/api.js: login (401), register (409), updateProfile, getProducts",
      "authReducer thuần + test pass",
      "AuthProvider: useReducer + lazy init + effect lưu localStorage",
      "useAuth() báo lỗi khi thiếu Provider",
      "Register: 4 trường, Zod refine confirmPassword, 409 gắn vào ô email",
      "Login: lỗi 401 ở root, quay lại trang định vào (state.from)",
      "Logout: xóa phiên, về /login",
      "ProtectedRoute / GuestRoute chặn đúng",
      "Profile: reset từ store, nút Lưu chỉ bật khi isDirty, header cập nhật tên",
      "Showcase: 6 sp/trang, page trên URL, ép page hợp lệ",
      "Pagination có ‹ › , trang hiện tại aria-current, dấu …",
      "A11y: label htmlFor, aria-invalid, role=\"alert\"",
    ];
    const st = store.get("t07:check", {});
    el.innerHTML = items.map((t, i) => `<label style="display:flex;gap:8px;align-items:flex-start;padding:3px 0;cursor:pointer"><input type="checkbox" data-ck="${i}" ${st[i] ? "checked" : ""} style="margin-top:6px"> <span>${esc(t)}</span></label>`).join("") + `<p id="ckSum" style="font-weight:700;margin-bottom:0"></p>`;
    const sum = () => ($("#ckSum").textContent = `Hoàn thành ${Object.values(st).filter(Boolean).length}/${items.length}`);
    el.addEventListener("change", (e) => { const i = e.target.dataset.ck; if (i == null) return; st[i] = e.target.checked; store.set("t07:check", st); sum(); });
    sum();
  })();

  /* ---------------- 7 Quiz ---------------- */
  (function () {
    const el = $("#quiz"); if (!el) return;
    const Q = [
      { q: "Tên action nào đúng quy ước trong bài?", a: ["addItemToCart", "cart/itemAdded", "CART_ADD", "cart/addItem"], c: 1, e: "Quy ước: miền/sựKiệnĐãXảyRa, thì quá khứ → đọc log như nhật ký sự kiện." },
      { q: "Trong Flux, thành phần nào được phép thay đổi state?", a: ["View", "Dispatcher", "Store", "Action"], c: 2, e: "Chỉ Store sửa state; View chỉ dispatch action; Dispatcher chỉ chuyển action, không giữ dữ liệu." },
      { q: "Vì sao items[0].qty += 1 rồi setItems(items) không làm UI cập nhật?", a: ["Vì React chặn số", "Vì Object.is(cũ, mới) === true — cùng tham chiếu", "Vì thiếu key", "Vì dispatch bất đồng bộ"], c: 1, e: "React so sánh tham chiếu. Mutate giữ nguyên tham chiếu → React bỏ qua render. (Tuần 05: quy tắc bất biến của useState.)" },
      { q: "Consumer gọi useContext(Ctx) nhưng KHÔNG có Provider nào phía trên. Nó nhận được gì?", a: ["undefined", "null", "defaultValue truyền vào createContext", "Lỗi"], c: 2, e: "defaultValue chỉ dùng khi không có Provider. Mẹo: đặt null + custom hook ném lỗi để phát hiện quên Provider." },
      { q: "<CartContext value={{ items, addItem }}> gây vấn đề gì?", a: ["Lỗi cú pháp", "Object mới mỗi lần render → mọi consumer re-render", "addItem bị mất", "children không render"], c: 1, e: "Chữa bằng useMemo cho value, hoặc tách context state/actions." },
      { q: "Đặt fetch() ở đâu khi dùng useReducer?", a: ["Trong reducer", "Trong event handler hoặc useEffect, rồi dispatch kết quả", "Trong action creator đồng bộ", "Trong JSX"], c: 1, e: "Reducer phải thuần. Side effect nằm ở handler/Effect." },
      { q: "Gọi dispatch(a) rồi console.log(state) ngay dòng sau sẽ in ra?", a: ["State mới", "State cũ", "undefined", "Promise"], c: 1, e: "dispatch chỉ xếp hàng cập nhật (Tuần 06: batching); state mới có ở lần render sau." },
      { q: "Thay isLoading + isError + isSuccess bằng gì?", a: ["Thêm isIdle", "Một biến status: 'idle' | 'loading' | 'success' | 'error'", "Dùng useRef", "Dùng Context"], c: 1, e: "Enum trạng thái: chỉ 4 giá trị, đều có nghĩa; không thể 'vừa tải vừa lỗi'." },
      { q: "npx shadcn@latest add button đặt mã nguồn Button ở đâu?", a: ["node_modules/shadcn", "src/components/ui/button.jsx trong dự án", "CDN", "public/"], c: 1, e: "Triết lý open code: mã là của bạn, sửa trực tiếp được." },
      { q: "mode: 'onTouched' của react-hook-form validate khi nào?", a: ["Chỉ khi submit", "Mỗi lần gõ ngay từ đầu", "Lần đầu khi rời ô, sau đó theo từng thay đổi", "Không bao giờ"], c: 2, e: "UX tốt: không la lỗi khi người dùng chưa gõ xong, nhưng lỗi biến mất ngay khi sửa đúng." },
      { q: "Server trả 409 khi đăng ký (email trùng). Nên làm gì?", a: ["alert()", "setError('email', { message }, { shouldFocus: true })", "reset() form", "Reload trang"], c: 1, e: "Lỗi theo trường → gắn vào đúng ô, giữ nguyên dữ liệu đã nhập." },
      { q: "Trong .refine(...) của registerSchema, path: ['confirmPassword'] để làm gì?", a: ["Đổi tên trường", "Gắn lỗi vào ô confirmPassword thay vì lỗi chung", "Bỏ qua trường", "Ép kiểu"], c: 1, e: "Refine liên trường mặc định gắn lỗi ở gốc; path chỉ định ô hiển thị lỗi." },
      { q: "45 sản phẩm, 6 sp/trang, URL ?page=99. Trang hiển thị nên là?", a: ["99", "Trang trắng", "8 (ép về totalPages)", "1"], c: 2, e: "totalPages = ceil(45/6) = 8; ép page vào [1, totalPages]." },
    ];
    let right = 0, answered = 0;
    el.innerHTML = Q.map((x, i) => `<div class="quiz-q" data-q="${i}"><div class="q">Câu ${i + 1}. ${esc(x.q)}</div>${x.a.map((t, j) => `<label><input type="radio" name="q${i}" value="${j}"> ${esc(t)}</label>`).join("")}<div class="explain">💡 ${esc(x.e)}</div></div>`).join("");
    el.addEventListener("change", (e) => {
      const box = e.target.closest(".quiz-q"); if (!box || box.classList.contains("answered")) return;
      const i = +box.dataset.q, j = +e.target.value;
      box.classList.add("answered"); answered++;
      $$("label", box).forEach((l, k) => { if (k === Q[i].c) l.classList.add("right"); else if (k === j) l.classList.add("wrong"); $("input", l).disabled = true; });
      if (j === Q[i].c) right++;
      $("#quizScore").textContent = `Điểm: ${right}/${answered} (đã làm ${answered}/${Q.length} câu)`;
    });
  })();
})();
