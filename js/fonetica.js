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
if(typeof module!=='undefined')module.exports={enc,MAJ,W1,W2,EXTRA,DICT};
