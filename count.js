/* الجرد الكامل — أي منتج في أي وقت */
(function(){
  if (typeof subView !== "function" || typeof stockView !== "function") return;
  const AUTH = "sultana-auth";
  const C = { rows: null, updated: "", loading: false, err: "", q: "", cat: "", todo: false, open: "", vals: {}, busy: false, fresh: {} };
  const st = document.createElement("style");
  st.textContent = `
.cnt-go{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;margin:0 0 14px;padding:14px 16px;border:0;border-radius:14px;background:linear-gradient(120deg,#0E8290,#0B6E79);color:#fff;font:inherit;font-weight:700;font-size:16px;cursor:pointer;text-align:right}
.cnt-go small{font-weight:400;opacity:.85;font-size:13px}
.cnt-head{background:#E8F3F4;border-radius:12px;padding:12px 14px;margin-bottom:10px;font-size:14px;line-height:1.6}
.cnt-head small{color:#5b6466}
.cnt-search{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:11px 14px;border:1.5px solid #cfd8d9;border-radius:12px;margin-bottom:10px;background:#fff}
.cnt-search:focus{outline:none;border-color:#0E8290}
.cnt-chips{display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:6px;-webkit-overflow-scrolling:touch}
.cnt-chip{flex:none;border:1px solid #cfd8d9;background:#fff;border-radius:999px;padding:6px 12px;font:inherit;font-size:13px;cursor:pointer;white-space:nowrap}
.cnt-chip.on{background:#0E8290;border-color:#0E8290;color:#fff}
.cnt-sum{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px;font-size:13px}
.cnt-sum span{background:#fff;border:1px solid #dfe6e7;border-radius:999px;padding:3px 10px;font-weight:600}
.cnt-row{background:#fff;border:1px solid #e3e8e9;border-radius:12px;margin-bottom:8px;overflow:hidden}
.cnt-row.ok{border-color:#9fd6ad}.cnt-row.short{border-color:#f0a8a8}.cnt-row.over{border-color:#f1d27a}
.cnt-top{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 14px;cursor:pointer}
.cnt-name{font-weight:700;font-size:15px;line-height:1.35}
.cnt-code{font-size:12px;color:#7a8486}
.cnt-badge{flex:none;font-size:12px;font-weight:700;border-radius:8px;padding:3px 8px;background:#f1f3f3;color:#5b6466;white-space:nowrap}
.cnt-badge.ok{background:#e6f6ea;color:#1d7a3a}.cnt-badge.short{background:#fde8e8;color:#b02a2a}.cnt-badge.over{background:#fff4d6;color:#8a5a00}
.cnt-body{padding:0 14px 14px}
.cnt-in{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.cnt-in label{display:block;font-size:12px;color:#5b6466;margin-bottom:3px;text-align:center}
.cnt-in input{width:100%;box-sizing:border-box;font:inherit;font-size:20px;font-weight:700;text-align:center;padding:8px 4px;border:1.5px solid #cfd8d9;border-radius:10px;background:#fff}
.cnt-in input:focus{outline:none;border-color:#0E8290}
.cnt-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px}
.cnt-tot{font-size:14px;color:#3b4446}.cnt-tot b{font-size:18px}
.cnt-save{border:0;border-radius:10px;background:#0E8290;color:#fff;font:inherit;font-weight:700;padding:10px 18px;cursor:pointer}
.cnt-save[disabled]{opacity:.5}
.cnt-res{margin-top:10px;font-weight:700;font-size:15px;line-height:1.5}
.cnt-res small{font-weight:400;color:#5b6466;font-size:13px}
.cnt-more{text-align:center;color:#5b6466;font-size:13px;padding:8px}
`;
  document.head.appendChild(st);
  const e = s => (typeof esc === "function") ? esc(s) : String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const digits = v => String(v).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
  function api(body){
    const a = store.get(AUTH);
    if (!a || !API_URL) return Promise.resolve({ ok: false, error: "سجّل دخول أول" });
    return fetch(API_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({}, body, { id: a.id, pin: a.pin })) }).then(r => r.json());
  }
  function load(){
    C.loading = true; C.err = "";
    api({ action: "countAll" }).then(j => { C.loading = false; if (j && j.ok) { C.rows = j.rows || []; C.updated = j.updated || ""; } else C.err = (j && j.error) || "صار خطأ"; paint(); })
      .catch(() => { C.loading = false; C.err = "ما قدرت أجيب قائمة المخزون، تأكد من النت"; paint(); });
  }
  const kind = l => !l || l.diff === "" ? "" : (l.diff === 0 ? "ok" : (l.diff < 0 ? "short" : "over"));
  const daysAgo = d => { const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(d || ""); if (!m) return 999; const t = new Date(+m[3], +m[2] - 1, +m[1]); return Math.floor((Date.now() - t) / 864e5); };
  const has = v => v !== "" && v !== undefined && v !== null;
  function badge(r){
    const l = r.last;
    if (!l) return `<span class="cnt-badge">ما انجرد</span>`;
    const k = kind(l), lab = k === "ok" ? "✅ مطابق" : k === "short" ? `🔴 نقص ${-l.diff}` : `🟡 زيادة ${l.diff}`;
    return `<span class="cnt-badge ${k}">${lab} · ${e(String(l.d).slice(0, 5))}</span>`;
  }
  function body(r){
    const v = C.vals[r.code] || {};
    const t = has(v.wh) || has(v.sh) || has(v.dc) ? (+v.wh || 0) + (+v.sh || 0) + (+v.dc || 0) : null;
    const inp = (k, l) => `<div><label>${l}</label><input inputmode="numeric" pattern="[0-9]*" data-cc="${e(r.code)}" data-k="${k}" value="${has(v[k]) ? e(v[k]) : ""}"></div>`;
    let res = "";
    if (C.fresh[r.code] && r.last) {
      const l = r.last, k = kind(l);
      res = k === "ok" ? `<div class="cnt-res">✅ مطابق <small>(جردت ${l.t} = النظام ${r.sys})</small></div>`
        : k === "short" ? `<div class="cnt-res">🔴 نقص ${-l.diff} حبة <small>(جردت ${l.t} · النظام ${r.sys} · ${Math.abs(l.diff * r.price)} ريال)</small></div>`
        : `<div class="cnt-res">🟡 زيادة ${l.diff} حبة <small>(جردت ${l.t} · النظام ${r.sys})</small></div>`;
    }
    return `<div class="cnt-body">${res}<div class="cnt-in">${inp("wh", "المخزن")}${inp("sh", "الرف")}${inp("dc", "الديكور")}</div>
      <div class="cnt-foot"><span class="cnt-tot">المجموع: <b id="cct-${e(r.code)}">${t === null ? "—" : t}</b></span><button class="cnt-save" data-csv="${e(r.code)}" ${C.busy ? "disabled" : ""}>${C.busy ? "يحفظ…" : "احفظ وطابق"}</button></div></div>`;
  }
  function filtered(){
    const q = digits(C.q).trim().toLowerCase();
    return (C.rows || []).filter(r => (!C.cat || r.cat === C.cat) && (!C.todo || !r.last || daysAgo(r.last.d) > 7) && (!q || r.name.toLowerCase().includes(q) || r.code.includes(q)));
  }
  function list(){
    const f = filtered(), shown = f.slice(0, 60);
    if (!f.length) return `<div class="cnt-more">ما فيه منتج بهذا البحث</div>`;
    return shown.map(r => `<div class="cnt-row ${C.fresh[r.code] ? kind(r.last) : ""}"><div class="cnt-top" data-cop="${e(r.code)}"><div><div class="cnt-name">${e(r.name)}</div><div class="cnt-code">${e(r.code)} · ${e(r.cat)}</div></div>${badge(r)}</div>${C.open === r.code ? body(r) : ""}</div>`).join("")
      + (f.length > shown.length ? `<div class="cnt-more">يظهر 60 من ${f.length} — اكتب اسم المنتج للبحث</div>` : "");
  }
  function summary(){
    const rows = C.rows || [], wk = rows.filter(r => r.last && daysAgo(r.last.d) <= 7);
    const sh = wk.filter(r => kind(r.last) === "short"), ov = wk.filter(r => kind(r.last) === "over");
    return `<span>انجرد خلال 7 أيام: ${wk.length} من ${rows.length}</span><span>🔴 ${sh.length}</span><span>🟡 ${ov.length}</span>`;
  }
  function inner(){
    if (C.loading && !C.rows) return `<div class="cnt-head">جاري تحميل قائمة المخزون…</div>`;
    if (C.err && !C.rows) return `<div class="cnt-head">${e(C.err)}</div>`;
    if (!C.rows || !C.rows.length) return `<div class="cnt-head">قائمة المخزون تتجهز من أودو، ارجع لها بعد التحديث الجاي.</div>`;
    const cats = [...new Set(C.rows.map(r => r.cat))];
    return `<div class="cnt-head">اجرد أي منتج في أي وقت فاضي: افتح المنتج، اكتب كم لقيت في المخزن والرف والديكور، واضغط «احفظ وطابق».<br><small>كميات النظام من أودو${C.updated ? " · آخر تحديث " + e(C.updated) : ""}. الأفضل تجرد المنتج قبل ما تبيع منه.</small></div>
      <input class="cnt-search" id="cntQ" type="search" placeholder="ابحث باسم المنتج أو الباركود" value="${e(C.q)}">
      <div class="cnt-chips"><button class="cnt-chip ${!C.cat ? "on" : ""}" data-ccat="">الكل</button>${cats.map(c => `<button class="cnt-chip ${C.cat === c ? "on" : ""}" data-ccat="${e(c)}">${e(c)}</button>`).join("")}<button class="cnt-chip ${C.todo ? "on" : ""}" data-ctodo="1">ما انجرد هالأسبوع</button></div>
      <div class="cnt-sum" id="cntSum">${summary()}</div>
      <div id="cntList">${list()}</div>`;
  }
  function paint(){ const b = document.getElementById("cntBox"); if (b) b.innerHTML = inner(); }
  function paintList(){ const l = document.getElementById("cntList"); if (l) l.innerHTML = list(); const s = document.getElementById("cntSum"); if (s) s.innerHTML = summary(); }
  function countView(){ if (!C.rows && !C.loading) load(); return `<div id="cntBox">${inner()}</div>`; }

  const _sub = subView;
  subView = function(d, k){ if (k === "count") { if (C.rows && !C.loading) load(); return subHead("الجرد") + countView(d); } return _sub(d, k); };
  const _stock = stockView;
  stockView = function(d){ return `<button class="cnt-go" data-go="count"><span>📋 الجرد<br><small>اجرد أي منتج في أي وقت وطابقه مع النظام</small></span><span>‹</span></button>` + _stock(d); };

  document.addEventListener("input", ev => {
    const t = ev.target;
    if (t.id === "cntQ") { C.q = t.value; paintList(); return; }
    if (!t.dataset || !t.dataset.cc) return;
    const v = digits(t.value).replace(/\D/g, "");
    if (v !== t.value) t.value = v;
    const o = C.vals[t.dataset.cc] = C.vals[t.dataset.cc] || {};
    o[t.dataset.k] = v;
    const s = document.getElementById("cct-" + t.dataset.cc);
    if (s) s.textContent = has(o.wh) || has(o.sh) || has(o.dc) ? (+o.wh || 0) + (+o.sh || 0) + (+o.dc || 0) : "—";
  });
  document.addEventListener("click", ev => {
    const g = ev.target.closest && ev.target.closest("[data-ccat],[data-ctodo],[data-cop],[data-csv]");
    if (!g) return;
    if (g.hasAttribute("data-ccat")) { C.cat = g.dataset.ccat; paint(); return; }
    if (g.hasAttribute("data-ctodo")) { C.todo = !C.todo; paint(); return; }
    if (g.hasAttribute("data-cop")) { C.open = C.open === g.dataset.cop ? "" : g.dataset.cop; paintList(); return; }
    const code = g.dataset.csv, v = C.vals[code] || {};
    if (!(has(v.wh) || has(v.sh) || has(v.dc))) { if (typeof toast === "function") toast("اكتب العدد أول"); return; }
    C.busy = true; paintList();
    api({ action: "countAny", code: code, wh: v.wh, sh: v.sh, dc: v.dc }).then(j => {
      C.busy = false;
      if (j && j.ok && j.item) {
        const r = (C.rows || []).find(x => x.code === code);
        if (r) { r.last = j.item.last; r.sys = j.item.sys; }
        C.fresh[code] = true; delete C.vals[code];
      } else if (typeof toast === "function") toast((j && j.error) || "ما انحفظ");
      paintList();
    }).catch(() => { C.busy = false; if (typeof toast === "function") toast("ما انحفظ، تأكد من النت"); paintList(); });
  });
})();
