/* Memo Lab · logica dell'app: viste, esercizi, giochi, schedario e medagliere. Richiede js/fonetica.js. */
{
/* ================= UTILITÀ ================= */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const R=n=>Math.floor(Math.random()*n);
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hashStr(s){let h=2166136261;for(const ch of s.toUpperCase().trim()){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
const makeRng=code=>mulberry(code&&code.trim()?hashStr(code):(Math.random()*2**32)>>>0);
function shuffle(rng,a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const digits=(rng,n)=>Array.from({length:n},()=>Math.floor(rng()*10)).join('');
const p2=n=>String(n).padStart(2,'0');
const fmtT=s=>Math.floor(s/60)+':'+p2(s%60);
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const pairs=s=>s.match(/\d{1,2}/g)||[];
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(()=>e.classList.remove('on'),2000)}
function shake(el){el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')}

/* ================= PROFILO ================= */
let P={xp:0,best:{},train:0,done:{},sched:{},rhyme:null,sound:true,esc:null};
try{const r=localStorage.getItem('memolab-v1');if(r)P=Object.assign(P,JSON.parse(r))}catch(e){}
const persist=()=>{try{localStorage.setItem('memolab-v1',JSON.stringify(P))}catch(e){}};
const save=()=>{persist();medCheck()};
const LV=[[0,'Smemorato'],[100,'Apprendista'],[300,'Archivista'],[700,'Mnemonista'],[1500,'Campione di memoria']];
function lvl(){let i=0;LV.forEach((l,j)=>{if(P.xp>=l[0])i=j});return i}
function renderXP(){const i=lvl(),lo=LV[i][0],hi=(LV[i+1]||[lo+1000])[0];$('lvl').textContent=LV[i][1];$('xpf').style.width=Math.min(100,(P.xp-lo)/(hi-lo)*100)+'%';$('xpt').textContent=P.xp+' XP'}
function addXP(n){const b=lvl();P.xp+=Math.round(n);save();renderXP();if(lvl()>b){toast('Nuovo livello: '+LV[lvl()][1]+'!');confetti()}}

/* ================= SUONI ================= */
let AC=null;
function beep(f,d=.12,type='sine',vol=.08){if(!P.sound)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.value=vol;o.connect(g);g.connect(AC.destination);const t=AC.currentTime;g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d)}catch(e){}}
const sOk=()=>{beep(660,.1);setTimeout(()=>beep(990,.14),90)},sNo=()=>beep(150,.25,'square',.05);
function renderSnd(){$('snd').textContent=P.sound?'Suoni sì':'Suoni no';$('snd').setAttribute('aria-pressed',P.sound)}
$('snd').onclick=()=>{P.sound=!P.sound;save();renderSnd();if(P.sound)sOk()};
function confetti(){try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return}catch(e){}
  const c=$('confetti'),x=c.getContext('2d');if(!x)return;c.width=innerWidth;c.height=innerHeight;c.style.display='block';
  const cols=['#ffc928','#2343c4','#d23a24','#6fe0a0','#fffdf6'];
  const ps=Array.from({length:130},()=>({x:innerWidth/2+(Math.random()-.5)*innerWidth*.5,y:innerHeight*.25,vx:(Math.random()-.5)*13,vy:-Math.random()*11-4,s:5+Math.random()*6,r:Math.random()*6,vr:(Math.random()-.5)*.35,c:cols[R(cols.length)]}));
  const t0=performance.now();let last=t0;
  (function f(now){const dt=Math.min(32,now-last)/16;last=now;x.clearRect(0,0,c.width,c.height);
    for(const p of ps){p.vy+=.32*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66);x.restore()}
    if(now-t0<2200)requestAnimationFrame(f);else{x.clearRect(0,0,c.width,c.height);c.style.display='none'}})(t0)}

const tokHTML=(w,cls='')=>`<div class="tks ${cls}">`+enc(w).tokens.map(t=>t.sep?'<span class="tk sp"></span>':`<span class="tk${t.d!=null?' on':''}"><b>${esc(t.t)}</b><i>${t.d??''}</i></span>`).join('')+'</div>';

const wordFor=k=>k.length===1?W1[+k]:((P.sched[k]&&P.sched[k].w)||W2[+k]);
function segment(num){const n=num.length,best=Array(n+1).fill(null);best[0]=[];
  for(let i=1;i<=n;i++)for(let L=1;L<=Math.min(7,i);L++){const k=num.slice(i-L,i),w=L<=2?wordFor(k):(DICT[k]&&DICT[k][0]);if(!w||!best[i-L])continue;
    const c=best[i-L].concat([{k,w}]);if(!best[i]||c.length<best[i].length)best[i]=c}
  return best[n]||[]}
const SHN=['una ciambella','una candela','un cigno','una molla','una barca a vela','un uncino','una ciliegia','un boomerang','un pupazzo di neve','un palloncino'];
const SV=['<circle cx="24" cy="24" r="13" fill="none" stroke="currentColor" stroke-width="8"/><path d="M17 15l2 1M29 14l1 2M33 26l-2 1M20 33l1-2" stroke="#d23a24" stroke-width="2" stroke-linecap="round"/>',
 '<path d="M24 4c5 5 5 9 0 11c-5-2-5-6 0-11z" fill="#ffc928"/><rect x="18" y="17" width="12" height="26" rx="3" fill="currentColor"/>',
 '<path d="M12 18c1-9 15-11 17-3c2 7-9 12-17 24h27" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 15l-6 3 6 2z" fill="#d23a24"/>',
 '<path d="M14 7h20L14 15h20L14 23h20L14 31h20L14 39h20" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>',
 '<path d="M25 4v29H10z" fill="currentColor"/><path d="M28 9v24h11z" fill="#d23a24"/><path d="M6 36h36l-6 8H12z" fill="currentColor"/>',
 '<path d="M30 5v19a10 10 0 1 1-20 0l5 4" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
 '<path d="M23 26c1-9 6-15 14-19" fill="none" stroke="#1b8048" stroke-width="3" stroke-linecap="round"/><circle cx="21" cy="33" r="10" fill="#d23a24"/>',
 '<path d="M8 10h30L23 41" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
 '<circle cx="24" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="24" cy="32" r="12" fill="none" stroke="currentColor" stroke-width="4"/><path d="M21 12h.1M27 12h.1" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
 '<circle cx="24" cy="17" r="12" fill="#d23a24"/><path d="M24 29c-4 5 4 9 0 15" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>'];
const shp=(d,c='')=>`<svg class="shp ${c}" viewBox="0 0 48 48" aria-hidden="true">${SV[d]}</svg>`;
const NUMW=['zero','uno','due','tre','quattro','cinque','sei','sette','otto','nove'];
const RH=['Piero','Bruno','un bue','un re','un gatto','una lince','dei trofei','delle fette','un biscotto','Giove'];
const rhyme=d=>(P.rhyme&&P.rhyme[d])||RH[d];
const VERBI=['che abbraccia','che rincorre','che salta sopra','che spinge','che si siede su','che lancia','che dipinge','che solleva','che fa il solletico a'];
function story(n){if(!n.length)return'';let s=n[0];for(let i=1;i<n.length;i++)s+=' '+VERBI[(i-1)%VERBI.length]+' '+n[i];return cap(s)+'.'}
const PAOEX={'10':{p:'Alex Del Piero'},'46':{a:'impenna in moto'},'25':{o:'un albero di Natale'}};
const pao=(k,f)=>(P.sched[k]&&P.sched[k][f])||(PAOEX[k]&&PAOEX[k][f])||'';
const PR=['Porta d\'ingresso','Corridoio','Cucina','Salotto','Bagno','Camera da letto'];
const EVENTS=[['Cristoforo Colombo arriva in America',1492],['Nasce il Regno d\'Italia',1861],['Con un referendum gli italiani scelgono la Repubblica',1946],['Il primo uomo cammina sulla Luna',1969],
 ['Inizia la Rivoluzione francese con la presa della Bastiglia',1789],['Cade l\'Impero romano d\'Occidente',476],['Cade il muro di Berlino',1989],['Finisce la Seconda guerra mondiale',1945],
 ['Entra in vigore la Costituzione italiana',1948],['Inizia la Prima guerra mondiale',1914],['Dante Alighieri muore a Ravenna',1321]];
const HEX=[['1492','tarpano','1492: Colombo sbarca in America in groppa a un tarpano, un cavallo selvatico.'],['314','metro','3,14: il pi greco è lungo un metro.'],['1969','tubo cibo','1969: sulla Luna gli astronauti mangiano da un tubo di cibo.'],['1861','tuffo gita','1861: per festeggiare l\'Unità d\'Italia, tutti in gita a fare un tuffo.']];

/* ================= TASTIERINO ================= */
let KEY=null;
document.addEventListener('keydown',e=>{if(!KEY)return;const t=e.target.tagName;if(t==='INPUT'||t==='TEXTAREA')return;
  if(/^\d$/.test(e.key)){KEY(e.key);e.preventDefault()}else if(e.key==='Backspace'){KEY('del');e.preventDefault()}else if(e.key==='Enter'){KEY('ok');e.preventDefault()}});
function kp(el,on){el.innerHTML=['1','2','3','4','5','6','7','8','9','del','0','ok'].map(k=>`<button type="button" data-k="${k}"${k==='ok'?' class="ok"':k==='del'?' class="del" aria-label="Cancella"':''}>${k==='del'?'⌫':k==='ok'?'OK':k}</button>`).join('');
  el.onclick=e=>{const b=e.target.closest('button');if(b)on(b.dataset.k)}}
const ansHTML=(a,len)=>a||len?esc(a)+(len&&a.length<len?`<span class="ph">${'·'.repeat(len-a.length)}</span>`:''):'<span class="ph">scrivi qui</span>';

/* ================= ROUTER ================= */
const GROUP={lampo:'gioca',duello:'gioca',caveau:'gioca'};
function route(){const h=(location.hash||'#home').slice(1),v=$('view-'+h)?h:'home';
  if(v!=='lampo')lmAbort();if(v!=='caveau')escPause();if(v!=='percorso'&&pg){pg.on=false;clearTimeout(pgT)}if(v!=='misura')msAbort();
  document.querySelectorAll('.view').forEach(e=>e.classList.toggle('on',e.id==='view-'+v));
  document.querySelectorAll('[data-s]').forEach(a=>{const on=a.dataset.s===(GROUP[v]||v);a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  KEY=null;clearTimeout(trT);
  ({misura:renderMis,percorso:renderPath,medagliere:renderMed,home:renderHome,impara:renderImpara,allenati:renderTrain,lampo:lmSetup,duello:duSetup,caveau:escRender,schedario:renderSched})[v]?.();
  window.scrollTo(0,0)}

/* ================= HOME ================= */
let hx=0;
function heroEx(){const [n,w,s]=HEX[hx%HEX.length];hx++;$('hxN').textContent=n;
  $('hxDig').innerHTML=[...n].map(d=>`<span>${d}</span>`).join('');$('hxTok').innerHTML=tokHTML(w).replace('class="tks ','class="tks fade ');$('hxStory').textContent=s}
setInterval(()=>{if($('view-home').classList.contains('on')&&!document.hidden)heroEx()},4500);
const LES=[
 {id:'blocchi',name:'Blocchi',lv:'Base',diff:1,len:'4–10 cifre',use:'PIN, numeri di telefono'},
 {id:'forma',name:'Forme',lv:'Base',diff:1,len:'4–10 cifre',use:'PIN, codici temporanei'},
 {id:'rima',name:'Rime',lv:'Base',diff:1,len:'4–10 cifre',use:'codici e liste brevi'},
 {id:'fonetica',name:'Conversione fonetica',lv:'Avanzata',diff:2,len:'10–100+ cifre',use:'date storiche, costanti, IBAN'},
 {id:'pao',name:'Sistema PAO',lv:'Da campioni',diff:3,len:'senza limiti',use:'gare di memoria, 6 cifre per scena'},
 {id:'palazzo',name:'Palazzo della memoria',lv:'Da campioni',diff:3,len:'senza limiti',use:'tenere in ordine centinaia di cifre'}];
const DIFFL=['','Molto bassa','Media','Alta: serve preparazione'];
function renderHome(){heroEx();
  $('homeTech').innerHTML=LES.map(L=>`<tr><td><a href="#impara" data-les="${L.id}">${L.name}</a></td><td data-l="Difficoltà"><span class="dots" aria-label="${L.diff} su 3">${'●'.repeat(L.diff)}<span class="off">${'●'.repeat(3-L.diff)}</span></span> ${DIFFL[L.diff]}</td><td data-l="Lunghezza">${L.len}</td><td data-l="Uso">${L.use}</td><td data-l="Tu">${P.done[L.id]?'<b style="color:var(--ok)">✓ fatta</b>':'<span class="muted">da provare</span>'}</td></tr>`).join('');
  const sp=Math.max(0,...['calma','normale','campione'].map(k=>P.best['span_'+k]||0));
  $('homeRec').innerHTML=[[sp||'–','cifre: la sequenza più lunga a Memoria lampo'],[P.best.lampo||'–','punti: la partita migliore a Memoria lampo'],[P.train||0,'risposte giuste in Allenati'],[P.esc!=null?fmtT(P.esc):'–','ossigeno avanzato nella fuga migliore'],[Object.keys(P.done).length+'/6','tecniche provate'],[medCount()+'/'+MED.length*3,'medaglie vinte nel medagliere'],[(P.span&&P.span.pre?P.span.pre.v:'–')+' → '+(spanBest()??'–'),'cifre: test di partenza → con le tecniche']].map(([v,l])=>`<div class="rec"><b class="mono">${v}</b><span>${l}</span></div>`).join('')}
document.addEventListener('click',e=>{const a=e.target.closest('[data-les]');if(a){curLes=a.dataset.les}});

/* ================= IMPARA ================= */
let curLes='blocchi';
const rules=a=>`<div class="rules">${a.map(([b,t])=>`<div class="rule"><b>${b}</b><span>${t}</span></div>`).join('')}</div>`;
const majTable=()=>MAJ.map(([d,s,e,t])=>`<div class="d">${d}</div><div class="s"><b>${s}</b><span>${e} · ${t}</span></div>`).join('');
const TXT={
 blocchi:()=>`<h2>Blocchi</h2><p>La memoria a breve termine tiene circa quattro «pacchetti» alla volta. Dieci cifre sciolte sono troppe; quattro blocchi no.</p>
  ${rules([['Dividi','spezza la sequenza in blocchi di 2, 3 o 4 cifre'],['Dai un ritmo','ripeti a voce i blocchi, con una pausa tra uno e l\'altro: trecentoquarantasette, ottocentonovantuno…'],['Cerca un significato','un blocco può essere un anno, un\'età, un prezzo: 1945, 18 anni, 99 centesimi'],['Quando usarla','PIN, codici, numeri di telefono: funziona subito, senza preparazione']])}
  <div class="ex">Invece di <b class="mono">3478912045</b> ricordi <b class="mono">347 · 891 · 20 · 45</b>.</div>`,
 forma:()=>`<h2>Forme</h2><p>Ogni cifra diventa un oggetto che le somiglia. Un'immagine si ricorda molto meglio di un simbolo astratto.</p>
  <div class="shgrid">${SHN.map((n,d)=>`<div class="shc"><b>${d}</b>${shp(d)}<span>${n.replace(/^(una|un) /,'')}</span></div>`).join('')}</div>
  ${rules([['Per un numero','metti gli oggetti nella stessa scena, nell\'ordine giusto: 28 = un cigno che abbraccia un pupazzo di neve'],['Esagera','più la scena è strana, enorme o buffa, più resta in testa'],['Quando usarla','PIN e codici fino a 8–10 cifre; oltre, le immagini si confondono']])}`,
 rima:()=>`<h2>Rime</h2><p>Ogni cifra si lega a una parola che fa rima con il suo nome. Si impara in pochi minuti.</p>
  <div class="rhgrid">${NUMW.map((w,d)=>`<label class="rh"><b>${d}</b><span class="muted">${w} →</span><input type="text" data-rh="${d}" value="${esc(rhyme(d))}" aria-label="Rima per ${w}"></label>`).join('')}</div>
  ${rules([['Le parole sono tue','se una rima non ti piace, cambiala qui sopra: resta salvata'],['Costruisci la scena','1-4 diventa Bruno che insegue un gatto'],['Quando usarla','sequenze brevi, quando vuoi qualcosa di pronto subito']])}`,
 fonetica:()=>`<h2>Conversione fonetica</h2><p>Detta anche «sistema maggiore». Ogni cifra da 0 a 9 diventa uno o più suoni consonantici. Le vocali le aggiungi tu, per costruire parole vere.</p>
  <div class="maj">${majTable()}</div>
  ${rules([['Le vocali e la H non contano','servono solo a costruire la parola'],['Conta il suono, non la lettera','casa (C dura) = 7, cena (C dolce) = 6; gatto = 71, gelato = 651'],['Le doppie valgono una volta','torre = 14, gatto = 71'],['Casi speciali','GN = 2, GLI = 5, SC di scena = 0; CH e GH sono dure = 7']])}
  <div class="ex"><b class="mono">1492</b> → T · R · P · N → <b>TaRPaNo</b>, il cavallo selvatico su cui immagini Colombo.</div>`,
 pao:()=>`<h2>Sistema PAO</h2><p>Persona, Azione, Oggetto. È il metodo dei campioni di memoria: un'unica immagine contiene 6 cifre.</p>
  ${rules([['Lo schedario','a ogni numero da 00 a 99 dai una persona famosa, un\'azione e un oggetto: compilalo nella pagina Schedario'],['Sei cifre, una scena','la prima coppia dà la persona, la seconda l\'azione, la terza l\'oggetto'],['Parti dai suoni','la parola fonetica aiuta a scegliere: 47 = rocca, quindi l\'oggetto può essere una rocca'],['Quanto lavoro','100 righe da preparare e ripassare: è la tecnica più faticosa, ma la più potente']])}
  <div class="ex"><b class="mono">10</b> = Alex Del Piero (persona) · <b class="mono">46</b> = impenna in moto (azione) · <b class="mono">25</b> = un albero di Natale (oggetto).<br><b class="mono">104625</b> → Alex Del Piero che impenna in moto su un albero di Natale.</div>
  <a class="btn sm" href="#schedario" style="align-self:flex-start">Apri lo schedario</a>`,
 palazzo:()=>`<h2>Palazzo della memoria</h2><p>Il metodo dei loci non traduce i numeri: li mette in ordine. Le immagini che crei con i suoni o con il PAO le appoggi lungo un percorso che conosci benissimo.</p>
  ${rules([['Scegli il percorso','casa tua, la strada per la scuola, il corridoio della tua classe'],['Fissa le tappe','sempre le stesse, sempre nello stesso ordine: ingresso, corridoio, cucina…'],['Deponi le immagini','una o due per tappa, fatte con la conversione fonetica o con il PAO'],['Ripercorri','per ricordare, cammini con la mente e guardi che cosa c\'è in ogni stanza']])}
  <div class="ex">Ingresso: un <b>toro</b> (14) · Corridoio: il <b>pane</b> (92) · Cucina: un <b>tubo</b> (19) · Salotto: il <b>cibo</b> (69)… e hai già 8 cifre in fila.</div>`};
const DEMO={
 blocchi:{h:`<h3>Prova tu</h3><label class="lbl" for="dN">Il tuo numero</label><input type="text" inputmode="numeric" id="dN" value="3478912045" maxlength="24"><div class="chips" id="dSz"></div><div class="out" id="dOut"></div>`,
  init(){let sz=3;const SZ=[[2,'Da 2'],[3,'Da 3'],[4,'Da 4'],['t','Telefono 3-3-4']];
    const draw=()=>{const n=$('dN').value.replace(/\D/g,'');let b=[];
      if(sz==='t'){b=[n.slice(0,3),n.slice(3,6),n.slice(6)].filter(Boolean)}else for(let i=0;i<n.length;i+=sz)b.push(n.slice(i,i+sz));
      $('dSz').innerHTML=SZ.map(([k,l])=>`<button type="button" class="chip${k===sz?' on':''}" data-z="${k}">${l}</button>`).join('');
      $('dOut').innerHTML=n?`<div class="chunks">${b.map(x=>`<div class="chunk"><b>${x}</b></div>`).join('')}</div><p class="muted" style="text-align:center;margin-top:10px">Da ${n.length} cifre a ${b.length} ${b.length===1?'blocco':'blocchi'}.</p>`:'<p class="muted">Scrivi qualche cifra.</p>'};
    $('dSz').onclick=e=>{const c=e.target.closest('[data-z]');if(c){sz=c.dataset.z==='t'?'t':+c.dataset.z;draw()}};$('dN').oninput=draw;draw()}},
 forma:{h:`<h3>Prova tu</h3><label class="lbl" for="dN">Un numero fino a 8 cifre</label><input type="text" inputmode="numeric" id="dN" value="28" maxlength="8"><div class="out" id="dOut"></div>`,
  init(){const draw=()=>{const n=$('dN').value.replace(/\D/g,'').slice(0,8);
    $('dOut').innerHTML=n?`<div class="seqrow">${[...n].map(d=>`<div class="it"><b>${d}</b>${shp(+d,'big')}<span>${SHN[d].replace(/^(una|un) /,'')}</span></div>`).join('')}</div><p class="scene" style="margin-top:12px">${esc(story([...n].map(d=>SHN[d])))}</p>`:'<p class="muted">Scrivi qualche cifra.</p>'};$('dN').oninput=draw;draw()}},
 rima:{h:`<h3>Prova tu</h3><label class="lbl" for="dN">Un numero fino a 8 cifre</label><input type="text" inputmode="numeric" id="dN" value="1234" maxlength="8"><div class="out" id="dOut"></div>`,
  init(){const draw=()=>{const n=$('dN').value.replace(/\D/g,'').slice(0,8);
    $('dOut').innerHTML=n?`<div class="seqrow">${[...n].map(d=>`<div class="it"><b>${d}</b><span>${esc(rhyme(d))}</span></div>`).join('')}</div><p class="scene" style="margin-top:12px">${esc(story([...n].map(d=>rhyme(d))))}</p>`:'<p class="muted">Scrivi qualche cifra.</p>'};
    $('dN').oninput=draw;draw();
    $('lesText').oninput=e=>{const i=e.target.closest('[data-rh]');if(!i)return;P.rhyme=P.rhyme||RH.slice();P.rhyme[+i.dataset.rh]=i.value.trim()||RH[+i.dataset.rh];save();draw()}}},
 fonetica:{h:`<h3>Dalla parola al numero</h3><label class="lbl" for="dW">Scrivi una parola o una frase</label><input type="text" id="dW" value="tarpano" maxlength="40" autocomplete="off"><div id="dWo"></div>
  <h3 style="margin-top:8px">Dal numero alle parole</h3><label class="lbl" for="dN">Scrivi un numero</label><input type="text" inputmode="numeric" id="dN" value="1969" maxlength="16"><div id="dOut"></div>`,
  init(){const dw=()=>{const v=$('dW').value,r=enc(v).num;$('dWo').innerHTML=v.trim()?tokHTML(v)+`<p style="text-align:center;margin-top:6px">vale <b class="mono" style="font-size:1.3rem;color:var(--blue)">${r||'nessuna cifra'}</b></p>`:''};
    const dn=()=>{const n=$('dN').value.replace(/\D/g,'');if(!n){$('dOut').innerHTML='';return}const seg=segment(n),full=(DICT[n]||[]).filter(w=>!seg.some(s=>s.w===w));
      $('dOut').innerHTML=`<p class="muted" style="margin-top:4px">Con meno parole possibile:</p><div class="chunks" style="margin-top:6px">${seg.map(s=>`<div class="chunk"><b>${s.k}</b><span>${esc(s.w)}</span></div>`).join('')}</div>`+(full.length?`<p style="margin-top:8px">Altre parole che valgono ${n}: <b style="color:var(--red)">${full.map(esc).join(', ')}</b></p>`:'')+`<p class="muted" style="font-size:.9rem;margin-top:8px">Ora prova a inventare una frase tua che unisca queste immagini.</p>`};
    $('dW').oninput=dw;$('dN').oninput=dn;dw();dn()}},
 pao:{h:`<h3>Prova tu</h3><label class="lbl" for="dN">Un numero di 6 cifre</label><input type="text" inputmode="numeric" id="dN" value="104625" maxlength="6"><div class="out" id="dOut"></div>`,
  init(){const draw=()=>{const n=$('dN').value.replace(/\D/g,'').slice(0,6);if(n.length<6){$('dOut').innerHTML='<p class="muted">Servono 6 cifre: tre coppie.</p>';return}
    const k=pairs(n),pp=pao(k[0],'p'),aa=pao(k[1],'a'),oo=pao(k[2],'o');
    const cell=(lab,kk,v)=>`<div><small>${lab}</small><b>${kk}</b><span>${v?esc(v):'<span class="muted">vuota · idea: '+esc(wordFor(kk))+'</span>'}</span></div>`;
    $('dOut').innerHTML=`<div class="pao">${cell('Persona',k[0],pp)}${cell('Azione',k[1],aa)}${cell('Oggetto',k[2],oo)}</div><p class="scene" style="margin-top:12px">${pp&&aa&&oo?esc(cap(pp+' che '+aa+' su '+oo+'.')):'Completa lo schedario per avere la scena intera.'}</p>`};$('dN').oninput=draw;draw()}},
 palazzo:{h:`<h3>Prova tu</h3><label class="lbl" for="dN">Fino a 12 cifre</label><input type="text" inputmode="numeric" id="dN" value="149219694776" maxlength="12"><div class="out" id="dOut"></div>`,
  init(){const draw=()=>{const n=$('dN').value.replace(/\D/g,'').slice(0,12);$('dOut').innerHTML=palaceHTML(pairs(n))+'<p class="muted" style="font-size:.9rem;margin-top:8px">Segui i numeri gialli: il percorso va avanti e poi torna indietro nella seconda fila.</p>'};$('dN').oninput=draw;draw()}}};
function palaceHTML(ps){return `<div class="palace">${PR.map((r,i)=>{const p=ps[i];return `<div class="room" style="order:${[0,1,2,5,4,3][i]}"><span class="n">${i+1}</span><b>${r}</b>${p?`<span class="pr">${p}</span><span class="pw">${esc(wordFor(p))}</span>`:''}</div>`}).join('')}</div>`}
function renderImpara(){
  $('lesChips').innerHTML=LES.map(L=>`<button type="button" class="chip${L.id===curLes?' on':''}" data-l="${L.id}">${P.done[L.id]?'✓ ':''}${L.name}</button>`).join('');
  const L=LES.find(x=>x.id===curLes);$('lesText').oninput=null;
  $('lesText').innerHTML=`<span class="tag">${L.lv} · ${L.len}</span>`+TXT[L.id]()+`<button type="button" class="btn${P.done[L.id]?' ghost':' y'} done" id="lesDone">${P.done[L.id]?'✓ Tecnica provata':'Ho capito, la segno come provata'}</button>`;
  $('lesDemo').innerHTML=DEMO[L.id].h;DEMO[L.id].init();
  $('lesDone').onclick=()=>{if(!P.done[L.id]){P.done[L.id]=1;addXP(20);toast('+20 XP: '+L.name+' provata');sOk();save()}renderImpara()}}
$('lesChips').onclick=e=>{const c=e.target.closest('[data-l]');if(c){curLes=c.dataset.l;renderImpara()}};

/* ================= ALLENATI ================= */
const TM=[['suoni','Cifra → suoni'],['n2p','Numero → parola'],['p2n','Parola → numero'],['inventa','Inventa tu']];
let tr={m:'suoni',streak:0,ok:0,len:2,q:null,ans:'',lock:false},trT=null;
function renderTrain(){$('trMode').innerHTML=TM.map(([k,l])=>`<button type="button" class="chip${tr.m===k?' on':''}" data-tm="${k}">${l}</button>`).join('');$('trTable').innerHTML=majTable();trNext()}
$('trMode').onclick=e=>{const c=e.target.closest('[data-tm]');if(c){tr.m=c.dataset.tm;clearTimeout(trT);renderTrain()}};
function trHud(){$('trStreak').textContent=tr.streak;$('trOk').textContent=tr.ok;$('trBest').textContent=P.best['serie_'+tr.m]||0}
function trFb(t,ok){$('trFb').textContent=t;$('trFb').className='fb '+(ok?'ok':'no')}
const optsHTML=o=>`<div class="opts">${o.map(([v,l])=>`<button type="button" class="opt" data-o="${esc(v)}">${esc(l)}</button>`).join('')}</div>`;
function trNext(){if(!$('view-allenati').classList.contains('on'))return;
  tr.ans='';tr.lock=false;$('trFb').textContent='';$('trExtra').innerHTML='';trHud();KEY=null;const m=tr.m;
  if(m==='suoni'){const d=R(10),o=shuffle(Math.random,[d,...shuffle(Math.random,[0,1,2,3,4,5,6,7,8,9].filter(x=>x!==d)).slice(0,3)]);tr.q={a:String(d)};
    $('trQ').innerHTML=`<p class="muted">Quali suoni valgono questa cifra?</p><div class="bigq">${d}</div>`;$('trA').innerHTML=optsHTML(o.map(x=>[x,MAJ[x][1]]))}
  else if(m==='n2p'){const k=p2(R(100)),all=Array.from({length:100},(_,i)=>p2(i)).filter(x=>x!==k&&wordFor(x)!==wordFor(k)),o=shuffle(Math.random,[k,...shuffle(Math.random,all).slice(0,3)]);tr.q={a:k};
    $('trQ').innerHTML=`<p class="muted">Quale parola vale questo numero?</p><div class="bigq">${k}</div>`;$('trA').innerHTML=optsHTML(o.map(x=>[x,wordFor(x)]))}
  else if(m==='p2n'){const pool=[...W2,...EXTRA],w=pool[R(pool.length)];tr.q={w,a:enc(w).num};
    $('trQ').innerHTML=`<p class="muted">Quanto vale questa parola? Scrivi le cifre e premi OK.</p><div class="bigq word">${esc(w)}</div>`;
    $('trA').innerHTML=`<div class="ans" id="trAns"></div><div class="kp" id="trKp"></div>`;kp($('trKp'),trKey);KEY=trKey;$('trAns').innerHTML=ansHTML('')}
  else{const n=digits(Math.random,tr.len);tr.q={a:n};
    $('trQ').innerHTML=`<p class="muted">Inventa una parola o una frase che valga questo numero.</p><div class="bigq">${n}</div><div class="chips cen" id="trLen">${[2,3,4].map(l=>`<button type="button" class="chip${tr.len===l?' on':''}" data-tl="${l}">${l} cifre</button>`).join('')}</div>`;
    $('trA').innerHTML=`<form id="trForm" class="stack" style="max-width:520px;margin:12px auto 0;gap:10px"><input type="text" id="trIn" autocomplete="off" maxlength="40" placeholder="Scrivi qui la tua parola" aria-label="La tua parola"><div id="trLive"></div><div class="row cen"><button class="btn y" type="submit">Controlla</button><button class="btn ghost" type="button" id="trIdea">Dammi un'idea</button><button class="btn ghost" type="button" id="trSkip">Altro numero</button></div></form>`;
    $('trIn').oninput=()=>{const v=$('trIn').value;$('trLive').innerHTML=v.trim()?tokHTML(v,'sm'):''};
    $('trForm').onsubmit=e=>{e.preventDefault();trInv()};$('trSkip').onclick=trNext;
    $('trIdea').onclick=()=>{const s=segment(tr.q.a);$('trExtra').innerHTML=`<p class="muted">Un'idea con le parole dello schedario:</p><div class="chunks">${s.map(x=>`<div class="chunk"><b>${x.k}</b><span>${esc(x.w)}</span></div>`).join('')}</div>`};
    $('trLen').onclick=e=>{const c=e.target.closest('[data-tl]');if(c){tr.len=+c.dataset.tl;trNext()}}}}
$('trA').onclick=e=>{const b=e.target.closest('.opt');if(!b||tr.lock)return;tr.lock=true;const ok=b.dataset.o===tr.q.a;
  b.classList.add(ok?'good':'bad');if(!ok)$('trA').querySelector(`.opt[data-o="${tr.q.a}"]`)?.classList.add('good');
  const x=tr.m==='n2p'?tokHTML(wordFor(tr.q.a),'sm'):`<p>${esc(MAJ[+tr.q.a][1])}: ${esc(MAJ[+tr.q.a][2])}. ${esc(MAJ[+tr.q.a][3])}</p>`;ok?trRight(x):trWrong(x)};
function trKey(k){if(tr.lock)return;if(k==='del')tr.ans=tr.ans.slice(0,-1);else if(k==='ok'){if(tr.ans){tr.lock=true;const x=tokHTML(tr.q.w,'sm');tr.ans===tr.q.a?trRight(x):trWrong(x+`<p>«${esc(tr.q.w)}» vale <b class="mono">${tr.q.a}</b>.</p><p class="why">${esc(explainErr(tr.q.w,tr.ans))}</p>`)}}else if(tr.ans.length<10)tr.ans+=k;$('trAns').innerHTML=ansHTML(tr.ans)}
function trInv(){const v=$('trIn').value.trim();if(!v)return;const r=enc(v).num;
  if(r===tr.q.a){tr.lock=true;trRight(tokHTML(v,'sm'))}else{tr.streak=0;trHud();sNo();shake($('trIn'));trFb(`«${v}» vale ${r||'nessuna cifra'}: ti serve ${tr.q.a}. Riprova!`,0);$('trExtra').innerHTML=tokHTML(v,'sm')+(r?`<p class="why">${esc(explainErr(v,tr.q.a))}</p>`:'')}}
function trRight(x){tr.streak++;tr.ok++;P.train=(P.train||0)+1;if(tr.streak>(P.best.serie||0))P.best.serie=tr.streak;const sk='serie_'+tr.m;if(tr.streak>(P.best[sk]||0))P.best[sk]=tr.streak;if(tr.m==='inventa')P.inv=(P.inv||0)+1;addXP(tr.m==='inventa'?10:5);sOk();
  trFb(tr.streak>=5&&tr.streak%5===0?`Giusto! Serie da ${tr.streak}!`:'Giusto!',1);trHud();$('trExtra').innerHTML=x||'';if(tr.streak%10===0)confetti();clearTimeout(trT);trT=setTimeout(trNext,tr.m==='inventa'?2200:1300)}
function trWrong(x){tr.streak=0;trHud();sNo();trFb('Non ancora: guarda la soluzione.',0);$('trExtra').innerHTML=(x||'')+'<button type="button" class="btn y" id="trNx">Avanti</button>';$('trNx').onclick=trNext;$('trNx').focus()}

/* ================= MEMORIA LAMPO ================= */
const SPD={calma:[1.6,'Con calma',1],normale:[1,'Normale',1.5],campione:[.6,'Da campione',2]};
const AID={parole:['Blocchi e parole',1],blocchi:['Solo blocchi',1.2],nessuno:['Nessun aiuto',1.5]};
let lm={aid:'parole',spd:'normale',on:false},lmI=null,lmT=null;
function lmSetup(){if(lm.on)return;$('lmSetup').style.display='';$('lmGame').style.display='none';$('lmEnd').style.display='none';
  $('lmAid').innerHTML=Object.entries(AID).map(([k,[l]])=>`<button type="button" class="chip${lm.aid===k?' on':''}" data-a="${k}">${l}</button>`).join('');
  $('lmSpd').innerHTML=Object.entries(SPD).map(([k,[s,l]])=>`<button type="button" class="chip${lm.spd===k?' on':''}" data-p="${k}">${l} · ${s} s a cifra</button>`).join('');
  $('lmRec').textContent=P.best['span_'+lm.spd]?`Record a «${SPD[lm.spd][1]}»: ${P.best['span_'+lm.spd]} cifre`:''}
$('lmAid').onclick=e=>{const c=e.target.closest('[data-a]');if(c){lm.aid=c.dataset.a;lmSetup()}};
$('lmSpd').onclick=e=>{const c=e.target.closest('[data-p]');if(c){lm.spd=c.dataset.p;lmSetup()}};
$('lmGo').onclick=()=>{lm.rng=makeRng($('lmCode').value);lm.len=4;lm.lives=3;lm.score=0;lm.max=0;lm.on=true;$('lmSetup').style.display='none';$('lmEnd').style.display='none';$('lmGame').style.display='';lmRound()};
$('lmStop').onclick=()=>lmEnd();
function lmHud(){$('lmLen').textContent=lm.len;$('lmLives').textContent='♥'.repeat(lm.lives)||'0';$('lmScore').textContent=lm.score}
function lmShowHTML(s){if(lm.aid==='nessuno')return `<div class="bigq" style="letter-spacing:.08em;font-size:clamp(2rem,9vw,4rem);overflow-wrap:anywhere">${s}</div>`;
  if(lm.aid==='blocchi'){const b=[];const z=s.length<=6?2:3;for(let i=0;i<s.length;i+=z)b.push(s.slice(i,i+z));return `<div class="chunks">${b.map(x=>`<div class="chunk"><b>${x}</b></div>`).join('')}</div>`}
  return `<div class="chunks">${pairs(s).map(x=>`<div class="chunk"><b>${x}</b><span>${esc(wordFor(x))}</span></div>`).join('')}</div>`}
function lmRound(){clearInterval(lmI);clearTimeout(lmT);lm.seq=digits(lm.rng,lm.len);lm.ans='';lmHud();$('lmFb').textContent='';KEY=null;
  $('lmRecall').style.display='none';const tot=Math.max(2.5,lm.len*SPD[lm.spd][0])*1000,t0=Date.now();lm.left=1;
  $('lmShow').style.display='';$('lmShow').innerHTML=lmShowHTML(lm.seq)+`<button type="button" class="btn sm y" id="lmMem">Ho memorizzato</button>`;
  $('lmMem').onclick=()=>lmRecall(Math.max(0,1-(Date.now()-t0)/tot));
  lmI=setInterval(()=>{const f=1-(Date.now()-t0)/tot;$('lmBar').style.width=Math.max(0,f*100)+'%';if(f<=0)lmRecall(0)},80)}
function lmRecall(left){clearInterval(lmI);lm.left=left;$('lmBar').style.width='0%';$('lmShow').style.display='none';$('lmRecall').style.display='';
  $('lmAns').innerHTML=ansHTML('',lm.len);kp($('lmKp'),lmKey);KEY=lmKey}
function lmKey(k){if(!lm.on||$('lmRecall').style.display==='none')return;if(k==='del')lm.ans=lm.ans.slice(0,-1);else if(k==='ok'){if(lm.ans.length)lmCheck();return}else if(lm.ans.length<lm.len)lm.ans+=k;
  $('lmAns').innerHTML=ansHTML(lm.ans,lm.len)}
function lmCheck(){KEY=null;const s=lm.seq,a=lm.ans.padEnd(s.length,' '),ok=lm.ans===s;
  $('lmAns').innerHTML=`<div class="cmp">${[...s].map((d,i)=>`<span class="${a[i]===d?'g':'x'}">${d}</span>`).join('')}</div>`;$('lmKp').innerHTML='';
  if(ok){const pts=Math.round(lm.len*10*SPD[lm.spd][2]*AID[lm.aid][1]+lm.left*40);lm.score+=pts;lm.max=Math.max(lm.max,lm.len);lm.len++;sOk();$('lmFb').className='fb ok';$('lmFb').textContent=`Perfetto! +${pts} punti. Ora ${lm.len} cifre.`;lmHud();lmT=setTimeout(lmRound,1500)}
  else{lm.lives--;sNo();lmHud();$('lmFb').className='fb no';$('lmFb').textContent=lm.lives?'Quasi! In rosso le cifre sbagliate. Riprova con la stessa lunghezza.':'Vite finite!';lmT=setTimeout(lm.lives?lmRound:lmEnd,2300)}}
function lmAbort(){if(!lm.on)return;clearInterval(lmI);clearTimeout(lmT);lm.on=false;KEY=null}
function lmEnd(){if(!lm.on)return;lmAbort();const k='span_'+lm.spd,rec=lm.max>(P.best[k]||0),rs=lm.score>(P.best.lampo||0);
  if(rec)P.best[k]=lm.max;if(rs)P.best.lampo=lm.score;save();addXP(lm.score/10);if(rec||rs)confetti();
  $('lmGame').style.display='none';$('lmEnd').style.display='';
  $('lmEnd').innerHTML=`<h2>${rec?'Nuovo record!':'Partita finita'}</h2><div class="recs"><div class="rec"><b class="mono">${lm.max||0}</b><span>cifre ricordate al massimo</span></div><div class="rec"><b class="mono">${lm.score}</b><span>punti</span></div><div class="rec"><b class="mono">${P.best[k]||0}</b><span>record a «${SPD[lm.spd][1]}»</span></div></div>
   <p class="muted">${lm.aid==='nessuno'?'Senza aiuti i punti valgono di più. Riesci a creare le immagini da solo?':'Quando ti senti sicuro, prova con meno aiuti: i punti salgono.'}</p><div class="row"><button type="button" class="btn y" id="lmAgain">Rigioca</button><button type="button" class="btn ghost" id="lmCfg">Cambia impostazioni</button></div>`;
  $('lmAgain').onclick=()=>$('lmGo').click();$('lmCfg').onclick=lmSetup}

/* ================= DUELLO ================= */
const DM2=[['misto','Miste'],['n2p','Numero → parola'],['p2n','Parola → numero']];
let du={mode:'misto',tgt:10,on:false};
const DPOOL=[...W2,...EXTRA].filter(w=>{const l=enc(w).num.length;return l>=2&&l<=3});
const CONF={0:'1',1:'0',2:'3',3:'2',4:'5',5:'4',6:'7',7:'6',8:'9',9:'8'};
function duSetup(){$('duMode').innerHTML=DM2.map(([k,l])=>`<button type="button" class="chip${du.mode===k?' on':''}" data-m="${k}">${l}</button>`).join('');
  $('duTgt').innerHTML=[5,10,15].map(t=>`<button type="button" class="chip${du.tgt===t?' on':''}" data-t="${t}">${t} punti</button>`).join('')}
$('duMode').onclick=e=>{const c=e.target.closest('[data-m]');if(c){du.mode=c.dataset.m;duSetup()}};
$('duTgt').onclick=e=>{const c=e.target.closest('[data-t]');if(c){du.tgt=+c.dataset.t;duSetup()}};
function duQ(rng){const kind=du.mode==='misto'?(rng()<.5?'n2p':'p2n'):du.mode;
  if(kind==='n2p'){const k=p2(Math.floor(rng()*100)),c=W2[+k],o=new Set([c]);while(o.size<4)o.add(W2[Math.floor(rng()*100)]);return {p:k,word:false,a:c,o:shuffle(rng,[...o])}}
  const w=DPOOL[Math.floor(rng()*DPOOL.length)],c=enc(w).num,o=new Set([c]);let g=0;
  while(o.size<4&&g++<50){const i=Math.floor(rng()*c.length),arr=[...c];arr[i]=rng()<.6?CONF[arr[i]]:String(Math.floor(rng()*10));o.add(arr.join(''))}
  return {p:w,word:true,a:c,o:shuffle(rng,[...o])}}
$('duGo').onclick=()=>{const seed=(Math.random()*2**32)>>>0;du.on=true;du.names=[$('duR').value.trim()||'Rossi',$('duB').value.trim()||'Blu'];du.pl=[0,1].map(()=>({rng:mulberry(seed),s:0,lock:false,q:null}));
  $('duOv').innerHTML=`<div class="duel">${[0,1].map(i=>`<div class="pl ${i?'blue':'red'}" id="pl${i}"><div class="plh"><span>${esc(du.names[i])}</span><b id="ps${i}">0</b></div><div class="bigq" id="pq${i}"></div><div class="opts" id="po${i}" data-p="${i}"></div><div class="lockm">Bloccato!</div></div>`).join('<div class="mid"><span>Si vince a '+du.tgt+'</span><button type="button" class="btn sm ghost" id="duX">Esci</button></div>')}</div><div class="winner" id="duW"></div>`;
  $('duOv').classList.add('on');document.body.style.overflow='hidden';[0,1].forEach(duNext);$('duX').onclick=duClose;
  [0,1].forEach(i=>{$('po'+i).onclick=e=>{const b=e.target.closest('.opt');if(b)duPick(i,b.dataset.o,b)}})};
function duNext(i){const p=du.pl[i];p.q=duQ(p.rng);$('pq'+i).className='bigq'+(p.q.word?' word':'');$('pq'+i).textContent=p.q.p;$('po'+i).innerHTML=p.q.o.map(o=>`<button type="button" class="opt${p.q.word?' mono':''}" data-o="${esc(o)}">${esc(o)}</button>`).join('')}
function duPick(i,o,b){const p=du.pl[i];if(!du.on||p.lock)return;
  if(o===p.q.a){p.s++;$('ps'+i).textContent=p.s;sOk();if(p.s>=du.tgt)return duWin(i);duNext(i)}
  else{p.lock=true;sNo();b.classList.add('bad');shake($('pl'+i));$('pl'+i).classList.add('locked');setTimeout(()=>{p.lock=false;$('pl'+i)?.classList.remove('locked');if(du.on)duNext(i)},1500)}}
function duWin(i){du.on=false;confetti();P.duWins=(P.duWins||0)+1;addXP(30);$('duW').innerHTML=`<h2 style="color:${i?'#3a5cf0':'#e0452f'}">Vince ${esc(du.names[i])}!</h2><p class="muted mono" style="font-size:1.4rem">${du.pl[0].s} – ${du.pl[1].s}</p><div class="row cen"><button type="button" class="btn y" id="duAgain">Rivincita</button><button type="button" class="btn ghost" id="duOut">Esci</button></div>`;
  $('duW').classList.add('on');$('duAgain').onclick=()=>$('duGo').click();$('duOut').onclick=duClose}
function duClose(){du.on=false;$('duOv').classList.remove('on');$('duOv').innerHTML='';document.body.style.overflow=''}

/* ================= FUGA DAL CAVEAU ================= */
let E=null,eI=null;
function escNew(){const rng=makeRng(''),ev=shuffle(rng,EVENTS).slice(0,2),c4=digits(rng,4),tel='3'+digits(rng,9),c6=digits(rng,6),c12=digits(rng,12);
  E={room:0,t:600,phase:'intro',lock:0,ans:'',mem:0,err:0,rooms:[
   {name:'Il guardaroba',tip:'Forme: ogni cifra diventa un oggetto.',story:'Il Prof. M ti ha chiuso nel suo caveau dei numeri e l\'ossigeno basta per dieci minuti. Il primo armadietto ha un lucchetto a 4 cifre: il codice compare per pochi secondi.',sec:7,
    html:()=>`<div class="seqrow">${[...c4].map(d=>`<div class="it" style="background:#2a2e3a;color:#e9ecf5"><b style="color:#e0b452">${d}</b>${shp(+d,'big')}<span>${SHN[d].replace(/^(una|un) /,'')}</span></div>`).join('')}</div>`,locks:[['Codice del lucchetto · 4 cifre',c4]]},
   {name:'La centralina',tip:'Blocchi: 3 · 3 · 4, come un numero di telefono.',story:'Scatta l\'allarme. Per spegnerlo devi chiamare la guardia, ma il suo numero lampeggia sullo schermo una volta sola.',sec:10,
    html:()=>`<div class="chunks">${[tel.slice(0,3),tel.slice(3,6),tel.slice(6)].map(x=>`<div class="chunk" style="background:#2a2e3a;border-color:#3b4050"><b style="color:#e0b452">${x}</b></div>`).join('')}</div>`,locks:[['Numero della guardia · 10 cifre',tel]]},
   {name:'L\'archivio storico',tip:'Conversione fonetica: trasforma ogni anno in parole.',story:'Le porte dell\'archivio si aprono solo con gli anni giusti. Leggi le due schede e trasforma ogni anno in un\'immagine.',sec:22,
    html:()=>`<div class="grid">${ev.map(([t,y])=>{const s=segment(String(y));return `<div class="evc"><div class="y">${y}</div><p>${esc(t)}</p><p class="muted" style="font-size:.9rem;margin-top:4px">Idea: ${s.map(x=>`<b style="color:var(--red)">${esc(x.w)}</b> (${x.k})`).join(' + ')}</p></div>`}).join('')}</div>`,
    locks:ev.map(([t,y])=>[`In che anno? ${t}`,String(y)])},
   {name:'La sala dei ritratti',tip:'PAO: persona, azione, oggetto in un\'unica scena.',story:'Sulla parete ci sono tre ritratti. Il codice a 6 cifre è nascosto in una sola scena: guardala bene.',sec:12,
    html:()=>{const k=pairs(c6),pp=pao(k[0],'p'),aa=pao(k[1],'a'),oo=pao(k[2],'o');return `<div class="pao" style="color:var(--ink)">${[['Persona',k[0],pp],['Azione',k[1],aa],['Oggetto',k[2],oo]].map(([l,kk,v])=>`<div style="background:var(--card)"><small>${l}</small><b>${kk}</b><span>${esc(v||wordFor(kk))}</span></div>`).join('')}</div><p class="scene" style="margin-top:10px">${pp&&aa&&oo?esc(cap(pp+' che '+aa+' su '+oo+'.')):'Unisci le tre immagini in una scena buffa. Con lo schedario PAO compilato qui vedrai le tue persone e azioni.'}</p>`},locks:[['Codice dei ritratti · 6 cifre',c6]]},
   {name:'Il caveau',tip:'Palazzo della memoria: una coppia per stanza.',story:'Ultima porta: la combinazione ha 12 cifre. Appoggia ogni coppia in una stanza del tuo palazzo e poi ripercorrilo.',sec:30,
    html:()=>`<div style="color:var(--ink)">${palaceHTML(pairs(c12))}</div>`,locks:[['Combinazione del caveau · 12 cifre',c12]]}]}}
function escTick(){if(!E||(E.phase!=='mem'&&E.phase!=='lock'))return;E.t--;
  if(E.phase==='mem'){E.mem--;if(E.mem<=0){E.phase='lock';E.ans='';escRender();return}const b=$('eMemBar');if(b)b.style.width=(E.mem/E.memTot*100)+'%'}
  if(E.t<=0){E.t=0;E.phase='fail';sNo();escRender();return}escHud()}
function escHud(){const c=$('eClock');if(!c)return;c.textContent=fmtT(E.t);$('eO2').style.width=(E.t/600*100)+'%'}
function escPause(){clearInterval(eI);eI=null;if(E&&E.phase==='lock')KEY=null}
function escRun(){clearInterval(eI);eI=setInterval(escTick,1000)}
function escMem(sec){E.phase='mem';E.mem=sec;E.memTot=sec;escRender()}
function escRender(){const box=$('esc');KEY=null;
  if(!E||E.phase==='start'){box.innerHTML=`<div class="stack"><h2>Fuga dal caveau</h2><p class="story" style="max-width:68ch">Cinque porte, cinque tecniche, dieci minuti di ossigeno. Ogni porta mostra un codice per pochi secondi: tu lo devi ricordare. Ogni errore costa 30 secondi; puoi rivedere il codice, ma costa 20 secondi.</p>
    ${P.esc!=null?`<p class="muted">La tua fuga migliore: ${fmtT(P.esc)} di ossigeno avanzato.</p>`:''}<div><button type="button" class="btn" id="eGo">Entra nel caveau</button></div></div>`;$('eGo').onclick=()=>{escNew();escRun();escRender()};return}
  const r=E.rooms[E.room];
  const hud=`<div class="esc-hud"><div><div class="muted" style="font-size:.85rem">Ossigeno</div><div class="clock" id="eClock">${fmtT(E.t)}</div></div><div class="o2"><div class="tbar"><i id="eO2" style="width:${E.t/6}%"></i></div></div><button type="button" class="btn sm ghost" id="eQuit">Ricomincia</button></div>
   <div class="map">${E.rooms.map((x,i)=>`${i?'<i></i>':''}<span class="${i<E.room||E.phase==='win'?'done':i===E.room?'cur':''}" title="${esc(x.name)}">${i+1}</span>`).join('')}</div>`;
  if(E.phase==='win'||E.phase==='fail'){clearInterval(eI);const win=E.phase==='win';
    box.innerHTML=hud+`<div class="vault"><h2>${win?'Sei fuori!':'Ossigeno finito'}</h2><p class="story">${win?`Hai aperto tutte le porte con ${fmtT(E.t)} di ossigeno avanzato e ${E.err} ${E.err===1?'errore':'errori'}.`:`Sei arrivato alla porta ${E.room+1}: «${esc(r.name)}». Ripassa la tecnica di quella stanza e riprova.`}</p>
     <div class="row"><button type="button" class="btn" id="eAgain">Nuova fuga</button><a class="btn ghost" href="#impara">Ripassa le tecniche</a></div></div>`;
    $('eAgain').onclick=()=>{escNew();escRun();escRender()};$('eQuit').onclick=()=>{E=null;escRender()};return}
  if(!eI)escRun();
  let body='';
  if(E.phase==='intro')body=`<div class="vault"><div class="muted">Porta ${E.room+1} di 5</div><h2>${esc(r.name)}</h2><p class="story">${esc(r.story)}</p><div class="tip">${esc(r.tip)}</div><div><button type="button" class="btn" id="eSee">Guarda il codice · ${r.sec} s</button></div></div>`;
  else if(E.phase==='mem')body=`<div class="vault"><div class="row" style="justify-content:space-between"><h2>${esc(r.name)}</h2><span class="muted">${esc(r.tip)}</span></div><div class="tbar"><i id="eMemBar" style="width:${E.mem/E.memTot*100}%"></i></div>${r.html()}<div><button type="button" class="btn" id="eReady">Ho memorizzato</button></div></div>`;
  else{const [q,a]=r.locks[E.lock];body=`<div class="vault"><div class="lockgrid"><div class="stack"><div class="muted">Porta ${E.room+1} · lucchetto ${E.lock+1} di ${r.locks.length}</div><h2>${esc(r.name)}</h2><p class="story" style="font-size:1.1rem">${esc(q)}</p><div class="dial" aria-hidden="true">${a.length} cifre</div><div><button type="button" class="btn sm ghost" id="eAgainSee">Rivedi il codice · −20 s</button></div></div>
    <div><div class="ans" id="eAns">${ansHTML(E.ans,a.length)}</div><div class="kp" id="eKp"></div></div></div></div>`}
  box.innerHTML=hud+body;$('eQuit').onclick=()=>{clearInterval(eI);eI=null;E=null;escRender()};
  if(E.phase==='intro')$('eSee').onclick=()=>escMem(r.sec);
  if(E.phase==='mem')$('eReady').onclick=()=>{E.phase='lock';E.ans='';escRender()};
  if(E.phase==='lock'){kp($('eKp'),escKey);KEY=escKey;$('eAgainSee').onclick=()=>{E.t=Math.max(1,E.t-20);escPen('−20 s');escMem(Math.ceil(r.sec/2))}}}
function escPen(t){const s=document.createElement('div');s.className='penalty';s.textContent=t;$('esc').appendChild(s);setTimeout(()=>s.remove(),1300)}
function escKey(k){if(!E||E.phase!=='lock')return;const a=E.rooms[E.room].locks[E.lock][1];
  if(k==='del')E.ans=E.ans.slice(0,-1);else if(k==='ok'){if(!E.ans)return;
    if(E.ans===a){sOk();E.ans='';if(E.lock+1<E.rooms[E.room].locks.length){E.lock++;toast('Lucchetto aperto!')}else{E.lock=0;if(E.room+1<E.rooms.length){E.room++;E.phase='intro';toast('Porta aperta!')}else{E.phase='win';const best=P.esc==null||E.t>P.esc;if(best)P.esc=E.t;save();addXP(100+E.t/5);confetti()}}escRender();return}
    E.err++;E.t=Math.max(0,E.t-30);E.ans='';sNo();escPen('−30 s');shake($('eAns'));if(E.t<=0){E.phase='fail';escRender();return}escHud()}
  else if(E.ans.length<a.length)E.ans+=k;$('eAns').innerHTML=ansHTML(E.ans,a.length)}

/* ================= SCHEDARIO ================= */
function renderSched(){if(!$('scList').children.length){
  $('scList').innerHTML=Array.from({length:100},(_,i)=>{const k=p2(i),s=P.sched[k]||{};return `<div class="srow" data-k="${k}"><span class="k">${k}</span>
   <label class="f" data-l="Parola"><input type="text" data-f="w" value="${esc(s.w||W2[i])}" aria-label="Parola per ${k}"><span class="wst" data-st></span></label>
   <label class="f" data-l="Persona"><input type="text" data-f="p" value="${esc(s.p||'')}" placeholder="${k==='10'?'Alex Del Piero':'chi?'}" aria-label="Persona per ${k}"></label>
   <label class="f" data-l="Azione"><input type="text" data-f="a" value="${esc(s.a||'')}" placeholder="${k==='46'?'impenna in moto':'che cosa fa?'}" aria-label="Azione per ${k}"></label>
   <label class="f" data-l="Oggetto"><input type="text" data-f="o" value="${esc(s.o||'')}" placeholder="${k==='25'?'un albero di Natale':'con che cosa?'}" aria-label="Oggetto per ${k}"></label></div>`}).join('');
  $('scList').querySelectorAll('.srow').forEach(scStatus)}scInfo()}
function scStatus(row){const k=row.dataset.k,w=row.querySelector('[data-f=w]').value.trim(),st=row.querySelector('[data-st]'),n=enc(w).num;
  if(!w){st.className='wst no';st.textContent='manca la parola'}else if(n===k){st.className='wst ok';st.textContent='✓ vale '+k}else{st.className='wst no';st.textContent='vale '+(n||'nessuna cifra')+', non '+k}}
function scInfo(){const n=Object.values(P.sched).filter(s=>s.p&&s.a&&s.o).length;$('scInfo').textContent=`${n} righe PAO complete su 100`}
$('scList').addEventListener('input',e=>{const i=e.target.closest('[data-f]');if(!i)return;const row=i.closest('.srow'),k=row.dataset.k,f=i.dataset.f,v=i.value.trim();
  const s=P.sched[k]=P.sched[k]||{};if(f==='w'&&(v===W2[+k]||!v))delete s.w;else if(v)s[f]=v;else delete s[f];if(!Object.keys(s).length)delete P.sched[k];save();if(f==='w')scStatus(row);scInfo()});
$('scQ').oninput=()=>{const q=$('scQ').value.trim().toLowerCase();$('scList').querySelectorAll('.srow').forEach(r=>{const t=r.dataset.k+' '+[...r.querySelectorAll('input')].map(x=>x.value.toLowerCase()).join(' ');r.style.display=!q||t.includes(q)?'':'none'})};
$('scCopy').onclick=()=>{const txt=Array.from({length:100},(_,i)=>{const k=p2(i);return [k,wordFor(k),pao(k,'p'),pao(k,'a'),pao(k,'o')].join('\t')}).join('\n');
  try{navigator.clipboard.writeText('N.\tParola\tPersona\tAzione\tOggetto\n'+txt).then(()=>toast('Schedario copiato: incollalo in un foglio di calcolo'),()=>toast('Copia non riuscita in questa finestra'))}catch(e){toast('Copia non riuscita in questa finestra')}};
let scR=0;$('scReset').onclick=()=>{if(!scR){scR=1;$('scReset').textContent='Tocca di nuovo per confermare';setTimeout(()=>{scR=0;$('scReset').textContent='Ripristina le parole'},3000);return}
  scR=0;Object.values(P.sched).forEach(s=>delete s.w);Object.keys(P.sched).forEach(k=>{if(!Object.keys(P.sched[k]).length)delete P.sched[k]});save();$('scList').innerHTML='';renderSched();$('scReset').textContent='Ripristina le parole';toast('Parole originali ripristinate')};

/* ================= PERCORSO A TAPPE ================= */
const STAGES=[
 {name:'Le gambe',d:[1,2,3],intro:'Si parte da tre cifre facilissime: la T ha una gamba sola, la n ne ha due, la m tre.'},
 {name:'R e L',d:[4,5],intro:'QuattRo finisce con la R. La L è il 50 dei numeri romani; anche GLI di foglia vale 5.'},
 {name:'Lo zero',d:[0],intro:'Zero comincia con la Z. Valgono 0 anche la S e la SC dolce di scena.'},
 {name:'Le labbra',d:[8,9],intro:'F e V, P e B si dicono chiudendo le labbra. La f in corsivo ha due anelli come l\'8; la P allo specchio è un 9.'},
 {name:'Dolci e dure',d:[6,7],intro:'La tappa più importante. C e G sono dolci davanti a E e I (cena, gelato) e valgono 6. Davanti ad A, O, U o H sono dure (casa, gatto, chitarra) e valgono 7, come K e Q.'},
 {name:'Tutto insieme',d:[],intro:'Ora conosci tutte le cifre. In questa tappa le parole sono più lunghe e mescolano tutti i suoni.'}];
const LVL=[['Suoni','Collega ogni cifra ai suoi suoni.',8],['Riconosci','Scegli la parola che vale il numero.',8],['Completa','Scegli la consonante che manca nella parola.',8],['Decodifica','Scrivi il numero che vale la parola.',8],['Inventa','Inventa tu una parola o una frase per il numero.',4]];
const REP={0:['s','z'],1:['t','d'],2:['n','gn'],3:['m'],4:['r'],5:['l'],6:['c','g'],7:['c','g','ch'],8:['f','v'],9:['p','b']};
const unl=si=>STAGES.slice(0,si+1).flatMap(s=>s.d);
const newD=si=>si===5?[0,1,2,3,4,5,6,7,8,9]:STAGES[si].d;
const onlyD=(num,set)=>[...num].every(c=>set.includes(+c));
function stagePool(si){const set=unl(si),nd=newD(si),all=[...new Set([...W1,...W2,...EXTRA])].map(w=>({w,n:enc(w).num})).filter(x=>x.n&&onlyD(x.n,set));
  const p=si===5?all.filter(x=>x.n.length>=2):all.filter(x=>[...x.n].some(c=>nd.includes(+c)));return p.length>=6?p:all}
const pst=(si,li)=>(P.path&&P.path[si+'-'+li])||0;
const lvOpen=(si,li)=>(si===0&&li===0)||(li>0?pst(si,li-1)>0:pst(si-1,4)>0);
function totStars(){return Object.values(P.path||{}).reduce((a,b)=>a+b,0)}
let pg=null,pgT=null;
function renderPath(){if(pg&&pg.on)return;pathBanner();$('pathBanner').style.display='';$('pathPlay').style.display='none';$('pathMap').style.display='';$('pathFree').style.display='';$('pathHead').style.display='';$('pathStars').textContent=totStars();
  let nextSet=false;
  $('pathMap').innerHTML=STAGES.map((s,si)=>{const open=lvOpen(si,0),done=pst(si,4)>0;
    return `<div class="stage${open?'':' locked'}${done?' done':''}"><div class="sth"><span class="stn">${done?'✓':si+1}</span><div><h3>${esc(s.name)}</h3><span class="muted">${si===5?'Tutte le cifre: <b class="mono">0–9</b>':'Nuove cifre: <b class="mono">'+s.d.join(' · ')+'</b>'}</span></div></div>
     <div class="lvrow">${LVL.map(([n],li)=>{const o=lvOpen(si,li),st=pst(si,li),nx=o&&!st&&!nextSet;if(nx)nextSet=true;
       return `<button type="button" class="lv${st?' got':''}${nx?' next':''}" data-si="${si}" data-li="${li}"${o?'':' disabled'} aria-label="Tappa ${si+1}, livello ${li+1}: ${n}${o?'':', chiuso'}, ${st} stelle su 3"><b>${li+1}</b><span>${n}</span><span class="stars" aria-hidden="true">${'★'.repeat(st)}<span class="off">${'★'.repeat(3-st)}</span></span></button>`}).join('')}</div></div>`}).join('')}
$('pathMap').onclick=e=>{const b=e.target.closest('.lv');if(b&&!b.disabled)pgStart(+b.dataset.si,+b.dataset.li)};
function pgStart(si,li){pg={si,li,i:0,n:LVL[li][2],ok:0,res:[],on:true,pool:stagePool(si),q:null,lock:false,tries:0,idea:false,seen:new Set()};
  $('pathMap').style.display='none';$('pathFree').style.display='none';$('pathHead').style.display='none';$('pathBanner').style.display='none';$('pathPlay').style.display='';window.scrollTo(0,0);li===0?pgIntro():pgNext()}
function pgQuit(){if(pg)pg.on=false;clearTimeout(pgT);KEY=null;renderPath();window.scrollTo(0,0)}
function pgHead(){const L=LVL[pg.li];return `<div class="row" style="justify-content:space-between;align-items:flex-start"><div><div class="muted" style="font-weight:700">Tappa ${pg.si+1} · ${esc(STAGES[pg.si].name)} · livello ${pg.li+1} di 5</div><h2>${L[0]}</h2></div><button type="button" class="btn sm ghost" id="pgX">Torna al percorso</button></div>
  <p class="muted">${L[1]}</p><div class="pdots" aria-label="Domanda ${Math.min(pg.i+1,pg.n)} di ${pg.n}">${Array.from({length:pg.n},(_,i)=>`<i class="${i<pg.i?(pg.res[i]?'g':'x'):i===pg.i?'c':''}"></i>`).join('')}</div>`}
function pgShow(html){$('pathPlay').innerHTML=pgHead()+html;$('pgX').onclick=pgQuit}
function pgIntro(){const s=STAGES[pg.si];
  pgShow(`<p style="font-size:1.12rem;max-width:62ch">${esc(s.intro)}</p><div class="maj">${pg.si===5?majTable():s.d.map(d=>{const m=MAJ[d];return `<div class="d">${d}</div><div class="s"><b>${m[1]}</b><span>${m[2]} · ${m[3]}</span></div>`}).join('')}</div>
   ${pg.si>0&&pg.si<5?`<p class="muted" style="font-size:.92rem">Le cifre che conosci già: <b class="mono">${unl(pg.si-1).sort((a,b)=>a-b).join(' · ')}</b></p>`:''}<div><button type="button" class="btn y" id="pgGo">Comincia</button></div>`);$('pgGo').onclick=pgNext}
const pick=a=>a[R(a.length)];
function pgWord(){let w,g=0;do{w=pick(pg.pool)}while(pg.seen.has(w.w)&&g++<40);pg.seen.add(w.w);return w}
function pgNext(){if(!pg||!pg.on||!$('view-percorso').classList.contains('on'))return;clearTimeout(pgT);if(pg.i>=pg.n)return pgEnd();
  pg.lock=false;pg.tries=0;pg.idea=false;pg.ans='';KEY=null;const set=unl(pg.si),nd=newD(pg.si);let html='';
  if(pg.li===0){const src=Math.random()<.65?nd:set,d=pick(src),o=shuffle(Math.random,[d,...shuffle(Math.random,set.filter(x=>x!==d)).slice(0,3)]);
    pg.q={a:String(d),why:`${d} = ${MAJ[d][1]}. ${MAJ[d][3]}`,show:`<p>${esc(MAJ[d][2])}</p>`};
    html=`<div class="trq"><p class="muted">Quali suoni valgono questa cifra?</p><div class="bigq">${d}</div></div>`+optsHTML(o.map(x=>[x,MAJ[x][1]]))}
  else if(pg.li===1){const w=pgWord(),others=shuffle(Math.random,pg.pool.filter(x=>x.n!==w.n)),o=[w.w];for(const x of others){if(o.length>=4)break;if(!o.includes(x.w))o.push(x.w)}
    pg.q={a:w.w,why:'',show:tokHTML(w.w,'sm')};html=`<div class="trq"><p class="muted">Quale parola vale questo numero?</p><div class="bigq">${w.n}</div></div>`+optsHTML(shuffle(Math.random,o).map(x=>[x,x]))}
  else if(pg.li===2){let w,toks,idx,g=0;do{w=pgWord();toks=enc(w.w).tokens;idx=toks.map((t,i)=>t.d!=null?i:-1).filter(i=>i>=0)}while(!idx.length&&g++<20);
    const pref=idx.filter(i=>[...toks[i].d].some(c=>nd.includes(+c))),m=pick(pref.length?pref:idx),tk=toks[m],dbl=tk.t.length===2&&tk.t[0]===tk.t[1];
    const mk=c=>toks.map((t,i)=>i===m?c:t.t).join(''),seen=new Set([tk.t]),cands=[];
    shuffle(Math.random,set.flatMap(d=>REP[d])).forEach(c=>{if(dbl&&c.length===1)c=c+c;if(seen.has(c))return;seen.add(c);if(enc(mk(c)).num!==w.n)cands.push(c)});
    const o=shuffle(Math.random,[tk.t,...cands.slice(0,3)]);pg.q={a:tk.t,mk,num:w.n,show:tokHTML(w.w,'sm')};
    html=`<div class="trq"><p class="muted">Quale consonante manca perché la parola valga <b class="mono" style="color:var(--blue)">${w.n}</b>?</p><div class="bigq word">${toks.map((t,i)=>i===m?'<span class="gap">?</span>':esc(t.t)).join('')}</div></div>`+optsHTML(o.map(x=>[x,x]))}
  else if(pg.li===3){const w=pgWord();pg.q={w:w.w,a:w.n};
    html=`<div class="trq"><p class="muted">Quanto vale questa parola? Scrivi le cifre e premi OK.</p><div class="bigq word">${esc(w.w)}</div></div><div class="ans" id="pgAns">${ansHTML('',w.n.length)}</div><div class="kp" id="pgKp"></div>`}
  else{const len=pg.si===5?2+R(2):2;let n,g=0;do{n=Array.from({length:len},()=>pick(set)).join('')}while(pg.si<5&&![...n].some(c=>nd.includes(+c))&&g++<30);pg.q={a:n};
    html=`<div class="trq"><p class="muted">Inventa una parola o una frase che valga questo numero.</p><div class="bigq">${n}</div></div><form id="pgForm" class="stack" style="max-width:520px;margin:0 auto;width:100%;gap:10px"><input type="text" id="pgIn" autocomplete="off" maxlength="40" placeholder="Scrivi qui la tua parola" aria-label="La tua parola"><div id="pgLive"></div><div class="row cen"><button class="btn y" type="submit">Controlla</button><button class="btn ghost" type="button" id="pgIdea">Dammi un'idea</button><button class="btn ghost" type="button" id="pgSkip">Salta</button></div></form>`}
  pgShow(html+`<div class="fb" id="pgFb" role="status"></div><div id="pgEx" class="stack" style="align-items:center"></div>`);
  if(pg.li===3){kp($('pgKp'),pgKey);KEY=pgKey}
  if(pg.li===4){$('pgIn').oninput=()=>{const v=$('pgIn').value;$('pgLive').innerHTML=v.trim()?tokHTML(v,'sm'):''};$('pgForm').onsubmit=e=>{e.preventDefault();pgInv()};
    $('pgIdea').onclick=()=>{pg.idea=true;$('pgEx').innerHTML=`<p class="muted">Un'idea con le parole dello schedario (questa domanda non conta come giusta):</p><div class="chunks">${segment(pg.q.a).map(x=>`<div class="chunk"><b>${x.k}</b><span>${esc(x.w)}</span></div>`).join('')}</div>`};
    $('pgSkip').onclick=()=>{if(!pg.lock){pg.lock=true;pgAnswer(false,'<p class="muted">Domanda saltata.</p>')}};$('pgIn').focus()}}
$('pathPlay').addEventListener('click',e=>{const b=e.target.closest('.opt');if(!b||!pg||pg.lock)return;pg.lock=true;const o=b.dataset.o,ok=o===pg.q.a;
  b.classList.add(ok?'good':'bad');if(!ok)[...$('pathPlay').querySelectorAll('.opt')].find(x=>x.dataset.o===pg.q.a)?.classList.add('good');
  let why=pg.q.why||'';if(!ok&&pg.li===1)why=`«${o}» vale ${enc(o).num}. ${explainErr(o,enc(pg.q.a).num)}`;
  if(!ok&&pg.li===2){const nw=pg.q.mk(o);why=`Con «${o}» la parola diventerebbe «${nw}», che vale ${enc(nw).num}, non ${pg.q.num}.`}
  pgAnswer(ok,pg.q.show+(ok?'':`<p class="why">${esc(why)}</p>`))});
function pgKey(k){if(!pg||pg.lock||pg.li!==3)return;const a=pg.q.a;if(k==='del')pg.ans=pg.ans.slice(0,-1);else if(k==='ok'){if(!pg.ans)return;pg.lock=true;KEY=null;const ok=pg.ans===a;$('pgKp').innerHTML='';$('pgAns').textContent=pg.ans;
    return pgAnswer(ok,tokHTML(pg.q.w,'sm')+(ok?'':`<p>«${esc(pg.q.w)}» vale <b class="mono">${a}</b>.</p><p class="why">${esc(explainErr(pg.q.w,pg.ans))}</p>`))}
  else if(pg.ans.length<10)pg.ans+=k;$('pgAns').innerHTML=ansHTML(pg.ans,a.length)}
function pgInv(){if(pg.lock)return;const v=$('pgIn').value.trim();if(!v)return;const r=enc(v).num;
  if(r===pg.q.a){pg.lock=true;return pgAnswer(pg.tries<=1&&!pg.idea,tokHTML(v,'sm')+(pg.tries>1||pg.idea?'<p class="muted">Giusta, ma con qualche aiuto: questa volta non conta per le stelle.</p>':''))}
  pg.tries++;sNo();shake($('pgIn'));$('pgFb').className='fb no';$('pgFb').textContent=`«${v}» vale ${r||'nessuna cifra'}: ti serve ${pg.q.a}. Riprova!`;
  $('pgEx').innerHTML=tokHTML(v,'sm')+(r?`<p class="why">${esc(explainErr(v,pg.q.a))}</p>`:'')}
function pgAnswer(ok,x){pg.lock=true;pg.res[pg.i]=ok;if(ok)pg.ok++;pg.i++;KEY=null;
  $('pathPlay').querySelector('.pdots').outerHTML=pgHead().match(/<div class="pdots"[\s\S]*<\/div>$/)[0];
  $('pgFb').className='fb '+(ok?'ok':'no');$('pgFb').textContent=ok?'Giusto!':'Non ancora: guarda perché.';
  $('pgEx').innerHTML=(x||'')+(ok?'':'<button type="button" class="btn y" id="pgNx">Avanti</button>');
  if(ok){sOk();pgT=setTimeout(pgNext,pg.li===4?1900:1200)}else{sNo();$('pgNx').onclick=pgNext;$('pgNx').focus()}}
function pgEnd(){const {si,li,ok,n}=pg,pass=ok>=Math.ceil(n*.75),st=pass?(ok===n?3:ok>=n-1?2:1):0,prev=pst(si,li),k=si+'-'+li,first=pass&&!prev;pg.on=false;KEY=null;
  if(st>prev){P.path=P.path||{};P.path[k]=st}if(pass)addXP(st*10);else save();
  if(first&&li===4)confetti();
  const nx=li<4?[si,li+1]:si<5?[si+1,0]:null;
  pgShow(`<div class="stack" style="align-items:center;text-align:center"><h2>${pass?(li===4?`Tappa ${si+1} completata!`:'Livello superato!'):'Quasi!'}</h2>
    <div class="bigstars stars" aria-label="${st} stelle su 3">${'★'.repeat(st)}<span class="off">${'★'.repeat(3-st)}</span></div>
    <p style="font-size:1.1rem">${ok} risposte giuste su ${n}.${pass?(st<3?' Rifallo senza errori per prendere tutte le stelle.':' Perfetto!'):` Ne servono almeno ${Math.ceil(n*.75)} per andare avanti.`}</p>
    ${pass&&li===4&&si<5?`<p class="muted">Si apre la tappa ${si+2}: ${esc(STAGES[si+1].name)}.</p>`:''}${pass&&li===4&&si===5?'<p class="muted">Hai finito il percorso: ora conosci tutto l\'alfabeto dei suoni. Mettiti alla prova con Memoria lampo e con il caveau!</p>':''}
    <div class="row cen">${pass&&nx?'<button type="button" class="btn y" id="pgNext">'+(li<4?'Livello successivo':'Tappa successiva')+'</button>':''}<button type="button" class="btn${pass?' ghost':' y'}" id="pgRe">Rifai il livello</button><button type="button" class="btn ghost" id="pgMap">Torna al percorso</button></div></div>`);
  $('pathPlay').querySelector('.pdots').remove();
  if($('pgNext'))$('pgNext').onclick=()=>pgStart(nx[0],nx[1]);$('pgRe').onclick=()=>pgStart(si,li);$('pgMap').onclick=pgQuit}

/* ================= QUANTO RICORDI? ================= */
let ms=null,msI=null,msT=null;
function spanBest(){const p=P.span&&P.span.post;return p&&p.length?Math.max(...p.map(x=>x.v)):null}
function spanGain(){return P.span&&P.span.pre&&spanBest()!=null?Math.max(0,spanBest()-P.span.pre.v):0}
const fmtD=t=>new Date(t).toLocaleDateString('it-IT',{day:'numeric',month:'long'});
const cifre=n=>n===1?'1 cifra':n+' cifre';
function pathBanner(){const S=P.span||{},b=$('pathBanner');
  if(!S.pre)b.innerHTML=`<div class="banner"><p><b>Prima di cominciare:</b> quante cifre ricordi adesso, senza tecniche? Fai il test di partenza (3 minuti). Alla fine del percorso lo rifarai e vedrai quanto sei migliorato.</p><a class="btn y" href="#misura">Fai il test</a></div>`;
  else if(!(S.post||[]).length&&pst(4,4)>0)b.innerHTML=`<div class="banner"><p><b>Conosci tutti i suoni!</b> Al test di partenza hai ricordato ${cifre(S.pre.v)}. Rifai il test usando le tecniche e guarda quanto sei migliorato.</p><a class="btn y" href="#misura">Rifai il test</a></div>`;
  else b.innerHTML=''}
function renderMis(){if(ms&&ms.on)return;$('msGame').style.display='none';$('msHome').style.display='';$('msHead').style.display='';
  const S=P.span||{},pre=S.pre,post=S.post||[],best=spanBest();let h;
  if(!pre)h=`<h3>Il test di partenza</h3><p style="max-width:68ch">Fallo adesso, prima di imparare le tecniche. Guarda la sequenza e riscrivila come faresti di solito, senza trucchi: serve a sapere da dove parti. La maggior parte delle persone ricorda tra 5 e 8 cifre.</p><div><button type="button" class="btn y" id="msPre">Fai il test di partenza</button></div>`;
  else{const mx=Math.max(10,pre.v,best||0)+1,bar=(l,v,c,sub)=>`<div class="msb"><span>${l}<small>${sub}</small></span><div class="tr"><i class="${c}" style="width:${v/mx*100}%"></i></div><b class="mono">${v}</b></div>`,g=best==null?null:best-pre.v;
    const title=g==null?`Punto di partenza: ${cifre(pre.v)}`:g>0?'Con le tecniche ricordi di più':g===0?'Per ora sei pari':'Questa volta è andata peggio';
    const msg=g==null?(pst(4,4)>0?'Conosci già tutti i suoni: è il momento giusto per rifare il test usando le tecniche.':'Ti consigliamo di rifare il test quando avrai finito la tappa 5 del percorso, cioè quando conosci tutti i suoni.')
      :g>0?`Sono ${cifre(g)} in più rispetto al test di partenza (+${Math.round(g/Math.max(1,pre.v)*100)}%). Continua ad allenarti: con il PAO e il palazzo della memoria si può andare molto oltre.`
      :g===0?'Le tecniche chiedono un po\' di pratica prima di diventare veloci. Ripassa le tappe del percorso e riprova tra qualche giorno.'
      :'Capita, soprattutto le prime volte: con le tecniche serve più calma. Dividi in coppie, trasforma ogni coppia in una parola e fai una scena.';
    h=`${g>0?`<div class="gain">+${g}</div>`:''}<h3>${title}</h3><div class="msbars">${bar('Prima, senza tecniche',pre.v,'pre',fmtD(pre.d))}${best!=null?bar('Dopo, con le tecniche',best,'post','il migliore di '+(post.length===1?'1 test':post.length+' test')):''}</div>
     <p style="max-width:70ch">${msg}</p>${post.length>1?`<div><span class="lbl">Tutti i test con le tecniche</span><div class="hist">${post.map(x=>`<span>${fmtD(x.d)}: <b class="mono">${x.v}</b></span>`).join('')}</div></div>`:''}
     <div class="row"><button type="button" class="btn y" id="msPost">${post.length?'Rifai il test con le tecniche':'Fai il test con le tecniche'}</button><button type="button" class="btn sm ghost" id="msRePre">Rifai il test di partenza</button></div>`}
  $('msHome').innerHTML=h;if($('msPre'))$('msPre').onclick=()=>msStart('pre');if($('msPost'))$('msPost').onclick=()=>msStart('post');
  let rp=0;if($('msRePre'))$('msRePre').onclick=()=>{if(!rp){rp=1;$('msRePre').textContent='Tocca di nuovo: il vecchio risultato sarà sostituito';setTimeout(()=>{rp=0;if($('msRePre'))$('msRePre').textContent='Rifai il test di partenza'},3500);return}msStart('pre')}}
function msStart(kind){ms={kind,len:4,trial:1,best:0,on:true,ans:'',seq:''};$('msHome').style.display='none';$('msHead').style.display='none';$('msGame').style.display='';window.scrollTo(0,0);
  $('msGame').innerHTML=`<h2>${kind==='pre'?'Test di partenza':'Test con le tecniche'}</h2><p style="font-size:1.08rem;max-width:64ch">${kind==='pre'?'Guarda la sequenza e riscrivila. <b>Non usare nessuna tecnica</b>: ripetila nella testa, come faresti di solito.':'Questa volta <b>usa le tecniche</b>: dividi le cifre in coppie, trasforma ogni coppia in una parola e mettile in una scena, o in fila nelle stanze del tuo palazzo. Sullo schermo non ci saranno aiuti.'}</p>
   <p class="muted">Ogni cifra resta visibile per un secondo. Se sbagli, hai una seconda possibilità con la stessa lunghezza.</p><div class="row"><button type="button" class="btn y" id="msGo">Inizia</button><button type="button" class="btn ghost" id="msBack">Indietro</button></div>`;
  $('msGo').onclick=msRound;$('msBack').onclick=()=>{ms.on=false;renderMis()}}
function msRound(){if(!ms||!ms.on||!$('view-misura').classList.contains('on'))return;clearInterval(msI);clearTimeout(msT);ms.seq=digits(Math.random,ms.len);ms.ans='';KEY=null;
  const tot=Math.max(3,ms.len)*1000,t0=Date.now();
  $('msGame').innerHTML=`<div class="hud"><span>Cifre<b>${ms.len}</b></span><span style="text-align:center">${ms.trial===2?'Seconda<b>possibilità</b>':'Possibilità<b>1 di 2</b>'}</span><span style="text-align:right">Record<b>${ms.best||'–'}</b></span></div>
   <div class="tbar"><i id="msBar"></i></div><div id="msShow" class="stack" style="align-items:center;min-height:120px;justify-content:center"><div class="bigq" style="letter-spacing:.1em;font-size:clamp(2rem,9vw,4rem);overflow-wrap:anywhere">${ms.seq}</div><button type="button" class="btn sm y" id="msMem">Ho memorizzato</button></div>
   <div id="msRec" style="display:none"><p class="muted" style="text-align:center">Scrivi tutta la sequenza, poi OK.</p><div class="ans" id="msAns"></div><div class="kp" id="msKp"></div></div><div class="fb" id="msFb" role="status"></div>`;
  const go=()=>{clearInterval(msI);$('msBar').style.width='0%';$('msShow').style.display='none';$('msRec').style.display='';$('msAns').innerHTML=ansHTML('',ms.len);kp($('msKp'),msKey);KEY=msKey};
  $('msMem').onclick=go;msI=setInterval(()=>{const f=1-(Date.now()-t0)/tot;$('msBar').style.width=Math.max(0,f*100)+'%';if(f<=0)go()},80)}
function msKey(k){if(!ms||!ms.on||$('msRec').style.display==='none')return;if(k==='del')ms.ans=ms.ans.slice(0,-1);else if(k==='ok'){if(ms.ans)msCheck();return}else if(ms.ans.length<ms.len)ms.ans+=k;$('msAns').innerHTML=ansHTML(ms.ans,ms.len)}
function msCheck(){KEY=null;const s=ms.seq,a=ms.ans.padEnd(s.length,' '),ok=ms.ans===s;$('msKp').innerHTML='';
  $('msAns').innerHTML=`<div class="cmp">${[...s].map((d,i)=>`<span class="${a[i]===d?'g':'x'}">${d}</span>`).join('')}</div>`;
  if(ok){sOk();ms.best=ms.len;$('msFb').className='fb ok';$('msFb').textContent=`Giusto! Ora ${ms.len+1} cifre.`;ms.len++;ms.trial=1;msT=setTimeout(ms.len>24?msEnd:msRound,1300)}
  else if(ms.trial===1){sNo();ms.trial=2;$('msFb').className='fb no';$('msFb').textContent='Non esatta: hai una seconda possibilità con la stessa lunghezza.';msT=setTimeout(msRound,1900)}
  else{sNo();$('msFb').className='fb no';$('msFb').textContent='Test finito.';msT=setTimeout(msEnd,1500)}}
function msAbort(){if(!ms)return;clearInterval(msI);clearTimeout(msT);ms.on=false;KEY=null}
function msEnd(){const {kind,best}=ms;msAbort();P.span=P.span||{};
  if(kind==='pre')P.span.pre={v:best,d:Date.now()};else{P.span.post=(P.span.post||[]).concat([{v:best,d:Date.now()}]).slice(-12)}
  addXP(20);const pre=P.span.pre,g=kind==='post'&&pre?best-pre.v:null;if(g>0)confetti();
  $('msGame').innerHTML=`<div class="stack" style="align-items:center;text-align:center"><h2>Hai ricordato ${cifre(best)}</h2>${g!=null?`<p class="${g>0?'gain':'muted'}" style="${g>0?'':'font-size:1.1rem'}">${g>0?'+'+g:g===0?'Come al test di partenza':g+' rispetto al test di partenza'}</p>`:''}
    <p style="max-width:60ch">${kind==='pre'?'Questo è il tuo punto di partenza. Ora comincia il percorso dei suoni: quando avrai finito la tappa 5, rifai il test usando le tecniche.':g>0?`Al test di partenza ne ricordavi ${pre.v}. Le tecniche funzionano!`:'Continua con il percorso e riprova tra qualche giorno: le tecniche diventano più veloci con la pratica.'}</p>
    <div class="row cen">${kind==='pre'?'<a class="btn y" href="#percorso">Vai al percorso</a>':''}<button type="button" class="btn${kind==='pre'?' ghost':' y'}" id="msSee">Vedi il confronto</button></div></div>`;
  $('msSee').onclick=renderMis}

/* ================= MEDAGLIERE ================= */
const MN=['','Bronzo','Argento','Oro'];
const MED=[
 {g:'Allenati',id:'suoni',name:'Cifra → suoni',u:'record di risposte giuste di fila',th:[5,10,20],v:()=>P.best.serie_suoni||0},
 {g:'Allenati',id:'n2p',name:'Numero → parola',u:'record di risposte giuste di fila',th:[5,10,20],v:()=>P.best.serie_n2p||0},
 {g:'Allenati',id:'p2n',name:'Parola → numero',u:'record di risposte giuste di fila',th:[5,10,20],v:()=>P.best.serie_p2n||0},
 {g:'Allenati',id:'inventa',name:'Inventa tu',u:'parole inventate giuste',th:[3,10,25],v:()=>P.inv||0},
 {g:'Memoria lampo',id:'calma',name:'Con calma',u:'cifre nella sequenza più lunga',th:[6,8,10],v:()=>P.best.span_calma||0},
 {g:'Memoria lampo',id:'normale',name:'Normale',u:'cifre nella sequenza più lunga',th:[6,8,10],v:()=>P.best.span_normale||0},
 {g:'Memoria lampo',id:'campione',name:'Da campione',u:'cifre nella sequenza più lunga',th:[6,8,10],v:()=>P.best.span_campione||0},
 {g:'Giochi',id:'duello',name:'Duello dei suoni',u:'duelli giocati fino alla fine',th:[1,5,15],v:()=>P.duWins||0},
 {g:'Giochi',id:'caveau',name:'Fuga dal caveau',u:'ossigeno avanzato nella fuga migliore',th:[1,180,300],tl:['fuga riuscita','3:00','5:00'],f:fmtT,v:()=>P.esc==null?0:Math.max(1,P.esc)},
 {g:'Percorso',id:'percorso',name:'Percorso dei suoni',u:'stelle conquistate',th:[10,45,90],v:()=>totStars()},
 {g:'Quanto ricordi?',id:'miglioramento',name:'Miglioramento',u:'cifre in più rispetto al test di partenza',th:[1,3,5],f:x=>'+'+x,v:()=>spanGain()},
 {g:'Impara e schedario',id:'tecniche',name:'Tecniche provate',u:'tecniche segnate come provate',th:[2,4,6],v:()=>Object.keys(P.done).length},
 {g:'Impara e schedario',id:'pao',name:'Schedario PAO',u:'righe con persona, azione e oggetto',th:[10,50,100],v:()=>Object.values(P.sched).filter(s=>s.p&&s.a&&s.o).length}];
const mLv=m=>m.th.filter(t=>m.v()>=t).length;
const medCount=()=>MED.reduce((a,m)=>a+mLv(m),0);
const MCOL=[['var(--line)','var(--card2)'],['#b8672f','#e3a06d'],['#8e9aa6','#dfe5ea'],['#d19b00','#ffd84d']];
function medalSVG(l){const [a,b]=MCOL[l];return `<svg class="medal" viewBox="0 0 54 66" aria-hidden="true"><path d="M13 0h11l6 24H19z" fill="${l?'#2343c4':'var(--line)'}"/><path d="M41 0H30l-6 24h11z" fill="${l?'#d23a24':'var(--line)'}"/><circle cx="27" cy="43" r="20" fill="${a}"/><circle cx="27" cy="43" r="14.5" fill="${b}"/>`+
  (l?`<path d="M27 33.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L27 48l-5.9 3.3 1.3-6.5-4.9-4.5 6.6-.8z" fill="${a}"/>`:`<path d="M23 39a4 4 0 1 1 5.5 3.7c-1 .5-1.5 1.2-1.5 2.3M27 49.5v.1" fill="none" stroke="var(--muted)" stroke-width="2.4" stroke-linecap="round"/>`)+'</svg>'}
function medCheck(){if(!P.med){P.med={};MED.forEach(m=>P.med[m.id]=mLv(m));persist();return}
  let up=null;MED.forEach(m=>{const l=mLv(m);if(l>(P.med[m.id]||0)){P.med[m.id]=l;up={m,l}}});
  if(up){persist();setTimeout(()=>{toast(`Medaglia ${up.l===3?"d'oro":up.l===2?"d'argento":'di bronzo'}: ${up.m.name}!`);confetti();sOk()},700)}}
function medCard(m){const v=m.v(),l=mLv(m),nx=m.th[l],f=m.f||(x=>x),prev=l?m.th[l-1]:0,pct=nx==null?100:Math.max(0,Math.min(100,(v-prev)/(nx-prev)*100));
  return `<div class="med"><div class="ico">${medalSVG(l)}</div><h3>${esc(m.name)}</h3><span class="val">${l?'<b>'+MN[l]+'</b> · ':''}${esc(m.u)}: <b>${v?esc(f(v)):0}</b></span><div class="tbar" role="progressbar" aria-label="Verso la prossima medaglia" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
   <span class="val nx">${nx==null?'Hai tutte e tre le medaglie!':`Prossima: ${MN[l+1].toLowerCase()} a ${esc(m.tl?m.tl[l]:f(nx))}`}</span>
   <div class="ths">${m.th.map((t,i)=>`<span class="g${i+1}${l>i?' got':''}">${MN[i+1]} ${esc(m.tl?m.tl[i]:f(t))}</span>`).join('')}</div></div>`}
function renderMed(){const c=[0,0,0];MED.forEach(m=>{for(let i=0;i<mLv(m);i++)c[i]++});
  $('medTot').innerHTML=[[3,'Oro',c[2]],[2,'Argento',c[1]],[1,'Bronzo',c[0]]].map(([l,n,v])=>`<div class="mt">${medalSVG(l)}<div><b>${v}</b><span>${n} su ${MED.length}</span></div></div>`).join('');
  $('medList').innerHTML=[...new Set(MED.map(m=>m.g))].map(g=>`<div class="medg">${esc(g)}</div><div class="medgrid">${MED.filter(m=>m.g===g).map(medCard).join('')}</div>`).join('')}

/* ================= AVVIO ================= */
renderXP();renderSnd();medCheck();addEventListener('hashchange',route);route();
}
