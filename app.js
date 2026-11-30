const KEY="quest-fin-v1";
let S={xp:0,saved:0,spent:0,paidCount:0,bills:[],log:[],tx:[]};

const $=id=>document.getElementById(id);
const brl=n=>n.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const esc=s=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// ===== Supabase: cliente e camada de dados =====
let recovering=/type=recovery/.test(location.hash),uid=null;
const sb=(window.supabase&&window.SUPABASE_ANON_KEY&&!/COLE_AQUI/.test(window.SUPABASE_ANON_KEY))?window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_ANON_KEY):null;
const rowB=b=>({user_id:uid,id:b.id,name:b.n,value:b.v,due:b.d||today(),paid:!!b.paid});
const rowT=x=>({user_id:uid,id:x.id,kind:x.t,description:x.n,value:x.v,category:x.c,date:x.d});
async function push(){if(!uid)return;
  const r=await Promise.all([
    sb.from("profiles").upsert({id:uid,nome:S.nome||"Herói",xp:S.xp,saved:S.saved,paid_count:S.paidCount,log:S.log,updated_at:new Date().toISOString()}),
    S.bills.length?sb.from("bills").upsert(S.bills.map(rowB),{onConflict:"user_id,id"}):0,
    S.tx.length?sb.from("transactions").upsert(S.tx.map(rowT),{onConflict:"user_id,id"}):0]);
  const er=r.find(x=>x&&x.error);
  if(er){console.error(er.error);$("sync").textContent="Erro ao salvar: "+(er.error.message||er.error.code);toast("Não consegui salvar na nuvem")}else $("sync").textContent="Salvo na nuvem"}
const save=()=>{clearTimeout(save.t);save.t=setTimeout(push,500)};
async function loadAll(u){
  const [p,b,t]=await Promise.all([sb.from("profiles").select("*").eq("id",uid).maybeSingle(),sb.from("bills").select("*").eq("user_id",uid).order("id"),sb.from("transactions").select("*").eq("user_id",uid).order("id")]);
  if(p.error||b.error||t.error)throw(p.error||b.error||t.error);
  const mn=(u.user_metadata&&u.user_metadata.nome)||"Herói";let pr=p.data;if(!pr){const i=await sb.from("profiles").insert({id:uid,nome:mn}).select().single();if(i.error)throw i.error;pr=i.data}
  if(pr.nome==="Herói"&&mn!=="Herói")pr.nome=mn;
  S={nome:pr.nome,xp:pr.xp,saved:+pr.saved,spent:0,paidCount:pr.paid_count,log:pr.log||[],
    bills:b.data.map(x=>({id:x.id,n:x.name,v:+x.value,d:x.due,paid:x.paid})),
    tx:t.data.map(x=>({id:x.id,t:x.kind,n:x.description,v:+x.value,c:x.category,d:x.date}))};
  $("who").textContent="Herói: "+pr.nome}
// ===== Autenticação =====
const errPt=e=>{const m=e.message||"";return /invalid login/i.test(m)?"E-mail ou senha incorretos.":/not confirmed/i.test(m)?"Confirme seu e-mail antes de entrar.":/already registered/i.test(m)?"Este e-mail já está cadastrado.":/at least 6/i.test(m)?"A senha precisa ter pelo menos 6 caracteres.":/rate limit/i.test(m)?"Muitas tentativas. Aguarde um pouco.":m};
function authMsg(t,ok){const e=$("amsg");e.textContent=t;e.className="amsg"+(ok?" ok":"")}
function view(v){["login","signup","reset","newpass"].forEach(x=>$("f-"+x).hidden=x!==v);authMsg("")}
function showAuth(){$("app").hidden=true;$("auth").hidden=false}
async function enter(u){uid=u.id;
  try{await loadAll(u)}catch(e){console.error(e);uid=null;showAuth();authMsg("Não consegui carregar seus dados. Confira se o schema.sql foi executado no Supabase.");return}
  $("auth").hidden=true;$("app").hidden=false;render()}
const back=location.protocol.startsWith("http")?location.origin+location.pathname:undefined;
document.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>view(b.dataset.v));
async function run(btn,fn){btn.disabled=true;try{await fn()}catch(e){authMsg(errPt(e))}btn.disabled=false}
$("f-login").onsubmit=e=>{e.preventDefault();run(e.submitter,async()=>{const{error}=await sb.auth.signInWithPassword({email:$("le").value.trim(),password:$("lp").value});if(error)throw error})};
$("f-signup").onsubmit=e=>{e.preventDefault();run(e.submitter,async()=>{
  const nome=$("sn2").value.trim(),pw=$("sp").value;
  if(!nome)return authMsg("Dê um nome ao seu herói.");if(pw!==$("sp2").value)return authMsg("As senhas não são iguais.");
  const{data,error}=await sb.auth.signUp({email:$("se").value.trim(),password:pw,options:{data:{nome},emailRedirectTo:back}});if(error)throw error;
  if(!data.session){view("login");authMsg("Conta criada! Enviamos um link de confirmação para o seu e-mail.",true)}})};
$("f-reset").onsubmit=e=>{e.preventDefault();run(e.submitter,async()=>{const{error}=await sb.auth.resetPasswordForEmail($("re").value.trim(),{redirectTo:back});if(error)throw error;authMsg("Se o e-mail existir, você receberá um link para criar uma nova senha.",true)})};
$("f-newpass").onsubmit=e=>{e.preventDefault();run(e.submitter,async()=>{const{error}=await sb.auth.updateUser({password:$("np").value});if(error)throw error;
  recovering=false;history.replaceState(null,"",location.pathname);const{data}=await sb.auth.getSession();enter(data.session.user)})};
$("out").onclick=()=>sb.auth.signOut();
function level(xp){let l=1,need=100;while(xp>=need){xp-=need;l++;need=100+(l-1)*50}return{l,cur:xp,need}}
function toast(t){const e=$("toast");e.textContent=t;e.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove("show"),2200)}
function gain(xp,text){
  const before=level(S.xp).l;S.xp+=xp;const after=level(S.xp).l;
  const k=$("knight");k.classList.remove("hit");void k.getBoundingClientRect();k.classList.add("hit");
  S.log.unshift({t:text,xp,d:new Date().toLocaleDateString("pt-BR")});S.log=S.log.slice(0,30);
  toast(after>before?"Nível "+after+"! Você subiu de nível":"+"+xp+" XP");
  save();render();
}
const ACH=[
  ["Primeira moeda","Guarde dinheiro pela primeira vez",s=>s.saved>0],
  ["Pagador em dia","Pague 5 contas",s=>s.paidCount>=5],
  ["Cofre de mil","Guarde R$ 1.000",s=>s.saved>=1000],
  ["Contador atento","Registre 10 gastos",s=>s.tx.filter(x=>x.t==="out").length>=10],
  ["Herói nível 5","Alcance o nível 5",s=>level(s.xp).l>=5]
];
const MC=["#4fd69c","#ff7a59","#b07cff"],fighting=new Set();
function mon(b){const c=MC[b.id%3],w=36+Math.min(36,Math.round(b.v/50)*4);
  return `<svg class="mon" data-m="${b.id}" style="width:${w}px" viewBox="0 0 10 8" shape-rendering="crispEdges" role="img" aria-label="Monstro: ${esc(b.n)}"><title>${esc(b.n)} ${brl(b.v)}</title><g fill="${c}"><rect x="1" y="3" width="8" height="5"/><rect x="2" y="2" width="6" height="1"/><rect x="3" y="1" width="4" height="1"/></g><g fill="#1d1b3a"><rect x="3" y="4" width="1" height="2"/><rect x="6" y="4" width="1" height="2"/><rect x="4" y="6" width="2" height="1"/></g></svg>`}
function render(){
  const L=level(S.xp);
  $("lvl").textContent="Nível "+L.l;
  renderTx();
  $("knight").classList.toggle("elite",L.l>=5);
  [["cape",2],["gold",3],["crown",4]].forEach(([i,n])=>$(i).style.display=L.l>=n?"":"none");
  const nx=[[2,"capa"],[3,"armadura dourada"],[4,"coroa"],[5,"aura dourada"]].find(x=>x[0]>L.l);
  $("next").textContent=nx?"Próximo equipamento: "+nx[1]+" no nível "+nx[0]:"Equipamento completo. Você é lendário.";
  const sv=S.saved;
  $("lidc").style.display=sv>0?"none":"";$("lido").style.display=sv>0?"":"none";
  [["co1",0.01],["co2",100],["co3",500],["co4",1000]].forEach(([i,t])=>$(i).style.display=sv>=t?"":"none");
  const op=S.bills.filter(b=>!b.paid);
  $("arena").innerHTML=op.length?op.slice(0,8).map(mon).join("")+(op.length>8?`<span class="xpt">+${op.length-8}</span>`:""):`<span class="xpt">Nenhum monstro à vista. Cadastre uma conta para invocar um.</span>`;
  $("saved").textContent=brl(S.saved);
  $("fill").style.width=(L.cur/L.need*100)+"%";
  $("xpt").textContent=L.cur+" / "+L.need+" XP para o próximo nível ("+S.xp+" XP no total)";
  $("bills").innerHTML=S.bills.length?S.bills.map(b=>
    `<li><span class="${b.paid?"paid":""}">${esc(b.n)} ${brl(b.v)}<br><span class="xpt">vence ${dm(b.d||today())}</span></span>`+
    `<span class="acts"><button class="ghost" data-edit="${b.id}" aria-label="Editar conta">Editar</button>`+(b.paid?`<span class="xp">pago</span>`:`<button data-pay="${b.id}">Derrotar +30 XP</button>`)+`</span></li>`).join(""):
    `<li class="empty">Nenhuma conta ainda. Adicione a primeira missão.</li>`;
  $("ach").innerHTML=ACH.map(a=>`<div class="${a[2](S)?"on":""}"><b>${a[2](S)?"★ ":""}${a[0]}</b><br>${a[1]}</div>`).join("");
  $("log").innerHTML=S.log.length?S.log.map(x=>`<li><span>${esc(x.t)} <span class="xpt">${x.d}</span></span><span class="xp">+${x.xp} XP</span></li>`).join(""):
    `<li class="empty">Seu diário está vazio. Complete uma ação para começar.</li>`;
}
$("depBtn").onclick=()=>{const v=parseFloat($("dep").value);if(!(v>0))return toast("Digite um valor maior que zero");
  S.saved+=v;$("dep").value="";gain(Math.max(5,Math.floor(v/10)),"Guardou "+brl(v))};
$("bAdd").onclick=()=>{const n=$("bn").value.trim(),v=parseFloat($("bv").value);
  if(!n||!(v>0))return toast("Informe o nome e o valor da conta");
  S.bills.push({id:Date.now(),n,v,d:$("bd").value||today(),paid:false});$("bn").value=$("bv").value="";save();render()};
const CATS={out:{"Compras":/\b(roupa|tenis|amazon|shopee|mercado livre|presente|eletronico)/,"Alimentação":/\b(mercado|padaria|ifood|restaurante|lanche|almoco|jantar|pizza|cafe|acougue|feira|hamburguer|comida|sorvete)/,"Combustível":/\b(gasolina|etanol|alcool|diesel|combustivel|posto|abastec)/,"Transporte":/\b(uber|99|onibus|metro|pedagio|estaciona|passagem|taxi)/,"Moradia":/\b(aluguel|condominio|luz|energia|agua|internet|iptu|reforma)|\bgas\b/,"Saúde":/\b(farmacia|remedio|medico|consulta|dentista|exame|plano de saude)/,"Lazer":/\b(cinema|netflix|spotify|jogo|cerveja|balada|viagem|show|steam|festa|streaming)/,"Educação":/\b(curso|livro|faculdade|escola|mensalidade)/},in:{"Salário":/\b(salario|pagamento|holerite|ordenado)/,"Extra":/\b(freela|venda|bonus|extra|pix|reembolso|rendimento|dividendo)/}};
const ICON={"Compras":"🛍️","Alimentação":"🍽️","Combustível":"⛽","Transporte":"🚌","Moradia":"🏠","Saúde":"💊","Lazer":"🎮","Educação":"📚","Salário":"💼","Extra":"✨","Outros":"📦"};
let type="out",manual=false;
const p2=n=>String(n).padStart(2,"0");
function today(){const d=new Date();return d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate())}
function detect(t,d){const s=d.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");for(const[c,r]of Object.entries(CATS[t]))if(r.test(s))return c;return"Outros"}
function fillSel(){$("sc").innerHTML=Object.keys(CATS[type]).concat("Outros").map(c=>`<option value="${c}">${ICON[c]} ${c}</option>`).join("");$("sc").value=detect(type,$("sn").value);manual=false}
function renderTx(){const mk=$("mo").value||today().slice(0,7);
  const T=S.tx.filter(x=>x.d.slice(0,7)===mk).sort((a,b)=>b.d.localeCompare(a.d)||b.id-a.id);
  const tot=t=>T.filter(x=>x.t===t).reduce((s,x)=>s+x.v,0),I=tot("in"),O=tot("out"),by={};
  T.filter(x=>x.t==="out").forEach(x=>by[x.c]=(by[x.c]||0)+x.v);
  const P=S.bills.filter(b=>!b.paid&&(b.d||today()).slice(0,7)===mk).reduce((s,b)=>s+b.v,0);
  $("sum").innerHTML=`<div>Entradas<b class="in">${brl(I)}</b></div><div>Saídas pagas<b class="out">${brl(O)}</b></div><div>Contas a pagar<b class="out">${brl(P)}</b></div><div>Saldo previsto<b>${brl(I-O-P)}</b></div>`;
  $("cats").innerHTML=Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([c,v])=>`<div class="cr"><span>${ICON[c]||""} ${esc(c)}</span><span class="bw"><i style="width:${Math.round(v/O*100)}%"></i></span><span>${brl(v)}</span></div>`).join("");
  $("tx").innerHTML=T.length?T.map(x=>`<li><span>${ICON[x.c]||""} ${esc(x.n)}<br><span class="xpt">${esc(x.c)}, ${x.d.slice(8)}/${x.d.slice(5,7)}</span></span><span><b class="${x.t}">${x.t==="in"?"+":"−"}${brl(x.v)}</b> <button class="ghost" data-edit="${x.id}" aria-label="Editar lançamento">Editar</button> <button class="ghost" data-del="${x.id}" aria-label="Remover">✕</button></span></li>`).join(""):`<li class="empty">Nenhuma movimentação neste mês.</li>`}
document.querySelectorAll(".tg").forEach(b=>b.onclick=()=>{type=b.dataset.t;document.querySelectorAll(".tg").forEach(x=>x.classList.toggle("on",x===b));fillSel()});
$("sn").oninput=()=>{if(!manual)$("sc").value=detect(type,$("sn").value)};
$("sc").onchange=()=>{manual=true};
$("sd").value=today();$("mo").value=today().slice(0,7);$("mo").onchange=render;
$("tx").onclick=e=>{if(e.target.dataset.edit)return openEdit("tx",e.target.dataset.edit);const id=e.target.dataset.del;if(!id)return;S.tx=S.tx.filter(x=>x.id!=id);save();render();
  sb.from("transactions").delete().eq("user_id",uid).eq("id",id).then(r=>{if(r.error)toast("Não consegui remover na nuvem.")})};
$("sAdd").onclick=()=>{const n=$("sn").value.trim(),v=parseFloat($("sv").value);
  if(!n||!(v>0))return toast("Informe a descrição e o valor");
  const d=$("sd").value||today();S.tx.push({id:Date.now(),t:type,n,v,c:$("sc").value,d});
  $("sn").value=$("sv").value="";$("mo").value=d.slice(0,7);fillSel();
  gain(5,(type==="out"?"Saída: ":"Entrada: ")+n+" ("+brl(v)+")")};
fillSel();
$("bd").value=today();
const dm=d=>d.slice(8)+"/"+d.slice(5,7),nz=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const BILL=/boleto|fatura|aluguel|condominio|luz|energia|agua|internet|iptu|ipva|seguro|mensalidade|telefone|celular/,INF=/receb|deposito|salario|credito em|estorno|rendimento|reembolso|pix de|ted de|doc de|resgate/;
let pend=[];
function num(s){s=String(s||"");if(!/\d/.test(s))return null;const neg=/-|\(|D\s*$/i.test(s);s=s.replace(/[^\d.,]/g,"");s=/,\d{1,2}$/.test(s)?s.replace(/\./g,"").replace(",","."):s.replace(/,/g,"");const n=parseFloat(s);return isNaN(n)?null:neg?-n:n}
function pdate(s){s=String(s||"").trim();let m;
  if(m=s.match(/^(\d{4})-(\d{2})-(\d{2})/))return m[1]+"-"+m[2]+"-"+m[3];
  if(m=s.match(/^(\d{4})(\d{2})(\d{2})/))return m[1]+"-"+m[2]+"-"+m[3];
  if(m=s.match(/^(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?/)){let y=m[3]||String(new Date().getFullYear());if(y.length==2)y="20"+y;return y+"-"+p2(m[2])+"-"+p2(m[1])}
  return null}
function parseOFX(t){return[...t.matchAll(/<STMTTRN>([\s\S]*?)(?=<\/STMTTRN>|<STMTTRN>|<\/BANKTRANLIST>|$)/gi)].map(m=>{const g=k=>{const r=m[1].match(new RegExp("<"+k+">([^<]*)","i"));return r?r[1].trim():""};return{d:pdate(g("DTPOSTED")),n:g("MEMO")||g("NAME"),v:num(g("TRNAMT"))}})}
function splitL(l,d){const o=[];let c="",q=false;for(const ch of l){if(ch==='"')q=!q;else if(ch===d&&!q){o.push(c.trim());c=""}else c+=ch}o.push(c.trim());return o}
function parseCSV(t){const L=t.replace(/^\uFEFF/,"").split(/\r?\n/).filter(l=>l.trim()),s5=L.slice(0,5).join("\n"),dl=[";","\t",","].sort((a,b)=>s5.split(b).length-s5.split(a).length)[0];
  const R=L.map(l=>splitL(l,dl)),H0=R.findIndex(r=>r.some(c=>/^(data|date)/.test(nz(c)))&&r.some(c=>/valor|amount|montante|credito|debito/.test(nz(c)))),out=[];
  if(H0>=0){const H=R[H0].map(nz),f=re=>H.findIndex(c=>re.test(c)),iD=f(/^(data|date)/),iN=f(/descri|hist|lancamento|memo|title|estabelec|detalhe/),iV=f(/^(valor|amount|montante)/),iC=f(/credito|entrada/),iB=f(/debito|saida/);
    R.slice(H0+1).forEach(r=>out.push({d:pdate(r[iD]),n:r[iN>=0?iN:iD+1]||"",v:iV>=0?num(r[iV]):(num(r[iC])||0)-Math.abs(num(r[iB])||0)}))}
  else R.forEach(r=>{const iD=r.findIndex(c=>pdate(c)&&/[/-]/.test(c)),iV=r.map(c=>/^[-+R$\s(]*\d[\d.]*,\d{2}[)DC\s-]*$/.test(c)).lastIndexOf(true);if(iD<0||iV<0)return;out.push({d:pdate(r[iD]),n:r.filter((c,i)=>i!=iD&&i!=iV).sort((a,b)=>b.length-a.length)[0]||"",v:num(r[iV])})});
  return out}
const AMT=/-?\s?(?:R\$\s?)?\d{1,3}(?:\.\d{3})*,\d{2}\s?[DC]?(?![\d,])/gi;
function parseLines(Ls){const R=[];Ls.forEach(l=>{const m=l.match(/^(\d{2}[/]\d{2}(?:[/]\d{2,4})?)\s+(.+)$/);if(!m)return;const am=m[2].match(AMT);if(!am)return;
  const n=m[2].replace(AMT,"").replace(/\s+/g," ").trim(),a=am[0];let v=num(a);if(v===null)return;v=Math.abs(v);
  if(/-|D\s*$/i.test(a)||(!/C\s*$/i.test(a)&&!INF.test(nz(n))))v=-v;R.push({d:pdate(m[1]),n,v})});return R}
async function parsePDF(buf){pdfjsLib.GlobalWorkerOptions.workerSrc="vendor/pdf.worker.min.js";const pdf=await pdfjsLib.getDocument({data:buf,isEvalSupported:false}).promise,Ls=[];
  for(let p=1;p<=pdf.numPages;p++){const c=await(await pdf.getPage(p)).getTextContent(),its=c.items.filter(i=>i.str.trim()).map(i=>({s:i.str,x:i.transform[4],y:i.transform[5]})).sort((a,b)=>b.y-a.y),ls=[];let cur=null;
    its.forEach(i=>{if(cur&&Math.abs(cur.y-i.y)<3)cur.a.push(i);else{cur={y:i.y,a:[i]};ls.push(cur)}});
    ls.forEach(l=>Ls.push(l.a.sort((a,b)=>a.x-b.x).map(i=>i.s).join(" ").replace(/\s+/g," ").trim()))}
  return parseLines(Ls)}
const ikey=x=>x.d+"|"+x.v.toFixed(2)+"|"+x.t;
function build(R){const ex=new Set(S.tx.map(ikey));
  pend=R.filter(r=>r.d&&r.v&&+r.d.slice(5,7)>=1&&+r.d.slice(5,7)<=12&&!/saldo/i.test(r.n)).map(r=>{const t=r.v>0?"in":"out",n=(r.n||"Sem descrição").slice(0,60),x={d:r.d,n,t,v:Math.abs(r.v)};x.c=detect(t,n);x.bill=t==="out"&&BILL.test(nz(n));x.dup=ex.has(ikey(x));x.on=!x.dup;return x});showImp()}
function showImp(){const b=$("imp");if(!pend.length){b.innerHTML="";return}
  b.innerHTML=`<p class="xpt">${pend.length} lançamentos encontrados. Desmarque o que não quiser importar.</p><div style="max-height:320px;overflow-y:auto"><ul>${pend.map((x,i)=>`<li><label style="display:flex;gap:8px;align-items:center;flex:1"><input type="checkbox" data-i="${i}" ${x.on?"checked":""} style="flex:none;width:18px;height:18px;padding:0"><span>${ICON[x.c]||""} ${esc(x.n)}<br><span class="xpt">${esc(x.c)}, ${dm(x.d)}${x.bill?", conta":""}${x.dup?", já importado":""}</span></span></label><b class="${x.t}">${x.t==="in"?"+":"−"}${brl(x.v)}</b></li>`).join("")}</ul></div><div class="row" style="margin-top:10px"><button id="impOk">Importar ${pend.filter(x=>x.on).length} selecionados</button><button class="ghost" id="impNo">Cancelar</button></div>`}
$("file").onchange=async e=>{const f=e.target.files[0];if(!f)return;$("imp").innerHTML=`<p class="xpt">Lendo o arquivo...</p>`;
  try{const ext=f.name.toLowerCase().split(".").pop();let R,ofx=false;
    if(ext==="pdf"){if(!window.pdfjsLib)throw Error("o leitor de PDF não carregou, verifique a internet");R=await parsePDF(await f.arrayBuffer())}
    else{const t=await f.text();ofx=/<STMTTRN>/i.test(t);R=ofx?parseOFX(t):parseCSV(t)}
    if($("inv").checked&&!ofx)R.forEach(r=>r.v=-r.v);
    build(R);if(!pend.length)$("imp").innerHTML=`<p class="empty">Não encontrei lançamentos neste arquivo. Se for PDF, ele precisa ter texto (não pode ser imagem escaneada).</p>`}
  catch(err){$("imp").innerHTML=`<p class="empty">Não consegui ler este arquivo: ${esc(err.message||"formato desconhecido")}</p>`}};
$("imp").onchange=e=>{const i=e.target.dataset.i;if(i==null)return;pend[i].on=e.target.checked;$("impOk").textContent="Importar "+pend.filter(x=>x.on).length+" selecionados"};
$("imp").onclick=e=>{if(e.target.id==="impNo"){pend=[];$("file").value="";showImp()}
  if(e.target.id==="impOk"){const sel=pend.filter(x=>x.on);if(!sel.length)return toast("Selecione ao menos um lançamento");let id=Date.now();
    sel.forEach(x=>{S.tx.push({id:id++,t:x.t,n:x.n,v:x.v,c:x.c,d:x.d});if(x.bill){S.bills.push({id:id++,n:x.n,v:x.v,d:x.d,paid:true});S.paidCount++}});
    $("mo").value=sel.map(x=>x.d).sort().pop().slice(0,7);pend=[];$("file").value="";showImp();gain(Math.min(60,sel.length*2),"Importou "+sel.length+" lançamentos do extrato")}};
$("bills").onclick=e=>{if(e.target.dataset.edit)return openEdit("bill",e.target.dataset.edit);const id=e.target.dataset.pay;if(!id)return;
  const b=S.bills.find(x=>x.id==id);if(!b||b.paid||fighting.has(b.id))return;
  fighting.add(b.id);const k=$("knight");k.classList.remove("hit");void k.getBoundingClientRect();k.classList.add("hit");
  const m=document.querySelector('[data-m="'+id+'"]');if(m)setTimeout(()=>m.classList.add("dead"),250);
  setTimeout(()=>{fighting.delete(b.id);b.paid=true;S.paidCount++;S.tx.push({id:Date.now()+1,t:"out",n:b.n,v:b.v,c:detect("out",b.n),d:today()});gain(30,"Derrotou "+b.n+" ("+brl(b.v)+")")},650)};
// ===== Edição de contas, lançamentos e cofre =====
let edit=null;
function catOpts(t,sel){$("ec").innerHTML=Object.keys(CATS[t]).concat("Outros").map(c=>`<option value="${c}">${ICON[c]} ${c}</option>`).join("");$("ec").value=sel}
function openEdit(kind,id){let o;
  if(kind==="cofre")o={id:0,n:"",v:S.saved};else{o=(kind==="bill"?S.bills:S.tx).find(x=>x.id==id);if(!o)return}
  edit={kind,id:o.id};
  $("dt").textContent=kind==="bill"?"Editar conta":kind==="tx"?"Editar lançamento":"Corrigir saldo do cofre";
  $("ev").value=o.v;$("ed").value=o.n;$("edt").value=o.d||today();
  $("edl").textContent=kind==="bill"?"Vencimento":"Data";
  $("et-w").hidden=$("ec-w").hidden=kind!=="tx";
  $("ed-w").hidden=$("edt-w").hidden=$("edel").hidden=kind==="cofre";
  if(kind==="tx"){$("et").value=o.t;catOpts(o.t,o.c)}
  $("dlg").showModal()}
$("et").onchange=()=>catOpts($("et").value,detect($("et").value,$("ed").value));
$("ecancel").onclick=()=>$("dlg").close();
$("cfix").onclick=()=>openEdit("cofre");
$("f-edit").onsubmit=e=>{e.preventDefault();const v=parseFloat($("ev").value);
  if(!(v>=0))return toast("Informe um valor válido");
  if(edit.kind==="cofre"){S.saved=v}
  else{const n=$("ed").value.trim(),d=$("edt").value;if(!n||!d)return toast("Preencha todos os campos");
    if(edit.kind==="bill"){const b=S.bills.find(x=>x.id==edit.id);b.n=n;b.v=v;b.d=d}
    else{if(!(v>0))return toast("O valor precisa ser maior que zero");const x=S.tx.find(y=>y.id==edit.id);x.n=n;x.v=v;x.d=d;x.t=$("et").value;x.c=$("ec").value;$("mo").value=d.slice(0,7)}}
  $("dlg").close();save();render();toast("Alterações salvas")};
$("edel").onclick=()=>{if(!confirm("Excluir este item? Isso não pode ser desfeito."))return;
  const bill=edit.kind==="bill";
  if(bill)S.bills=S.bills.filter(x=>x.id!=edit.id);else S.tx=S.tx.filter(x=>x.id!=edit.id);
  sb.from(bill?"bills":"transactions").delete().eq("user_id",uid).eq("id",edit.id).then(r=>{if(r.error)toast("Não consegui excluir na nuvem.")});
  $("dlg").close();save();render()};
// ===== Início =====

if(!sb){authMsg("Configure a chave anon do Supabase no arquivo config.js e recarregue a página.")}
else sb.auth.onAuthStateChange((ev,ses)=>{
  if(ev==="PASSWORD_RECOVERY"){recovering=true;showAuth();view("newpass");return}
  if(recovering&&ev!=="SIGNED_OUT")return;
  setTimeout(()=>{if(ses&&ses.user){if(uid!==ses.user.id)enter(ses.user)}else{uid=null;showAuth();view("login")}},0)});
