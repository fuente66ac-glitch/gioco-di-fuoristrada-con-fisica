# Fuoristrada al Colle di Tenda

Gioco di fuoristrada 3D nel browser, con fisica realistica, sulle montagne vere attorno al Colle di Tenda. Si installa sul telefono e funziona anche senza internet.

## Installarlo

- **Android:** apri la pagina del gioco con Chrome e tocca «Installa l’app» nel menu del gioco.
- **iPhone:** apri la pagina con Safari, tocca Condividi e poi «Aggiungi alla schermata Home».

Quando esce una versione nuova, nel menu del gioco compare «Aggiorna il gioco». Se non lo tocchi, si aggiorna da solo dopo averlo chiuso e riaperto.

## Com'è fatto

- `fisica.js` fisica dei mezzi, `terreno.js` e `solchi.js` terreno, solchi e scavi, `cantiere.js` escavatore e cassone ribaltabile, `verricello.js` cavo e punti di attacco, `danni.js` ammaccature, guasti e costi, `mondo.js` base del paesaggio, `stile.js` il suo aspetto disegnato, `vitara.js`, `pickup.js`, `camion.js` (anche ribaltabile), `draga.js`, `toyota.js`, `patrol.js`, `trattore.js`, `transit.js`, `panda.js` (4x4 e 1000 a trazione anteriore), `jimny.js`, `niva.js`, `cinquecento.js`, `impreza.js`, `unimog.js`, `carrello.js` modelli dei mezzi, `garage.js` il capannone di Limonetto e il lavaggio, `pista.js` la pista asfaltata col cronometro e i tronchi della zona crawler, `carriera.js` listino, modifiche, usura e lavori della carriera, `ufficio.js` svolgimento dei lavori e schermata del garage, `gioco.js` comandi e schermate.
- `app.js` e `sw.js`: installazione, uso senza internet, aggiornamenti.
- `pagina-claude/index.html`: la pagina originale, usata dal gioco su Claude con gli stessi file. `index.html` nasce da questa: non va modificato a mano.
- `prove/`: controlli della fisica e dell'app.

## Preparare una versione nuova

`node strumenti/prepara.js` riscrive `index.html` e `sw.js`. Va eseguito a ogni modifica, altrimenti i telefoni non vedono l’aggiornamento.

## Prove

- `node prove/fisica-vitara.js`, `fisica-crawler.js`, `fisica-camion.js`, `fisica-toyota.js`, `fisica-panda.js`: confronto con valori teorici e reali. Per Patrol, Transit, Jimny, Panda 1000 (`panda2`), Niva, 500 (`cinquecento`), Impreza e Unimog: `V=patrol node prove/fisica-toyota.js` (i valori reali scritti accanto sono del Toyota).
- `V=camion node prove/campo.js`: gli ostacoli del campo prova (`V` può essere `vitara`, `crawler`, `camion`).
- `V=crawler node prove/zona.js`: i dieci passaggi della zona crawler nei due versi.
- `V=camion B=1 node prove/fango.js`: sei passaggi nel fango (`B`: 0 gomme gonfie, 1 sgonfie).
- `V=toyota node prove/scavi.js`: terra di riporto che si compatta, ciglio dello scavo che cede sotto il peso, gomma che si piega in curva.
- `node prove/misura.js`: la funzione principale della fisica resta abbastanza corta da essere ottimizzata dal browser.
- `node prove/buca.js`: l'escavatore cade in uno scavo e tocca le pareti.
- `node prove/verricello.js`: un mezzo ne raddrizza un altro, dal punto giusto e da quello sbagliato.
- `V=vitara node prove/binari.js`: solchi che guidano le ruote, pioggia sui solchi in piano e in pendenza, versanti che asciugano prima.
- `V=vitara node prove/guida.js`: discese a freno motore, cambi in salita, frenate, buche.
- `node prove/danni.js`: urti contro un albero a varie velocità, guasti, costi, salvataggio dei danni.
- `node prove/carriera.js`: lavori, paghe, modifiche, usura e conti della carriera.
- `node prove/carrello.js`: carrello vuoto e carico dietro ai mezzi che trainano, carico dalle rampe, urti.
- `V=toyota node prove/suolo.js`: come cedono sabbia, argilla, prato e fango.
- `node prove/app.js`: installazione, uso senza internet, aggiornamento (serve Playwright).

## Dati e licenze

- Mappa: © collaboratori di [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL), Overture Maps. Rilievo: Mapzen.
- Immagini del suolo: ambientCG e Poly Haven (CC0).
- Motore 3D: [three.js](https://threejs.org) (MIT). Font: Barlow (OFL). Testi in `licenze/`.

Progetto amatoriale, non collegato a Suzuki o MAN. I nomi dei mezzi sono dei rispettivi proprietari.
