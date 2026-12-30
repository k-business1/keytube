// EBMS-jibu — Inex AI chat widget. Load after app.js.
(() => {
  const logo = "assets/images/logo.png";
  document.head.insertAdjacentHTML("beforeend", `<style>
#ai-fab{position:fixed;right:18px;bottom:70px;z-index:80;width:56px;height:56px;border-radius:50%;border:1px solid var(--bd);background:#fff;box-shadow:0 8px 22px rgba(11,42,111,.2);cursor:pointer;padding:9px}
#ai-fab img,.ai-head img{width:100%;height:100%;object-fit:contain}
#ai{position:fixed;right:18px;bottom:70px;z-index:90;width:min(720px,calc(100vw - 36px));height:min(620px,calc(100dvh - 90px));display:flex;background:#fff;border:1px solid var(--bd);border-radius:16px;overflow:hidden;box-shadow:0 16px 48px rgba(11,42,111,.22)}
#ai-side{width:210px;flex-shrink:0;border-right:1px solid var(--bd);background:var(--bg);overflow-y:auto;padding:10px;display:none}
#ai.side #ai-side{display:block}
#ai-side button{display:block;width:100%;text-align:left;border:0;background:none;padding:9px;border-radius:8px;cursor:pointer;font-size:13px;color:var(--tx);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ai-side button:hover,#ai-side button.on{background:var(--blue-light)}
.ai-main{flex:1;min-width:0;display:flex;flex-direction:column}
.ai-head{display:flex;align-items:center;gap:8px;padding:10px;border-bottom:1px solid var(--bd)}
.ai-head span{width:28px;height:28px}.ai-head b{flex:1;color:var(--navy)}
#ai-log{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px}
.ai-m{max-width:85%;padding:9px 13px;border-radius:14px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px}
.ai-m.user{align-self:flex-end;background:var(--blue);color:#fff}
.ai-m.assistant{align-self:flex-start;background:var(--blue-light)}
.ai-card{border:1px solid var(--bd);border-left:5px solid var(--blue);border-radius:12px;padding:10px 12px;font-size:13px;display:flex;flex-direction:column;gap:6px;flex-shrink:0}
.ai-card div{display:flex;justify-content:space-between;gap:12px}
.ai-wait{display:flex;align-items:center;gap:8px;color:var(--mut);font-size:13px}
.ai-wait img{width:28px;height:28px;animation:spinLogo 1s linear infinite}
#ai-file{display:none}#ai-pick{font-size:12px;color:var(--mut);padding:0 12px}
.ai-in{display:flex;gap:6px;padding:10px;border-top:1px solid var(--bd);align-items:flex-end}
.ai-in textarea{flex:1;min-width:0;resize:none;border:1px solid var(--bd);border-radius:10px;padding:9px;font:inherit}
@media(max-width:820px){#ai{inset:0;width:100%;height:100dvh;border-radius:0}#ai-side{width:65%}#ai-fab{bottom:135px;right:12px}}
@media print{#ai,#ai-fab{display:none!important}}
</style>`);
  document.body.insertAdjacentHTML("beforeend", `
<button id="ai-fab" type="button" title="Inex AI" hidden><img src="${logo}" alt="Inex AI"></button>
<div id="ai" hidden><div id="ai-side"></div><div class="ai-main">
<div class="ai-head"><button class="btn sm" id="ai-hist" type="button" title="Chats">☰</button><span><img src="${logo}" alt=""></span><b>Inex AI</b><button class="btn sm" id="ai-new" type="button">New</button><button class="btn sm" id="ai-x" type="button">✕</button></div>
<div id="ai-log"></div><div id="ai-pick"></div>
<div class="ai-in"><label class="btn sm" title="Attach image">📎<input id="ai-file" type="file" accept="image/*"></label><textarea id="ai-text" rows="2" placeholder="Ask Inex AI..."></textarea><button class="btn sm" id="ai-send" type="button">Send</button></div>
</div></div>`);

  const q = s => document.querySelector(s), box = q("#ai"), fab = q("#ai-fab"), log = q("#ai-log");
  let chat = "", image = null, sending = false, view = 0; // view changes when the chat on screen changes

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
    view++; chat = ""; image = null; q("#ai-pick").textContent = ""; q("#ai-file").value = ""; log.innerHTML = "";
    box.classList.remove("side"); bubble("assistant", "👋 " + S.user.name);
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
    const side = q("#ai-side"); side.textContent = "Loading...";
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
      image = {mime: "image/jpeg", data: cv.toDataURL("image/jpeg", .85).split(",")[1]};
      q("#ai-pick").textContent = "📎 " + f.name;
    } catch (x) { toast("Could not read that image", 1); }
  };

  const send = async () => {
    const t = q("#ai-text"), text = t.value.trim(), img = image, mine = view;
    if (sending || (!text && !img)) return;
    sending = true; t.value = ""; image = null; q("#ai-pick").textContent = ""; q("#ai-file").value = "";
    bubble("user", text + (img ? " 📎" : "")); const w = spinner(); fab.firstElementChild.style.animation = "spinLogo 1s linear infinite";
    try {
      const r = await call("aiSend", {chat_id: chat, text, image: img});
      if (mine === view) { chat = r.chat_id; bubble("assistant", r.reply); r.actions.forEach(card); }
    } catch (e) {
      if (mine === view) { bubble("assistant", e.message); t.value = text; image = img; if (img) q("#ai-pick").textContent = "📎 image"; }
    } finally { w.remove(); sending = false; fab.firstElementChild.style.animation = ""; }
  };

  q("#ai-send").onclick = send;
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
