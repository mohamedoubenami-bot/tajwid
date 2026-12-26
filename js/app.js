import {R,Q,C,GROUPS,TERMS,S,A,G,GL,W0} from "./contenu.js";
import {suivi,garder as ecrire} from "./suivi.js";
const TRE=new RegExp(TERMS.map(([k,r])=>`(?<${k}>${r.source})`).join("|"),"g");
const terms=s=>{const seen={};return s.replace(TRE,(...m)=>{const g=m.at(-1),k=Object.keys(g).find(q=>g[q]!==undefined);if(seen[k])return m[0];seen[k]=1;return `<span class="t" role="button" tabindex="0" data-c="${k}">${m[0]}</span>`})};
const ar=s=>terms(s).replace(/ ([:;?!»])/g,"\u00A0$1").replace(/« /g,"«\u00A0").replace(/[\u0600-\u06FF]+(?: [\u0600-\u06FF]+)*/g,m=>`<bdi class="a${m[0]==="ـ"?" sg":""}${[...m].every(c=>A[c]||c===" ")?" lt":""}" lang="ar">${m}</bdi>`);
const $=i=>document.getElementById(i),hl=s=>s.replace(/{/g,"<mark>").replace(/}/g,"</mark>");
const res=[];let cur=0,qi=0,score=0,timers=[],ctx,au=new Audio();
let tone;const stop=()=>{try{tone?.stop()}catch{}tone=null;timers.forEach(clearTimeout);timers=[];au.pause()};
const beads=k=>$("beads").innerHTML=Array.from({length:R[cur].t},(_,i)=>`<i class="${i<k?"on":""}"></i>`).join("");
const ORD=x=>{const i=["\u06E2","\u064B","\u064C","\u064D","\u0653","\u0651","\u0652","\u0670"].indexOf(x);return i<0?9:i};
// Explique le signe k dans son contexte : L lettres, i position, end = le texte finit à l'arrêt. Renvoie [texte, leçon]
const RULE=x=>["ءهعحغخأإآ","يرملون","ب"].findIndex(s=>s.includes(x));
const ici=(k,L,i,end)=>{const b=L[i].b;let j=i+1;while(j<L.length&&!/[\u0621-\u064A\u0671]/.test(L[j].b)||L[j]?.k.includes("mute"))j++;
 const nx=L[j],gap=L.slice(i+1,j+1).some(x=>x.sp),last=!nx;
 if(k==="hamza"||k==="\u06D6")return null;
 if("\u064B\u064C\u064D".includes(k)||k==="noon"||k==="\u06E2"||(k==="\u0652"&&b==="ن")){if(last)return end?(b==="ة"?["fin de verset, le ة se prononce comme un « h » léger, sans « n »."]:"قطبجد".includes(b)?[`fin de verset, le « n » disparaît et le ${b} rebondit. C'est ${R[4].n}.`,4]:["fin de verset, le « n » disparaît, on prononce la lettre sans voyelle."]):null;
  let r=RULE(nx.b);if(r<0)r=3;return [`suivi de ${nx.b[0]==="آ"?"ء":nx.b}. ${["Le « n » est clair","Le « n » fusionne "+("لر".includes(nx.b)?"sans son dans le nez":"avec le son dans le nez, 2 temps"),"Le « n » devient un م dans le nez, 2 temps","Le « n » est caché dans le nez, 2 temps"][r]} : c'est ${R[r].n}.`,r]}
 if(k==="\u0652")return "قطبجد".includes(b)?[`${b} rebondit : c'est ${R[4].n}.`,4]:"وي".includes(b)&&L[i-1]?.k.includes("\u064E")?[`après un « a », on lit « ${b==="و"?"aw":"ay"} » d'un seul élan.`]:[`${b} seul, sans voyelle.`];
 if("\u064E\u064F\u0650".includes(k)){if(L[i+1]?.b==="ۥ")return [end&&last?"fin de verset, on s'arrête sur le ه, sans « ou ».":"« ou » long, 2 temps, à cause du petit و."];
  if(last&&end&&b==="ة")return ["fin de verset, le ة se prononce comme un « h » léger."];
  if(L[i+1]?.k[0]==="long"&&nx&&L.slice(i+2).find(x=>!x.sp)?.b==="ٱ")return ["voyelle courte, car l'allongement s'annule devant ٱ."];
  if(last&&end)return "قطبجد".includes(b)?[`fin de verset, la voyelle tombe et le ${b} rebondit. C'est ${R[4].n}.`,4]:["fin de verset, la voyelle ne se prononce pas."];
  if(L[i].k.some(x=>x==="\u0670"||x==="\u0653")||L[i+1]?.k.some(x=>x==="long"||x==="\u0670"||x==="\u0653"))return ["voyelle longue, car une lettre d'allongement suit."];
  return ["voyelle courte, 1 temps."]}
 if(k==="\u0651")return "نم".includes(b)?[`${b} doublé, son dans le nez, 2 temps.`]:[`${b} doublé.`];
 if(k==="\u0653"){if(last)return null;return nx.k.includes("hamza")?[`un ء suit ${gap?"au début du mot suivant":"dans le même mot"} : 4 ou 5 temps.`,5]:["6 temps, car une lettre doublée suit.",5]}
 if(k==="long"||k==="\u0670"){if(nx?.b==="ٱ")return ["voyelle courte, car un ٱ suit."];if(end&&nx&&!gap&&!L.slice(j+1).some(x=>/[\u0621-\u064A\u0671]/.test(x.b)))return ["2, 4 ou 6 temps au choix, car on s'arrête une lettre plus loin.",5];return ["2 temps.",5]}
 if(k==="\u06E5")return [end&&last?"fin de verset, on ne le prononce pas.":"2 temps, car on enchaîne."];
 if(k==="\u0671")return ["muet, car on enchaîne."];
 if(k==="lam")return nx?[`muet, car le ${nx.b} qui suit est doublé.`]:null;
 if(k==="mute")return [last&&end?"fin de verset, « a » long.":"muet, car on enchaîne."];return null};
const BARE=["hamza","long","noon","lam","mute"];
// Lettre de base d'un signe composé : أ إ → ء, آ → ا, ى → ي ou ا selon la voyelle
const base=(l,prev)=>{const b=l.b;if("أإ".includes(b))return "ء";if(b==="آ")return "ا";if(b==="ى")return l.k.some(x=>"\u064E\u064F\u0650\u0652".includes(x))||prev?.k.includes("\u0650")?"ي":"ا";return A[b]?b:null};
// Fiche d'une lettre, au même format que S ; bare : cas particulier d'une lettre sans signe
const card=(c,bare)=>{const [n,son,lieu,ep,e,a]=A[c],rows=[["Son",son],["Point de sortie",lieu],["Prononciation",ep]];
 if("قطبجد".includes(c))rows.push([`${c} sans voyelle`,"rebondit"]);
 if(c==="م")rows.push(["م sans voyelle + ب","caché dans le nez, 2 temps"],["م sans voyelle + م","fusion, son dans le nez, 2 temps"]);
 if(c==="ن")rows.push(["ن sans voyelle","dépend de la lettre suivante : leçons 1 à 4"]);
 else if(!"اة".includes(c)){const r=RULE(c);rows.push([`ن sans voyelle + ${c}`,["« n » clair","لر".includes(c)?"fusion, sans son dans le nez":"fusion, son dans le nez, 2 temps","م dans le nez, 2 temps"][r]??"« n » caché dans le nez, 2 temps"])}
 if(bare==="lam")rows.push(["Ici, sans signe","ل muet"]);if(bare==="mute")rows.push(["Après un double trait","muet en enchaînant, « a » long à l'arrêt"]);
 return {s:c,n,f:"Lettre",r:rows,e,a}};
const W=Object.fromEntries(Object.entries(W0).map(([k,v])=>[k.normalize("NFC"),v]));
const word=x=>{let a=x.i,b=x.i;if(x.L[a].sp)return null;while(a&&!x.L[a-1].sp)a--;while(b<x.L.length-1&&!x.L[b+1].sp)b++;const t=x.L.slice(a,b+1).map(l=>l.c).join("");return W[t.normalize("NFC")]?[t,...W[t.normalize("NFC")]]:null};
// Découpe un texte en lettres, chacune avec la liste de ses signes
const letters=t=>{const out=[];let prev=[];for(const m of t.matchAll(/\P{M}\p{M}*/gu)){const c=m[0],b=c.normalize("NFC")[0],k=[];
  for(const x of c.normalize("NFD"))if(S[x])k.push(x);
  if("ءأإ".includes(b))k.unshift("hamza");
  if(!k.length){if("اى".includes(b)&&prev.includes("\u064B"))k.push("mute");else if("اويى".includes(b))k.push("long");else if(b==="ن")k.push("noon");else if(b==="ل")k.push("lam")}
  k.sort((x,y)=>ORD(x)-ORD(y));out.push({i:m.index,len:c.length,c,k,b,sp:b===" "});prev=k}return out};
const play=a=>{stop();au.src=`audio/${a}.mp3`;au.play().catch(()=>{})};
// Symbole affiché : signe posé sur un trait, ou la lettre
const sym=s=>`<i lang="ar">${s[0]==="ـ"?s+"ـ":s.includes(" ")?s[0]:s}</i>`;
const chips=(el,t)=>{const k=[...new Set(letters(t.replace(/[{}]/g,"")).flatMap(x=>x.k))];el.dataset.t=t.replace(/[{}]/g,"");el.innerHTML="<span>Touchez une lettre du texte, ou un signe ci-dessous</span>"+k.map(x=>`<button data-k="${x}" aria-label="${S[x].f}">${sym(S[x].s)}</button>`).join("")};
let back=null;
const close=()=>{if($("pop").hidden)return;$("pop").hidden=true;back?.focus?.({preventScroll:true});back=null};
const get=(k,x)=>k[0]==="L"&&k!=="L"?card(k[1],x?.L[x.i].k.find(q=>BARE.includes(q))):S[k];
const rows=l=>l.length?`<dl>${l.map(([a,b])=>`<div><dt>${ar(a)}</dt><dd>${ar(b)}</dd></div>`).join("")}</dl>`:"";
const sheet=(k,x)=>{const s=get(k,x),gr=S[k]?G[k]:GL[k[1]]??["Cette lettre n'a pas de rôle grammatical à elle seule.",[]],m=x&&word(x),w=x&&!x.quiet?(S[k]?[k]:x.L[x.i].k).reduce((o,q)=>o||ici(q,x.L,x.i,x.end),null):null,g=w?.[1]??s.g;
 return `<h3><b lang="ar">${sym(s.s)}</b><span><bdi class="a" lang="ar">${s.n}</bdi>${s.f}</span></h3><h4>À quoi ça sert</h4><p>${ar(gr[0])}</p>${rows(gr[1])}${m?`<div class="here"><p><b class="w" lang="ar">${m[0]}</b> ${ar(m[1])}</p><p>${ar(m[2])}.</p></div>`:""}<h4>Comment ça se lit</h4>${w?`<p>Ici : ${ar(w[0])}</p>`:""}<details${w?"":" open"}><summary>${S[k]?"Toutes les règles de lecture":"Fiche de la lettre"}</summary>${rows(s.r)}</details><div class="ex"><span>Exemple</span><span class="ar" lang="ar">${hl(s.e)}</span><button data-a="${s.a}">Écouter</button></div>${g!==undefined&&!x?.quiet?`<button class="x" data-g="${g}">Voir la leçon <bdi class="a" lang="ar">${R[g].n}</bdi></button>`:""}`};
// keys : signes à expliquer ; x : contexte {L, i, end}, absent tant que l'exercice n'a pas de réponse
const pop=(keys,rect,from,x)=>{const p=$("pop");stop();back=from;
 const draw=k=>{p.innerHTML=(keys.length>1?`<div class="pick">${keys.map(q=>`<button data-p="${q}" aria-pressed="${q===k}" aria-label="${get(q,x).f} ${get(q,x).n}">${sym(get(q,x).s)}</button>`).join("")}</div>`:"")+sheet(k,x)+'<button class="x" data-x>Fermer</button>';p.scrollTop=0};
 p.draw=draw;draw(keys[0]);put(rect)};
const put=rect=>{const p=$("pop");p.hidden=false;const w=p.offsetWidth,W=document.documentElement.clientWidth;
 p.style.left=Math.max(12,Math.min(W-w-12,rect.left+rect.width/2-w/2))+"px";p.style.top=rect.bottom+scrollY+8+"px";p.focus({preventScroll:true});p.scrollIntoView({block:"nearest"})};
// Contexte d'un texte. quiet : avant la réponse, on ne montre pas la règle qui s'applique ici
const ENDS=["c0a","c3a","c3b","c4a","c5a","c5b"];
const where=(el,L,i)=>el.id==="q"||el.id==="qs"?{L,i,end:qi===4,quiet:res[qi]===undefined}:{L,i,end:el.id==="verse"||el.id==="vs"||ENDS.includes(el.dataset.a)};
// Trouve la lettre la plus proche du point touché
const tap=e=>{const el=e.currentTarget,w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),map=[];let n,t="";while(n=w.nextNode()){map.push([n,t.length]);t+=n.data}
 const at=i=>{const m=map.findLast(x=>x[1]<=i);return [m[0],i-m[1]]};let best=null,bd=1e9;
 const L=letters(t);for(const l of L){const c=base(l,L[L.indexOf(l)-1]);if(!l.k.length&&!c)continue;const g=document.createRange(),[a,i]=at(l.i),[b,j]=at(l.i+l.len-1);g.setStart(a,i);g.setEnd(b,j+1);
  for(const q of g.getClientRects()){if(e.clientY<q.top||e.clientY>q.bottom)continue;const d=Math.max(q.left-e.clientX,0,e.clientX-q.right);if(d<bd){bd=d;best=[l,q]}}}
 if(best&&bd<24){const [l,q]=best,i=L.indexOf(l),c=base(l,L[i-1]),x=el.dataset.list?null:where(el,L,i);pop(c?["L"+c,...(x||!el.dataset.list?l.k.filter(k=>!BARE.includes(k)):[])]:l.k,q,null,x)}};
$("verse").onclick=$("let").onclick=tap;$("q").onclick=e=>{if(qi<Q.length)tap(e)};
$("vs").onclick=$("qs").onclick=e=>{const b=e.target.closest("button");if(b){const L=letters(e.currentTarget.dataset.t),i=L.findIndex(l=>l.k.includes(b.dataset.k));pop([b.dataset.k],b.getBoundingClientRect(),b,where(e.currentTarget,L,i))}};
$("pop").onclick=e=>{const b=e.target.closest("button");if(!b||act(e))return;if("b" in b.dataset){const k=b.dataset.b;close();go("bases");$("b-"+k).scrollIntoView({block:"center"});return}if("p" in b.dataset){$("pop").draw(b.dataset.p);$("pop").querySelector(`[data-p="${b.dataset.p}"]`).focus()}else if("x" in b.dataset)close();else if("g" in b.dataset){close();learn(+b.dataset.g)}else play(b.dataset.a)};
document.addEventListener("click",e=>{const b=e.target.closest?.(".lt");if(!b||b.closest("button"))return;const inner=[...b.textContent];let c=inner[0];if(inner.length>1){const g=document.createRange(),n=b.firstChild;let bd=1e9;for(let i=0;i<inner.length;i++){if(!A[inner[i]])continue;g.setStart(n,i);g.setEnd(n,i+1);const q=g.getBoundingClientRect(),d=Math.abs(q.left+q.width/2-e.clientX);if(d<bd){bd=d;c=inner[i]}}}const p=$("pop"),q=p.getBoundingClientRect();pop(["L"+c],p.contains(b)?{left:q.left,width:q.width,bottom:q.top-8}:b.getBoundingClientRect(),null,null)});
addEventListener("keydown",e=>{if(e.key==="Escape")close()});
addEventListener("pointerdown",e=>{if(!$("pop").contains(e.target)){$("pop").hidden=true;back=null}});
const show=i=>{stop();$("pop").hidden=true;cur=i;suivi.lecon=i;garder();const r=R[i];
 $("tabs").innerHTML=R.map((x,j)=>`<button id="t${j}" lang="ar" aria-pressed="${j===i}"${suivi.lues.includes(j)?' class="vu"':""}>${x.n}</button>`).join("");
 $("verse").innerHTML=hl(r.v);chips($("vs"),r.v);$("ref").textContent=r.r;$("name").textContent=r.n;$("what").innerHTML=ar(r.w);$("how").innerHTML=ar(r.h);$("when").innerHTML=ar(r.q);$("let").textContent=r.l;$("dur").innerHTML=ar(r.d);
 $("mean").textContent=`Ce nom veut dire « ${r.z} ».`.replace(/« /g,"«\u00A0").replace(/ »/g,"\u00A0»");$("num").textContent=`Leçon ${i+1} sur ${R.length}`;$("err").innerHTML=ar(r.m);
 $("exs").innerHTML=r.p.map(([t,c,a])=>`<div><p class="ar" lang="ar" data-a="${a}">${hl(t)}</p><p>${ar(c)}</p><button data-a="${a}">Écouter</button></div>`).join("");
 for(const x of $("exs").querySelectorAll(".ar"))x.onclick=tap;
 $("rows").innerHTML=R.slice(0,4).map((x,j)=>`<div ${j===i?'aria-current="true"':""}><button data-l="${j}"><b lang="ar">${x.n}</b></button><span lang="ar" data-list="1">${x.l}</span></div>`).join("");
 for(const x of $("rows").querySelectorAll("[data-list]"))x.onclick=tap;
 $("prev").hidden=!i;$("nextl").textContent=i<R.length-1?"Leçon suivante":"Passer à l'exercice";
 $("beat").hidden=!r.t;beads(0)};
$("tabs").onclick=e=>{const b=e.target.closest("button");if(b){const i=+b.id.slice(1);show(i);$("t"+i).focus()}};
// Progression : gardée dans ce navigateur, affichée sur la page Bases
const etat=()=>{const n=suivi.lues.length,l=[];if(n)l.push(`${n} leçon${n>1?"s":""} sur ${R.length} terminée${n>1?"s":""}`);if(suivi.record!==null)l.push(`meilleur score : ${suivi.record} sur ${Q.length}`);
 $("etat").textContent=l.length?(l.join(", ")+".").replace(/^m/,"M").replace(" :","\u00A0:"):"";$("start").textContent=n?`Reprendre à la leçon ${suivi.lecon+1}`:"Commencer la leçon 1";$("effacer").hidden=!l.length};
const garder=()=>{ecrire();etat()};
// Pages : #bases (par défaut), #cours et #exercice
const VIEWS={bases:"vbases",cours:"vcours",exercice:"quiz"};
const view=()=>{const v=VIEWS[location.hash.slice(1)]?location.hash.slice(1):"bases";if(document.body.dataset.v===v)return;stop();$("pop").hidden=true;document.body.dataset.v=v;
 for(const x in VIEWS){$(VIEWS[x]).hidden=x!==v;x===v?$("n"+x).setAttribute("aria-current","page"):$("n"+x).removeAttribute("aria-current")}scrollTo(0,0)};
const go=v=>{location.hash=v;view()};
const learn=i=>{go("cours");show(i);scrollTo(0,0);$("t"+i).focus({preventScroll:true})};
addEventListener("hashchange",view);
for(const v in VIEWS)$("n"+v).onclick=e=>{e.preventDefault();go(v)};
$("exs").onclick=e=>{const b=e.target.closest("button");if(b)play(b.dataset.a)};
$("rows").onclick=e=>{const b=e.target.closest("button");if(b)learn(+b.dataset.l)};
$("prev").onclick=()=>learn(cur-1);$("nextl").onclick=()=>{if(!suivi.lues.includes(cur))suivi.lues.push(cur);garder();cur<R.length-1?learn(cur+1):go("exercice")};
$("redo").onclick=()=>learn(Q[qi][1]);
$("play").onclick=()=>{stop();au.src=`audio/${cur}.mp3`;au.play().catch(e=>{if(e.name!=="AbortError")$("ref").textContent="Lecture audio impossible sur cet appareil."})};
$("beat").onclick=()=>{stop();ctx??=new AudioContext();ctx.resume();const n=R[cur].t;beads(0);
 for(let k=0;k<n;k++)timers.push(setTimeout(()=>{beads(k+1);const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.frequency.value=440;g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.2)},k*500))};
$("qplay").onclick=()=>{stop();au.src=`audio/q${qi}.mp3`;au.play().catch(e=>{if(e.name!=="AbortError")$("fb").textContent="Lecture audio impossible sur cet appareil."})};
const bar=()=>$("bar").innerHTML=Q.map((_,i)=>`<i class="${i<res.length?(res[i]?"ok":"no"):i===qi?"now":""}"></i>`).join("");
const ask=()=>{stop();bar();$("redo").hidden=true;$("qa").hidden=false;const [s,a]=Q[qi];$("count").textContent=`Question ${qi+1} sur ${Q.length}. Écoutez et observez les lettres en couleur.`;$("q").innerHTML=hl(s);$("qs").hidden=false;chips($("qs"),s);$("fb").textContent="";$("next").hidden=true;
 const o=[a,(a+1)%6,(a+3)%6,(a+4)%6].sort((x,y)=>x-y);$("opts").innerHTML=o.map(i=>`<button id="o${i}" lang="ar">${R[i].n}</button>`).join("")};
$("opts").onclick=e=>{const b=e.target.closest("button");if(!b||b.disabled)return;const [,a,x]=Q[qi],i=+b.id.slice(1),ok=i===a;if(ok)score++;res[qi]=ok;bar();$("redo").hidden=false;
 for(const c of $("opts").children)c.disabled=true;$("o"+a).className="ok";if(!ok)b.className="no";
 $("fb").innerHTML=ar((ok?"Exact. ":`La règle est ${R[a].n}. `)+x);$("next").textContent=qi<Q.length-1?"Question suivante":"Voir mon score";$("next").hidden=false;$("next").focus()};
$("next").onclick=()=>{if(qi===Q.length){qi=score=res.length=0;return ask()}if(++qi<Q.length)return ask();
 stop();suivi.record=Math.max(suivi.record??0,score);garder();$("qa").hidden=$("qs").hidden=$("redo").hidden=true;$("count").textContent="Exercice terminé.";$("q").textContent=`${score} / ${Q.length}`;$("opts").innerHTML="";$("fb").textContent=score===Q.length?"Toutes les règles sont reconnues.":"Relisez les leçons manquées dans le cours, puis recommencez.";$("next").textContent="Recommencer"};
// Page Bases et bulles de notions
const NOSE=`<div class="nose" data-m="nez"><svg viewBox="0 0 300 250" role="img" aria-label="Profil d'un visage : l'air passe par le nez, bouche fermée, ou par la bouche ouverte"><path class="head" d="M232 250V206C262 180 276 144 268 104C258 48 206 14 148 20C98 26 72 58 70 94C68 104 52 122 40 138C36 145 42 150 54 151L56 164L46 172L56 180L50 190C54 200 60 204 58 216C60 232 84 234 112 228V250Z"/><path class="way n" d="M178 250V150C178 128 160 122 130 126C100 130 76 134 58 142"/><path class="way b" d="M178 250V190C178 176 160 172 130 172H50"/><path class="shut" d="M62 160V186"/><path class="tip n" d="M34 138L12 146L30 160Z"/><path class="tip b" d="M36 160L10 172L36 184Z"/></svg><div class="pair"><button data-m="nez" aria-pressed="true">« mmm » : par le nez</button><button data-m="bouche" aria-pressed="false">« aaa » : par la bouche</button></div></div>`;
const beatsUI='<div class="pair tm">'+[1,2,4,6].map(n=>`<button data-n="${n}">${n} temps</button>`).join("")+'<span class="dots" aria-hidden="true"></span></div>';
const body=c=>`<p>${plain(c.d)}</p><p class="try"><b>Essayez</b> ${plain(c.y)}</p>`+(c.nose?NOSE:"")+(c.beat?beatsUI:"")+(c.x?`<div class="xs">${c.x.map(([t,l,a])=>`<div><span class="ar" lang="ar">${hl(t)}</span><span>${plain(l)}</span><button data-a="${a}">Écouter</button></div>`).join("")}</div>`:"")+(c.four?`<div class="four">${c.four.map(([w,e,l])=>`<button data-g="${l}"><b>${w}</b><span>${plain(e)}</span><bdi class="a" lang="ar">${R[l].n}</bdi></button>`).join("")}</div>`:"");
const plain=s=>ar(s).replace(/<span class="t"[^>]*>(.*?)<\/span>/g,"$1").replaceAll(" lt\"","\"");
const title=c=>c.t.replace(/« /g,"«\u00A0").replace(/ »/g,"\u00A0»")+(c.a?` <bdi class="a" lang="ar">${c.a}</bdi>`:"");
$("base").innerHTML=GROUPS.map(([g,ks])=>`<section class="grp"><div class="in"><h2>${g}</h2><div class="cs">${ks.map(k=>`<article id="b-${k}"><h3>${title(C[k])}</h3>${body(C[k])}</article>`).join("")}</div></div></section>`).join("");
const hum=(n,box)=>{stop();ctx??=new AudioContext();ctx.resume();const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime,L=n*.5;o.frequency.value=220;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.18,t+.03);g.gain.setValueAtTime(.18,t+L-.05);g.gain.linearRampToValueAtTime(0,t+L);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+L);tone=o;
 const dots=k=>box.innerHTML=Array.from({length:n},(_,i)=>`<i class="${i<k?"on":""}"></i>`).join("");for(let k=0;k<n;k++)timers.push(setTimeout(()=>dots(k+1),k*500))};
// Boutons communs à la page Bases et aux bulles de notions
const act=e=>{const b=e.target.closest("button");if(!b)return false;const d=b.dataset;
 if(d.m){const n=b.closest(".nose");n.dataset.m=d.m;for(const q of n.querySelectorAll("button"))q.setAttribute("aria-pressed",q===b);return true}
 if(d.n){hum(+d.n,b.parentElement.querySelector(".dots"));return true}
 return false};
$("base").onclick=e=>{if(act(e))return;const b=e.target.closest("button");if(b?.dataset.a)play(b.dataset.a);else if(b?.dataset.g)learn(+b.dataset.g)};
const note=(k,el)=>{const p=$("pop"),q=p.getBoundingClientRect(),inside=p.contains(el),r=inside?{left:q.left,width:q.width,bottom:q.top-8}:el.getBoundingClientRect();stop();if(!inside)back=el;
 p.innerHTML=`<h3 class="nt"><span>${title(C[k])}</span></h3>${body(C[k])}${document.body.dataset.v==="bases"?"":'<button class="x" data-b="'+k+'">Voir toutes les bases</button>'}<button class="x" data-x>Fermer</button>`;p.scrollTop=0;put(r)};
document.addEventListener("click",e=>{const b=e.target.closest?.(".t");if(b)note(b.dataset.c,b)});
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches?.(".t")){e.preventDefault();note(e.target.dataset.c,e.target)}});
$("start").onclick=()=>learn(suivi.lues.length?suivi.lecon:0);
for(const x of document.querySelectorAll("[data-ar]"))x.innerHTML=ar(x.textContent);
show(suivi.lecon);ask();view();etat();
$("effacer").onclick=()=>{const b=$("effacer");if(!b.dataset.sur){b.dataset.sur=1;b.textContent="Confirmer l'effacement";setTimeout(()=>{delete b.dataset.sur;b.textContent="Effacer ma progression"},4000);return}Object.assign(suivi,{lecon:0,lues:[],record:null});garder();show(0);go("bases")};

// Installation et usage hors connexion
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
let invite;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();invite=e;$("installer").hidden=false});
$("installer").onclick=async()=>{const i=invite;invite=null;$("installer").hidden=true;await i?.prompt()};
addEventListener("appinstalled",()=>$("installer").hidden=true);