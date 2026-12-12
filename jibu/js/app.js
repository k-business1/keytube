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

// ---- Loading screen: spinning logo ----
let quiet=false,pending=0;
document.head.insertAdjacentHTML("beforeend",`<style>
@keyframes spinLogo{to{transform:rotate(360deg)}}
#busy{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:rgba(255,255,255,.75);color:#0a2f6b;font-weight:700}
#busy[hidden]{display:none}
#busy img,#loader img{width:90px;height:90px;object-fit:contain;animation:spinLogo 1s linear infinite}
</style>`);
document.body.insertAdjacentHTML("beforeend",'<div id="busy" hidden><img src="assets/images/logo.png" alt=""><span>Loading...</span></div>');
const _call=API.call.bind(API);
API.call=async(action,data)=>{
  const show=!quiet&&action!=="status";
  if(show){pending++;$("#busy").hidden=false}
  try{return await _call(action,data)}
  finally{if(show&&--pending===0)$("#busy").hidden=true}
};
const own=()=>S.user.role==="owner";
const OWN=[["dashboard","Dashboard"],["branches","Branches"],["sales","Sales"],["production","Bottles Produced"],["readings","Production / Machine Readings"],["fnf","FNF Management"],["expenses","Expenses"],["employees","Employees"],["salaries","Salaries"],["inventory","Inventory"],["finance","Financial Management"],["reports","Reports"],["users","Users & Permissions"],["settings","Settings"],["ebm","EBM / RRA"],["audit","Audit Logs"]];
const MGR=[["dashboard","Dashboard"],["sales","Sales"],["production","Bottles Produced"],["readings","Machine Readings"],["expenses","Expenses"],["inventory","Inventory"],["reports","Branch Reports"]];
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
  <div class="card flt"><select id="fp"><option value="">All products</option>${opts(S.products,"product_id","name")}</select><select id="fc"><option value="">All categories</option>${opts(S.cats,"name","name")}</select>${own()?`<select id="fb"><option value="">All branches</option>${opts(S.branches,"branch_id","name")}</select>`:""}<input type="date" id="ff"><input type="date" id="ft"><button class="btn p" id="fg">Apply</button></div>
  <div class="grid stats" id="kp"></div><div class="grid row"><div class="card"><h3>Revenue vs Costs (6 months)</h3><canvas id="ch" height="150"></canvas></div><div class="card"><h3>Alerts</h3><div id="al"></div><h3 style="margin-top:14px">Recent Activities</h3><div id="ac"></div></div></div>${own()?'<div class="card"><h3>Branch comparison</h3><div id="bb"></div></div>':""}`;
  chart=null;
  const paint=async()=>{const d=await dashData();
    const k=[["Revenue",R(d.revenue)],["Operating costs",R(d.costs)],["FNF cost",R(d.fnf)],["Salaries",R(d.salaries)],["Net profit",R(d.profit)],["Sales today",R(d.todaySales)],["Water used",N(d.m3)+" m³"],["Unpaid FNF",R(d.unpaidFnf)],["Unpaid salaries",R(d.unpaidSalaries)],["Stock units",N(d.stock)],["Receivables",R(d.receivables)],["Branches",d.branches]];
    $("#kp").innerHTML=k.filter(x=>own()||!/salar|^Branches$/i.test(x[0])).map(x=>`<div class="card stat"><small>${x[0]}</small><b>${x[1]}</b></div>`).join("");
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
    $("#pl").innerHTML=`<div class="card"><h3>Profit &amp; Loss</h3><table>${row("<b>Revenue</b>",d.revenue)}${row("Water sales",d.water,1)}${row("Empty bottle sales",d.bottles,1)}${row("Other income",d.otherIncome)}${row("<b>Costs</b>",d.costs)}${row("FNF (accrued)",d.fnf,1)}${row("Salaries (accrued)",d.salaries,1)}${row("Other expenses",d.expenses,1)}${row("<b>Net profit</b>",d.profit)}</table></div>
    <div class="card"><h3>Cash &amp; balances</h3><table>${row("Cash received on sales",d.cash)}${row("Outstanding customer receivables",d.receivables)}${row("Unpaid FNF liability",d.unpaidFnf)}${row("Unpaid salaries liability",d.unpaidSalaries)}</table></div>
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
  let ei={enabled:false,receipts:[]};
  const rec=async()=>{ei=await API.call("ebmInfo",{branch_id:bv()});if(S.user.role!=="operator")$("#ar").innerHTML=tbl([["customer_name","Client"],["amount","Debt",r=>R(r.amount)],["paid","Collected",r=>R(r.paid)],["status","Status"],["x","",r=>r.status==="Open"?`<button class="btn sm" onclick="collect('${r.ar_id}',${r.amount-r.paid})">Collect</button>`:""]],await API.call("list",{sheet:"AccountsReceivable",branch_id:bv()}));$("#rec").innerHTML=tbl([["datetime","Time",r=>D(r.datetime)],["customer_name","Client"],["total","Total",r=>R(r.total)],["paid","Paid",r=>R(r.paid)],["method","Method"],["e","EBM",r=>{if(!ei.enabled||r.status==="void")return "";const x=ei.receipts.find(y=>y.sale_id===r.sale_id&&y.status==="Certified");return x?`<button class="btn sm noprint" onclick="ebmPrint('${r.sale_id}')">Print #${esc(x.rcpt_no)}</button>`:`<button class="btn sm" onclick="ebmIssue('${r.sale_id}')">Generate EBM</button>`}],["x","",r=>r.status==="void"?"VOID":own()?`<button class="btn sm" onclick="voidS('${r.sale_id}')">Void</button>`:""]],await API.call("list",{sheet:"Sales",branch_id:bv()}))};
  $("#cat").onchange=fill;if(own())$("#br").onchange=()=>act(async()=>{await lp();await rec()});
  $("#add").onclick=()=>{const p=$("#pr").value,q=Math.floor(+$("#q").value);if(!p||q<1)return toast("Select a product and quantity",1);const e=cart.find(i=>i.product_id===p);e?e.quantity+=q:cart.push({product_id:p,quantity:q});draw()};
  $("#save").onclick=()=>act(async()=>{const r=await API.call("sale",{branch_id:bv(),customer_name:$("#cn").value,items:cart,method:$("#pm").value,paid:$("#pd").value});toast("Sale saved: "+R(r.total));cart=[];$("#pd").value="";draw();S.customers=(await API.call("lookups")).customers;await rec();
    if(ei.enabled&&ei.auto){try{await API.call("ebmIssue",{sale_id:r.sale_id});toast("EBM receipt issued");await rec()}catch(e){toast(e.message,1)}}});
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
P.users=()=>section({t:"Users & Permissions",branch:1,sheet:"Users",f:[["name","Full name","text"],["username","Username","text"],["password","Password (min 8)","password"],["role","Role","select","<option value='manager'>Branch manager</option><option value='operator'>Sales operator</option><option value='owner'>Owner</option>"]],list:"Users",cols:()=>[["name","Name"],["username","Username"],["role","Role"],["b","Branch",r=>r.branch_id?bn(r):"All"],["status","Status"],["x","",tgl("Users","user_id")]]});
P.settings=async()=>{
  await section({t:"Products (water & empty bottles)",sheet:"Products",f:[["name","Name","text"],["category","Category","select","<option>Water</option><option>Empty Bottle</option>"],["volume_litres","Volume (litres)","number"]],list:"Products",cols:()=>[["name","Name"],["category","Category"],["volume_litres","Litres"],["status","Status"],["x","",tgl("Products","product_id")]]});
  await section({t:"Selling Prices",branch:"opt",sheet:"Prices",f:[["product_id","Product","select",prodOpt()],["price","Price (RWF)","number"],["effective_date","Effective date","date",todayS()]],list:"Prices",cols:()=>[["p","Product",r=>esc(nm(S.products,"product_id",r.product_id))],["b","Branch",r=>r.branch_id?bn(r):"All branches"],["price","Price",r=>R(r.price)],["effective_date","From",r=>esc(String(r.effective_date).slice(0,10))]]});
  await section({t:"FNF Price per m³",branch:"opt",sheet:"FNFSettings",f:[["price_per_m3","Price per m³ (RWF)","number"],["effective_date","Effective date","date",todayS()]],list:"FNFSettings",cols:()=>[["b","Branch",r=>r.branch_id?bn(r):"All branches"],["price_per_m3","Price/m³",r=>R(r.price_per_m3)],["effective_date","From",r=>esc(String(r.effective_date).slice(0,10))]]});
  await section({t:"Expense Categories",sheet:"ExpenseCategories",f:[["name","Category name","text"]],list:"ExpenseCategories",cols:()=>[["name","Name"],["status","Status"],["x","",tgl("ExpenseCategories","category_id")]]});
};
P.ebm=async()=>{
  await section({t:"EBM / RRA connection (one setup per branch)",branch:1,act:"ebmSave",bt:"Save EBM settings",f:[["taxpayer_name","Business name on receipt","text"],["tin","TIN (9 digits)","text"],["bhf_id","RRA branch ID","text","00"],["device_serial","Device serial number","text"],["base_url","RRA API address (https://...)","text"],["security_key","Security key (leave empty to keep the saved one)","password"],["tax_code","Tax code","select","<option value='B'>B — 18% taxable</option><option value='A'>A — exempt / 0%</option>"],["vat_rate","VAT rate %","number","18"],["auto","Issue EBM automatically after each sale","select","<option>No</option><option>Yes</option>"],["enabled","EBM enabled","select","<option>Yes</option><option>No</option>"]],
    list:"EbmSettings",cols:()=>[["b","Branch",bn],["taxpayer_name","Business"],["tin","TIN"],["bhf_id","Branch ID"],["base_url","API"],["auto","Auto"],["enabled","On"],["key_set","Key saved"],["x","",r=>`<button class="btn sm" onclick="ebmTest('${r.branch_id}')">Test</button>`]]});
};
window.ebmTest=b=>act(async()=>{const r=await API.call("ebmTest",{branch_id:b});toast(r.reachable?"RRA server reachable (HTTP "+r.http+")":"Server error (HTTP "+r.http+")",!r.reachable)});
window.ebmIssue=id=>act(async()=>{const r=await API.call("ebmIssue",{sale_id:id});toast("EBM receipt #"+r.rcpt_no);go()});
window.ebmPrint=id=>{const w=window.open("","_blank");act(async()=>{const d=await API.call("ebmReceipt",{sale_id:id}),r=d.receipt,s=d.sale,c=d.cfg,row=(a,b)=>`<tr><td>${a}</td><td style="text-align:right">${b}</td></tr>`,rate=+c.vat_rate||18;
  const net=d.items.reduce((t,i)=>t+(c.tax_code==="B"?i.line_total/(1+rate/100):+i.line_total),0),tot=+s.total,qr=["RRA EBM",c.tin,r.rcpt_no,r.sdc_id,r.signature].join("|");
  w.document.write(`<html><head><title>EBM Receipt</title><style>body{font-family:monospace;padding:16px;max-width:360px;margin:auto}table{width:100%;font-size:13px}td{padding:3px 0}hr{border:0;border-top:1px dashed #333}.c{text-align:center}</style></head><body><div class="c"><b>${esc(c.taxpayer_name)}</b><br>TIN: ${esc(c.tin)}</div><hr><table>${row("Receipt No",esc(r.rcpt_no))}${row("Date",D(r.issued_at||s.datetime))}${row("Client",esc(s.customer_name))}${row("Payment",esc(s.method))}</table><hr><table>${d.items.map(i=>row(esc(i.name)+"<br>"+i.quantity+" x "+R(i.unit_price),R(i.line_total))).join("")}</table><hr><table>${row("Taxable amount",R(net))}${row("VAT "+(c.tax_code==="B"?rate+"%":"exempt"),R(tot-net))}${row("<b>TOTAL</b>","<b>"+R(tot)+"</b>")}</table><hr><table>${row("SDC ID",esc(r.sdc_id))}${row("MRC",esc(r.mrc))}</table><div style="word-break:break-all;font-size:11px">Signature: ${esc(r.signature)}<br>Internal data: ${esc(r.internal_data)}</div><div id="q" class="c" style="margin-top:10px"></div><p class="c">Thank you</p><script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"><\/script><script>try{new QRCode(document.getElementById("q"),{text:${JSON.stringify(qr)},width:120,height:120})}catch(e){}setTimeout(function(){print()},700)<\/script></body></html>`);w.document.close()}).catch(()=>{})};
P.audit=()=>section({t:"Audit Logs",list:"AuditLogs",cols:()=>[["datetime","Time",r=>D(r.datetime)],["user_id","User"],["action","Action"],["entity","Entity"],["entity_id","Record"],["details","Details"]]});
P.reports=async()=>{
  const L=own()?["Sales","SaleItems","Production","MachineReadings","FNFStatements","FNFPayments","Expenses","SalaryRecords","Inventory","InventoryMovements"]:["Sales","Production","MachineReadings","Expenses","Inventory"];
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
function go(){clearInterval(poll);const m=menu(),p=(location.hash||"#").slice(1),page=m.some(x=>x[0]===p)?p:m[0][0];
  $("#ttl").textContent=nm(m,0,page,1);$("#view").innerHTML="";$("#menu").innerHTML=m.map(x=>`<a href="#${x[0]}" class="${x[0]===page?"on":""}">${x[1]}</a>`).join("");
  $("#bt").innerHTML=m.slice(0,4).map(x=>`<a href="#${x[0]}" class="${x[0]===page?"on":""}">${x[1].split(" ")[0]}</a>`).join("");$("aside").classList.remove("open");
  Promise.resolve(P[page]()).catch(e=>toast(e.message,1));}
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
  if(!a.classList.contains("open")||e.target.closest("#ham"))return;
  const outside=!a.contains(e.target);
  if(outside){e.preventDefault();e.stopPropagation()}
  if(outside||e.target.closest("a,#close"))a.classList.remove("open");
},true);

// Phones: go full screen on tap (browsers do not allow it without a tap)
document.addEventListener("click",()=>{
  const d=document.documentElement;
  if(matchMedia("(pointer: coarse) and (max-width: 820px)").matches&&!document.fullscreenElement&&d.requestFullscreen)
    d.requestFullscreen().catch(()=>{});
},true);
