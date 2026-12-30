// EBMS-jibu — Inex AI chat widget. Load after app.js.
(() => {
  const logo = "assets/images/logo.png";
  document.head.insertAdjacentHTML("beforeend", `<style>
#ai-fab{position:fixed;right:18px;bottom:70px;z-index:80;width:56px;height:56px;border-radius:50%;border:1px solid var(--bd);background:#fff;box-shadow:0 8px 22px rgba(11,42,111,.2);cursor:pointer;padding:9px;transition:transform .18s ease,box-shadow .18s ease}
#ai-fab:hover{transform:translateY(-2px);box-shadow:0 12px 26px rgba(11,42,111,.28)}
#ai-fab img,.ai-head img{width:100%;height:100%;object-fit:contain}
#ai{position:fixed;right:18px;bottom:70px;z-index:90;width:min(740px,calc(100vw - 36px));height:min(630px,calc(100dvh - 90px));display:flex;background:#fff;border:1px solid var(--bd);border-radius:18px;overflow:hidden;box-shadow:0 18px 50px rgba(11,42,111,.22)}
#ai-side{width:215px;flex-shrink:0;border-right:1px solid var(--bd);background:var(--bg);overflow-y:auto;padding:10px;display:none;scrollbar-width:none;-ms-overflow-style:none}
#ai.side #ai-side{display:block}
#ai-side button{display:block;width:100%;text-align:left;border:0;background:none;padding:9px 10px;border-radius:9px;cursor:pointer;font-size:13px;color:var(--tx);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:background .15s ease}
#ai-side button:hover,#ai-side button.on{background:var(--blue-light);color:var(--navy);font-weight:600}
.ai-main{flex:1;min-width:0;display:flex;flex-direction:column;background:#f8faff}
.ai-head{display:flex;align-items:center;gap:8px;padding:11px 14px;background:#fff;border-bottom:1px solid var(--bd)}
.ai-head span{width:28px;height:28px;display:flex;align-items:center;justify-content:center}.ai-head b{flex:1;color:var(--navy);font-size:15px}
#ai-log{flex:1;overflow-y:auto;padding:14px 16px;display:flex;flex-direction:column;gap:10px;scrollbar-width:none;-ms-overflow-style:none}
#ai-log::-webkit-scrollbar,#ai-side::-webkit-scrollbar{width:6px;height:6px}
#ai-log::-webkit-scrollbar-track,#ai-side::-webkit-scrollbar-track{background:transparent}
#ai-log::-webkit-scrollbar-thumb,#ai-side::-webkit-scrollbar-thumb{background:transparent;border-radius:999px}
#ai-log.scrolling,#ai-side.scrolling{scrollbar-width:thin;scrollbar-color:var(--blue, #2563eb) transparent}
#ai-log.scrolling::-webkit-scrollbar-thumb,#ai-side.scrolling::-webkit-scrollbar-thumb{background:linear-gradient(180deg,#3b82f6,#1d4ed8)}
.ai-m{max-width:82%;padding:10px 14px;border-radius:16px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px;line-height:1.48}
.ai-m.user{align-self:flex-end;background:linear-gradient(135deg,#2563eb,#1d4ed8);color:#fff;border-bottom-right-radius:5px;box-shadow:0 4px 12px rgba(37,99,235,.22)}
.ai-m.assistant{align-self:flex-start;background:#fff;color:var(--tx);border:1px solid var(--bd);border-bottom-left-radius:5px}
.ai-card{background:#fff;border:1px solid var(--bd);border-left:4px solid var(--blue,#2563eb);border-radius:12px;padding:10px 12px;font-size:13px;display:flex;flex-direction:column;gap:6px;flex-shrink:0}
.ai-card div{display:flex;justify-content:space-between;gap:12px}
.ai-wait{display:flex;align-items:center;gap:8px;color:var(--mut);font-size:13px}
.ai-wait img{width:24px;height:24px;animation:spinLogo 1s linear infinite}
#ai-file{display:none}
#ai-pick{font-size:12px;color:var(--navy);padding:0 14px 6px;display:flex;align-items:center;gap:8px}
#ai-pick:empty{display:none}
.ai-chip{display:inline-flex;align-items:center;gap:6px;background:var(--blue-light,#eff6ff);border:1px solid #bfdbfe;border-radius:999px;padding:3px 10px}
.ai-chip button{border:0;background:none;color:inherit;cursor:pointer;font-size:13px;line-height:1;padding:0}
.ai-in-wrap{padding:10px 12px 12px;background:#fff;border-top:1px solid var(--bd)}
.ai-in{display:flex;align-items:flex-end;gap:8px;background:#f8fafc;border:1px solid var(--bd);border-radius:16px;padding:6px 8px 6px 10px;transition:border-color .15s ease,box-shadow .15s ease}
.ai-in:focus-within{border-color:#2563eb;box-shadow:0 0 0 3px rgba(37,99,235,.12);background:#fff}
.ai-attach{width:36px;height:36px;border-radius:11px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--mut);flex-shrink:0;transition:background .15s ease,color .15s ease}
.ai-attach:hover{background:var(--blue-light,#eff6ff);color:#1d4ed8}
.ai-in textarea{flex:1;min-width:0;max-height:130px;overflow-y:auto;resize:none;border:0;background:transparent;padding:7px 4px;font:inherit;font-size:14px;line-height:1.4;color:var(--tx);outline:none;scrollbar-width:none}
#ai-send{display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 15px;border:0;border-radius:11px;background:linear-gradient(135deg,#2563eb,#1d4ed8);color:#fff;font-size:13px;font-weight:600;cursor:pointer;flex-shrink:0;box-shadow:0 4px 12px rgba(37,99,235,.25);transition:transform .12s ease,opacity .15s ease}
#ai-send:hover:not(:disabled){transform:translateY(-1px)}
#ai-send:disabled{opacity:.5;cursor:not-allowed;box-shadow:none}
#ai-send svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
@media(max-width:820px){#ai{inset:0;width:100%;height:100dvh;border-radius:0}#ai-side{width:65%}#ai-fab{bottom:135px;right:12px}}
@media print{#ai,#ai-fab{display:none!important}}
</style>`);

  document.body.insertAdjacentHTML("beforeend", `
<button id="ai-fab" type="button" title="Inex AI" hidden><img src="${logo}" alt="Inex AI"></button>
<div id="ai" hidden>
  <div id="ai-side"></div>
  <div class="ai-main">
    <div class="ai-head">
      <button class="btn sm" id="ai-hist" type="button" title="Chats">☰</button>
      <span><img src="${logo}" alt=""></span>
      <b>Inex AI</b>
      <button class="btn sm" id="ai-new" type="button">New</button>
      <button class="btn sm" id="ai-x" type="button">✕</button>
    </div>
    <div id="ai-log"></div>
    <div id="ai-pick"></div>
    <div class="ai-in-wrap">
      <div class="ai-in">
        <label class="ai-attach" title="Attach image">📎<input id="ai-file" type="file" accept="image/*"></label>
        <textarea id="ai-text" rows="1" placeholder="Ask Inex AI..."></textarea>
        <button id="ai-send" type="button" aria-label="Send message">
          <span>Send</span>
          <svg viewBox="0 0 24 24"><path d="M22 2L11 13"/><path d="M22 2L15 22L11 13L2 9L22 2Z"/></svg>
        </button>
      </div>
    </div>
  </div>
</div>`);

  const q = s => document.querySelector(s), box = q("#ai"), fab = q("#ai-fab"), log = q("#ai-log"), side = q("#ai-side");
  let chat = "", image = null, sending = false, view = 0;

  // Show blue scrollbar only while scrolling.
  const bindAutoScrollBar = el => {
    let timer = null;
    el.addEventListener("scroll", () => {
      el.classList.add("scrolling");
      clearTimeout(timer);
      timer = setTimeout(() => el.classList.remove("scrolling"), 700);
    }, { passive: true });
  };
  bindAutoScrollBar(log);
  bindAutoScrollBar(side);

  const greeting = () => {
    const h = new Date().getHours();
    const period = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
    const name = (S && S.user && S.user.name) ? `, ${S.user.name}` : "";
    return `${period}${name}. How can I help you today?`;
  };

  const autoResize = () => {
    const t = q("#ai-text");
    t.style.height = "auto";
    t.style.height = Math.min(t.scrollHeight, 130) + "px";
  };

  const renderPick = name => {
    const pick = q("#ai-pick");
    if (!name) { pick.innerHTML = ""; return; }
    pick.innerHTML = `<span class="ai-chip">📎 <span>${esc(name)}</span><button type="button" title="Remove">✕</button></span>`;
    pick.querySelector("button").onclick = () => { image = null; q("#ai-file").value = ""; renderPick(""); };
  };

  const call = (action, data) => { quiet = true; const p = API.call(action, data); quiet = false; return p; };
  const scroll = () => { log.scrollTop = log.scrollHeight; };
  const bubble = (role, text) => {
    const d = document.createElement("div"); d.className = "ai-m " + role; d.textContent = text; log.append(d); scroll(); return d;
  };
  const spinner = () => {
    const d = document.createElement("div"); d.className = "ai-wait";
    d.innerHTML = `<img src="${logo}" alt=""><span>Syncing...</span>`; log.append(d); scroll(); return d;
  };
  const fresh = () => {
    view++; chat = ""; image = null; renderPick(""); q("#ai-file").value = ""; log.innerHTML = "";
    const t = q("#ai-text"); t.value = ""; autoResize();
    box.classList.remove("side"); bubble("assistant", greeting());
  };

  const card = a => {
    const c = document.createElement("div"); c.className = "ai-card";
    c.innerHTML = `<b>${esc(a.label)}</b>${a.lines.map(l => `<div><span>${esc(l[0])}</span><b>${esc(l[1])}</b></div>`).join("")}
      <div><button class="btn sm" type="button">Reject</button><button class="btn p" type="button">Approve</button></div>`;
    const [no, yes] = c.querySelectorAll("button");
    const decide = async approve => {
      no.disabled = yes.disabled = true;
      try {
        const r = await call("aiConfirm", {id: a.id, approve, chat_id: chat});
        c.lastElementChild.textContent = r.message;
        if (r.saved) { S = await call("lookups"); go(); }
      } catch (e) { c.lastElementChild.textContent = e.message; }
    };
    no.onclick = () => decide(false); yes.onclick = () => decide(true);
    log.append(c); scroll();
  };

  const history = async () => {
    side.textContent = "Loading...";
    try {
      const list = await call("aiChats");
      side.innerHTML = list.length ? "" : "No chats yet.";
      list.forEach(c => {
        const b = document.createElement("button"); b.type = "button"; b.textContent = c.title; b.className = c.chat_id === chat ? "on" : "";
        b.onclick = async () => {
          fresh(); const mine = view; log.innerHTML = ""; const w = spinner();
          try {
            const msgs = await call("aiHistory", {chat_id: c.chat_id});
            if (mine !== view) return;
            w.remove(); chat = c.chat_id; msgs.forEach(m => bubble(m.role, m.text));
          } catch (e) { w.textContent = e.message; }
        };
        side.append(b);
      });
    } catch (e) { side.textContent = e.message; }
  };

  // Shrink photos before upload.
  q("#ai-file").onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const bmp = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const cv = document.createElement("canvas"); cv.width = bmp.width * k; cv.height = bmp.height * k;
      const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(bmp, 0, 0, cv.width, cv.height);
      image = {mime: "image/jpeg", data: cv.toDataURL("image/jpeg", .85).split(",")[1], name: f.name};
      renderPick(f.name);
    } catch (x) { toast("Could not read that image", 1); }
  };

  const send = async () => {
    const t = q("#ai-text"), text = t.value.trim(), img = image, mine = view;
    if (sending || (!text && !img)) return;
    sending = true; q("#ai-send").disabled = true;
    t.value = ""; autoResize(); image = null; renderPick(""); q("#ai-file").value = "";
    bubble("user", text + (img ? " 📎" : "")); const w = spinner(); fab.firstElementChild.style.animation = "spinLogo 1s linear infinite";
    try {
      const r = await call("aiSend", {chat_id: chat, text, image: img ? {mime: img.mime, data: img.data} : null});
      if (mine === view) { chat = r.chat_id; bubble("assistant", r.reply); r.actions.forEach(card); }
    } catch (e) {
      if (mine === view) {
        bubble("assistant", e.message); t.value = text; autoResize();
        if (img) { image = img; renderPick(img.name || "image"); }
      }
    } finally { w.remove(); sending = false; q("#ai-send").disabled = false; fab.firstElementChild.style.animation = ""; }
  };

  q("#ai-send").onclick = send;
  q("#ai-text").addEventListener("input", autoResize);
  q("#ai-text").onkeydown = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } };
  q("#ai-hist").onclick = () => { box.classList.toggle("side"); if (box.classList.contains("side")) history(); };
  q("#ai-new").onclick = fresh;
  q("#ai-x").onclick = () => { box.hidden = true; fab.hidden = false; fresh(); };
  fab.onclick = () => { fab.hidden = true; box.hidden = false; fresh(); };

  // Show the button only to a signed-in business user.
  setInterval(() => {
    const ok = !!(S.user && S.user.role !== "admin" && !q("#app").hidden);
    if (!ok) box.hidden = true;
    fab.hidden = !ok || !box.hidden;
  }, 1000);
})();
