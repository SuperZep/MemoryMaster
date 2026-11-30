/* Memo Lab · motore della conversione fonetica (sistema maggiore) in italiano e dati di base.
   Funziona nel browser (variabili globali) e in Node (module.exports), così i test possono usarlo. */
/* ================= MOTORE FONETICO ================= */
const DM={s:'0',z:'0',t:'1',d:'1',n:'2',m:'3',r:'4',l:'5',q:'7',k:'7',x:'70',j:'6',f:'8',v:'8',w:'8',p:'9',b:'9'};
function enc(raw){
  const low=[...String(raw).toLowerCase()],s=low.map(c=>c.normalize('NFD')[0]),T=[];let i=0;
  while(i<s.length){const c=s[i];
    if(!/[a-z]/.test(c)){T.push({t:low[i],d:null,sep:true});i++;continue}
    if('aeiouyh'.includes(c)){T.push({t:low[i],d:null});i++;continue}
    let j=i;while(j+1<s.length&&(s[j+1]===c||(c==='c'&&s[j+1]==='q')))j++;
    const L=s[j],a=s[j+1]||'',b=s[j+2]||'';let n=j-i+1,d;
    if(L==='s'&&a==='c'&&(b==='e'||b==='i')){d='0';n++}
    else if(L==='c'||L==='g'){
      if(a==='h'){d='7';n++}
      else if(L==='g'&&a==='n'){d='2';n++}
      else if(L==='g'&&a==='l'&&b==='i'){d='5';n++}
      else d=(a==='e'||a==='i')?'6':'7'}
    else d=DM[L]||null;
    T.push({t:low.slice(i,i+n).join(''),d});i+=n}
  return {tokens:T,num:T.map(x=>x.d||'').join('')};
}

/* ================= DATI ================= */
const MAJ=[['0','Z · S · SC dolce','zio, sole, scena','Z come zero.'],['1','T · D','tè, dado','La T ha una gamba sola.'],['2','N · GN','neve, gnomo','La n ha due gambe.'],['3','M','mare, amo','La m ha tre gambe.'],['4','R','re, rana','quattRo finisce con la R.'],['5','L · GL','luna, foglia','L è il 50 dei numeri romani.'],['6','C e G dolci','cena, gelato','La G maiuscola somiglia a un 6.'],['7','C e G dure · K · Q','casa, gatto, quadro','La K è fatta di due 7 appoggiati.'],['8','F · V','faro, uva','La f in corsivo ha due anelli, come l\'8.'],['9','P · B','pane, bue','La P allo specchio è un 9.']];
const W1='zio tè gnu amo re ali acciaio oca uva ape'.split(' ');
const W2=('sasso sedia zaino sumo suora sale saggio sacco sofà zuppa tazza dado tonno duomo toro tela doccia tacco tuffo tubo '+
 'naso nido nonno gnomo nuora anello noce unghia neve nube mazza moto mano mamma mare mela miccia mucca muffa mappa '+
 'rosa radio rana remo aurora rullo riccio rocca riva rapa lasso latte luna lama lira lillà luccio lago lava lupo '+
 'gesso gita cena gemma cero cielo ciuccio giacca Giove cibo casa gatto cane gomma carro colla cuccia cuoco caffè coppa '+
 'vaso fata fune fiume faro foglia faccia foca fava fibbia pozzo botte pane puma pera palla bacio pacco baffo papà').split(' ');
const EXTRA=('tarpano metro matita pomodoro telefono scuola lavagna quaderno gelato pizza astronave dinosauro chitarra pallone cammello farfalla elefante tartaruga '+
 'coccodrillo pinguino giraffa zebra drago robot razzo pianeta cometa vulcano piramide castello medusa squalo balena polpo gufo civetta scimmia leone tigre '+
 'volpe panda koala cactus girasole tulipano fragola banana ananas ciliegia limone anguria cioccolato biscotto panino lasagna spaghetti torta caramella zucchero mozzarella bicicletta monopattino computer').split(' ');
const DICT={};[...W1,...W2,...EXTRA].forEach(w=>{const k=enc(w).num;(DICT[k]=DICT[k]||[]);if(!DICT[k].includes(w))DICT[k].push(w)});
/* Spiega l'errore più probabile quando una parola viene letta come `typed` invece del suo numero.
   Cerca un solo gruppo di consonanti letto male (doppia contata due volte, C/G dolce o dura scambiate,
   GN, GLI, SC, CH/GH spezzati); se non lo trova dà un suggerimento generico. Restituisce testo semplice. */
function explainErr(word,typed){
  const {tokens,num}=enc(word);typed=String(typed||'');if(!typed||typed===num)return '';
  const cons=tokens.filter(t=>t.d!=null),strip=x=>[...x.toLowerCase()].map(c=>c.normalize('NFD')[0]).join('');
  const wrongs=t=>{const s=strip(t.t),d=t.d,o=[],dbl=s.length===2&&s[0]===s[1],cg=/^[cg]/.test(s)&&!/^g[nl]/.test(s);
    if(dbl)o.push([d+d,`Le doppie valgono una volta sola: «${t.t}» vale ${d}.`]);
    if(s==='cq')o.push(['77',`In «cq» la C e la Q fanno un suono solo: vale 7 una volta sola.`]);
    if(cg&&d==='6'){const m=`«${t.t}» è dolce, perché subito dopo c'è una E o una I: vale 6, non 7.`;o.push(['7',m]);if(dbl)o.push(['77',m])}
    if(cg&&d==='7'&&!s.endsWith('h')){const m=`«${t.t}» è dura, perché dopo non c'è una E o una I: vale 7, non 6.`;o.push(['6',m]);if(dbl)o.push(['66',m])}
    if(cg&&s.endsWith('h'))o.push(['6',`Con la H subito dopo, «${t.t}» diventa dura: vale 7, non 6.`]);
    if(s==='gn'){const m='GN è un suono solo, come in gnomo: vale 2.';o.push(['72',m],['62',m])}
    if(s==='gl'){const m='GLI è un suono solo, come in foglia: vale 5.';o.push(['75',m],['65',m])}
    if(s==='sc'){const m='SC davanti a E o I è un suono solo, come in scena: vale 0.';o.push(['07',m],['06',m])}
    return o};
  for(let k=0;k<cons.length;k++){const pre=cons.slice(0,k).map(t=>t.d).join(''),post=cons.slice(k+1).map(t=>t.d).join('');
    for(const [w,m] of wrongs(cons[k]))if(pre+w+post===typed)return m}
  if(typed.length===num.length){const pos=[];cons.forEach(t=>{for(const _ of t.d)pos.push(t)});
    for(let i=0;i<num.length;i++)if(num[i]!==typed[i]){const t=pos[i];return `«${t.t}» vale ${num[i]}, non ${typed[i]}. ${MAJ[+num[i]][3]}`}}
  if(typed.length>num.length)return `Hai ${typed.length} cifre, ma i suoni che contano sono ${num.length}: le vocali e la H non valgono niente e le doppie contano una volta.`;
  return `Mancano delle cifre: ogni consonante, o gruppo come GN, GLI e SC, vale una cifra.`;
}

if(typeof module!=='undefined')module.exports={enc,explainErr,MAJ,W1,W2,EXTRA,DICT};
