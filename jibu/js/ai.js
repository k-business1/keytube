// EBMS-jibu — Inex AI chat widget. Load after app.js.
(() => {
  const logo = "assets/images/logo.png";
  document.head.insertAdjacentHTML("beforeend", `<style>
:root{--ai-nav-h:64px}
#ai-fab{position:fixed;right:18px;bottom:70px;z-index:80;width:56px;height:56px;border-radius:50%;border:1px solid var(--bd);background:#fff;box-shadow:0 8px 22px rgba(11,42,111,.2);cursor:pointer;padding:9px;transition:transform .18s ease,box-shadow .18s ease}
#ai-fab:hover{transform:translateY(-2px);box-shadow:0 12px 26px rgba(11,42,111,.28)}
#ai-fab img,.ai-head img{width:100%;height:100%;object-fit:contain}
#ai{position:fixed;right:18px;bottom:70px;z-index:90;width:min(740px,calc(100vw - 36px));height:min(640px,calc(100dvh - 90px));display:flex;background:#fff;border:1px solid var(--bd);border-radius:22px;overflow:hidden;box-shadow:0 18px 50px rgba(11,42,111,.22)}
#ai-side{width:220px;flex-shrink:0;border-right:1px solid var(--bd);background:var(--bg);overflow-y:auto;padding:10px;display:none;scrollbar-width:none;-ms-overflow-style:none}
#ai.side #ai-side{display:block}
#ai-side button{display:block;width:100%;text-align:left;border:0;background:none;padding:9px 10px;border-radius:10px;cursor:pointer;font-size:13px;color:var(--tx);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:background .15s ease}
#ai-side button:hover,#ai-side button.on{background:var(--blue-light);color:var(--navy);font-weight:600}
.ai-main{flex:1;min-width:0;display:flex;flex-direction:column;background:#f8faff}
.ai-head{display:flex;align-items:center;gap:8px;padding:11px 14px;background:#fff;border-bottom:1px solid var(--bd)}
.ai-head span{width:28px;height:28px;display:flex;align-items:center;justify-content:center}.ai-head b{flex:1;color:var(--navy);font-size:15px}
#ai-log{flex:1;overflow-y:auto;padding:14px 16px;display:flex;flex-direction:column;gap:10px;scrollbar-width:none;-ms-overflow-style:none}
#ai-log::-webkit-scrollbar,#ai-side::-webkit-scrollbar{width:6px;height:6px}
#ai-log::-webkit-scrollbar-track,#ai-side::-webkit-scrollbar-track{background:transparent}
#ai-log::-webkit-scrollbar-thumb,#ai-side::-webkit-scrollbar-thumb{background:transparent;border-radius:999px}
#ai-log.scrolling,#ai-side.scrolling{scrollbar-width:thin;scrollbar-color:#2563eb transparent}
#ai-log.scrolling::-webkit-scrollbar-thumb,#ai-side.scrolling::-webkit-scrollbar-thumb{background:linear-gradient(180deg,#3b82f6,#1d4ed8)}
.ai-m{max-width:82%;padding:10px 14px;border-radius:16px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px;line-height:1.48}
.ai-m.user{align-self:flex-end;background:linear-gradient(135deg,#2563eb,#1d4ed8);color:#fff;border-bottom-right-radius:5px;box-shadow:0 4px 12px rgba(37,99,235,.22)}
.ai-m.assistant{align-self:flex-start;background:#fff;color:var(--tx);border:1px solid var(--bd);border-bottom-left-radius:5px;white-space:normal}
.ai-m ol,.ai-m ul{margin:4px 0 4px 18px;padding:0;display:flex;flex-direction:column;gap:5px}
.ai-m code{background:#f1f5f9;padding:1px 5px;border-radius:5px;font-size:.9em}
.ai-m pre{background:#0f172a;color:#f8fafc;padding:10px 12px;border-radius:10px;overflow-x:auto;margin:6px 0;font-size:12.5px}
.ai-m pre code{background:none;padding:0;color:inherit}
.ai-m sup{font-size:.72em;line-height:0}
.ai-card{background:#fff;border:1px solid var(--bd);border-left:4px solid var(--blue,#2563eb);border-radius:12px;padding:10px 12px;font-size:13px;display:flex;flex-direction:column;gap:6px;flex-shrink:0}
.ai-card div{display:flex;justify-content:space-between;gap:12px}
.ai-wait{display:flex;align-items:center;gap:8px;color:var(--mut);font-size:13px}
.ai-wait img{width:24px;height:24px;animation:spinLogo 1s linear infinite}
#ai-file{display:none}
#ai-pick{font-size:12px;color:var(--navy);padding:0 16px 6px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#ai-pick:empty{display:none}
.ai-chip{display:inline-flex;align-items:center;gap:6px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:999px;padding:3px 10px}
.ai-chip button{border:0;background:none;color:inherit;cursor:pointer;font-size:13px;line-height:1;padding:0}
.ai-in-wrap{padding:8px 14px calc(12px + env(safe-area-inset-bottom,0px));background:#fff;border-top:1px solid var(--bd)}
.ai-pill{display:flex;align-items:center;gap:6px;min-height:52px;background:#fff;border:1px solid #dce3ee;border-radius:999px;padding:6px 8px 6px 10px;box-shadow:0 4px 16px rgba(15,23,42,.06);transition:border-color .15s ease,box-shadow .15s ease}
.ai-pill:focus-within{border-color:#93c5fd;box-shadow:0 6px 20px rgba(37,99,235,.12)}
.ai-plus{width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#1f2937;flex-shrink:0;transition:background .15s ease}
.ai-plus:hover{background:#f1f5f9}
.ai-plus svg,.ai-mic svg,.ai-up svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.ai-pill textarea{flex:1;min-width:0;height:36px;max-height:112px;overflow-y:auto;resize:none;border:0;background:transparent;padding:7px 4px;font:inherit;font-size:15px;line-height:22px;color:#111827;outline:none;scrollbar-width:none}
.ai-pill textarea::placeholder{color:#374151}
.ai-mode-wrap{position:relative;flex-shrink:0}
.ai-mode{display:inline-flex;align-items:center;gap:4px;height:34px;padding:0 10px;border:0;border-radius:999px;background:transparent;color:#1f2937;font-size:13px;font-weight:500;cursor:pointer;white-space:nowrap}
.ai-mode:hover{background:#f1f5f9}
.ai-mode svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.ai-menu{position:absolute;right:0;bottom:calc(100% + 8px);min-width:140px;background:#fff;border:1px solid #dce3ee;border-radius:14px;padding:4px;box-shadow:0 12px 28px rgba(15,23,42,.14);display:none;z-index:110}
.ai-menu.open{display:block}
.ai-menu button{display:flex;width:100%;align-items:center;justify-content:space-between;border:0;background:none;padding:8px 12px;border-radius:10px;font-size:13px;color:#111827;cursor:pointer}
.ai-menu button:hover,.ai-menu button.on{background:#eff6ff;color:#1d4ed8;font-weight:600}
.ai-mic{width:36px;height:36px;border:0;border-radius:50%;background:transparent;color:#374151;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:background .15s ease,color .15s ease}
.ai-mic:hover{background:#f1f5f9}
.ai-mic.rec{background:#fee2e2;color:#dc2626}
.ai-up{width:40px;height:40px;border:0;border-radius:50%;background:#a8cef8;color:#0f172a;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:background .15s ease,transform .12s ease,color .15s ease}
.ai-up.ready{background:#2563eb;color:#fff}
.ai-up:hover:not(:disabled){transform:translateY(-1px)}
.ai-up:disabled{opacity:.65;cursor:not-allowed;transform:none}
@media(max-width:820px){
  #ai{top:0;left:0;right:0;bottom:calc(var(--ai-nav-h) + env(safe-area-inset-bottom,0px));width:100vw;height:auto;max-height:calc(100dvh - var(--ai-nav-h) - env(safe-area-inset-bottom,0px));border-radius:0;border:0;z-index:95}
  #ai-side{position:fixed;inset:0 auto 0 0;width:min(76vw,270px);height:100%;z-index:105;box-shadow:12px 0 32px rgba(15,23,42,.22);display:none!important}
  #ai.side #ai-side{display:block!important}
  .ai-m{max-width:90%}
  .ai-mode{padding:0 7px;font-size:12px}
  .ai-pill{min-height:48px;padding:5px 6px 5px 8px}
  #ai-fab{bottom:calc(var(--ai-nav-h) + 12px + env(safe-area-inset-bottom,0px));right:14px;z-index:94}
}
@media(max-width:420px){
  .ai-mode span{max-width:54px;overflow:hidden;text-overflow:ellipsis}
  .ai-pill textarea{font-size:14px}
}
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
      <div class="ai-pill">
        <label class="ai-plus" title="Attach image">
          <svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>
          <input id="ai-file" type="file" accept="image/*">
        </label>
        <textarea id="ai-text" rows="1" placeholder="ask inex"></textarea>
        <div class="ai-mode-wrap">
          <button class="ai-mode" id="ai-mode-btn" type="button" aria-expanded="false">
            <span id="ai-mode-label">Auto</span>
            <svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>
          </button>
          <div class="ai-menu" id="ai-mode-menu" role="menu">
            <button type="button" class="on" data-mode="auto">Auto</button>
            <button type="button" data-mode="fast">Fast</button>
            <button type="button" data-mode="deep">Deep</button>
          </div>
        </div>
        <button class="ai-mic" id="ai-mic" type="button" title="Voice input" aria-label="Voice input">
          <svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/></svg>
        </button>
        <button class="ai-up" id="ai-send" type="button" title="Send" aria-label="Send message">
          <svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
        </button>
      </div>
    </div>
  </div>
</div>`);

  const q = s => document.querySelector(s), box = q("#ai"), fab = q("#ai-fab"), log = q("#ai-log"), side = q("#ai-side");
  let chat = "", image = null, sending = false, view = 0, mode = "auto", rec = null;

  // Auto-measure the mobile bottom nav bar so #ai and #ai-fab sit above it.
  const syncNavOffset = () => {
    const nav = document.querySelector("nav.bottom-nav, .bottom-nav, .tab-bar, [data-bottom-nav]");
    const h = nav && nav.offsetParent !== null ? Math.round(nav.getBoundingClientRect().height) : 0;
    document.documentElement.style.setProperty("--ai-nav-h", (h || 64) + "px");
  };
  syncNavOffset();
  window.addEventListener("resize", syncNavOffset, { passive: true });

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

  const formatMarkdown = raw => {
    const blocks = [];
    let s = String(raw || "").replace(/\r\n/g, "\n");
    // Protect fenced code blocks first.
    s = s.replace(/```([\w-]*)\n?([\s\S]*?)```/g, (_, lang, code) => {
      const idx = blocks.push(`<pre><code>${esc(code.trimEnd())}</code></pre>`) - 1;
      return `\u0000BLOCK${idx}\u0000`;
    });
    s = esc(s);
    // Inline math like $m^3$ and m^3 -> m³
    s = s.replace(/\$([^$\n]+)\$/g, (_, inner) => inner.replace(/\^(\d+)/g, "<sup>$1</sup>"));
    s = s.replace(/\bm\^3\b/g, "m³");
    // Inline code, bold, italic
    s = s.replace(/`([^`\n]+)`/g, "<code>$1</code>");
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>");
    // Ordered & unordered lists
    const lines = s.split("\n");
    const out = [];
    let listType = null;
    const closeList = () => {
      if (listType) { out.push(listType === "ol" ? "</ol>" : "</ul>"); listType = null; }
    };
    for (const line of lines) {
      const olMatch = line.match(/^\d+\.\s+(.*)$/);
      const ulMatch = line.match(/^[-*]\s+(.*)$/);
      if (olMatch) {
        if (listType !== "ol") { closeList(); out.push("<ol>"); listType = "ol"; }
        out.push(`<li>${olMatch[1]}</li>`);
      } else if (ulMatch) {
        if (listType !== "ul") { closeList(); out.push("<ul>"); listType = "ul"; }
        out.push(`<li>${ulMatch[1]}</li>`);
      } else {
        closeList();
        out.push(line);
      }
    }
    closeList();
    return out.join("<br>").replace(/<\/(ol|ul)><br>/g, "</$1>").replace(/<br><(ol|ul)>/g, "<$1>")
      .replace(/\u0000BLOCK(\d+)\u0000/g, (_, i) => blocks[Number(i)]);
  };

  const syncSendState = () => {
    const hasContent = !!(q("#ai-text").value.trim() || image);
    const btn = q("#ai-send");
    btn.classList.toggle("ready", hasContent);
    btn.disabled = sending;
  };

  const autoResize = () => {
    const t = q("#ai-text");
    t.style.height = "36px";
    t.style.height = Math.min(t.scrollHeight, 112) + "px";
    syncSendState();
  };

  const renderPick = name => {
    const pick = q("#ai-pick");
    if (!name) { pick.innerHTML = ""; syncSendState(); return; }
    pick.innerHTML = `<span class="ai-chip">📎 <span>${esc(name)}</span><button type="button" title="Remove">✕</button></span>`;
    pick.querySelector("button").onclick = () => { image = null; q("#ai-file").value = ""; renderPick(""); };
    syncSendState();
  };

  const call = (action, data) => { quiet = true; const p = API.call(action, data); quiet = false; return p; };
  const scroll = () => { log.scrollTop = log.scrollHeight; };
  const bubble = (role, text) => {
    const d = document.createElement("div");
    d.className = "ai-m " + role;
    if (role === "assistant") d.innerHTML = formatMarkdown(text);
    else d.textContent = text;
    log.append(d); scroll(); return d;
  };
  const spinner = () => {
    const d = document.createElement("div"); d.className = "ai-wait";
    d.innerHTML = `<img src="${logo}" alt=""><span class="cloud-sync"><style>.cloud-sync{display:inline-flex;align-items:center;height:1.4em;overflow:hidden;font-weight:500;vertical-align:middle}.cloud-sync-track{display:flex;flex-direction:column;line-height:1.4em;animation:cloud-slide 6s cubic-bezier(.22,1,.36,1) infinite}.cloud-sync-track span{height:1.4em;white-space:nowrap;animation:cloud-drift 2.4s ease-in-out infinite}@keyframes cloud-slide{0%,18%{transform:translateY(0)}25%,43%{transform:translateY(-25%)}50%,68%{transform:translateY(-50%)}75%,93%{transform:translateY(-75%)}100%{transform:translateY(0)}}@keyframes cloud-drift{0%,100%{transform:translateX(0);opacity:.75}50%{transform:translateX(4px);opacity:1}}</style><span class="cloud-sync-track"><span>Thinking...</span><span>Analysing data...</span><span>Reading...</span><span>Re-analysing...</span></span></span>`; log.append(d); scroll(); return d;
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

  // Mode selector (Auto / Fast / Deep)
  const modeBtn = q("#ai-mode-btn"), modeMenu = q("#ai-mode-menu");
  modeBtn.onclick = e => {
    e.stopPropagation();
    const open = modeMenu.classList.toggle("open");
    modeBtn.setAttribute("aria-expanded", String(open));
  };
  modeMenu.querySelectorAll("button").forEach(btn => {
    btn.onclick = () => {
      mode = btn.dataset.mode;
      q("#ai-mode-label").textContent = btn.textContent;
      modeMenu.querySelectorAll("button").forEach(b => b.classList.toggle("on", b === btn));
      modeMenu.classList.remove("open");
      modeBtn.setAttribute("aria-expanded", "false");
    };
  });
  document.addEventListener("click", () => { modeMenu.classList.remove("open"); modeBtn.setAttribute("aria-expanded", "false"); });

  // Voice input (Web Speech API)
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const micBtn = q("#ai-mic");
  if (!SpeechRec) {
    micBtn.style.display = "none";
  } else {
    micBtn.onclick = () => {
      if (rec) { rec.stop(); return; }
      rec = new SpeechRec();
      rec.interimResults = true;
      const startText = q("#ai-text").value;
      micBtn.classList.add("rec");
      rec.onresult = ev => {
        const transcript = Array.from(ev.results).map(r => r[0].transcript).join("");
        q("#ai-text").value = (startText ? startText + " " : "") + transcript;
        autoResize();
      };
      rec.onend = rec.onerror = () => { micBtn.classList.remove("rec"); rec = null; };
      rec.start();
    };
  }

  const send = async () => {
    const t = q("#ai-text"), text = t.value.trim(), img = image, mine = view;
    if (sending || (!text && !img)) return;
    if (rec) rec.stop();
    sending = true;
    t.value = ""; autoResize(); image = null; renderPick(""); q("#ai-file").value = "";
    bubble("user", text + (img ? " 📎" : "")); const w = spinner(); fab.firstElementChild.style.animation = "spinLogo 1s linear infinite";
    try {
      const r = await call("aiSend", {chat_id: chat, text, mode, image: img ? {mime: img.mime, data: img.data} : null});
      if (mine === view) { chat = r.chat_id; bubble("assistant", r.reply); r.actions.forEach(card); }
    } catch (e) {
      if (mine === view) {
        bubble("assistant", e.message); t.value = text; autoResize();
        if (img) { image = img; renderPick(img.name || "image"); }
      }
    } finally { w.remove(); sending = false; syncSendState(); fab.firstElementChild.style.animation = ""; }
  };

  q("#ai-send").onclick = send;
  q("#ai-text").addEventListener("input", autoResize);
  q("#ai-text").onkeydown = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } };
  q("#ai-hist").onclick = () => { box.classList.toggle("side"); if (box.classList.contains("side")) history(); };
  q("#ai-new").onclick = fresh;
  q("#ai-x").onclick = () => { box.hidden = true; fab.hidden = false; fresh(); };
  fab.onclick = () => { fab.hidden = true; box.hidden = false; fresh(); };
  setInterval(() => {
    syncNavOffset();
    const isUser = !!(S.user && S.user.role !== "admin");
    const isAdmin = q("#ttl").textContent === "Software Owner";
    const ok = !q("#app").hidden && (isUser || isAdmin);
    if (!ok) box.hidden = true;
    fab.hidden = !ok || !box.hidden;
    document.body.classList.toggle("ai-open", !box.hidden);
  }, 1000);
})();
