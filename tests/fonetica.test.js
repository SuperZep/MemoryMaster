// Test del motore della conversione fonetica: `npm test` oppure `node tests/fonetica.test.js`
const assert = require('node:assert/strict');
const { enc, W1, W2, MAJ, DICT } = require('../js/fonetica.js');

let n = 0;
const check = (word, expected) => {
  assert.equal(enc(word).num, expected, `«${word}» dovrebbe valere ${expected}, vale ${enc(word).num}`);
  n++;
};

// Lo schedario di base: ogni parola deve valere il suo numero.
assert.equal(W1.length, 10, 'servono 10 parole per le cifre 0-9');
assert.equal(W2.length, 100, 'servono 100 parole per i numeri 00-99');
W1.forEach((w, i) => check(w, String(i)));
W2.forEach((w, i) => check(w, String(i).padStart(2, '0')));
assert.equal(MAJ.length, 10, 'la tabella dei suoni ha 10 righe');

// Regole del sistema: suono e non lettera, doppie, casi speciali.
[
  ['tarpano', '1492'],    // esempio delle lezioni
  ['torre', '14'],        // le doppie valgono una volta
  ['gatto', '71'],        // G dura
  ['gelato', '651'],      // G dolce
  ['casa', '70'],         // C dura
  ['cena', '62'],         // C dolce
  ['ciao', '6'],          // C dolce davanti a i + vocale
  ['chitarra', '714'],    // CH è dura
  ['unghia', '27'],       // GH è dura
  ['gnomo', '23'],        // GN = 2
  ['foglia', '85'],       // GLI = 5
  ['scena', '02'],        // SC dolce = 0
  ['scuola', '075'],      // SC duro = S + C dura
  ['acqua', '7'],         // CQ vale come una doppia
  ['metro', '314'],
  ['tubo cibo', '1969'],  // le frasi funzionano parola per parola
  ['tuffo gita', '1861'],
  ['papà', '99'],         // gli accenti non contano
  ['hotel', '15'],        // la H non conta
].forEach(([w, e]) => check(w, e));

// Il dizionario raggruppa le parole per numero.
assert.ok(DICT['1492'].includes('tarpano'));

console.log(`Tutti i ${n} controlli sono passati.`);
