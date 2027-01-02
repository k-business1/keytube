let S={},poll=null,chart=null,busy=false;
const $=s=>document.querySelector(s),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const R=n=>n==null||n===""?"—":Math.round(+n).toLocaleString()+" RWF",N=n=>Number(n||0).toLocaleString(undefined,{maximumFractionDigits:3});
const todayS=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const D=x=>esc(String(x||"").slice(0,16).replace("T"," "));
const toast=(m,e)=>{const t=document.createElement("div");t.className="toast"+(e?" err":"");t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),3500)};
async function act(fn){if(busy)return;busy=true;try{await fn()}catch(e){toast(e.message,1)}finally{busy=false}}
const opts=(a,v,l)=>a.map(x=>`<option value="${esc(x[v])}">${esc(typeof l==="function"?l(x):x[l])}</option>`).join("");
const nm=(a,k,v,n="name")=>(a.find(x=>x[k]===v)||{})[n]||v||"";
const tbl=(cols,rows)=>(cols=cols.filter(c=>c[1]!=="Branch"||(S.user&&S.user.role==="owner")),`<div class="scroll"><table><thead><tr>${cols.map(c=>`<th>${c[1]}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${cols.map(c=>`<td>${c[2]?c[2](r):esc(r[c[0]])}</td>`).join("")}</tr>`).join("")||`<tr><td colspan="${cols.length}" class="msg">No records yet.</td></tr>`}</tbody></table></div>`);

// ---- Professional non-blocking loading indicator ----
let quiet=false,pending=0;
document.head.insertAdjacentHTML("beforeend",`<style>
@keyframes spinLogo{to{transform:rotate(360deg)}}
@keyframes barSlide{0%{background-position:200% 0}100%{background-position:-200% 0}}
#loader img{width:64px;height:64px;object-fit:contain;animation:spinLogo 1.2s linear infinite;transform-origin:center center}
#busy{position:fixed;top:0;left:0;right:0;height:3px;z-index:9999;pointer-events:none;background:linear-gradient(90deg,#0b2a6f 0%,#1763f6 40%,#38bdf8 50%,#1763f6 60%,#0b2a6f 100%);background-size:200% 100%;animation:barSlide 1.1s linear infinite;box-shadow:0 1px 6px rgba(23,99,246,.35)}
#busy[hidden]{display:none}
#busy-pill{position:fixed;bottom:18px;right:18px;z-index:9998;display:inline-flex;align-items:center;gap:9px;padding:7px 14px 7px 10px;border-radius:999px;background:#ffffff;color:#0b2a6f;border:1px solid #dce6f9;font-size:12.5px;font-weight:600;letter-spacing:.2px;box-shadow:0 8px 22px rgba(11,42,111,.14);pointer-events:none}
#busy-pill[hidden]{display:none}
#busy-pill .orbit-track{width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#f2f6ff}
#busy-pill img{width:16px;height:16px;object-fit:contain;animation:spinLogo 1s linear infinite}
@media(max-width:820px){#busy-pill{bottom:80px;right:12px}}
</style>`);
document.body.insertAdjacentHTML("beforeend",'<div id="busy" hidden></div><div id="busy-pill" hidden><span class="orbit-track"><img src="assets/images/logo.png" alt=""></span><span>Syncing...</span></div>');
const _call=API.call.bind(API);
API.call=async(action,data)=>{
  const show=!quiet&&action!=="status";
  if(show){pending++;$("#busy").hidden=false;$("#busy-pill").hidden=false}
  try{return await _call(action,data)}
  finally{if(show&&--pending===0){$("#busy").hidden=true;$("#busy-pill").hidden=true}}
};
const own=()=>S.user.role==="owner";
const OWN=[["dashboard","Dashboard"],["branches","Branches"],["sales","Sales"],["salesreturns","Sales Returns"],["waterloss","Water Loss"],["production","Bottles Produced"],["readings","Production / Machine Readings"],["fnf","FNF Management"],["expenses","Expenses"],["employees","Employees"],["salaries","Salaries"],["inventory","Inventory"],["finance","Financial Management"],["reports","Reports"],["users","Users & Permissions"],["settings","Settings"],["audit","Audit Logs"]];
const MGR=[["dashboard","Dashboard"],["sales","Sales"],["salesreturns","Sales Returns"],["waterloss","Water Loss"],["production","Bottles Produced"],["readings","Machine Readings"],["expenses","Expenses"],["inventory","Inventory"],["reports","Branch Reports"]];
const OPR=[["sales","Sales"],["production","Bottles Produced"]];
const menu=()=>S.user.role==="owner"?OWN:S.user.role==="manager"?MGR:OPR;

async function section(cfg){
  const div=document.createElement("div");div.className="card";const fs=cfg.f||[];
  const br=cfg.branch&&own()?`<label>Branch<select name="branch_id">${cfg.branch==="opt"?'<option value="">All branches</option>':""}${opts(S.branches,"branch_id","name")}</select></label>`:"";
  div.innerHTML=`<h3>${cfg.t}</h3>`+(fs.length?`<form>${br}${fs.map(f=>`<label>${f[1]}${f[2]==="select"?`<select name="${f[0]}">${f[3]}</select>`:`<input name="${f[0]}" type="${f[2]}" value="${esc(f[3]||"")}" ${f[2]==="number"?'step="any" min="0"':""}>`}</label>`).join("")}<button class="btn p">${cfg.bt||"Save"}</button></form>`:"")+`<div class="lst"></div>`;
  const load=async()=>{if(!cfg.list)return;const rows=await API.call("list",{sheet:cfg.list,branch_id:(div.querySelector("[name=branch_id]")||{}).value||""});div.querySelector(".lst").innerHTML=tbl(cfg.cols(),rows)};
  const fm=div.querySelector("form");
  if(fm)fm.onsubmit=e=>{e.preventDefault();act(async()=>{const rec={};fs.forEach(f=>rec[f[0]]=fm.elements[f[0]].value);const b=fm.elements.branch_id?fm.elements.branch_id.value:"";
    cfg.act?await API.call(cfg.act,Object.assign({branch_id:b},rec)):await API.call("save",{sheet:cfg.sheet,branch_id:b,record:Object.assign({branch_id:b},rec)});
    toast("Saved");fm.reset();
    // reload branches/products/categories so dropdowns show new records
    if(["Branches","Products","ExpenseCategories"].includes(cfg.sheet)){S=await API.call("lookups");go()}else if(cfg.reload)go();else await load()})};
  $("#view").append(div);load().catch(e=>toast(e.message,1));return div;
}
const tgl=(sheet,key)=>r=>`<button class="btn sm" onclick="tg('${sheet}','${r[key]}','${r.status}')">${r.status==="inactive"?"Activate":"Deactivate"}</button>`;
window.tg=(sheet,id,st)=>act(async()=>{await API.call("save",{sheet,record:{_id:id,status:st==="inactive"?"active":"inactive"}});S=await API.call("lookups");go()});
const bn=r=>esc(nm(S.branches,"branch_id",r.branch_id));
const prodOpt=c=>opts(S.products.filter(p=>!c||p.category===c),"product_id",p=>p.name+" ("+p.category+")");

const P={};
P.dashboard=async()=>{
  $("#view").innerHTML=`<div class="hero"><h1>Welcome back, ${esc(S.user.name)}!</h1><p>${own()?"All branches · ":""}EBMS-jibu</p></div>
  <div class="grid row"><div class="card"><h3>Revenue vs Costs (6 months)</h3><canvas id="ch" height="150"></canvas></div><div class="card"><h3>Alerts</h3><div id="al"></div><h3 style="margin-top:14px">Recent Activities</h3><div id="ac"></div></div></div>
  <div class="card flt"><select id="fp"><option value="">All products</option>${opts(S.products,"product_id","name")}</select><select id="fc"><option value="">All categories</option>${opts(S.cats,"name","name")}</select>${own()?`<select id="fb"><option value="">All branches</option>${opts(S.branches,"branch_id","name")}</select>`:""}<input type="date" id="ff"><input type="date" id="ft"><button class="btn p" id="fg">Apply</button></div>
  <div class="grid stats" id="kp"></div>${own()?'<div class="card"><h3>Branch comparison</h3><div id="bb"></div></div>':""}`;
  chart=null;
  const paint=async()=>{const d=await dashData();
    const k=[["Revenue",R(d.revenue)],["Operating costs",R(d.costs)],["FNF cost",R(d.fnf)],["Salaries",R(d.salaries)],["Net profit",R(d.profit)],["Sales today",R(d.todaySales)],["Water used",N(d.m3)+" m³"],["Unpaid FNF",R(d.unpaidFnf)],["Unpaid salaries",R(d.unpaidSalaries)],["Returned (replaced free)",R(d.returns)],["Water lost",N(d.lostLitres)+" L"],["Water lost cost",R(d.lostCost)],["Returned water cost",R(d.returnCost)],["Stock units",N(d.stock)],["Receivables",R(d.receivables)],["Branches",d.branches]];
    $("#kp").innerHTML=k.filter(x=>own()||!/salar|^Branches$|^Water lost cost$|^Returned water cost$/i.test(x[0])).map(x=>`<div class="card stat"><small>${x[0]}</small><b>${x[1]}</b></div>`).join("");
    $("#al").innerHTML=d.alerts.map(a=>`<div class="al">${esc(a)}</div>`).join("")||'<div class="msg">No alerts.</div>';
    $("#ac").innerHTML=d.recent.map(a=>`<div class="act">${esc(a.a)}<span>${D(a.t)}</span></div>`).join("")||'<div class="msg">No activity yet.</div>';
    if(own())$("#bb").innerHTML=tbl([["name","Branch"],["revenue","Revenue",r=>R(r.revenue)],["costs","Costs",r=>R(r.costs)],["profit","Profit",r=>`<b class="${r.profit<0?"bad":""}">${R(r.profit)}</b>`],["m3","m³",r=>N(r.m3)]],d.byBranch);
    if(!chart)chart=new Chart($("#ch"),{type:"line",data:{labels:[],datasets:[{label:"Revenue",data:[],borderColor:"#1763f6",tension:.4},{label:"Costs",data:[],borderColor:"#12b76a",tension:.4}]},options:{plugins:{legend:{position:"bottom"}}}});
    chart.data.labels=d.labels;chart.data.datasets[0].data=d.revenueSeries;chart.data.datasets[1].data=d.costSeries;chart.update()};
  $("#fg").onclick=()=>act(paint);await paint();poll=setInterval(()=>{quiet=true;paint().catch(()=>{});quiet=false},10000);
};
const dashData=()=>API.call("dashboard",{branch_id:($("#fb")||{}).value||"",from:($("#ff")||{}).value||"",to:($("#ft")||{}).value||"",product_id:($("#fp")||{}).value||"",category:($("#fc")||{}).value||""});
P.finance=async()=>{
  $("#view").innerHTML=`<div class="card flt"><select id="fb"><option value="">All branches</option>${opts(S.branches,"branch_id","name")}</select><input type="date" id="ff"><input type="date" id="ft"><button class="btn p" id="fg">Apply</button><button class="btn sm noprint" onclick="print()">Print</button></div><div id="pl"></div>`;
  const paint=async()=>{const d=await dashData(),row=(a,b,s)=>`<tr><td>${s?"&nbsp;&nbsp;":""}${a}</td><td style="text-align:right">${R(b)}</td></tr>`;
    $("#pl").innerHTML=`<div class="card"><h3>Profit &amp; Loss</h3><table>${row("<b>Revenue</b>",d.revenue)}${row("Water sales",d.water,1)}${row("Empty bottle sales",d.bottles,1)}${row("Other income",d.otherIncome)}${row("Less: bottles returned &amp; replaced free",-d.returns)}${row("<b>Costs</b>",d.costs)}${row("FNF (accrued)",d.fnf,1)}${row("Salaries (accrued)",d.salaries,1)}${row("Other expenses",d.expenses,1)}${row("<b>Net profit</b>",d.profit)}</table></div>
    <div class="card"><h3>Cash &amp; balances</h3><table>${row("Cash received on sales",d.cash)}${row("Outstanding customer receivables",d.receivables)}${row("Unpaid FNF liability",d.unpaidFnf)}${row("Unpaid salaries liability",d.unpaidSalaries)}</table></div>
    <div class="card"><h3>Water losses (already inside the FNF cost)</h3><table>${row("Water lost: "+N(d.lostLitres)+" L",d.lostCost)}${row("Water returned &amp; destroyed: "+N(d.returnLitres)+" L",d.returnCost)}</table></div>
    <div class="card"><h3>Branch comparison</h3>${tbl([["name","Branch"],["revenue","Revenue",r=>R(r.revenue)],["costs","Costs",r=>R(r.costs)],["profit","Profit",r=>R(r.profit)]],d.byBranch)}</div>`};
  $("#fg").onclick=()=>act(paint);await paint();
};
P.sales=async()=>{
  let cart=[],prices={};
  $("#view").innerHTML=`<div class="card"><h3>New Sale</h3>${own()?`<label>Branch<select id="br">${opts(S.branches,"branch_id","name")}</select></label>`:""}
  <label>Client<input id="cn" list="cl" autocomplete="off" placeholder="Client name"></label><datalist id="cl">${S.customers.map(c=>`<option value="${esc(c.name)}">`).join("")}</datalist>
  <div class="two"><label>Category<select id="cat"><option>Water</option><option>Empty Bottle</option></select></label><label>Product<select id="pr"></select></label></div>
  <div class="two"><label>Quantity<input id="q" type="number" min="1" value="1" inputmode="numeric"></label><button class="btn p" id="add">Add item</button></div><div id="cart"></div>
  <div class="two"><label>Payment<select id="pm"><option>Cash</option><option>MoMo</option><option>Credit</option></select></label><label>Amount received<input id="pd" type="number" min="0" placeholder="Full amount"></label></div>
  <button class="btn p big" id="save">Record sale</button></div><div class="card"><h3>Recent sales</h3><div id="rec"></div></div><div class="card"><h3>Customer debts</h3><div id="ar"></div></div>`;
  const bv=()=>own()?$("#br").value:"";
  const fill=()=>{$("#pr").innerHTML=S.products.filter(p=>p.category===$("#cat").value&&prices[p.product_id]!=null).map(p=>`<option value="${p.product_id}">${esc(p.name)} — ${R(prices[p.product_id])}</option>`).join("")};
  const draw=()=>{const t=cart.reduce((s,i)=>s+i.quantity*prices[i.product_id],0);$("#cart").innerHTML=cart.map((i,x)=>`<div class="cartl"><span>${i.quantity} × ${esc(nm(S.products,"product_id",i.product_id))}</span><span>${R(i.quantity*prices[i.product_id])} <a onclick="_rm(${x})" class="bad">✕</a></span></div>`).join("")+`<div class="cartl"><b>Total</b><b>${R(t)}</b></div>`};
  window._rm=i=>{cart.splice(i,1);draw()};
  const lp=async()=>{prices=await API.call("priceMap",{branch_id:bv()});cart=[];fill();draw()};
  const rec=async()=>{if(S.user.role!=="operator")$("#ar").innerHTML=tbl([["customer_name","Client"],["amount","Debt",r=>R(r.amount)],["paid","Collected",r=>R(r.paid)],["status","Status"],["x","",r=>r.status==="Open"?`<button class="btn sm" onclick="collect('${r.ar_id}',${r.amount-r.paid})">Collect</button>`:""]],await API.call("list",{sheet:"AccountsReceivable",branch_id:bv()}));$("#rec").innerHTML=tbl([["datetime","Time",r=>D(r.datetime)],["customer_name","Client"],["total","Total",r=>R(r.total)],["paid","Paid",r=>R(r.paid)],["method","Method"],["x","",r=>r.status==="void"?"VOID":own()?`<button class="btn sm" onclick="voidS('${r.sale_id}')">Void</button>`:""]],await API.call("list",{sheet:"Sales",branch_id:bv()}))};
  $("#cat").onchange=fill;if(own())$("#br").onchange=()=>act(async()=>{await lp();await rec()});
  $("#add").onclick=()=>{const p=$("#pr").value,q=Math.floor(+$("#q").value);if(!p||q<1)return toast("Select a product and quantity",1);const e=cart.find(i=>i.product_id===p);e?e.quantity+=q:cart.push({product_id:p,quantity:q});draw()};
  $("#save").onclick=()=>act(async()=>{const r=await API.call("sale",{branch_id:bv(),customer_name:$("#cn").value,items:cart,method:$("#pm").value,paid:$("#pd").value});toast("Sale saved: "+R(r.total));cart=[];$("#pd").value="";draw();S.customers=(await API.call("lookups")).customers;await rec()});
  await lp();await rec();
};
P.production=async()=>{
  await section({t:"Daily Bottles Produced",branch:1,act:"production",reload:1,bt:"Save production",f:[["product_id","Bottle (water product)","select",prodOpt("Water")],["quantity","Number of bottles","number"],["production_date","Date","date",todayS()]],list:"Production",cols:()=>[["production_date","Date",r=>esc(String(r.production_date).slice(0,10))],["b","Branch",bn],["p","Bottle",r=>esc(nm(S.products,"product_id",r.product_id))],["quantity","Qty"],["status","Status"]].concat(own()?[["x","",r=>r.status==="void"?"":`<button class="btn sm" onclick="voidP('${r.production_id}')">Void</button>`]]:[])});
  const card=(t,h)=>$("#view").insertAdjacentHTML("beforeend",`<div class="card"><h3>${t}</h3>${h}</div>`);
  const inv=await API.call("list",{sheet:"Inventory"});
  card("Bottles in stock",tbl([["b","Branch",bn],["p","Bottle",r=>esc(nm(S.products,"product_id",r.product_id))],["quantity","In stock",r=>N(r.quantity)]],inv));
  if(S.user.role!=="operator")card("Daily water lost",tbl([["date","Date"],["branch","Branch"],["used","Meter (L)",r=>N(r.used)],["bottled","Bottled (L)",r=>N(r.bottled)],["lost","Lost (L)",r=>r.lost>0?`<b class="bad">${N(r.lost)}</b>`:r.lost<0?"Check entries ("+N(r.lost)+")":"0"]],await API.call("waterLoss",{})));
};
window.voidP=id=>{if(confirm("Void this production record?"))act(async()=>{await API.call("voidProduction",{production_id:id});toast("Voided");go()})};
P.readings=()=>section({t:"Machine Reading (end of day)",branch:1,act:"reading",bt:"Save reading",f:[["reading_date","Date","date",todayS()],["reading_m3","Cumulative reading (m³)","number"],["notes","Notes","text"]].concat(own()?[["override","Authorized correction","select",'<option value="">No</option><option value="1">Yes (replace existing / allow lower)</option>']]:[]),list:"MachineReadings",cols:()=>[["reading_date","Date",r=>esc(String(r.reading_date).slice(0,10))],["b","Branch",bn],["reading_m3","Reading m³",r=>N(r.reading_m3)],["consumption_m3","Consumed m³",r=>N(r.consumption_m3)],["status","Status"]]});
P.expenses=()=>section({t:"Record Expense",branch:1,sheet:"Expenses",f:[["category","Expense type","select",opts(S.cats,"name","name")],["description","Details","text"],["amount","Amount (RWF)","number"],["date","Date","date",todayS()],["receipt_ref","Receipt reference","text"]],list:"Expenses",cols:()=>[["date","Date",r=>esc(String(r.date).slice(0,10))],["b","Branch",bn],["category","Type"],["description","Details"],["amount","Amount",r=>R(r.amount)]]});
P.employees=()=>section({t:"Employees",branch:own()?1:0,sheet:"Employees",f:own()?[["name","Name","text"],["contact","Contact","text"],["position","Position","text"],["salary","Salary (RWF)","number"],["frequency","Pay frequency","select","<option>Monthly</option><option>Weekly</option><option>Daily</option>"],["start_date","Start date","date",todayS()]]:[],list:"Employees",cols:()=>[["name","Name"],["b","Branch",bn],["position","Position"],["contact","Contact"],["salary","Salary",r=>own()?R(r.salary):"—"],["status","Status"]].concat(own()?[["x","",tgl("Employees","employee_id")]]:[])});
P.inventory=()=>section({t:"Stock Adjustment",branch:1,act:"adjust",bt:"Save adjustment",f:[["product_id","Product","select",prodOpt()],["type","Type","select","<option>Opening</option><option>Received</option><option>Damaged</option><option>Lost</option><option>Adjustment+</option><option>Adjustment-</option>"],["quantity","Quantity","number"],["reason","Reason","text"]],list:"Inventory",cols:()=>[["b","Branch",bn],["p","Product",r=>esc(nm(S.products,"product_id",r.product_id))],["c","Category",r=>esc(nm(S.products,"product_id",r.product_id,"category"))],["quantity","In stock",r=>N(r.quantity)]]});
P.salaries=async()=>{
  const d=await section({t:"Salary Obligations",bt:"Generate for period",act:"salGen",f:[["period","Period (YYYY-MM)","text",todayS().slice(0,7)]],list:"SalaryRecords",cols:()=>[["period","Period",r=>esc(String(r.period).slice(0,7))],["employee_name","Employee"],["b","Branch",bn],["amount","Amount",r=>R(r.amount)],["paid","Paid",r=>R(r.paid)],["status","Status"],["y","",r=>{window._st=window._st||{};window._st[r.statement_id]=r;return `<button class="btn sm noprint" onclick="stmt('${r.statement_id}')">Statement</button>`}],["x","",r=>r.status==="Paid"?"":`<button class="btn sm" onclick="paySal('${r.salary_id}',${r.amount-r.paid})">Pay</button>`]]});
};
window.paySal=(id,o)=>{const a=prompt("Amount to pay (outstanding "+o+")",o);if(a)act(async()=>{await API.call("salPay",{salary_id:id,amount:a,method:prompt("Method","Cash")||"Cash"});toast("Payment recorded");go()})};
P.fnf=async()=>{
  await section({t:"FNF Statements (JIBU Industry)",bt:"Generate / refresh month",act:"fnfGen",f:[["month","Month (YYYY-MM)","text",todayS().slice(0,7)]],list:"FNFStatements",cols:()=>[["month","Month",r=>esc(String(r.month).slice(0,7))],["b","Branch",bn],["prev_reading","Previous",r=>N(r.prev_reading)],["curr_reading","Current",r=>N(r.curr_reading)],["m3","m³",r=>N(r.m3)],["price","Price/m³",r=>R(r.price)],["payable","Payable",r=>R(r.payable)],["paid","Paid",r=>R(r.paid)],["bal","Balance",r=>R(r.payable-r.paid)],["status","Status"],["x","",r=>r.status==="Paid"?"":`<button class="btn sm noprint" onclick="payFnf('${r.statement_id}',${r.payable-r.paid})">Pay</button>`]]});
  $("#view").insertAdjacentHTML("beforeend",'<button class="btn sm noprint" onclick="print()">Print statements</button>');
  await section({t:"FNF Payments",list:"FNFPayments",cols:()=>[["date","Date",r=>esc(String(r.date).slice(0,10))],["statement_id","Statement"],["amount","Amount",r=>R(r.amount)],["method","Method"],["reference","Reference"]]});
};
window.payFnf=(id,o)=>{const a=prompt("Amount to pay (outstanding "+Math.round(o)+")",Math.round(o));if(a)act(async()=>{await API.call("fnfPay",{statement_id:id,amount:a,method:prompt("Method","Cash")||"Cash",reference:prompt("Reference","")||""});toast("Payment recorded");go()})};
P.branches=()=>section({t:"Branches",sheet:"Branches",f:[["name","Branch name","text"],["location","Location","text"]],list:"Branches",cols:()=>[["name","Name"],["location","Location"],["status","Status"],["x","",tgl("Branches","branch_id")]]});
P.users=()=>section({t:"Users & Permissions",branch:1,sheet:"Users",f:[["name","Full name","text"],["username","Username","text"],["password","Password (min 8)","password"],["role","Role","select","<option value='manager'>Branch manager</option><option value='operator'>Sales operator</option>"]],list:"Users",cols:()=>[["name","Name"],["username","Username"],["role","Role"],["b","Branch",r=>r.branch_id?bn(r):"All"],["status","Status"],["x","",tgl("Users","user_id")]]});
P.settings=async()=>{
  await section({t:"Products (water & empty bottles)",sheet:"Products",f:[["name","Name","text"],["category","Category","select","<option>Water</option><option>Empty Bottle</option>"],["volume_litres","Volume (litres)","number"]],list:"Products",cols:()=>[["name","Name"],["category","Category"],["volume_litres","Litres"],["status","Status"],["x","",tgl("Products","product_id")]]});
  await section({t:"Selling Prices",branch:"opt",sheet:"Prices",f:[["product_id","Product","select",prodOpt()],["price","Price (RWF)","number"],["effective_date","Effective date","date",todayS()]],list:"Prices",cols:()=>[["p","Product",r=>esc(nm(S.products,"product_id",r.product_id))],["b","Branch",r=>r.branch_id?bn(r):"All branches"],["price","Price",r=>R(r.price)],["effective_date","From",r=>esc(String(r.effective_date).slice(0,10))]]});
  await section({t:"FNF Price per m³",branch:"opt",sheet:"FNFSettings",f:[["price_per_m3","Price per m³ (RWF)","number"],["effective_date","Effective date","date",todayS()]],list:"FNFSettings",cols:()=>[["b","Branch",r=>r.branch_id?bn(r):"All branches"],["price_per_m3","Price/m³",r=>R(r.price_per_m3)],["effective_date","From",r=>esc(String(r.effective_date).slice(0,10))]]});
  await section({t:"Expense Categories",sheet:"ExpenseCategories",f:[["name","Category name","text"]],list:"ExpenseCategories",cols:()=>[["name","Name"],["status","Status"],["x","",tgl("ExpenseCategories","category_id")]]});
};
P.salesreturns=async()=>{
  const names=[...new Set(S.customers.map(c=>c.name))].sort();
  if(!names.length){$("#view").innerHTML='<div class="card"><h3>Sales Returns</h3><div class="msg">No clients yet. Clients appear here after their first sale.</div></div>';return}
  $("#view").insertAdjacentHTML("beforeend",'<div class="card"><div class="msg">The client brings back a bottle and receives a replacement from stock. The returned bottle is destroyed, its water volume is counted as water returned, and its selling value is removed from income.</div></div>');
  await section({t:"Record a Sales Return",branch:1,act:"salesReturn",reload:1,bt:"Save return",f:[["customer_name","Client","select",names.map(n=>`<option>${esc(n)}</option>`).join("")],["product_id","Bottle type","select",prodOpt("Water")],["quantity","Number of bottles returned","number","1"],["description","Description (why / condition, e.g. destroyed)","text"],["return_date","Date","date",todayS()]],
    list:"SalesReturns",cols:()=>[["return_date","Date",r=>esc(String(r.return_date).slice(0,10))],["b","Branch",bn],["customer_name","Client"],["p","Bottle",r=>esc(nm(S.products,"product_id",r.product_id))],["quantity","Qty"],["volume_litres","Water returned (L)",r=>N(r.volume_litres)],["value","Value removed",r=>R(r.value)]].concat(own()?[["water_cost","Water cost",r=>R(r.water_cost)]]:[]).concat([["description","Description"],["status","Status"]]).concat(own()?[["x","",r=>r.status==="void"?"":`<button class="btn sm" onclick="voidR('${r.return_id}')">Void</button>`]]:[])});
};
window.voidR=id=>{if(confirm("Void this return? The replacement bottle goes back to stock."))act(async()=>{await API.call("voidSalesReturn",{return_id:id});toast("Voided");go()})};
P.waterloss=async()=>{
  $("#view").innerHTML=`<div class="card flt">${own()?`<select id="wb"><option value="">All branches</option>${opts(S.branches,"branch_id","name")}</select>`:""}<select id="wm"><option value="day">Daily</option><option value="month">Monthly</option></select><input type="date" id="wf"><input type="date" id="wt"><button class="btn p" id="wg">Show</button></div><div class="card" id="wr"></div>`;
  const run=()=>act(async()=>{const rows=await API.call("waterReport",{branch_id:($("#wb")||{}).value||"",mode:$("#wm").value,from:$("#wf").value,to:$("#wt").value}),sm=k=>rows.reduce((t,r)=>t+(+r[k]||0),0);
    const cols=[["period","Period"],["used","Meter (L)",r=>N(r.used)],["bottled","Bottled (L)",r=>N(r.bottled)],["lost","Water lost (L)",r=>r.lost>0?`<b class="bad">${N(r.lost)}</b>`:r.lost<0?"Check entries ("+N(r.lost)+")":"0"]]
      .concat(own()?[["lostCost","Cost of water lost",r=>R(r.lostCost)]]:[]).concat([["retQty","Bottles returned"],["retLitres","Water returned (L)",r=>N(r.retLitres)]]).concat(own()?[["retCost","Cost of water returned",r=>R(r.retCost)],["retValue","Income removed",r=>R(r.retValue)]]:[]);
    $("#wr").innerHTML=(own()?`<div class="grid stats"><div class="card stat"><small>Water lost</small><b>${N(sm("lost"))} L</b></div><div class="card stat"><small>Cost of water lost</small><b>${R(sm("lostCost"))}</b></div><div class="card stat"><small>Water returned</small><b>${N(sm("retLitres"))} L</b></div><div class="card stat"><small>Cost of water returned</small><b>${R(sm("retCost"))}</b></div></div>`:"")+tbl(cols,rows)});
  $("#wg").onclick=run;run();
};
P.audit=()=>section({t:"Audit Logs",list:"AuditLogs",cols:()=>[["datetime","Time",r=>D(r.datetime)],["user_id","User"],["action","Action"],["entity","Entity"],["entity_id","Record"],["details","Details"]]});
P.reports=async()=>{
  const L=own()?["Sales","SaleItems","Production","SalesReturns","MachineReadings","FNFStatements","FNFPayments","Expenses","SalaryRecords","Inventory","InventoryMovements"]:["Sales","Production","MachineReadings","Expenses","Inventory"];
  $("#view").innerHTML=`<div class="card"><h3>Reports</h3><div class="flt"><select id="rs">${L.map(x=>`<option>${x}</option>`).join("")}</select>${own()?`<select id="fb"><option value="">All branches</option>${opts(S.branches,"branch_id","name")}</select>`:""}<input type="date" id="ff"><input type="date" id="ft"><button class="btn p" id="fg">Show</button><button class="btn sm" onclick="print()">Print / PDF</button><button class="btn sm" id="csv">CSV</button></div></div><div class="card" id="rp"></div>`;
  let rows=[],keys=[];
  const run=()=>act(async()=>{rows=await API.call("list",{sheet:$("#rs").value,branch_id:($("#fb")||{}).value||""});const dk=["production_date","datetime","date","reading_date","period","month"].find(k=>rows[0]&&k in rows[0]),f=$("#ff").value,t=$("#ft").value;
    if(dk)rows=rows.filter(r=>{const x=String(r[dk]).slice(0,10);return(!f||x>=f)&&(!t||x<=t)});keys=rows[0]?Object.keys(rows[0]).filter(k=>k!=="password_hash"&&(own()||k!=="branch_id")):[];$("#rp").innerHTML=tbl(keys.map(k=>[k,k.replace(/_/g," ")]),rows)});
  $("#fg").onclick=run;$("#csv").onclick=()=>{const c=[keys.join(",")].concat(rows.map(r=>keys.map(k=>'"'+String(r[k]??"").replace(/"/g,'""')+'"').join(","))).join("\n"),a=document.createElement("a");a.href=URL.createObjectURL(new Blob([c],{type:"text/csv"}));a.download=$("#rs").value+".csv";a.click()};run();
};
window.voidS=id=>{const r=prompt("Reason for voiding this sale?");if(r)act(async()=>{await API.call("voidSale",{sale_id:id,reason:r});toast("Sale voided");go()})};
window.collect=(id,o)=>{const a=prompt("Amount collected (outstanding "+Math.round(o)+")",Math.round(o));if(a)act(async()=>{await API.call("arPay",{ar_id:id,amount:a});toast("Payment recorded");go()})};
window.stmt=id=>{const r=_st[id],w=window.open("","_blank"),row=(a,b)=>`<tr><td>${a}</td><td style="text-align:right">${b}</td></tr>`;
 w.document.write(`<html><head><title>FNF Statement</title><style>body{font-family:sans-serif;padding:30px;max-width:640px;margin:auto}td{padding:7px 0;border-bottom:1px solid #ddd}table{width:100%}</style></head><body><h2>EBMS-jibu — FNF Statement</h2><p>Payable to JIBU Industry · ${esc(String(r.month).slice(0,7))}</p><table>${row("Branch",esc(nm(S.branches,"branch_id",r.branch_id)))}${row("Previous reading",N(r.prev_reading)+" m³")}${row("Current reading",N(r.curr_reading)+" m³")}${row("Consumption",N(r.m3)+" m³")}${row("Average price per m³",R(r.price))}${row("<b>Total FNF payable</b>","<b>"+R(r.payable)+"</b>")}${row("Payments made",R(r.paid))}${row("Outstanding balance",R(r.payable-r.paid))}${row("Status",esc(r.status))}</table><script>print()<\/script></body></html>`);w.document.close()};
const _inv=P.inventory;P.inventory=async()=>{await _inv();if(own())await section({t:"Transfer stock between branches",act:"transfer",bt:"Transfer",f:[["from_branch","From","select",opts(S.branches,"branch_id","name")],["to_branch","To","select",opts(S.branches,"branch_id","name")],["product_id","Product","select",prodOpt()],["quantity","Quantity","number"]]})};
const _fin=P.finance;P.finance=async()=>{await _fin();await section({t:"Record Other Income",branch:1,sheet:"OtherIncome",f:[["description","Description","text"],["amount","Amount (RWF)","number"],["date","Date","date",todayS()]],list:"OtherIncome",cols:()=>[["date","Date",r=>esc(String(r.date).slice(0,10))],["b","Branch",bn],["description","Description"],["amount","Amount",r=>R(r.amount)]]})};

// ---- Bottom navigation SVG icons ----
const IC={
  dashboard:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="5" rx="2"/><rect x="13" y="10" width="8" height="11" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/>',
  branches:'<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  sales:'<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H5"/>',
  salesreturns:'<path d="M3 10h11a6 6 0 0 1 0 12h-2M3 10l5-5M3 10l5 5"/>',
  waterloss:'<path d="M12 2.7l5.7 5.7a8 8 0 1 1-11.4 0z"/>',
  production:'<path d="M12 2.7l5.7 5.7a8 8 0 1 1-11.4 0z"/>',
  readings:'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  fnf:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
  expenses:'<rect x="1" y="4" width="22" height="16" rx="2"/><path d="M1 10h22"/>',
  employees:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>',
  salaries:'<path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  inventory:'<path d="M21 16V8l-9-5-9 5v8l9 5 9-5z"/><path d="M3.3 7L12 12l8.7-5M12 22V12"/>',
  finance:'<path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  reports:'<path d="M18 20V10M12 20V4M6 20v-6"/>',
  users:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>',
  settings:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  audit:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
  more:'<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'
};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]||'<circle cx="12" cy="12" r="9"/>'}</svg>`;
const shortLbl=s=>esc(String(s).split(/[ \/]/)[0]);

function go(){
  clearInterval(poll);
  const m=menu(),p=(location.hash||"#").slice(1),page=m.some(x=>x[0]===p)?p:m[0][0];
  $("#ttl").textContent=nm(m,0,page,1);
  $("#view").innerHTML="";
  $("#menu").innerHTML=m.map(x=>`<a href="#${x[0]}" class="${x[0]===page?"on":""}">${x[1]}</a>`).join("");
  const bt=$("#bt");
  if(bt){
    bt.hidden=false;
    bt.innerHTML=m.slice(0,4).map(x=>`<a href="#${x[0]}" class="${x[0]===page?"on":""}" aria-label="${esc(x[1])}">${svg(x[0])}<span>${shortLbl(x[1])}</span></a>`).join("")
      +`<a href="javascript:void(0)" id="btmore" aria-label="More">${svg("more")}<span>More</span></a>`;
    $("#btmore").onclick=e=>{e.preventDefault();e.stopPropagation();$("aside").classList.add("open")};
  }
  $("aside").classList.remove("open");
  Promise.resolve(P[page]()).catch(e=>toast(e.message,1));
}
async function enter(){
  const l=await API.call("lookups");S=l;$("#login").hidden=true;$("#app").hidden=false;$("#bt").hidden=false;$("#av").textContent=(S.user.name||"U")[0].toUpperCase();go();
}
async function start(){
  const L=$("#loader"),M=$("#lmsg");
  $("#ham").onclick=()=>$("aside").classList.toggle("open");window.onhashchange=()=>S.user&&go();
  $("#av").onclick=e=>{e.stopPropagation();$("#profMenu").classList.toggle("open")};
  $("#profMenu").onclick=()=>$("#profMenu").classList.remove("open");
  $("#lo").onclick=()=>{sessionStorage.removeItem("ebms_token");location.reload()};
  $("#pw").onclick=()=>{const o=prompt("Current password"),n=o&&prompt("New password (min 8)");if(n)act(async()=>{await API.call("chpw",{old:o,new:n});toast("Password changed")})};
  $("#lf").onsubmit=e=>{e.preventDefault();act(async()=>{const f=e.target,r=await API.login(f.u.value,f.p.value);sessionStorage.setItem("ebms_token",r.token);await enter()})};
  try{
    M.textContent="Loading...";const st=await API.status();if(!st.ready)throw new Error(st.errors?st.errors.join("; "):"Database not ready");
    if(API.token()){try{await enter()}catch(e){sessionStorage.removeItem("ebms_token");$("#login").hidden=false}}else $("#login").hidden=false;
  }catch(e){$("#login").hidden=false;$("#lerr").textContent=e.message==="NOT_CONFIGURED"?"Set the Apps Script URL in js/api.js":e.message;$("#lerr").classList.add("bad")}
  L.classList.add("hide");setTimeout(()=>L.remove(),500);
}
start();

// Close profile menu when clicking outside
document.addEventListener("click",e=>{
  const p=$("#prof"),pm=$("#profMenu");
  if(p&&pm&&pm.classList.contains("open")&&!p.contains(e.target))pm.classList.remove("open");
});

// Close the mobile menu: ✕ button, any menu link, or a tap outside it
document.addEventListener("click",e=>{
  const a=$("aside");
  if(!a.classList.contains("open")||e.target.closest("#ham")||e.target.closest("#btmore"))return;
  const outside=!a.contains(e.target);
  if(outside){e.preventDefault();e.stopPropagation()}
  if(outside||e.target.closest("a,#close"))a.classList.remove("open");
},true);

// App-level full-screen intent & PWA standalone handling (no random tap-to-fullscreen)
const AppDisplay = (() => {
  const isStandalone = () =>
    matchMedia("(display-mode: fullscreen)").matches ||
    matchMedia("(display-mode: standalone)").matches ||
    navigator.standalone === true;

  const syncState = () => {
    const active = Boolean(document.fullscreenElement) || isStandalone();
    document.documentElement.dataset.appDisplay = document.fullscreenElement
      ? "fullscreen"
      : isStandalone()
        ? "standalone"
        : "browser";
    document.documentElement.classList.toggle("app-fullscreen", active);
  };

  async function requestAppFullscreen() {
    const root = document.documentElement;
    if (document.fullscreenElement || isStandalone()) {
      syncState();
      return true;
    }
    if (!root.requestFullscreen) return false;
    try {
      await root.requestFullscreen({ navigationUI: "hide" });
      syncState();
      return true;
    } catch {
      try {
        await root.requestFullscreen();
        syncState();
        return true;
      } catch {
        return false;
      }
    }
  }

  document.addEventListener("fullscreenchange", syncState);
  window.addEventListener("appinstalled", () => {
    syncState();
    requestAppFullscreen();
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) syncState();
  });
  matchMedia("(display-mode: standalone)").addEventListener?.("change", syncState);
  matchMedia("(display-mode: fullscreen)").addEventListener?.("change", syncState);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", syncState, { once: true });
  } else {
    syncState();
  }

  return { isStandalone, requestAppFullscreen, syncState };
})();
window.requestAppFullscreen = AppDisplay.requestAppFullscreen;
// ===== Salary changes: paste at the very BOTTOM of app.js =====
P.salaries=async()=>{
  $("#view").innerHTML=`<div class="card"><h3>Salary Obligations</h3><div class="msg">Only finished pay periods are listed.</div><button class="btn p" id="sg">Generate salaries</button></div><div class="card"><h3>Not paid yet</h3><div id="su"></div></div><div class="card"><h3>All salary records</h3><div id="sl"></div></div>`;
  const day=x=>String(x||"").slice(0,10);
  const period=r=>{const p=day(r.period),d=day(r.due_date);
    // daily / weekly periods end the day before the due date
    return esc(d&&p.length===10&&(new Date(d)-new Date(p))===864e5?p:p.slice(0,7))};
  let byId={};
  const load=async()=>{
    const rows=await API.call("list",{sheet:"SalaryRecords"});
    byId={};rows.forEach(r=>byId[r.salary_id]=r);window._sal=byId;
    const owed={};
    rows.filter(r=>r.amount-r.paid>0.001).forEach(r=>{
      const o=owed[r.employee_id]||(owed[r.employee_id]={name:r.employee_name,sum:0});
      o.sum+=r.amount-r.paid;
    });
    const names=Object.values(owed);
    $("#su").innerHTML=names.map(o=>`<div class="al">${esc(o.name)} is not paid: ${R(o.sum)}</div>`).join("")||'<div class="msg">Everyone is paid.</div>';
    $("#sl").innerHTML=tbl([["period","Period",period],["due_date","Due date",r=>esc(day(r.due_date))||"—"],["employee_name","Employee"],["b","Branch",bn],["amount","Amount",r=>R(r.amount)],["paid","Paid",r=>R(r.paid)],["status","Status"],
      ["y","",r=>`<button class="btn sm noprint" onclick="salStmt('${r.salary_id}')">Statement</button>`],
      ["x","",r=>r.status==="Paid"?"":`<button class="btn sm" onclick="paySal('${r.salary_id}',${r.amount-r.paid})">Pay</button>`]],rows);
    return names;
  };
  $("#sg").onclick=()=>act(async()=>{
    const r=await API.call("salGen",{});
    const names=await load();
    toast(names.length?"Not paid: "+names.map(o=>o.name).join(", "):"Generated "+r.created+". Everyone is paid.",names.length?1:0);
  });
  await load();
};
window.salStmt=id=>{
  const r=window._sal[id],w=window.open("","_blank");if(!w)return toast("Allow pop-ups to see the statement",1);
  const row=(a,b)=>`<tr><td>${a}</td><td style="text-align:right">${b}</td></tr>`;
  w.document.write(`<html><head><title>Salary Statement</title><style>body{font-family:sans-serif;padding:30px;max-width:640px;margin:auto}td{padding:7px 0;border-bottom:1px solid #ddd}table{width:100%}</style></head><body><h2>EBMS-jibu — Salary Statement</h2><table>${row("Employee",esc(r.employee_name))}${row("Branch",esc(nm(S.branches,"branch_id",r.branch_id)))}${row("Due date",esc(String(r.due_date||r.period||"").slice(0,10)))}${row("<b>Salary</b>","<b>"+R(r.amount)+"</b>")}${row("Paid",R(r.paid))}${row("Outstanding balance",R(r.amount-r.paid))}${row("Status",esc(r.status))}</table><script>print()<\/script></body></html>`);
  w.document.close();
};

// ---- FNF page: its Statement button ----
const _sectionBase=section;
section=cfg=>{
  if(cfg.list!=="FNFStatements")return _sectionBase(cfg);
  const cols=cfg.cols;
  return _sectionBase(Object.assign({},cfg,{cols:()=>{
    const a=cols();
    if(!a.some(c=>c[0]==="y"))a.splice(a.length-1,0,["y","",r=>{window._st=window._st||{};window._st[r.statement_id]=r;return `<button class="btn sm noprint" onclick="stmt('${r.statement_id}')">Statement</button>`}]);
    return a;
  }}));
};
document.querySelectorAll('aside, main').forEach((el) => {
  let scrollTimer;
  el.addEventListener('scroll', () => {
    el.classList.add('scrolling');
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      el.classList.remove('scrolling');
    }, 800); // hides 0.8s after scrolling stops
  }, { passive: true });
});
// ===== Colourful dashboard cards: paste at the very BOTTOM of app.js =====
(()=>{
  document.head.insertAdjacentHTML("beforeend",`<style>
.stats .card.stat[data-k]{--c:#1763f6;position:relative;overflow:hidden;border:0;border-left:6px solid var(--c);min-height:150px;padding:16px 14px 20px;justify-content:flex-start;gap:6px;background-color:#fff;background-repeat:no-repeat;background-position:bottom;background-size:100% 46px}
.stat[data-k] .hd{display:flex;align-items:center;gap:10px;position:relative}
.stat[data-k] .ic{width:44px;height:44px;border-radius:50%;background:var(--c);display:grid;place-items:center;flex-shrink:0}
.stat[data-k] .ic svg{width:24px;height:24px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.stat[data-k] small{text-transform:none;letter-spacing:0;font-size:14px;line-height:1.25;color:#2b3f6e;min-width:0}
.stat[data-k]>b{position:relative;text-align:center;font-size:clamp(20px,2.4vw,30px);line-height:1.15;margin:auto 0}
@media(max-width:820px){
  .stats .card.stat[data-k]{padding:12px 8px 18px;min-height:132px}
  .stat[data-k] .hd{gap:7px}
  .stat[data-k] .ic{width:34px;height:34px}
  .stat[data-k] .ic svg{width:18px;height:18px}
  .stat[data-k] small{font-size:12px}
}
</style>`);
  const I=Object.assign({},IC,{
    coins:'<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.300 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.300 8-3"/>',
    minus:'<path d="M5 12h14"/>'
  });
  const K={
    "Revenue":["#10a84a","reports"],"Operating costs":["#ff9500","coins"],"FNF cost":["#27a329","salaries"],"Salaries":["#147ad6","employees"],
    "Net profit":["#10a84a","reports"],"Sales today":["#0a84ff","sales"],"Water used":["#00b4d8","waterloss"],"Unpaid FNF":["#7c3aed","fnf"],
    "Unpaid salaries":["#0b4a92","coins"],"Returned (replaced free)":["#7c3aed","salesreturns"],"Water lost":["#0a84ff","waterloss"],"Water lost cost":["#0a9ea4","coins"],
    "Returned water cost":["#0a9ea4","coins"],"Stock units":["#147ad6","inventory"],"Receivables":["#ff9500","expenses"],"Branches":["#0b4a92","branches"]
  };
  const paint=()=>document.querySelectorAll(".stat:not([data-k])").forEach(card=>{
    const s=card.querySelector("small"),v=card.querySelector("b");if(!s||!v)return;
    const name=s.textContent.trim();
    let [color,icon]=K[name]||["#1763f6","reports"];
    if(name==="Net profit"&&v.textContent.trim().startsWith("-")){color="#e8302f";icon="minus"}
    card.dataset.k=name;card.style.setProperty("--c",color);
    const wave=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 50" preserveAspectRatio="none"><path d="M0 34C40 14 70 46 115 32S170 2 200 10V50H0Z" fill="${color}" fill-opacity=".13"/></svg>`;
    card.style.backgroundImage=`url("data:image/svg+xml,${encodeURIComponent(wave)}")`;
    const hd=document.createElement("div");hd.className="hd";
    hd.innerHTML=`<span class="ic"><svg viewBox="0 0 24 24">${I[icon]}</svg></span>`;
    hd.append(s);card.prepend(hd);
  });
  new MutationObserver(paint).observe(document.body,{childList:true,subtree:true});
  paint();
})();
document.querySelector("#lo").onclick = () => API.logout();
