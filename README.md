# Memo Lab

Web app per imparare a memorizzare i numeri trasformando le cifre, di per sé astratte, in immagini mentali concrete. È pensata per i ragazzi di **prima e seconda superiore** e funziona su telefono, tablet, PC e LIM.

Le tecniche sono presentate dalla più semplice alla più avanzata:

| Tecnica | Difficoltà iniziale | Lunghezza ideale | Caso d'uso migliore |
|---|---|---|---|
| Blocchi (chunking) | Molto bassa | 4–10 cifre | PIN, numeri di telefono |
| Forme e rime | Molto bassa | 4–10 cifre | PIN, codici temporanei |
| Conversione fonetica (sistema maggiore) | Media | 10–100+ cifre | Date storiche, costanti, IBAN |
| Sistema PAO + palazzo della memoria | Alta | Senza limiti | Gare di memoria, centinaia di cifre |

## Che cosa c'è dentro

- **Impara**: sei lezioni (blocchi, forme, rime, conversione fonetica, PAO, palazzo della memoria). Ognuna ha la regola e una prova interattiva con i numeri dello studente.
- **Allenati**: esercizi sull'alfabeto dei suoni: cifra → suoni, numero → parola, parola → numero, e «Inventa tu», dove lo studente scrive una parola qualsiasi e l'app controlla se vale il numero richiesto.
- **Memoria lampo**: le cifre compaiono per pochi secondi e vanno riscritte. Si parte da 4 cifre e se ne aggiunge una a ogni successo, con tre vite. Il *codice sfida di classe* dà a tutti le stesse sequenze.
- **Duello dei suoni**: due giocatori sullo stesso schermo; chi traduce più in fretta vince.
- **Fuga dal caveau**: escape room con cinque porte, una tecnica per porta, dieci minuti di ossigeno.
- **Schedario 00–99**: una parola fonetica (modificabile), una persona, un'azione e un oggetto per ogni numero. Lo usano anche gli esercizi e i giochi.
- **Medagliere**: bronzo, argento e oro per ognuna delle 11 discipline (i quattro esercizi, le tre velocità di Memoria lampo, duello, caveau, tecniche provate, schedario PAO).

Punti esperienza, livelli, record e schedario restano salvati nel `localStorage` del browser: non servono account e nessun dato lascia il dispositivo.

## La conversione fonetica in italiano

| Cifra | Suoni | Esempi |
|---|---|---|
| 0 | Z, S, SC dolce | zio, sole, scena |
| 1 | T, D | tè, dado |
| 2 | N, GN | neve, gnomo |
| 3 | M | mare |
| 4 | R | re |
| 5 | L, GL | luna, foglia |
| 6 | C e G dolci | cena, gelato |
| 7 | C e G dure, K, Q | casa, gatto, quadro |
| 8 | F, V | faro, uva |
| 9 | P, B | pane, bue |

Le vocali e la H non contano, le doppie valgono una volta sola, conta il suono e non la lettera. Esempio: 1492 → T-R-P-N → **tarpano**.

Il motore che trasforma una parola in numero è in `js/fonetica.js` ed è coperto dai test in `tests/`.

## Struttura

```
index.html            pagina unica con tutte le viste
css/style.css         stile (tema chiaro e scuro)
js/fonetica.js        motore fonetico, tabella dei suoni, parole dello schedario di base
js/app.js             viste, esercizi, giochi, schedario, medagliere
tests/                test del motore fonetico (Node, nessuna dipendenza)
.github/workflows/    esegue i test a ogni push
```

Non ci sono dipendenze né passaggi di build: è HTML, CSS e JavaScript puro. I font arrivano da Google Fonts.

## Provarla in locale

Basta aprire `index.html` nel browser. In alternativa, con Node installato:

```bash
npm start   # avvia un piccolo server locale
npm test    # controlla il motore fonetico
```

## Pubblicarla con GitHub Pages

1. Carica il repository su GitHub.
2. Vai in **Settings → Pages**.
3. In **Build and deployment** scegli *Deploy from a branch*, ramo `main`, cartella `/ (root)`.
4. Dopo un minuto l'app è online su https://superzep.github.io/MemoryMaster/.

## Idee per le prossime versioni

- Classifiche di classe e stanze live con PIN, come in Trachtenberg Lab (richiede un backend, per esempio Supabase).
- Esercizio dedicato alle date storiche del programma di storia.
- Esportazione e importazione dello schedario in CSV.

## Licenza

MIT: vedi [LICENSE](LICENSE).
