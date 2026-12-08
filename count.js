/* الجرد اليومي — يضاف فوق التطبيق */
(function(){
  if (typeof subView !== "function" || typeof stockView !== "function") return;
  const C = { rows: null, title: "", loading: false, err: "", busy: {}, open: {} };
  const st = document.createElement("style");
  st.textContent = `
.cnt-go{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;margin:0 0 14px;padding:14px 16px;border:0;border-radius:14px;background:linear-gradient(120deg,#0E8290,#0B6E79);color:#fff;font:inherit;font-weight:700;font-size:16px;cursor:pointer}
.cnt-go small{font-weight:400;opacity:.85;font-size:13px}
.cnt-head{background:#E8F3F4;border-radius:12px;padding:12px 14px;margin-bottom:12px;font-size:14px;line-height:1.6}
.cnt-sum{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}
.cnt-sum span{background:#fff;border:1px solid #dfe6e7;border-radius:999px;padding:4px 12px;font-size:13px;font-weight:600}
.cnt-card{background:#fff;border:1px solid #e3e8e9;border-radius:14px;padding:14px;margin-bottom:10px}
.cnt-card.ok{border-color:#9fd6ad;background:#f3fbf5}.cnt-card.short{border-color:#f0a8a8;background:#fff5f5}.cnt-card.over{border-color:#f1d27a;background:#fffbea}
.cnt-top{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}
.cnt-name{font-weight:700;font-size:15px;line-height:1.35}
.cnt-code{font-size:12px;color:#7a8486;direction:ltr;text-align:right}
.cnt-tag{font-size:11px;background:#FFF0D6;color:#8a5a00;border-radius:6px;padding:2px 6px;margin-top:4px;display:inline-block}
.cnt-in{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px}
.cnt-in label{display:block;font-size:12px;color:#5b6466;margin-bottom:3px;text-align:center}
.cnt-in input{width:100%;box-sizing:border-box;font:inherit;font-size:20px;font-weight:700;text-align:center;padding:8px 4px;border:1.5px solid #cfd8d9;border-radius:10px;background:#fff}
.cnt-in input:focus{outline:none;border-color:#0E8290}
.cnt-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px}
.cnt-tot{font-size:14px;color:#3b4446}.cnt-tot b{font-size:18px}
.cnt-save{border:0;border-radius:10px;background:#0E8290;color:#fff;font:inherit;font-weight:700;padding:10px 18px;cursor:pointer}
.cnt-save[disabled]{opacity:.5}
.cnt-res{margin-top:10px;font-weight:700;font-size:15px}
.cnt-res small{font-weight:400;color:#5b6466;font-size:13px}
.cnt-edit{background:none;border:0;color:#0E8290;font:inherit;font-size:13px;cursor:pointer;padding:0;text-decoration:underline}
`;
  document.head.appendChild(st);
  const e = s => (typeof esc === "function") ? esc(s) : String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function api(body){
    const a = store.get("sultana-auth");
    if (!a || !API_URL) return Promise.resolve({ ok: false, error: "سجّل دخول أول" });
    return fetch(API_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({}, body, { id: a.id, pin: a.pin })) }).then(r => r.json());
  }
  function load(){
    C.loading = true; C.err = "";
    api({ action: "countList" }).then(j => { C.loading = false; if (j && j.ok) { C.rows = j.rows || []; C.title = j.title || ""; } else C.err = (j && j.error) || "صار خطأ"; paint(); })
      .catch(() => { C.loading = false; C.err = "ما قدرت أجيب الجرد، تأكد من النت"; paint(); });
  }
  const has = v => v !== "" && v !== null && v !== undefined;
  const total = r => has(r.wh) || has(r.sh) || has(r.dc) ? (+r.wh || 0) + (+r.sh || 0) + (+r.dc || 0) : null;
  function card(r){
    const t = total(r), done = t !== null && !C.open[r.row];
    let cls = "", res = "";
    if (done) {
      const d = t - r.sys;
      cls = d === 0 ? "ok" : (d < 0 ? "short" : "over");
      res = d === 0 ? `✅ مطابق <small>(${t} = النظام ${r.sys})</small>`
        : d < 0 ? `🔴 نقص ${-d} حبة <small>(جردت ${t} · النظام ${r.sys} · ${Math.abs(d * r.price)} ريال)</small>`
        : `🟡 زيادة ${d} حبة <small>(جردت ${t} · النظام ${r.sys})</small>`;
    }
    const inp = (k, l) => `<div><label>${l}</label><input inputmode="numeric" pattern="[0-9]*" data-cnt="${r.row}" data-k="${k}" value="${has(r[k]) ? e(r[k]) : ""}" ${done ? "disabled" : ""}></div>`;
    return `<div class="cnt-card ${cls}" id="cc${r.row}">
      <div class="cnt-top"><div><div class="cnt-name">${e(r.name)}</div><div class="cnt-code">${e(r.code)}</div>${r.note ? `<span class="cnt-tag">${e(r.note)}</span>` : ""}</div></div>
      <div class="cnt-in">${inp("wh", "المخزن")}${inp("sh", "الرف")}${inp("dc", "الديكور")}</div>
      ${done ? `<div class="cnt-res">${res}</div><div class="cnt-foot"><span class="cnt-code">${e(r.by)}</span><button class="cnt-edit" data-cedit="${r.row}">تعديل</button></div>`
        : `<div class="cnt-foot"><span class="cnt-tot">المجموع: <b id="ct${r.row}">${t === null ? "—" : t}</b></span><button class="cnt-save" data-csave="${r.row}" ${C.busy[r.row] ? "disabled" : ""}>${C.busy[r.row] ? "يحفظ…" : "احفظ وطابق"}</button></div>`}
    </div>`;
  }
  function inner(){
    if (C.loading && !C.rows) return `<div class="cnt-head">جاري تحميل جرد اليوم…</div>`;
    if (C.err && !C.rows) return `<div class="cnt-head">${e(C.err)}</div>`;
    if (!C.rows || !C.rows.length) return `<div class="cnt-head">ما فيه قائمة جرد لليوم.</div>`;
    const done = C.rows.filter(r => total(r) !== null);
    const ok = done.filter(r => total(r) === r.sys).length, sh = done.filter(r => total(r) < r.sys), ov = done.filter(r => total(r) > r.sys).length;
    const pcs = sh.reduce((a, r) => a + r.sys - total(r), 0);
    return `<div class="cnt-head">${e(C.title.replace(/—.*/, "").trim())}<br><small>عدّ كل منتج في المخزن والرف والديكور قبل أول فاتورة، واضغط «احفظ وطابق». النتيجة تطلع بعد الحفظ.</small></div>
      <div class="cnt-sum"><span>انجرد ${done.length} من ${C.rows.length}</span><span>✅ ${ok}</span><span>🔴 ${sh.length}${pcs ? ` (${pcs} حبة)` : ""}</span><span>🟡 ${ov}</span></div>
      ${C.rows.map(card).join("")}`;
  }
  function paint(){ const b = document.getElementById("cntBox"); if (b) b.innerHTML = inner(); }
  function countView(){ if (!C.rows && !C.loading) load(); return `<div id="cntBox">${inner()}</div>`; }

  const _sub = subView;
  subView = function(d, k){ if (k === "count") return subHead("جرد اليوم") + countView(d); return _sub(d, k); };
  const _stock = stockView;
  stockView = function(d){ return `<button class="cnt-go" data-go="count"><span>📋 جرد اليوم<br><small>عدّ المنتجات وطابقها مع النظام</small></span><span>‹</span></button>` + _stock(d); };

  document.addEventListener("input", ev => {
    const t = ev.target; if (!t.dataset || !t.dataset.cnt) return;
    const r = (C.rows || []).find(x => x.row === +t.dataset.cnt); if (!r) return;
    const v = t.value.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g, "");
    if (v !== t.value) t.value = v;
    r[t.dataset.k] = v === "" ? "" : +v;
    const o = document.getElementById("ct" + r.row); if (o) { const s = total(r); o.textContent = s === null ? "—" : s; }
  });
  document.addEventListener("click", ev => {
    const s = ev.target.closest && ev.target.closest("[data-csave]");
    const ed = ev.target.closest && ev.target.closest("[data-cedit]");
    if (ed) { C.open[+ed.dataset.cedit] = true; paint(); return; }
    if (!s) return;
    const row = +s.dataset.csave, r = (C.rows || []).find(x => x.row === row); if (!r) return;
    if (total(r) === null) { if (typeof toast === "function") toast("اكتب العدد أول"); return; }
    C.busy[row] = true; paint();
    api({ action: "count", row: row, wh: r.wh, sh: r.sh, dc: r.dc }).then(j => {
      C.busy[row] = false; C.open[row] = false;
      if (j && j.ok) { C.rows = j.rows; C.title = j.title || C.title; } else if (typeof toast === "function") toast((j && j.error) || "ما انحفظ");
      paint();
    }).catch(() => { C.busy[row] = false; if (typeof toast === "function") toast("ما انحفظ، تأكد من النت"); paint(); });
  });
})();
