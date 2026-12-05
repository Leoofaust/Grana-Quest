const KEY="quest-fin-v1";
let S={nome:"Herói",xp:0,saved:0,spent:0,paidCount:0,bills:[],log:[],tx:[],chests:[],equip:{},dep:{},depB:{},claimed:{},seenLv:1,learn:{}};

const $=id=>document.getElementById(id);
const brl=n=>n.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const esc=s=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// ===== Supabase: cliente e camada de dados =====
let uemail="",recovering=/type=recovery/.test(location.hash),uid=null;
const sb=(window.supabase&&window.SUPABASE_ANON_KEY&&!/COLE_AQUI/.test(window.SUPABASE_ANON_KEY))?window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_ANON_KEY):null;
const rowB=b=>({user_id:uid,id:b.id,name:b.n,value:b.v,due:b.d||today(),paid:!!b.paid});
const rowC=c=>({user_id:uid,id:c.id,name:c.n,target:c.t,saved:c.v,icon:c.i,done:!!c.done});
const rowT=x=>({user_id:uid,id:x.id,kind:x.t,description:x.n,value:x.v,category:x.c,date:x.d});
async function push(){if(!uid)return;
  const r=await Promise.all([
    sb.from("profiles").upsert({id:uid,nome:S.nome||"Herói",xp:S.xp,saved:S.saved,paid_count:S.paidCount,log:S.log,updated_at:new Date().toISOString()}),
    S.bills.length?sb.from("bills").upsert(S.bills.map(rowB),{onConflict:"user_id,id"}):0,
    S.tx.length?sb.from("transactions").upsert(S.tx.map(rowT),{onConflict:"user_id,id"}):0,
    sb.from("game_extra").upsert({user_id:uid,data:{equip:S.equip,dep:S.dep,depB:S.depB,claimed:S.claimed,seenLv:S.seenLv,learn:S.learn},updated_at:new Date().toISOString()}),
    S.chests.length?sb.from("chests").upsert(S.chests.map(rowC),{onConflict:"user_id,id"}):0]);
  const er=r.find(x=>x&&x.error);
  if(er&&/game_extra|chests/.test(er.error.message||"")){$("sync").textContent="Rode o SQL de atualização (baús e personagem) no Supabase"}
  else if(er){console.error(er.error);$("sync").textContent="Erro ao salvar: "+(er.error.message||er.error.code);toast("Não consegui salvar na nuvem")}else $("sync").textContent=""}
const save=()=>{clearTimeout(save.t);save.t=setTimeout(push,500)};
async function loadAll(u){
  const [p,b,t,ge,ch]=await Promise.all([sb.from("profiles").select("*").eq("id",uid).maybeSingle(),sb.from("bills").select("*").eq("user_id",uid).order("id"),sb.from("transactions").select("*").eq("user_id",uid).order("id"),sb.from("game_extra").select("data").eq("user_id",uid).maybeSingle(),sb.from("chests").select("*").eq("user_id",uid).order("id")]);
  if(p.error||b.error||t.error)throw(p.error||b.error||t.error);
  const mn=(u.user_metadata&&u.user_metadata.nome)||"Herói";let pr=p.data;if(!pr){const i=await sb.from("profiles").insert({id:uid,nome:mn}).select().single();if(i.error)throw i.error;pr=i.data}
  if(pr.nome==="Herói"&&mn!=="Herói")pr.nome=mn;
  const xd=(ge.data&&ge.data.data)||{};
  S={equip:xd.equip||{...DEF},dep:xd.dep||{},depB:xd.depB||{},claimed:xd.claimed||{},seenLv:xd.seenLv||1,learn:xd.learn||{},chests:ch.error?[]:ch.data.map(x=>({id:x.id,n:x.name,t:+x.target,v:+x.saved,i:x.icon,done:x.done})),nome:pr.nome,xp:pr.xp,saved:+pr.saved,spent:0,paidCount:pr.paid_count,log:pr.log||[],
    bills:b.data.map(x=>({id:x.id,n:x.name,v:+x.value,d:x.due,paid:x.paid})),
    tx:t.data.map(x=>({id:x.id,t:x.kind,n:x.description,v:+x.value,c:x.category,d:x.date}))};
  if(ge.error||ch.error)$("sync").textContent="Rode o SQL de atualização (baús e personagem) no Supabase";
  setWho()}
// ===== Autenticação =====
const errPt=e=>{const m=e.message||"";return /invalid login/i.test(m)?"E-mail ou senha incorretos.":/not confirmed/i.test(m)?"Confirme seu e-mail antes de entrar.":/already registered/i.test(m)?"Este e-mail já está cadastrado.":/at least 6/i.test(m)?"A senha precisa ter pelo menos 6 caracteres.":/rate limit/i.test(m)?"Muitas tentativas. Aguarde um pouco.":m};
function authMsg(t,ok){const e=$("amsg");e.textContent=t;e.className="amsg"+(ok?" ok":"")}
function view(v){["login","signup","reset","newpass"].forEach(x=>$("f-"+x).hidden=x!==v);authMsg("")}
function showAuth(){$("app").hidden=true;$("auth").hidden=false}
async function enter(u){uid=u.id;
  try{await loadAll(u)}catch(e){console.error(e);uid=null;showAuth();authMsg("Não consegui carregar seus dados. Confira se o schema.sql foi executado no Supabase.");return}
  chat=[];$("cmsgs").innerHTML="";greeted=false;openChat(false);tab(false);
  uemail=u.email||"";$("uemail").textContent=uemail;openMenu(false);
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
function toast(t,ms){const e=$("toast");e.textContent=t;e.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove("show"),ms||2200)}
function gain(xp,text){
  const before=level(S.xp).l;S.xp+=xp;const after=level(S.xp).l;
  const k=$("knight");k.classList.remove("hit");void k.getBoundingClientRect();k.classList.add("hit");
  S.log.unshift({t:text,xp,d:new Date().toLocaleDateString("pt-BR"),k:today()});S.log=S.log.slice(0,300);
  if(after>before){const ni=allItems().filter(i=>i.lv>before&&i.lv<=after).map(i=>i.n);toast("Nível "+after+"!"+(ni.length?" Novos itens: "+ni.slice(0,3).join(", ")+(ni.length>3?" e mais "+(ni.length-3):"")+". Veja na aba Herói.":""),4500)}else toast("+"+xp+" XP");
  save();render();
}
const ACH=[
  ["Primeira moeda","Guarde dinheiro pela primeira vez",s=>s.saved>0],
  ["Pagador em dia","Pague 5 contas",s=>s.paidCount>=5],
  ["Cofre de mil","Guarde R$ 1.000",s=>s.saved>=1000],
  ["Contador atento","Registre 10 gastos",s=>s.tx.filter(x=>x.t==="out").length>=10],
  ["Herói nível 5","Alcance o nível 5",s=>level(s.xp).l>=5],
  ["Dono de baú","Crie o seu primeiro baú",s=>(s.chests||[]).length>0],
  ["Baú conquistado","Complete um baú",s=>(s.chests||[]).some(c=>c.done)],
  ["Colecionador","Desbloqueie 15 itens",s=>unlockedCount(level(s.xp).l)>=15],
  ["Mestre do cofre","Guarde R$ 5.000 no cofre",s=>s.saved>=5000],
  ["Herói nível 10","Alcance o nível 10",s=>level(s.xp).l>=10]
];
const MC=["#4fd69c","#ff7a59","#b07cff"],fighting=new Set();
function mon(b){const c=MC[b.id%3],w=36+Math.min(36,Math.round(b.v/50)*4);
  return `<svg class="mon" data-m="${b.id}" style="width:${w}px" viewBox="0 0 10 8" shape-rendering="crispEdges" role="img" aria-label="Monstro: ${esc(b.n)}"><title>${esc(b.n)} ${brl(b.v)}</title><g fill="${c}"><rect x="1" y="3" width="8" height="5"/><rect x="2" y="2" width="6" height="1"/><rect x="3" y="1" width="4" height="1"/></g><g fill="#1d1b3a"><rect x="3" y="4" width="1" height="2"/><rect x="6" y="4" width="1" height="2"/><rect x="4" y="6" width="2" height="1"/></g></svg>`}
function render(){
  normS();const L=level(S.xp),mk=monthKey(),BV=billsView(mk);
  $("mname").textContent=monthTitle(mk);$("mtoday").hidden=mk===today().slice(0,7);
  if(render.mk!==mk){render.mk=mk;showAllTx=showAllLog=false;$("sd").value=$("bd").value=mk===today().slice(0,7)?today():mk+"-01"}
  $("depm").textContent="Guardado em "+MN[+mk.slice(5)-1]+": "+brl(S.dep[mk]||0)+" • Nos baús: "+brl(chestSum());
  $("lvl").textContent="Nível "+L.l;
  renderTx();if(!$("v-charts").hidden)renderCharts();
  drawHero();setWho();updateDot();renderGoals();
  const ni=nextItem(L.l);$("next").textContent=ni?"Próximo item: "+ni.n+", no nível "+ni.lv+".":"Todos os itens desbloqueados. Você é lendário!";
  if(!$("v-hero").hidden){if(!$("mp-p").hidden)renderChar();if(!$("mp-b").hidden)renderChests()}
  document.querySelectorAll("dialog.sheet[open]:not(#dlg)").forEach(d=>d.close());
  const sv=S.saved;
  $("lidc").style.display=sv>0?"none":"";$("lido").style.display=sv>0?"":"none";
  [["co1",0.01],["co2",100],["co3",500],["co4",1000]].forEach(([i,t])=>$(i).style.display=sv>=t?"":"none");
  const op=BV.all.filter(b=>!b.paid);
  $("arena").innerHTML=op.length?op.slice(0,8).map(mon).join("")+(op.length>8?`<span class="xpt">+${op.length-8}</span>`:""):`<span class="xpt">Nenhum monstro à vista. Cadastre uma conta para invocar um.</span>`;
  $("saved").textContent=brl(S.saved);
  $("fill").style.width=(L.cur/L.need*100)+"%";
  $("xpt").textContent=L.cur+" / "+L.need+" XP para o próximo nível ("+S.xp+" XP no total)";
  const cp=!BV.inM.length&&billsOf(prevKey(mk)).length?`<li class="empty"><button class="mini ghost" id="bcopy">Copiar as contas de ${MN[+prevKey(mk).slice(5)-1]}</button></li>`:"";
  $("bills").innerHTML=(BV.all.length?BV.all.map(b=>{const dd=b.d||today(),late=!b.paid&&dd<today(),old=dd.slice(0,7)<mk;
    return `<li class="ri" data-edit="${b.id}" role="button" tabindex="0"><span class="ico" aria-hidden="true">${b.paid?"✅":late?"⚠️":"📄"}</span><span class="grow"><b class="t${b.paid?" paid":""}">${esc(b.n)}</b><small class="${late?"out":""}">${late?"Venceu em ":"Vence "}${dm(dd)}${old?" (mês anterior)":""}</small></span><span class="rt"><b class="amt">${brl(b.v)}</b>${b.paid?'<span class="chip ok">Paga</span>':`<button class="mini" data-pay="${b.id}">Pagar</button>`}</span></li>`}).join(""):`<li class="empty">Nenhuma conta em ${MN[+mk.slice(5)-1]}.</li>`)+cp;
  $("ach").innerHTML=ACH.map(a=>`<div class="${a[2](S)?"on":""}"><b>${a[2](S)?"★ ":""}${a[0]}</b><br>${a[1]}</div>`).join("");
  const LG=S.log.filter(x=>logKey(x)===mk),LS=showAllLog?LG:LG.slice(0,8);
  $("log").innerHTML=LG.length?LS.map(x=>`<li><span>${esc(x.t)} <span class="xpt">${esc(x.d)}</span></span><span class="xp">+${x.xp} XP</span></li>`).join("")+(LG.length>8&&!showAllLog?`<li class="empty"><button class="ghost" id="logmore">Mostrar todos (${LG.length})</button></li>`:""):`<li class="empty">Nenhum registro em ${MN[+mk.slice(5)-1]}.</li>`;
}
$("depBtn").onclick=()=>{const v=parseFloat($("dep").value);if(!(v>0))return toast("Digite um valor maior que zero");
  S.saved+=v;addDep(v);$("dep").value="";gain(Math.max(5,Math.floor(v/10)),"Guardou "+brl(v))};
$("bAdd").onclick=()=>{const n=$("bn").value.trim(),v=parseFloat($("bv").value);
  if(!n||!(v>0))return toast("Informe o nome e o valor da conta");
  S.bills.push({id:Date.now(),n,v,d:$("bd").value||today(),paid:false});$("bn").value=$("bv").value="";save();render()};
// ===== Reconhecimento de categorias (palavras-chave com peso + aprendizado com as suas correções) =====
const KW={out:{
"Compras":["shein shopee amazon aliexpress magalu magazine americanas renner riachuelo zara casas_bahia shoptime kabum mercado_livre calcado tenis roupa camisa vestido blusa jaqueta bolsa eletronico perfume boticario natura presente","loja shopping bazar notebook"],
"Alimentação":["ifood rappi ubereats mcdonalds burger_king bk subway outback habibs spoleto starbucks madero giraffas bobs pizza_hut dominos assai atacadao carrefour pao_de_acucar hortifruti sams_club atacarejo supermercado mercadinho sacolao acougue padaria panificadora lanchonete restaurante pizzaria churrascaria sorveteria confeitaria doceria cafeteria agua_mineral","mercado feira almoco jantar lanche cafe pizza hamburguer marmita comida sorvete bolo doce salgado suco refeicao delivery quentinha refrigerante"],
"Combustível":["shell ipiranga petrobras posto gasolina etanol alcool diesel gnv abastecimento combustivel auto_posto","abastec"],
"Transporte":["uber 99 99pop cabify indriver metro cptm bilhete_unico onibus pedagio sem_parar conectcar estacionamento zona_azul rodoviaria taxi","passagem corrida transporte carona viacao"],
"Moradia":["aluguel condominio iptu enel cpfl cemig sabesp copasa comgas ultragaz energia_eletrica conta_de_luz conta_de_agua internet fibra imobiliaria","luz agua gas energia reforma moveis eletrodomestico limpeza diarista faxina vivo claro tim oi"],
"Saúde":["drogasil drogaria raia pacheco pague_menos farmacia unimed amil sulamerica hapvida plano_de_saude dentista odonto psicologo psicologa terapia fisioterapia laboratorio exame hospital clinica smart_fit smartfit bluefit bodytech academia otica","remedio medico consulta saude vacina cirurgia pilates nutricionista"],
"Lazer":["netflix spotify disney hbo prime_video amazon_prime youtube_premium deezer globoplay paramount steam playstation psn xbox nintendo epic_games cinema cinemark kinoplex ingresso sympla teatro show balada cerveja","jogo viagem hotel airbnb booking passeio parque festa streaming assinatura bar pub chopp clube resort pousada hospedagem"],
"Educação":["udemy alura coursera faculdade universidade escola colegio creche matricula apostila wizard cultura_inglesa mensalidade_escolar","curso livro livraria saraiva material_escolar aula escolar idioma mensalidade"],
"Pets":["petz cobasi petlove petshop pet_shop veterinario veterinaria racao banho_e_tosa","pet cachorro gato"],
"Cuidados":["barbearia barbeiro salao cabeleireiro manicure pedicure depilacao estetica sobrancelha","corte cabelo unha massagem maquiagem spa"],
"Taxas":["tarifa anuidade iof juros multa imposto irpf ipva darf licenciamento seguro_auto cartorio","taxa seguro encargo mora"],
"Transferências":["pix_enviado pix_para transferencia_enviada ted_enviada doc_enviado transf_enviada envio_pix","pix transferencia ted doc"]},
in:{
"Salário":["salario holerite folha_de_pagamento pagamento_de_salario adiantamento_salarial decimo_terceiro ferias proventos","pagamento salarial ordenado"],
"Extra":["freela freelancer comissao bonus premio cashback reembolso estorno dividendo rendimento juros_recebidos aluguel_recebido restituicao","venda extra lucro devolucao"],
"Transferências":["pix_recebido transferencia_recebida ted_recebida doc_recebido transf_recebida pix_de ted_de","pix transferencia"]}};
const CATS={out:Object.fromEntries(Object.keys(KW.out).map(k=>[k,1])),in:Object.fromEntries(Object.keys(KW.in).map(k=>[k,1]))};
const catList=t=>Object.keys(CATS[t]).concat("Outros");
const normText=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
const KWX=(()=>{const o={};for(const t in KW)o[t]=Object.entries(KW[t]).map(([c,[a,b]])=>({c,k:[...a.split(" ").map(w=>[w,3]),...b.split(" ").map(w=>[w,1.5])]}));return o})();
const STOP=new Set("pix enviado recebido compra cartao debito credito pagamento boleto transferencia transf para online loja pag ltda comercio servicos brasil paulo conta".split(" "));
const tokensOf=txt=>txt.split(" ").filter(w=>w.length>=4&&!/^\d/.test(w)&&!STOP.has(w));
function kwHit(w,words,txt){const ph=w.replace(/_/g," ");if(w.includes("_"))return(" "+txt+" ").includes(" "+ph+" ");return ph.length<=4?words.includes(ph)||words.includes(ph+"s"):words.some(x=>x.startsWith(ph))}
function learned(t,toks){let best=null;for(const[k,c]of Object.entries(S.learn||{})){if(!k.startsWith(t+":"))continue;const rt=k.slice(t.length+1).split(" ");if(rt.length&&rt.every(x=>toks.includes(x))&&(!best||rt.length>=best[0]))best=[rt.length,c]}return best&&best[1]}
function detect(t,d){const txt=normText(d),words=txt.split(" ").filter(Boolean),L=learned(t,tokensOf(txt));
  if(L&&(CATS[t][L]||L==="Outros"))return L;
  let best="Outros",bs=0;KWX[t].forEach(({c,k})=>{let s=0;k.forEach(([w,p])=>{if(kwHit(w,words,txt))s+=p});if(s>bs){bs=s;best=c}});return best}
function learn(t,d,c){const toks=tokensOf(normText(d)).sort((a,b)=>b.length-a.length).slice(0,3);if(!toks.length)return;
  S.learn=S.learn||{};const key=t+":"+toks.sort().join(" ");delete S.learn[key];S.learn[key]=c;
  const ks=Object.keys(S.learn);if(ks.length>300)ks.slice(0,ks.length-300).forEach(k=>delete S.learn[k]);save()}
const ICON={"Compras":"🛍️","Alimentação":"🍽️","Combustível":"⛽","Transporte":"🚌","Moradia":"🏠","Saúde":"💊","Lazer":"🎮","Educação":"📚","Salário":"💼","Extra":"✨","Outros":"📦"};
let type="out",manual=false;
const p2=n=>String(n).padStart(2,"0");
function today(){const d=new Date();return d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate())}
function fillSel(){$("sc").innerHTML=Object.keys(CATS[type]).concat("Outros").map(c=>`<option value="${c}">${ICON[c]} ${c}</option>`).join("");$("sc").value=detect(type,$("sn").value);manual=false}
function renderTx(){const mk=$("mo").value||today().slice(0,7);
  const T=S.tx.filter(x=>x.d.slice(0,7)===mk).sort((a,b)=>b.d.localeCompare(a.d)||b.id-a.id);
  const tot=t=>T.filter(x=>x.t===t).reduce((s,x)=>s+x.v,0),I=tot("in"),O=tot("out"),by={};
  T.filter(x=>x.t==="out").forEach(x=>by[x.c]=(by[x.c]||0)+x.v);
  const T2=totals();const P=S.bills.filter(b=>!b.paid&&(b.d||today()).slice(0,7)===mk).reduce((s,b)=>s+b.v,0);
  const TL=txFilter==="all"?T:T.filter(x=>x.t===txFilter);
  document.querySelectorAll("#txf [data-f]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.f===txFilter)));
  $("sum").innerHTML=`<div class="hl"><span>Saldo atual</span><b class="${T2.atual<0?"out":"in"}">${brl(T2.atual)}</b><small>todos os meses, já descontando cofre e baús</small></div><div><span>Entradas</span><b class="in">${brl(I)}</b></div><div><span>Saídas pagas</span><b class="out">${brl(O)}</b></div><div><span>Contas a pagar</span><b class="out">${brl(P)}</b></div><div><span>Sobra prevista</span><b>${brl(I-O-P)}</b></div>`;
  $("cats").innerHTML=O?Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([c,v])=>`<div class="cr"><span>${ICON[c]||""} ${esc(c)}</span><span class="bw"><i style="width:${Math.round(v/O*100)}%"></i></span><span>${brl(v)}</span></div>`).join(""):'<p class="hint">Sem saídas neste mês.</p>';
  $("tx").innerHTML=TL.length?(showAllTx?TL:TL.slice(0,10)).map(x=>`<li class="ri" data-edit="${x.id}" role="button" tabindex="0"><span class="ico" aria-hidden="true">${ICON[x.c]||"📦"}</span><span class="grow"><b class="t">${esc(x.n)}</b><small>${esc(x.c)} • ${x.d.slice(8)}/${x.d.slice(5,7)}</small></span><b class="amt ${x.t}">${x.t==="in"?"+":"−"}${brl(x.v)}</b></li>`).join("")+(TL.length>10&&!showAllTx?`<li class="empty"><button class="mini ghost" id="txmore">Mostrar todos (${TL.length})</button></li>`:""):`<li class="empty">${T.length?"Nenhum lançamento neste filtro.":"Nenhuma movimentação em "+MN[+mk.slice(5)-1]+"."}</li>`}
document.querySelectorAll(".tg").forEach(b=>b.onclick=()=>{type=b.dataset.t;document.querySelectorAll(".tg").forEach(x=>x.classList.toggle("on",x===b));fillSel()});
$("sn").oninput=()=>{if(!manual)$("sc").value=detect(type,$("sn").value)};
$("sc").onchange=()=>{manual=true};
$("sd").value=today();$("mo").value=today().slice(0,7);
$("tx").onclick=e=>{if(e.target.id==="txmore"){showAllTx=true;return renderTx()}const ed=e.target.closest("[data-edit]");if(ed)openEdit("tx",ed.dataset.edit)};
$("txf").onclick=e=>{const f=e.target.closest("[data-f]");if(!f)return;txFilter=f.dataset.f;showAllTx=false;renderTx()};
$("sAdd").onclick=()=>{const n=$("sn").value.trim(),v=parseFloat($("sv").value);
  if(!n||!(v>0))return toast("Informe a descrição e o valor");
  const d=$("sd").value||today();const cc=$("sc").value;if(manual&&cc!==detect(type,n))learn(type,n,cc);S.tx.push({id:Date.now(),t:type,n,v,c:cc,d});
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
  b.innerHTML=`<p class="xpt">${pend.length} lançamentos encontrados. Confira as categorias e desmarque o que não quiser importar. Ao corrigir uma categoria, eu aprendo e ajusto as parecidas.</p><div class="implist" style="max-height:380px;overflow-y:auto"><ul>${pend.map((x,i)=>`<li style="flex-wrap:wrap"><label style="display:flex;gap:8px;align-items:center;flex:1;min-width:0"><input type="checkbox" data-i="${i}" ${x.on?"checked":""} style="flex:none;width:18px;height:18px;padding:0"><span>${ICON[x.c]||""} ${esc(x.n)}<br><span class="xpt">${dm(x.d)}${x.bill?", conta":""}${x.dup?", já importado":""}</span></span></label><b class="${x.t}">${x.t==="in"?"+":"−"}${brl(x.v)}</b><select data-ci="${i}" aria-label="Categoria de ${esc(x.n)}" style="flex:1 1 100%">${catList(x.t).map(c=>`<option value="${esc(c)}"${c===x.c?" selected":""}>${ICON[c]||""} ${esc(c)}</option>`).join("")}</select></li>`).join("")}</ul></div><div class="row" style="margin-top:14px"><button id="impOk">Importar ${pend.filter(x=>x.on).length} selecionados</button><button class="ghost" id="impNo">Cancelar</button></div>`}
$("file").onchange=async e=>{const f=e.target.files[0];if(!f)return;$("fname").textContent=f.name;$("imp").innerHTML=`<p class="xpt">Lendo o arquivo...</p>`;
  try{const ext=f.name.toLowerCase().split(".").pop();let R,ofx=false;
    if(ext==="pdf"){if(!window.pdfjsLib)throw Error("o leitor de PDF não carregou, verifique a internet");R=await parsePDF(await f.arrayBuffer())}
    else{const t=await f.text();ofx=/<STMTTRN>/i.test(t);R=ofx?parseOFX(t):parseCSV(t)}
    if($("inv").checked&&!ofx)R.forEach(r=>r.v=-r.v);
    build(R);if(!pend.length)$("imp").innerHTML=`<p class="empty">Não encontrei lançamentos neste arquivo. Se for PDF, ele precisa ter texto (não pode ser imagem escaneada).</p>`}
  catch(err){$("imp").innerHTML=`<p class="empty">Não consegui ler este arquivo: ${esc(err.message||"formato desconhecido")}</p>`}};
$("imp").onchange=e=>{const ci=e.target.dataset.ci;if(ci!=null){const x=pend[ci];x.c=e.target.value;x.man=true;learn(x.t,x.n,x.c);pend.forEach(y=>{if(!y.man)y.c=detect(y.t,y.n)});const el=document.querySelector(".implist"),sc=el?el.scrollTop:0;showImp();const e2=document.querySelector(".implist");if(e2)e2.scrollTop=sc;return}
  const i=e.target.dataset.i;if(i==null)return;pend[i].on=e.target.checked;$("impOk").textContent="Importar "+pend.filter(x=>x.on).length+" selecionados"};
$("imp").onclick=e=>{if(e.target.id==="impNo"){pend=[];$("file").value="";$("fname").textContent="CSV, OFX ou PDF";showImp()}
  if(e.target.id==="impOk"){const sel=pend.filter(x=>x.on);if(!sel.length)return toast("Selecione ao menos um lançamento");let id=Date.now();
    sel.forEach(x=>{S.tx.push({id:id++,t:x.t,n:x.n,v:x.v,c:x.c,d:x.d});if(x.bill){S.bills.push({id:id++,n:x.n,v:x.v,d:x.d,paid:true});S.paidCount++}});
    $("mo").value=sel.map(x=>x.d).sort().pop().slice(0,7);pend=[];$("file").value="";$("fname").textContent="CSV, OFX ou PDF";showImp();gain(Math.min(60,sel.length*2),"Importou "+sel.length+" lançamentos do extrato")}};
$("bills").onclick=e=>{if(e.target.id==="bcopy")return copyBills();const pb=e.target.closest("[data-pay]"),ed=e.target.closest("[data-edit]");if(!pb&&ed)return openEdit("bill",ed.dataset.edit);const id=pb&&pb.dataset.pay;if(!id)return;
  const b=S.bills.find(x=>x.id==id);if(!b||b.paid||fighting.has(b.id))return;
  fighting.add(b.id);const k=$("knight");k.classList.remove("hit");void k.getBoundingClientRect();k.classList.add("hit");
  const m=document.querySelector('[data-m="'+id+'"]');if(m)setTimeout(()=>m.classList.add("dead"),250);
  setTimeout(()=>{fighting.delete(b.id);b.paid=true;S.paidCount++;S.tx.push({id:Date.now()+1,t:"out",n:b.n,v:b.v,c:detect("out",b.n),d:today()});gain(30,"Derrotou "+b.n+" ("+brl(b.v)+")")},650)};
// ===== Mentor (análise local, sem custo e sem enviar dados) =====
const r2=n=>Math.round(n*100)/100;
function totals(){let I=0,O=0;S.tx.forEach(x=>{if(x.t==="in")I+=x.v;else O+=x.v});return{I,O,atual:I-O-S.saved-chestSum()}}
function snapshot(){const mk=$("mo").value||today().slice(0,7),T=S.tx.filter(x=>x.d.slice(0,7)===mk),by={},mm={};
  const sum=t=>T.filter(x=>x.t===t).reduce((s,x)=>s+x.v,0);
  T.filter(x=>x.t==="out").forEach(x=>by[x.c]=r2((by[x.c]||0)+x.v));
  S.tx.forEach(x=>{const k=x.d.slice(0,7);(mm[k]=mm[k]||{in:0,out:0})[x.t]+=x.v});
  return{mes:mk,entradas_mes:r2(sum("in")),saidas_mes:r2(sum("out")),gastos_por_categoria:by,saldo_atual:r2(totals().atual),
    historico_meses:Object.keys(mm).sort().slice(-4).map(k=>({mes:k,entradas:r2(mm[k].in),saidas:r2(mm[k].out)}))}}
const NEED=["Moradia","Alimentação","Saúde","Transporte","Combustível","Educação","Taxas"];
const TIPS={"Alimentação":"Planeje as compras do mercado e reduza pedidos por aplicativo.","Combustível":"Agrupe os trajetos e compare preços entre os postos.","Transporte":"Avalie carona, transporte público ou bilhete mensal.","Lazer":"Defina um teto mensal e prefira programas gratuitos ou baratos.","Compras":"Espere 48 horas antes de compras não essenciais e liste o que realmente precisa.","Outros":"Revise os lançamentos em Outros: gastos sem categoria escondem vazamentos.","Moradia":"Renegocie contratos (internet, planos) e acompanhe luz e água.","Saúde":"Compare preços de remédios e use genéricos quando possível.","Educação":"Veja bolsas, descontos ou alternativas gratuitas antes de renovar cursos.","Pets":"Compare preços de ração e planeje as visitas ao veterinário.","Cuidados":"Agende em pacotes e compare preços de salão e estética.","Taxas":"Pague em dia para evitar juros e multas, e revise tarifas bancárias.","Transferências":"Confira para quem foram os envios e se cada um é necessário."};
const pct=(a,b)=>b>0?Math.round(a/b*100):0;
const mesBR=k=>k.slice(5)+"/"+k.slice(0,4);
const msum=(k,t)=>S.tx.filter(x=>x.d.slice(0,7)===k&&x.t===t).reduce((s,x)=>s+x.v,0);
function prevKey(k){let y=+k.slice(0,4),m=+k.slice(5)-1;if(!m){m=12;y--}return y+"-"+p2(m)}
const pendB=()=>S.bills.filter(b=>!b.paid).map(b=>({...b,d:b.d||today()})).sort((a,b)=>a.d.localeCompare(b.d));
const tops=d=>Object.entries(d.gastos_por_categoria).sort((a,b)=>b[1]-a[1]);
const pendMes=mk=>pendB().filter(b=>b.d.slice(0,7)===mk).reduce((s,b)=>s+b.v,0);
function cAnalyze(d){const I=d.entradas_mes,O=d.saidas_mes,P=pendMes(d.mes);
  if(!I&&!O&&!P)return "Ainda não há lançamentos em "+mesBR(d.mes)+". Registre suas entradas e saídas, ou importe o extrato do banco, e eu faço a análise completa.";
  const L=["Análise de "+mesBR(d.mes)+":","- Entradas: "+brl(I),"- Saídas pagas: "+brl(O)],cats=tops(d),sobra=I-O-P;
  if(P)L.push("- Contas a pagar neste mês: "+brl(P));
  if(I>0)L.push("- Sobra prevista: "+brl(sobra)+" ("+pct(sobra,I)+"% da renda)");
  if(cats.length)L.push("- Maiores gastos: "+cats.slice(0,3).map(([c,v])=>c+" "+brl(v)+" ("+pct(v,O)+"%)").join(", "));
  const pm=msum(prevKey(d.mes),"out");if(pm>0&&O>0)L.push("- Comparado ao mês anterior, seus gastos "+(O>pm?"subiram ":"caíram ")+pct(Math.abs(O-pm),pm)+"%.");
  if(I>0&&O>0){const need=cats.filter(([c])=>NEED.includes(c)).reduce((s,[,v])=>s+v,0);
    L.push("- Necessidades: "+pct(need,I)+"% da renda (referência: até 50%). Desejos: "+pct(O-need,I)+"% (referência: até 30%).")}
  const A=[],ov=pendB().filter(b=>b.d<today()),pt=pendB().reduce((s,b)=>s+b.v,0);
  if(ov.length)A.push("Há "+ov.length+" conta(s) vencida(s) ("+ov.slice(0,3).map(b=>b.n).join(", ")+"). Priorize pagá-las para evitar juros e multa.");
  if(d.saldo_atual<0)A.push("Seu saldo atual está negativo ("+brl(d.saldo_atual)+"). Revise gastos não essenciais agora.");
  else if(pt>d.saldo_atual)A.push("Suas contas pendentes ("+brl(pt)+") superam o saldo atual ("+brl(d.saldo_atual)+").");
  if(A.length)L.push("","Pontos de atenção:",...A.map(a=>"- "+a));
  L.push("");
  const nw=cats.find(([c])=>!NEED.includes(c));
  if(I>0&&sobra>=I*.2)L.push("Ótimo! Você está guardando 20% ou mais da renda. Mantenha o ritmo e confira a meta de reserva de emergência.");
  else if(I>0&&sobra>0)L.push("Você fecha o mês no azul. Para chegar aos 20% ideais, separe "+brl(I*.2)+" assim que receber, antes de gastar.");
  else if(I>0)L.push("As saídas e contas superam a renda neste mês. Comece cortando "+(nw?nw[0]:"gastos variáveis")+" e renegocie o que for fixo.");
  else L.push("Não há entradas neste mês. Registre-as para eu calcular a sua taxa de poupança.");
  L.push('Pergunte "quanto devo guardar?" para ver a sua meta.');return L.join("\n")}
function cSave(d){let I=d.entradas_mes;const n=[];
  if(!I){const h=d.historico_meses.filter(x=>x.entradas>0);if(h.length){I=h.reduce((s,x)=>s+x.entradas,0)/h.length;n.push("Como não há entradas neste mês, usei a média dos meses anteriores ("+brl(I)+").")}}
  if(!I)return "Para sugerir quanto guardar preciso saber a sua renda. Registre suas entradas (salário, extras) e pergunte de novo.";
  const O=d.saidas_mes,sobra=I-O-pendMes(d.mes),hs=d.historico_meses.filter(x=>x.saidas>0),avgO=hs.length?hs.reduce((s,x)=>s+x.saidas,0)/hs.length:O;
  const L=[...n,"Com renda de "+brl(I)+" por mês:","- Mínimo (10%): "+brl(I*.1)+" por mês","- Ideal (20%): "+brl(I*.2)+" por mês"];let r;
  if(sobra>0){r=Math.min(I*.2,sobra*.8);L.push("","Neste mês sobram "+brl(sobra)+", então uma meta realista é guardar "+brl(r)+".")}
  else{r=I*.05;L.push("","Neste mês não sobra dinheiro depois dos gastos e contas. Comece com 5% ("+brl(r)+") e reduza gastos variáveis até chegar aos 10%.")}
  if(avgO>0){const em=avgO*3;L.push("","Reserva de emergência (3 meses de gastos): "+brl(em)+".");
    if(S.saved>=em)L.push("Você já atingiu essa meta com "+brl(S.saved)+" no cofre. Parabéns!");
    else L.push("Você tem "+brl(S.saved)+" no cofre"+(r>0?"; guardando "+brl(r)+" por mês, chega lá em cerca de "+Math.ceil((em-S.saved)/r)+" mês(es).":"."))}
  L.push("","Dica: guarde assim que receber (pague-se primeiro), em vez de guardar só o que sobrar.");return L.join("\n")}
function cWhere(d){const c=tops(d);if(!c.length)return "Ainda não tenho gastos registrados em "+mesBR(d.mes)+". Registre suas saídas e eu aponto onde dá para economizar.";
  const L=["Onde dá para economizar em "+mesBR(d.mes)+":"];let tot=0;
  c.filter(([k])=>k!=="Moradia").slice(0,3).forEach(([k,v])=>{const e=v*.15;tot+=e;L.push("- "+k+" ("+brl(v)+"): cortar 15% economiza "+brl(e)+". "+(TIPS[k]||""))});
  if(!tot)return "O seu maior gasto é Moradia, que costuma ser fixo. Vale renegociar contratos (internet, planos) e acompanhar luz e água.";
  L.push("","Somando, você pode liberar cerca de "+brl(tot)+" por mês e mandar para o cofre.");return L.join("\n")}
function cBills(){const p=pendB();if(!p.length)return "Você não tem contas pendentes. Missão cumprida!";
  const t=p.reduce((s,b)=>s+b.v,0),at=totals().atual,L=["Contas pendentes ("+p.length+"), total "+brl(t)+":"];
  p.slice(0,8).forEach(b=>L.push("- "+b.n+": "+brl(b.v)+", vence "+dm(b.d)+(b.d<today()?" (VENCIDA)":"")));
  L.push("",at>=t?"Seu saldo atual ("+brl(at)+") cobre todas elas.":"Seu saldo atual ("+brl(at)+") não cobre todas. Pague primeiro as vencidas.");return L.join("\n")}
function cSpend(t){const m=t.match(/\d[\d.]*(?:,\d{1,2})?/),v=m?num(m[0]):null;
  if(!v)return 'Diga o valor, por exemplo: "posso gastar 200?".';
  const free=totals().atual-pendB().reduce((s,b)=>s+b.v,0);
  return free>=v?"Sim. Descontando o cofre e as contas pendentes, você tem "+brl(free)+" livres. Depois de gastar "+brl(v)+" sobrariam "+brl(free-v)+".":"Cuidado: descontando o cofre e as contas pendentes, você tem "+brl(free)+" livres, menos que "+brl(v)+". Se puder, adie esse gasto."}
function cSaldo(){const t=totals();return "Seu saldo atual é "+brl(t.atual)+".\nÉ o que sobra no banco: entradas ("+brl(t.I)+") menos saídas ("+brl(t.O)+") menos o que está no cofre ("+brl(S.saved)+") e nos baús ("+brl(chestSum())+")."}
function coachReply(q){const t=nz(q),d=snapshot();
  if(/posso (gastar|comprar)|dar pra (gastar|comprar)|consigo (gastar|comprar)/.test(t))return cSpend(t);
  if(/guardar|poupar|poupanca|reserva|emergencia|meta/.test(t))return cSave(d);
  if(/onde|economiz|cortar|reduz|diminu|gastando demais/.test(t))return cWhere(d);
  if(/conta|boleto|vencim|atras|pendente/.test(t))return cBills();
  if(/saldo|quanto tenho|dinheiro no banco/.test(t))return cSaldo();
  if(/analis|resumo|meu mes|como estou|como foi|situacao|panorama/.test(t))return cAnalyze(d);
  if(/^(oi|ola|bom dia|boa tarde|boa noite|e ai)\b/.test(t))return "Olá, herói! Posso analisar o seu mês, sugerir quanto guardar, apontar onde economizar e conferir suas contas. O que você quer ver?";
  return 'Ainda não entendi essa pergunta. Posso ajudar com:\n- Analisar o seu mês\n- Quanto guardar por mês\n- Onde economizar\n- Suas contas pendentes\n- Seu saldo atual\n- "Posso gastar 200?"'}
// ===== Painel do chat =====
let chat=[],busy=false,greeted=false;
function addMsg(cls,t){const d=document.createElement("div");d.className="msg "+cls;d.textContent=t;$("cmsgs").appendChild(d);$("cmsgs").scrollTop=$("cmsgs").scrollHeight;return d}
function openChat(open){$("chat").hidden=!open;$("chatBtn").setAttribute("aria-expanded",String(open));
  if(open){if(!greeted){greeted=true;addMsg("bot","Olá, herói! Sou o seu Mentor financeiro. Posso analisar o seu mês, sugerir quanto guardar e apontar onde economizar. Escolha uma opção ou escreva a sua pergunta.")}$("cin").focus()}}
function ask(text){text=text.trim();if(!text||busy)return;busy=true;addMsg("user",text);$("cin").value="";const w=addMsg("bot","Analisando...");
  setTimeout(()=>{let r;try{r=coachReply(text)}catch(e){console.error(e);r="Tive um problema ao analisar os seus números. Tente de novo."}
    w.textContent=r;busy=false;$("cmsgs").scrollTop=$("cmsgs").scrollHeight},450)}
$("chatBtn").onclick=()=>openChat($("chat").hidden);
$("cx").onclick=()=>openChat(false);
$("cclr").onclick=()=>{chat=[];$("cmsgs").innerHTML="";greeted=false;openChat(true)};
$("csend").onclick=()=>ask($("cin").value);
$("cin").onkeydown=e=>{if(e.key==="Enter")ask($("cin").value)};
$("chips").onclick=e=>{const q=e.target.dataset.q;if(q)ask(q)};
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("chat").hidden)openChat(false)});
// ===== Gráficos com o Mentor =====
const MN=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"],MS=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
const CATCOL={"Alimentação":"#ff9f43","Combustível":"#4fa3ff","Transporte":"#43d1c0","Moradia":"#8b7dff","Saúde":"#ff6b8a","Lazer":"#f5d142","Educação":"#7bd66b","Compras":"#d48aff","Pets":"#ffb3c1","Cuidados":"#9ae3d0","Taxas":"#c7b299","Transferências":"#7f8fa9","Outros":"#9aa3c7"};
const brl0=n=>n.toLocaleString("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0});
const shortN=n=>n>=1000?(n/1000).toFixed(n>=10000?0:1).replace(".",",")+" mil":String(Math.round(n));
function monthsBack(k,n){const a=[k];while(a.length<n)a.unshift(prevKey(a[0]));return a}
function knightMini(m){const g=$("knight").innerHTML.replace(/ id="[^"]*"/g,"");
  const mk=m==="good"?'<g fill="#ffcc33"><rect x="2" y="-2" width="1" height="3"/><rect x="1" y="-1" width="3" height="1"/></g>':m==="warn"?'<g fill="#4fa3ff"><rect x="2" y="-1" width="1" height="1"/><rect x="1" y="0" width="3" height="2"/></g>':"";
  return '<svg class="kmini" viewBox="0 -2 16 17" shape-rendering="crispEdges" aria-hidden="true" style="filter:'+($("knight").style.filter||"none")+'">'+g+mk+'</svg>'}
const say=(t,m)=>'<div class="say-row">'+knightMini(m)+'<div class="say '+m+'" role="note" aria-label="'+esc(t)+'"><span data-t="'+esc(t)+'"></span></div></div>';
const leg=a=>'<div class="leg">'+a.map(([c,n])=>'<span><i style="background:'+c+'"></i>'+esc(n)+'</span>').join("")+'</div>';
const gridY=mx=>[0,.5,1].map(f=>{const y=140-f*120;return '<line class="c-grid" x1="40" x2="310" y1="'+y+'" y2="'+y+'"/><text class="c-txt" x="36" y="'+(y+3)+'" text-anchor="end">'+(f?shortN(mx*f):"0")+'</text>'}).join("");
function typeAll(){clearInterval(typeAll.t);const els=[...document.querySelectorAll("#v-charts .say span")];
  if(!window.matchMedia||matchMedia("(prefers-reduced-motion:reduce)").matches){els.forEach(e=>e.textContent=e.dataset.t);return}
  let n=0;const mx=Math.max(0,...els.map(e=>e.dataset.t.length));
  typeAll.t=setInterval(()=>{n+=2;els.forEach(e=>e.textContent=e.dataset.t.slice(0,n));if(n>=mx)clearInterval(typeAll.t)},25)}
function renderCharts(){const mk=$("mo").value||today().slice(0,7);
  const mi=+mk.slice(5)-1,ks=monthsBack(mk,6),I=ks.map(k=>msum(k,"in")),O=ks.map(k=>msum(k,"out")),i0=I[5],o0=O[5],po=O[4],mx=Math.max(1,...I,...O);
  // 1) Entradas x Saídas
  let s='<svg class="ch" viewBox="0 0 320 170" role="img" aria-label="Entradas e saídas dos últimos 6 meses">'+gridY(mx),t,m="neutral";
  ks.forEach((k,j)=>{const x=44+j*45,hi=I[j]/mx*120,ho=O[j]/mx*120;s+='<rect class="c-in" x="'+x+'" y="'+(140-hi)+'" width="17" height="'+hi+'"/><rect class="c-out" x="'+(x+19)+'" y="'+(140-ho)+'" width="17" height="'+ho+'"/><text class="c-txt" x="'+(x+18)+'" y="156" text-anchor="middle">'+MS[+k.slice(5)-1]+'</text>'});
  if(!I.some(Boolean)&&!O.some(Boolean))t="Ainda não tenho dados dos últimos meses. Registre entradas e saídas e eu desenho essa história!";
  else if(!i0&&!o0)t="Em "+MN[mi]+" ainda não há lançamentos. Dê uma olhada nos meses anteriores no gráfico.";
  else{m=i0>=o0?"good":"warn";t="Em "+MN[mi]+" você recebeu "+brl(i0)+" e gastou "+brl(o0)+". "+(i0>=o0?"Sobraram "+brl(i0-o0)+". Bom trabalho!":"Faltaram "+brl(o0-i0)+". Vamos ajustar!")+(po>0&&o0>0?" Seus gastos "+(o0>po?"subiram ":"caíram ")+pct(Math.abs(o0-po),po)+"% em relação a "+MN[(mi+11)%12]+".":"")}
  $("g1").innerHTML='<h3 class="px">Entradas x Saídas</h3>'+s+'</svg>'+leg([["var(--good)","Entradas"],["#e0594f","Saídas"]])+say(t,m);
  // 2) Categorias
  const by={};S.tx.filter(x=>x.t==="out"&&x.d.slice(0,7)===mk).forEach(x=>by[x.c]=(by[x.c]||0)+x.v);
  const ce=Object.entries(by).sort((a,b)=>b[1]-a[1]),h2='<h3 class="px">Para onde foi o dinheiro</h3>';
  if(!ce.length)$("g2").innerHTML=h2+'<p class="xpt">Sem saídas neste mês.</p>'+say("Nenhum gasto em "+MN[mi]+" ainda. Registre suas saídas e eu mostro para onde o dinheiro vai.","neutral");
  else{const C=2*Math.PI*48;let off=0,d='<svg class="ch donut" viewBox="0 0 160 160" role="img" aria-label="Gastos por categoria">';
    ce.forEach(([c,v])=>{const len=v/o0*C;d+='<circle cx="80" cy="80" r="48" fill="none" stroke="'+(CATCOL[c]||"#9aa3c7")+'" stroke-width="26" stroke-dasharray="'+len+' '+(C-len)+'" stroke-dashoffset="'+(-off)+'" transform="rotate(-90 80 80)"/>';off+=len});
    d+='<text class="c-txt" x="80" y="77" text-anchor="middle">Saídas</text><text class="c-ink" x="80" y="94" text-anchor="middle">'+brl0(o0)+'</text></svg>';
    const [c0,v0]=ce[0],p0=pct(v0,o0);
    $("g2").innerHTML=h2+'<div class="donutrow">'+d+leg(ce.map(([c,v])=>[CATCOL[c]||"#9aa3c7",c+" "+pct(v,o0)+"%"]))+'</div>'+say("Em "+MN[mi]+" a maior fatia foi "+c0+": "+brl(v0)+" ("+p0+"% das saídas). "+(TIPS[c0]||""),(c0!=="Moradia"&&p0>=40)||(!NEED.includes(c0)&&p0>=30)?"warn":"neutral")}
  // 3) Gasto acumulado no mês
  const n=new Date(+mk.slice(0,4),+mk.slice(5),0).getDate(),cur=mk===today().slice(0,7),dT=cur?+today().slice(8):n,dl=Array(n+1).fill(0);
  S.tx.filter(x=>x.t==="out"&&x.d.slice(0,7)===mk).forEach(x=>dl[+x.d.slice(8)]+=x.v);
  let cum=0;const pts=[],X=d=>40+(d-1)/(n-1)*270;for(let d=1;d<=dT;d++){cum+=dl[d];pts.push([X(d),cum])}
  const my=Math.max(1,cum,i0),Y=v=>140-v/my*120;
  let s3='<svg class="ch" viewBox="0 0 320 170" role="img" aria-label="Gasto acumulado ao longo do mês">'+gridY(my);
  [1,8,15,22,n].forEach(d=>s3+='<text class="c-txt" x="'+X(d)+'" y="156" text-anchor="middle">'+d+'</text>');
  if(i0>0)s3+='<line class="c-ref" x1="40" x2="310" y1="'+Y(i0)+'" y2="'+Y(i0)+'"/><text class="c-txt" x="310" y="'+(Y(i0)-4)+'" text-anchor="end">Renda</text>';
  s3+='<polyline class="c-linep" points="'+pts.map(p=>p[0].toFixed(1)+","+Y(p[1]).toFixed(1)).join(" ")+'"/><circle class="c-acc" cx="'+pts[pts.length-1][0]+'" cy="'+Y(cum)+'" r="3.5"/></svg>';
  let t3,m3="neutral";
  if(!cum)t3="Nenhum gasto registrado em "+MN[mi]+". Quando você lançar saídas, eu acompanho o ritmo do mês.";
  else if(cur){const pr=cum/dT*n;t3="Até o dia "+dT+" você gastou "+brl(cum)+(i0?" ("+pct(cum,i0)+"% da renda)":"")+". No ritmo atual, o mês fecha em cerca de "+brl(pr)+(i0?(pr>i0?". Cuidado: isso passa da sua renda!":". Está dentro da renda, continue assim!"):".");m3=i0?(pr>i0?"warn":"good"):"neutral"}
  else{let hd=1;for(let d=1;d<=n;d++)if(dl[d]>dl[hd])hd=d;t3="Em "+MN[mi]+" você gastou "+brl(cum)+(i0?" ("+pct(cum,i0)+"% da renda)":"")+". O dia mais pesado foi o "+hd+", com "+brl(dl[hd])+".";m3=i0?(cum>i0?"warn":"good"):"neutral"}
  $("g3").innerHTML='<h3 class="px">Ritmo dos gastos no mês</h3>'+s3+leg([["var(--accent)","Gasto acumulado"],["var(--good)","Renda do mês"]])+say(t3,m3);
  // 4) Contas do mês
  const B=S.bills.filter(b=>(b.d||today()).slice(0,7)===mk),pv=B.filter(b=>b.paid),op=B.filter(b=>!b.paid),ov=op.filter(b=>(b.d||today())<today()),sm=a=>a.reduce((s,b)=>s+b.v,0);
  const vP=sm(pv),vV=sm(ov),vA=sm(op)-vV,tot=Math.max(1,vP+vV+vA),h4='<h3 class="px">Missões: contas do mês</h3>';
  if(!B.length)$("g4").innerHTML=h4+'<p class="xpt">Nenhuma conta neste mês.</p>'+say("Nenhuma conta cadastrada para "+MN[mi]+". Cadastre suas missões e eu acompanho os monstros por você!","neutral");
  else{let x=20;const seg=(v,c)=>{const w=v/tot*280,r='<rect class="'+c+'" x="'+x+'" y="20" width="'+w+'" height="28"/>';x+=w;return r};
    const sv='<svg class="ch" viewBox="0 0 320 70" role="img" aria-label="Contas pagas e pendentes"><rect class="c-grid" fill="none" x="20" y="20" width="280" height="28"/>'+seg(vP,"c-in")+seg(vA,"c-acc")+seg(vV,"c-out")+'</svg>';
    $("g4").innerHTML=h4+sv+leg([["var(--good)","Pagas "+brl(vP)],["var(--accent)","A pagar "+brl(vA)],["#e0594f","Vencidas "+brl(vV)]])+say("Em "+MN[mi]+" você tem "+B.length+" conta(s): "+pv.length+" paga(s) ("+brl(vP)+") e "+op.length+" pendente(s) ("+brl(sm(op))+")."+(ov.length?" Atenção: "+ov.length+" vencida(s)! Derrote esses monstros primeiro.":op.length?" Falta pouco para a missão cumprida!":" Missão cumprida: todas as contas pagas!"),ov.length?"warn":op.length?"neutral":"good")}
  typeAll()}
// ===== Mês exibido (filtro global) =====
let showAllTx=false,showAllLog=false;
const monthKey=()=>$("mo").value||today().slice(0,7);
const monthTitle=k=>{const s=MN[+k.slice(5)-1]+" de "+k.slice(0,4);return s[0].toUpperCase()+s.slice(1)};
const shiftMonth=(k,n)=>{let y=+k.slice(0,4),m=+k.slice(5)-1+n;y+=Math.floor(m/12);m=((m%12)+12)%12;return y+"-"+p2(m+1)};
const billsOf=k=>S.bills.filter(b=>(b.d||today()).slice(0,7)===k);
const logKey=x=>x.k?x.k.slice(0,7):(x.d||"").split("/").reverse().slice(0,2).join("-");
function billsView(mk){const inM=billsOf(mk),carry=mk>=today().slice(0,7)?S.bills.filter(b=>!b.paid&&(b.d||today()).slice(0,7)<mk):[];
  return{inM,carry,all:[...carry,...inM].sort((a,b)=>(a.paid-b.paid)||(a.d||"").localeCompare(b.d||""))}}
function copyBills(){const mk=monthKey(),pk=prevKey(mk),nd=daysIn(mk);let id=Date.now(),n=0;
  billsOf(pk).forEach(b=>{S.bills.push({id:id++,n:b.n,v:b.v,d:mk+"-"+p2(Math.min(+(b.d||today()).slice(8),nd)),paid:false});n++});
  save();render();toast(n+" conta(s) copiada(s) de "+MN[+pk.slice(5)-1])}
$("mprev").onclick=()=>{$("mo").value=shiftMonth(monthKey(),-1);render()};
$("mnext").onclick=()=>{$("mo").value=shiftMonth(monthKey(),1);render()};
$("mtoday").onclick=()=>{$("mo").value=today().slice(0,7);render()};
$("mpick").onclick=()=>{try{$("mo").showPicker()}catch(e){$("mo").focus()}};
$("mo").onchange=()=>{if($("mo").value)render()};
// ===== Navegação inferior, folhas (formulários) e filtros =====
const VIEWS=["home","tx","bills","charts","hero"];let curSub="p",txFilter="all",showAllGoals=false;
function nav(v,sub){VIEWS.forEach(x=>{$("v-"+x).hidden=x!==v;$("nv-"+x).setAttribute("aria-current",x===v?"page":"false")});
  $("fab").hidden=!["home","tx","bills"].includes(v);$("monthnav").hidden=v==="hero";$("apptitle").hidden=v!=="hero";
  if(v==="charts")renderCharts();if(v==="hero")mtab(sub||curSub);window.scrollTo(0,0)}
function tab(g){nav(g?"charts":"home")}
function openMenu(open,t){open?nav("hero",t):nav("home")}
VIEWS.forEach(v=>$("nv-"+v).onclick=()=>nav(v));
function openSheet(id){document.querySelectorAll("dialog.sheet[open]").forEach(d=>d.close());$(id).showModal()}
document.querySelectorAll("dialog").forEach(d=>d.addEventListener("click",e=>{if(e.target===d)d.close()}));
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>b.closest("dialog").close());
$("fab").onclick=()=>openSheet("sh-add");
$("sh-add").onclick=e=>{const b=e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="out"||a==="in"){document.querySelector('.tg[data-t="'+a+'"]').click();openSheet("sh-tx")}else openSheet({bill:"sh-bill",dep:"sh-dep",imp:"sh-imp"}[a])};
$("vaultBtn").onclick=()=>openSheet("sh-dep");$("billBtn").onclick=()=>openSheet("sh-bill");$("impBtn").onclick=()=>openSheet("sh-imp");
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches&&e.target.matches("li[data-edit]")){e.preventDefault();e.target.click()}});
// ===== Personagem: itens, desenho e menu =====
const rects=s=>s?s.split(";").map(r=>{const[a,b,c,d,e]=r.trim().split(" ");return '<rect x="'+a+'" y="'+b+'" width="'+c+'" height="'+d+'" fill="#'+e+'"/>'}).join(""):"";
const SLOTS=[["helmet","Capacete"],["armor","Armadura"],["cape","Capa"],["weapon","Arma"],["shield","Escudo"],["boots","Botas"],["aura","Aura"],["pet","Companheiro"]];
const DEF={helmet:"h1",armor:"a1",cape:"c0",weapon:"w1",shield:"s1",boots:"b1",aura:"u0",pet:"p0"};
const ITEMS={
helmet:[
 {id:"h1",n:"Elmo de Ferro",lv:1,d:"7 0 2 1 e0443e;9 1 1 1 e0443e;6 1 3 1 9aa3c7;5 2 6 3 9aa3c7;6 3 4 1 1d1b3a"},
 {id:"h2",n:"Capuz Verde",lv:2,d:"9 0 1 1 3f8f4f;6 1 3 1 3f8f4f;5 2 6 3 3f8f4f;6 3 4 2 e8b98f;7 3 1 1 1d1b3a;9 3 1 1 1d1b3a"},
 {id:"h3",n:"Elmo Cornudo",lv:4,d:"3 -1 1 1 f4f1de;4 0 1 2 f4f1de;11 0 1 2 f4f1de;12 -1 1 1 f4f1de;6 1 3 1 9aa3c7;5 2 6 3 9aa3c7;6 3 4 1 1d1b3a"},
 {id:"h4",n:"Elmo Dourado",lv:6,d:"7 0 2 1 4fa3ff;9 1 1 1 4fa3ff;6 1 3 1 ffcc33;5 2 6 3 ffcc33;6 3 4 1 1d1b3a"},
 {id:"h5",n:"Coroa Real",lv:8,d:"6 -1 1 1 ffcc33;8 -1 1 1 ffcc33;9 -1 1 1 ffcc33;6 0 4 1 ffcc33;7 0 1 1 e0443e;6 1 3 1 9aa3c7;5 2 6 3 9aa3c7;6 3 4 1 1d1b3a"},
 {id:"h6",n:"Elmo Lendário",lv:12,d:"6 -1 4 1 ffcc33;7 0 2 1 ffcc33;6 1 3 1 5b4bdb;5 2 6 3 5b4bdb;6 3 4 1 ffe066"}],
armor:[
 {id:"a1",n:"Armadura Roxa",lv:1,d:"4 5 1 4 9aa3c7;11 5 1 3 9aa3c7;5 5 6 5 5b4bdb;5 8 6 1 ffcc33"},
 {id:"a2",n:"Couraça de Aço",lv:2,d:"4 5 1 4 9aa3c7;11 5 1 3 9aa3c7;5 5 6 5 9aa3c7;7 6 2 2 6b7399;5 8 6 1 5a3b2a"},
 {id:"a3",n:"Armadura Esmeralda",lv:3,d:"4 5 1 4 2e8f68;11 5 1 3 2e8f68;5 5 6 5 2e8f68;7 6 2 2 8ff0c0;5 8 6 1 ffcc33"},
 {id:"a4",n:"Armadura Dourada",lv:5,d:"4 5 1 4 ffcc33;11 5 1 3 ffcc33;5 5 6 5 ffcc33;5 8 6 1 c98a00;7 6 2 2 e0443e"},
 {id:"a5",n:"Armadura Rubi",lv:7,d:"4 5 1 4 c53a31;11 5 1 3 c53a31;5 5 6 5 c53a31;7 6 2 2 ffd1d1;5 8 6 1 ffcc33"},
 {id:"a6",n:"Armadura Real",lv:10,d:"4 5 1 4 ffcc33;11 5 1 3 ffcc33;5 5 6 5 ffcc33;5 5 6 1 5b4bdb;5 8 6 1 5b4bdb;5 9 6 1 5b4bdb;7 6 2 2 8be9ff"}],
cape:[
 {id:"c0",n:"Sem capa",lv:1,d:""},
 {id:"c1",n:"Capa Vermelha",lv:2,d:"4 7 1 2 e0443e;4 9 8 4 e0443e"},
 {id:"c2",n:"Capa Azul",lv:3,d:"4 7 1 2 3f6fd8;4 9 8 4 3f6fd8"},
 {id:"c3",n:"Capa Real",lv:6,d:"4 7 1 2 7a4bdb;4 9 8 4 7a4bdb;4 12 8 1 ffcc33"},
 {id:"c4",n:"Capa Dourada",lv:9,d:"4 7 1 2 ffcc33;4 9 8 4 ffcc33;4 12 8 1 e0954f"}],
weapon:[
 {id:"w1",n:"Espada de Ferro",lv:1,d:"12 -1 1 7 e8ecff;11 6 3 1 ffcc33;12 7 1 1 5a3b2a"},
 {id:"w2",n:"Espada Longa",lv:3,d:"12 -2 1 8 b8d4ff;11 6 3 1 4fa3ff;12 7 1 1 5a3b2a"},
 {id:"w3",n:"Espada de Fogo",lv:5,d:"12 -2 1 1 ffe066;12 -1 1 7 ff9f43;11 6 3 1 c53a31;12 7 1 1 5a3b2a"},
 {id:"w4",n:"Machado de Batalha",lv:7,d:"12 0 1 8 8a5a2b;10 0 2 3 9aa3c7;13 0 1 3 9aa3c7"},
 {id:"w5",n:"Cajado Arcano",lv:9,d:"12 1 1 7 8a5a2b;11 -1 3 3 b07cff;12 0 1 1 ffffff"},
 {id:"w6",n:"Espada Lendária",lv:12,d:"12 -3 1 9 ffe066;10 6 5 1 ffcc33;12 7 1 1 5a3b2a;11 -2 1 1 fff6c2;13 -2 1 1 fff6c2"}],
shield:[
 {id:"s0",n:"Sem escudo",lv:1,d:""},
 {id:"s1",n:"Escudo de Madeira",lv:1,d:"1 6 3 4 8a5a2b;2 7 1 2 c98a00"},
 {id:"s2",n:"Escudo Dourado",lv:4,d:"1 6 3 4 ffcc33;2 7 1 2 e0443e"},
 {id:"s3",n:"Escudo Rubi",lv:7,d:"1 6 3 4 c53a31;2 7 1 2 ffd1d1"},
 {id:"s4",n:"Escudo Real",lv:10,d:"1 6 3 4 5b4bdb;2 6 1 4 ffcc33;1 7 3 1 ffcc33"}],
boots:[
 {id:"b1",n:"Botas de Couro",lv:1,d:"5 13 3 1 5a3b2a;8 13 3 1 5a3b2a"},
 {id:"b2",n:"Botas de Aço",lv:3,d:"5 13 3 1 9aa3c7;8 13 3 1 9aa3c7;6 12 2 1 9aa3c7;8 12 2 1 9aa3c7"},
 {id:"b3",n:"Botas Douradas",lv:8,d:"5 13 3 1 ffcc33;8 13 3 1 ffcc33;6 12 2 1 ffcc33;8 12 2 1 ffcc33"}],
aura:[
 {id:"u0",n:"Sem aura",lv:1,f:""},
 {id:"u1",n:"Brilho Dourado",lv:5,f:"drop-shadow(0 0 1px #fff6c2) drop-shadow(0 0 3px #ffcc33)"},
 {id:"u2",n:"Chama Azul",lv:8,f:"drop-shadow(0 0 1px #d6ecff) drop-shadow(0 0 3px #4fa3ff)"},
 {id:"u3",n:"Energia Roxa",lv:10,f:"drop-shadow(0 0 1px #f0e0ff) drop-shadow(0 0 3px #b07cff)"}],
pet:[
 {id:"p0",n:"Sem companheiro",lv:1,d:""},
 {id:"p1",n:"Slime",lv:3,d:"0 12 3 2 4fd69c;1 11 1 1 4fd69c;1 12 1 1 1d1b3a"},
 {id:"p2",n:"Gatinho",lv:6,d:"0 12 3 2 ff9f43;0 11 1 1 ff9f43;2 11 1 1 ff9f43;1 12 1 1 1d1b3a"},
 {id:"p3",n:"Dragãozinho",lv:9,d:"0 12 3 2 43d1c0;0 11 1 1 b07cff;2 11 1 1 b07cff;1 12 1 1 1d1b3a;3 13 1 1 43d1c0"}]};
const allItems=()=>SLOTS.flatMap(([s])=>ITEMS[s]);
const itemOf=(s,id)=>ITEMS[s].find(x=>x.id===id);
const unlockedCount=l=>allItems().filter(i=>i.lv<=l).length;
const nextItem=l=>allItems().filter(i=>i.lv>l).sort((a,b)=>a.lv-b.lv)[0];
function eqOK(){const L=level(S.xp).l,e={};SLOTS.forEach(([s])=>{const it=itemOf(s,(S.equip||{})[s]);e[s]=it&&it.lv<=L?it.id:DEF[s]});return e}
function knightInner(e){const g=s=>{const it=itemOf(s,e[s]);return it&&it.d?rects(it.d):""};
  return g("cape")+g("pet")+g("shield")+rects("6 10 2 3 6b7399;8 10 2 3 6b7399")+g("boots")+g("armor")+g("helmet")+'<g id="sword">'+g("weapon")+'</g>'}
const auraOf=e=>(itemOf("aura",e.aura)||{}).f||"";
function drawHero(){const e=eqOK(),h=knightInner(e),a=auraOf(e),k=$("knight");
  if(drawHero.k!==h){k.innerHTML=h;drawHero.k=h}k.style.filter=a;
  }
function itemSvg(s,id){const e={...eqOK(),[s]:id};return '<svg viewBox="0 -2 16 17" shape-rendering="crispEdges" aria-hidden="true" style="filter:'+auraOf(e)+'">'+knightInner(e).replace(' id="sword"',"")+'</svg>'}
const setWho=()=>{$("who").textContent=S.nome||"Herói"};
const updateDot=()=>{$("mdot").hidden=!(level(S.xp).l>(S.seenLv||1))};
function normS(){S.equip=S.equip||{};S.dep=S.dep||{};S.depB=S.depB||{};S.claimed=S.claimed||{};S.learn=S.learn||{};S.chests=S.chests||[];S.seenLv=S.seenLv||1}
function chestSum(){return(S.chests||[]).reduce((s,c)=>s+c.v,0)}
function addDep(v,chest){const mk=today().slice(0,7);S.dep[mk]=r2((S.dep[mk]||0)+v);if(chest)S.depB[mk]=r2((S.depB[mk]||0)+v)}
function renderChar(){const e=eqOK(),L=level(S.xp).l,tot=allItems().length;
  $("pvk").innerHTML=knightInner(e).replace(' id="sword"',"");$("pvk").style.filter=auraOf(e);
  $("hname").value=S.nome||"";$("pvinfo").textContent="Nível "+L+": "+unlockedCount(L)+" de "+tot+" itens desbloqueados.";
  $("slots").innerHTML=SLOTS.map(([k,lb])=>'<div class="slot"><h4>'+lb+'</h4><div class="igrid">'+ITEMS[k].map(it=>{const lock=it.lv>L,on=e[k]===it.id;
    return '<button type="button" class="item'+(on?' on':'')+(lock?' lock':'')+'" data-s="'+k+'" data-i="'+it.id+'" aria-pressed="'+on+'" aria-label="'+esc(it.n)+(lock?", desbloqueia no nível "+it.lv:"")+'">'+itemSvg(k,it.id)+'<span>'+esc(it.n)+'</span><small>'+(lock?"🔒 Nível "+it.lv:on?"Equipado":"Nível "+it.lv)+'</small></button>'}).join("")+'</div></div>').join("")}
function renderChests(){$("clist").innerHTML=S.chests.length?S.chests.map(c=>{const p=Math.min(100,pct(c.v,c.t));
  return '<div class="cc"><div class="cc-top"><span class="cc-ic" aria-hidden="true">'+esc(c.i)+'</span><b>'+esc(c.n)+'</b><span class="xpt">'+brl(c.v)+' de '+brl(c.t)+'</span></div><div class="bar sm" role="progressbar" aria-valuenow="'+p+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+p+'%"></i></div><div class="xpt">'+(c.v>=c.t?"Baú conquistado! 🎉":p+"% guardado, faltam "+brl(c.t-c.v))+'</div><div class="row" style="margin-top:16px"><button data-cd="'+c.id+'">Guardar</button><button class="ghost" data-cw="'+c.id+'">Retirar</button><button class="ghost" data-ce="'+c.id+'">Editar</button></div></div>'}).join(""):'<p class="xpt" style="margin-top:20px">Você ainda não tem baús. Crie o primeiro: um carro, uma viagem, uma reserva...</p>'}
function mtab(t){curSub=t;["p","b","a","d","c"].forEach(x=>{$("mp-"+x).hidden=x!==t;$("mt-"+x).setAttribute("aria-selected",String(x===t))});
  if(t==="p"){const L=level(S.xp).l;if(S.seenLv!==L){S.seenLv=L;save()}updateDot();renderChar()}if(t==="b")renderChests()}
["p","b","a","d","c"].forEach(t=>$("mt-"+t).onclick=()=>mtab(t));
$("slots").onclick=e=>{const b=e.target.closest(".item");if(!b)return;const s=b.dataset.s,it=itemOf(s,b.dataset.i);
  if(it.lv>level(S.xp).l)return toast("Desbloqueia no nível "+it.lv);
  S.equip[s]=it.id;save();drawHero();renderChar();toast(it.n+" equipado")};
$("hname").onchange=()=>{S.nome=$("hname").value.trim().slice(0,24)||"Herói";setWho();save()};
$("cadd").onclick=()=>{const n=$("cn").value.trim(),t=parseFloat($("ct").value);if(!n||!(t>0))return toast("Dê um nome e uma meta em R$ para o baú");
  S.chests.push({id:Date.now(),n:n.slice(0,60),t,v:0,i:$("ci").value,done:false});$("cn").value=$("ct").value="";gain(10,"Criou o baú "+n)};
$("clist").onclick=e=>{const d=e.target.dataset;if(d.cd)openEdit("cdep",d.cd);else if(d.cw)openEdit("cwd",d.cw);else if(d.ce)openEdit("cedit",d.ce)};
// ===== Objetivos do mês (personalizados) =====
const daysIn=mk=>new Date(+mk.slice(0,4),+mk.slice(5),0).getDate(),rnd10=n=>Math.round(n/10)*10;
function goals(){const mk=today().slice(0,7),pk=prevKey(mk),dd=+today().slice(8),nd=daysIn(mk),I=msum(mk,"in"),O=msum(mk,"out"),dep=S.dep[mk]||0,pdep=S.dep[pk]||0,pI=msum(pk,"in");
  const T=S.tx.filter(x=>x.d.slice(0,7)===mk),pT=S.tx.filter(x=>x.d.slice(0,7)===pk),G=[];
  const tg=Math.max(30,rnd10(pdep>0?pdep+30:I>0?I*.1:pI>0?pI*.1:50));
  G.push({id:"save",t:"Guarde "+brl0(tg)+" neste mês",d:pdep>0?"R$ 30 a mais do que no mês passado ("+brl0(pdep)+").":(I>0||pI>0)?"Meta baseada na sua renda: cerca de 10% do que você recebe.":"Comece pequeno: o hábito vale mais do que o valor.",cur:dep,max:tg,xp:50});
  const hi=T.some(x=>x.t==="in");G.push({id:"inc",t:"Registre a sua renda do mês",d:"Sem entradas lançadas, não consigo calcular a sua taxa de poupança.",cur:hi?1:0,max:1,xp:15,txt:hi?"Renda registrada":"Nenhuma entrada ainda"});
  const nl=Math.max(8,Math.min(30,pT.length||8));G.push({id:"log",t:"Registre "+nl+" lançamentos",d:pT.length?"Pelo menos o mesmo que no mês passado ("+pT.length+").":"Quem anota tudo enxerga para onde o dinheiro vai.",cur:T.length,max:nl,xp:25,txt:T.length+" de "+nl});
  const B=S.bills.filter(b=>(b.d||today()).slice(0,7)===mk);
  if(B.length){const pd=B.filter(b=>b.paid).length,ov=B.filter(b=>!b.paid&&(b.d||today())<today()).length;
    G.push({id:"bills",t:ov?"Quite "+(ov>1?ov+" contas vencidas":"a conta vencida"):"Pague todas as contas do mês",d:ov?"Cada dia de atraso pode gerar multa e juros.":"Derrote todos os monstros do mês.",cur:pd,max:B.length,xp:40,txt:pd+" de "+B.length+" contas pagas"})}
  const pby={};pT.filter(x=>x.t==="out").forEach(x=>pby[x.c]=(pby[x.c]||0)+x.v);
  const top=["Lazer","Compras","Outros","Alimentação"].map(c=>[c,pby[c]||0]).sort((a,b)=>b[1]-a[1])[0];
  if(top&&top[1]>=50){const lim=Math.max(10,rnd10(top[1]*.9));G.push({id:"lim",t:"Gaste até "+brl0(lim)+" com "+top[0],d:"10% a menos do que no mês passado ("+brl0(top[1])+"). Resgate nos últimos 3 dias do mês.",cur:T.filter(x=>x.t==="out"&&x.c===top[0]).reduce((s,x)=>s+x.v,0),max:lim,xp:60,limit:true})}
  else if(I>0){const lim=rnd10(I*.9);G.push({id:"lim",t:"Gaste até "+brl0(lim)+" no mês",d:"90% da sua renda, para sempre sobrar algo. Resgate nos últimos 3 dias do mês.",cur:O,max:lim,xp:60,limit:true})}
  const oc=S.chests.find(c=>c.v<c.t);
  if(oc){const x=Math.max(30,rnd10(Math.min(oc.t-oc.v,oc.t*.1)));G.push({id:"chest",t:"Guarde "+brl0(x)+" no baú "+oc.n,d:"Guardar nos baús rende mais XP do que no cofre.",cur:S.depB[mk]||0,max:x,xp:50})}
  else if(!S.chests.length)G.push({id:"chest",t:"Crie o seu primeiro baú",d:"Defina um objetivo, como um carro, uma viagem ou uma reserva.",cur:0,max:1,xp:30,txt:"Aba Herói, Baús"});
  const cl=S.claimed[mk]||[];
  return G.map(g=>{g.claimed=cl.includes(g.id);g.p=Math.min(1,g.cur/g.max);
    if(g.limit){g.fail=g.cur>g.max;g.ready=!g.claimed&&!g.fail&&dd>=nd-2;g.txt="Usou "+brl0(g.cur)+" de "+brl0(g.max)}
    else{g.ready=!g.claimed&&g.p>=1;g.txt=g.txt||brl0(g.cur)+" de "+brl0(g.max)}return g})}
function renderGoals(){const cur=today().slice(0,7);
  if(monthKey()!==cur){$("goals").innerHTML=`<div class="goal"><p class="hint" style="margin:0 0 12px">Os objetivos valem para o mês atual (${monthTitle(cur)}).</p><button class="mini ghost" id="gocur">Ir para o mês atual</button></div>`;return}
  const G=goals().sort((a,b)=>(a.claimed-b.claimed)||(b.ready-a.ready)),V=showAllGoals?G:G.slice(0,3);
  $("goals").innerHTML=V.map(g=>'<div class="goal'+(g.claimed?" claimed":g.fail?" fail":g.ready?" ready":"")+'"><div class="g-top"><b>'+esc(g.t)+'</b><span class="xp">+'+g.xp+' XP</span></div><p class="hint">'+esc(g.d)+'</p><div class="bar"><i style="width:'+Math.round(g.p*100)+'%"></i></div><div class="g-foot"><span class="hint">'+esc(g.txt)+'</span>'+(g.claimed?'<span class="chip ok">Resgatado</span>':g.fail?'<span class="chip bad">Limite estourado</span>':g.ready?'<button class="mini" data-goal="'+g.id+'">Resgatar</button>':'')+'</div></div>').join("")+(G.length>3?'<button class="link" id="gmore">'+(showAllGoals?"Mostrar menos":"Ver todos os "+G.length+" objetivos")+'</button>':"")}
$("goals").onclick=e=>{if(e.target.id==="gmore"){showAllGoals=!showAllGoals;return renderGoals()}if(e.target.id==="gocur"){$("mo").value=today().slice(0,7);return render()}const id=e.target.dataset.goal;if(!id)return;const g=goals().find(x=>x.id===id);if(!g||!g.ready)return;const mk=today().slice(0,7);
  (S.claimed[mk]=S.claimed[mk]||[]).push(id);Object.keys(S.claimed).sort().slice(0,-3).forEach(k=>delete S.claimed[k]);gain(g.xp,"Objetivo cumprido: "+g.t)};
// ===== Edição de contas, lançamentos, cofre e baús =====
let edit=null;
function catOpts(t,sel){$("ec").innerHTML=catList(t).map(c=>`<option value="${c}">${ICON[c]} ${c}</option>`).join("");$("ec").value=sel}
function openEdit(kind,id){const ch=kind==="cdep"||kind==="cwd"||kind==="cedit";let o;
  if(kind==="cofre")o={id:0,n:"",v:S.saved};else if(ch){o=S.chests.find(x=>x.id==id);if(!o)return}else{o=(kind==="bill"?S.bills:S.tx).find(x=>x.id==id);if(!o)return}
  edit={kind,id:o.id};
  $("dt").textContent={bill:"Editar conta",tx:"Editar lançamento",cofre:"Corrigir saldo do cofre",cdep:"Guardar no baú: "+o.n,cwd:"Retirar do baú: "+o.n,cedit:"Editar baú"}[kind];
  $("ev").value=kind==="cdep"||kind==="cwd"?"":kind==="cedit"?o.t:o.v;$("evl").textContent=kind==="cedit"?"Meta (R$)":"Valor (R$)";
  $("ed").value=o.n;$("edn").textContent=kind==="cedit"?"Nome do baú":"Descrição";$("edt").value=o.d||today();$("edl").textContent=kind==="bill"?"Vencimento":"Data";
  $("et-w").hidden=$("ec-w").hidden=kind!=="tx";
  $("ed-w").hidden=!(kind==="bill"||kind==="tx"||kind==="cedit");$("edt-w").hidden=!(kind==="bill"||kind==="tx");
  $("ei-w").hidden=kind!=="cedit";$("edel").hidden=!(kind==="bill"||kind==="tx"||kind==="cedit");
  if(kind==="tx"){$("et").value=o.t;catOpts(o.t,o.c)}if(kind==="cedit")$("ei").value=o.i;
  $("dlg").showModal()}
$("et").onchange=()=>catOpts($("et").value,detect($("et").value,$("ed").value));
$("ecancel").onclick=()=>$("dlg").close();
$("cfix").onclick=()=>openEdit("cofre");
$("f-edit").onsubmit=e=>{e.preventDefault();const v=parseFloat($("ev").value),k=edit.kind;
  if(!(v>=0))return toast("Informe um valor válido");
  if(k==="cofre"){S.saved=v}
  else if(k==="cdep"||k==="cwd"){const c=S.chests.find(x=>x.id==edit.id);if(!(v>0))return toast("Informe um valor maior que zero");
    if(k==="cwd"){if(v>c.v)return toast("O baú só tem "+brl(c.v));c.v=r2(c.v-v);$("dlg").close();save();render();renderChests();return toast("Retirado do baú")}
    c.v=r2(c.v+v);addDep(v,true);let xp=Math.max(8,Math.floor(v/5)),tx="Guardou "+brl(v)+" no baú "+c.n;
    if(c.v>=c.t&&!c.done){c.done=true;xp+=150;tx="Conquistou o baú "+c.n+"!"}
    $("dlg").close();gain(xp,tx);renderChests();return}
  else if(k==="cedit"){const c=S.chests.find(x=>x.id==edit.id),n=$("ed").value.trim();if(!n||!(v>0))return toast("Informe o nome e uma meta maior que zero");c.n=n.slice(0,60);c.t=v;c.i=$("ei").value}
  else{const n=$("ed").value.trim(),d=$("edt").value;if(!n||!d)return toast("Preencha todos os campos");
    if(k==="bill"){const b=S.bills.find(x=>x.id==edit.id);b.n=n;b.v=v;b.d=d}
    else{if(!(v>0))return toast("O valor precisa ser maior que zero");const x=S.tx.find(y=>y.id==edit.id),nt=$("et").value,nc=$("ec").value;
      if(nc!==x.c||nt!==x.t)learn(nt,n,nc);x.n=n;x.v=v;x.d=d;x.t=nt;x.c=nc;$("mo").value=d.slice(0,7)}}
  $("dlg").close();save();render();if(k==="cedit")renderChests();toast("Alterações salvas")};
$("edel").onclick=()=>{const k=edit.kind;if(!confirm(k==="cedit"?"Excluir este baú? O dinheiro guardado nele volta para o seu saldo disponível.":"Excluir este item? Isso não pode ser desfeito."))return;
  if(k==="bill")S.bills=S.bills.filter(x=>x.id!=edit.id);else if(k==="cedit")S.chests=S.chests.filter(x=>x.id!=edit.id);else S.tx=S.tx.filter(x=>x.id!=edit.id);
  sb.from(k==="bill"?"bills":k==="cedit"?"chests":"transactions").delete().eq("user_id",uid).eq("id",edit.id).then(r=>{if(r.error)toast("Não consegui excluir na nuvem.")});
  $("dlg").close();save();render();if(k==="cedit")renderChests()};
// ===== Início =====

if(!sb){authMsg("Configure a chave anon do Supabase no arquivo config.js e recarregue a página.")}
else sb.auth.onAuthStateChange((ev,ses)=>{
  if(ev==="PASSWORD_RECOVERY"){recovering=true;showAuth();view("newpass");return}
  if(recovering&&ev!=="SIGNED_OUT")return;
  setTimeout(()=>{if(ses&&ses.user){if(uid!==ses.user.id)enter(ses.user)}else{uid=null;showAuth();view("login")}},0)});

// ===== Instalar como app (PWA) =====
let dip=null;
const standalone=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
function showInst(){let off=false;try{off=localStorage.getItem("gq-inst-off")==="1"}catch(e){}
  $("instbar").hidden=off||standalone()||!(dip||isIOS)}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();dip=e;showInst()});
window.addEventListener("appinstalled",()=>{dip=null;$("instbar").hidden=true;toast("App instalado!")});
$("inst").onclick=async()=>{if(dip){dip.prompt();await dip.userChoice;dip=null;showInst()}else alert("No iPhone: toque em Compartilhar e depois em Adicionar à Tela de Início.")};
$("instx").onclick=()=>{try{localStorage.setItem("gq-inst-off","1")}catch(e){}$("instbar").hidden=true};
showInst();
if("serviceWorker" in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(e=>console.warn("SW:",e));
