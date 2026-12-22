/* Subscription banner, paused screen and software-owner console. Loaded after app.js. */
(function(){
  const enterBusiness = enter;
  let timer = null;
  function banner(s){
    let b=$("#subban");
    if(!s.message||s.role!=="owner"){ if(b) b.remove(); return; }
    if(!b){ b=document.createElement("div"); b.id="subban"; b.className="al"; $(".top").after(b); }
    b.textContent=s.message;
  }
  function shell(title){
    clearInterval(poll); $("#login").hidden=true; $("#app").hidden=false; $("#bt").hidden=true;
    $("#menu").innerHTML=""; $("#ham").hidden=true; $("#ttl").textContent=title; S={}; // no S.user: hash routing stays off
  }
  // Branch staff: the business is paused, they can only call the owner
  function staffPaused(msg){
    shell("Temporarily paused");
    $("#view").innerHTML=`<div class="card"><h3>Temporarily paused</h3><div class="al">${esc(msg||"This account is temporarily paused. Please call the owner.")}</div><button class="btn p" onclick="location.reload()">Check again</button> <button class="btn" onclick="document.getElementById('lo').click()">Sign out</button></div>`;
  }
  // Owner: subscription status, how to pay, renewal request, history (used as the single page when paused and as the Subscription menu page)
  const STATE={active:"Active",due:"Due soon",grace:"Expired - grace period",paused:"Paused"};
  function subHtml(d,solo){
    const s=d.sub, left=s.days_left, pend=d.requests.find(r=>r.status==="pending"), last=d.requests[0];
    const lines=[["Status",STATE[s.state]||s.state],["Paid until",esc(String(s.paid_until))],[left>=0?"Days left":"Expired",left>=0?left+" day"+(left===1?"":"s"):(-left)+" day"+(left===-1?"":"s")+" ago"],["Monthly fee",R(s.fee)]];
    const notice=s.message?`<div class="al">${esc(s.message)}</div>`:"";
    const payinfo=d.pay_info?`<h3 style="margin-top:14px">How to pay</h3><div class="al" style="white-space:pre-wrap">${esc(d.pay_info)}</div>`:"";
    let form;
    if(pend) form=`<div class="al">Payment sent on ${esc(String(pend.date).slice(0,10))} (${esc(pend.months)} month${pend.months==1?"":"s"}, reference ${esc(pend.reference)}). Waiting for approval.</div><button class="btn p" id="subchk">Check again</button>`;
    else form=`${last&&last.status==="rejected"?`<div class="al">Your last payment (reference ${esc(last.reference)}) was not accepted${last.note?": "+esc(last.note):""}. Please check the reference and send it again.</div>`:""}
      <form id="subf"><label>Months to pay<select name="months">${[1,2,3,4,5,6,9,12].map(m=>`<option value="${m}">${m}</option>`).join("")}</select></label>
      <label>Payment reference (MoMo transaction ID)<input name="reference" required minlength="4" maxlength="60" autocomplete="off"></label>
      <div class="msg" id="subamt"></div><button class="btn p big">Send payment for approval</button></form>`;
    const reqT=d.requests.length?tbl([["date","Date",r=>esc(String(r.date).slice(0,10))],["months","Months"],["amount","Amount",r=>R(r.amount)],["reference","Reference"],["status","Status"]],d.requests):"";
    const payT=d.payments.length?tbl([["date","Date",r=>esc(String(r.date).slice(0,10))],["months","Months"],["amount","Amount",r=>R(r.amount)],["paid_until","Paid until",r=>esc(String(r.paid_until).slice(0,10))]],d.payments):"";
    return `${solo?`<div class="card"><h3>Account paused</h3>${notice}<div class="msg">Your branches are paused until the renewal is approved. Branch staff are told to call you.</div></div>`:""}
    <div class="card"><h3>${solo?"Renew your subscription":"Subscription"}</h3>${solo?"":notice}<div class="grid stats">${lines.map(x=>`<div class="card stat"><small>${x[0]}</small><b>${x[1]}</b></div>`).join("")}</div>${payinfo}</div>
    <div class="card"><h3>Renew</h3>${form}</div>${reqT?`<div class="card"><h3>My payment requests</h3>${reqT}</div>`:""}${payT?`<div class="card"><h3>Approved payments</h3>${payT}</div>`:""}`;
  }
  function bindSub(d,again){
    const f=$("#subf"), amt=()=>{ if(f) $("#subamt").textContent="Amount to pay: "+R(d.sub.fee*f.months.value); };
    if(f){ amt(); f.months.onchange=amt; f.onsubmit=e=>{ e.preventDefault(); act(async()=>{ await API.call("subRequest",{months:f.months.value,reference:f.reference.value}); toast("Payment sent. Waiting for approval."); await again(); }); }; }
    const c=$("#subchk"); if(c) c.onclick=()=>act(again);
  }
  async function renewPage(){
    shell("Renew subscription");
    const d=await API.call("subInfo");
    if(d.sub.state!=="paused") return enter();   // approved meanwhile: open the app
    $("#view").innerHTML=subHtml(d,true); bindSub(d,renewPage);
  }
  P.subscription=async()=>{ const d=await API.call("subInfo"); $("#view").innerHTML=subHtml(d,false); bindSub(d,()=>P.subscription()); };
  OWN.splice(Math.max(0,OWN.findIndex(x=>x[0]==="settings")),0,["subscription","Subscription"]);
  // show the right page whatever action was refused because of the pause
  const callApp=API.call.bind(API);
  API.call=async function(a,d){
    try{ return await callApp(a,d); }
    catch(e){ if(e.code==="PAUSED"){ clearInterval(timer); clearInterval(poll); try{ const s=await callApp("subscription"); s.role==="owner"?await renewPage():staffPaused(s.message); }catch(x){} } throw e; }
  };
  // sign-in: keep the "call the owner" message on the login page
  const loginApp=API.login;
  API.login=async function(u,p){
    try{ return await loginApp.call(API,u,p); }
    catch(e){ if(/temporarily paused/i.test(e.message)){ const l=$("#lerr"); l.textContent=e.message; l.classList.add("bad"); } throw e; }
  };
  async function admin(){
    shell("Software Owner"); $("#av").textContent="S";
    const d=await API.call("adminList");
    const inp=(n,l,t,v)=>`<label>${l}<input name="${n}" type="${t||"text"}" value="${v||""}"></label>`;
    const btn=(f,id,l)=>`<button class="btn sm" onclick="${f}('${id}')">${l}</button> `;
    $("#view").innerHTML=`<div class="card"><h3>New business</h3><form id="nb">${inp("name","Business name")}${inp("owner_name","Owner name")}${inp("username","Username (@ebms is added)")}${inp("password","Initial password (min 8)","password")}${inp("email","Owner email (for reminders)","email")}${inp("fee","Monthly fee (RWF)","number")}${inp("paid_until","Paid until","date",todayS())}<button class="btn p">Create</button></form></div>
      <div class="card"><h3>Payment requests</h3>${tbl([["b","Business",r=>esc(nm(d.businesses,"business_id",r.business_id))],["date","Date",r=>esc(String(r.date).slice(0,10))],["months","Months"],["amount","Amount",r=>R(r.amount)],["reference","Reference"],
        ["x","",r=>btn("admOk",r.request_id,"Approve")+btn("admNo",r.request_id,"Reject")]],d.requests)}</div>
      <div class="card"><h3>Payment instructions (shown to business owners)</h3><form id="pi"><label>Text<textarea name="text" rows="3" style="width:100%">${esc(d.pay_info||"")}</textarea></label><button class="btn p">Save</button></form></div>
      <div class="card"><h3>Businesses</h3>${tbl([["name","Business"],["username","Username"],["fee","Fee",r=>R(r.fee)],["paid_until","Paid until"],["state","Status",r=>esc(r.blocked?"blocked":r.state)],
        ["x","",r=>btn("admPay",r.business_id,"Approve payment")+btn("admBlock",r.business_id,r.blocked?"Unblock":"Block")+btn("admEdit",r.business_id,"Fee / email")+btn("admPw",r.business_id,"Reset password")]],d.businesses)}</div>
      <div class="card"><h3>Approved payments</h3>${tbl([["date","Date",r=>D(r.date).slice(0,10)],["b","Business",r=>esc(nm(d.businesses,"business_id",r.business_id))],["amount","Amount",r=>R(r.amount)],["months","Months"],["reference","Reference"],["paid_until","Paid until",r=>D(r.paid_until).slice(0,10)]],d.payments)}</div>`;
    $("#nb").onsubmit=e=>{e.preventDefault();act(async()=>{const r=await API.call("adminCreate",Object.fromEntries(new FormData(e.target)));toast("Created "+r.username);await admin()})};
    const find=id=>d.businesses.find(x=>x.business_id===id), run=(a,p)=>act(async()=>{await API.call(a,p);toast("Saved");await admin()});
    window.admPay=id=>{const b=find(id),m=prompt("Approve how many months for "+b.name+"?","1");if(!m)return;const a=prompt("Amount received (RWF)",b.fee*m);if(a===null)return;const ref=prompt("Payment reference (MoMo ID)","");if(ref===null)return;run("adminApprove",{business_id:id,months:m,amount:a,reference:ref})};
    window.admOk=id=>{const q=d.requests.find(x=>x.request_id===id),b=find(q.business_id);if(!confirm("Approve "+q.months+" month(s) for "+b.name+"?\nReference: "+q.reference))return;const a=prompt("Amount received (RWF)",q.amount);if(a===null)return;run("adminApprove",{business_id:q.business_id,months:q.months,amount:a,reference:q.reference})};
    window.admNo=id=>{const n=prompt("Reason (shown to the owner)","Reference not found");if(n!==null)run("adminReject",{request_id:id,note:n})};
    $("#pi").onsubmit=e=>{e.preventDefault();run("adminPayInfo",{text:e.target.text.value})};
    window.admBlock=id=>{const b=find(id);if(confirm((b.blocked?"Unblock ":"Block ")+b.name+"?"))run("adminUpdate",{business_id:id,blocked:!b.blocked})};
    window.admEdit=id=>{const b=find(id),f=prompt("Monthly fee (RWF)",b.fee);if(f===null)return;const m=prompt("Owner email",b.email||"");if(m!==null)run("adminUpdate",{business_id:id,fee:f,email:m})};
    window.admPw=id=>{const p=prompt("New password for the owner (min 8)");if(p)run("adminResetPw",{business_id:id,password:p})};
  }
  async function check(){
    try{ const s=await API.call("subscription"); if(s.state==="paused"){ clearInterval(timer); clearInterval(poll); s.role==="owner"?renewPage():staffPaused(s.message); } else banner(s); }catch(e){}
  }
  enter=async function(){
    $("#ham").hidden=false; clearInterval(timer);
    let s;
    try{ s=await API.call("subscription"); }
    catch(e){ if(e.message==="Unknown action") return admin(); throw e; } // only the software owner has no subscription
    if(s.state==="paused") return s.role==="owner"?renewPage():staffPaused(s.message);
    await enterBusiness(); banner(s); timer=setInterval(check,600000);
  };
})();
