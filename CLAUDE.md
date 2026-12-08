# Invito digitale di matrimonio: Nadia e Matteo

## Obiettivo
Sito web a pagina singola, mobile-first, in italiano, che funge da invito digitale
per il matrimonio di Nadia e Matteo. Data: sabato 11 settembre 2027.
Luogo (cerimonia e ricevimento): Agriturismo Cà del Facco, Salvirola (CR).
Indirizzo (verificato): S.P. 20, Cascina Cà del Facco, 6, 26010 Salvirola (CR).
Cerimonia alle ore 17:00. Parcheggio disponibile all'interno dell'agriturismo
(nessun altro dettaglio noto).

## Chi sono io
Principiante assoluto. Spiegami ogni concetto la prima volta che compare, come un
professore. Dopo ogni step dimmi cosa hai fatto, perché, e cosa cambierebbe
modificando le parti importanti. Ogni tanto lasciami scrivere io un pezzo piccolo.

## Stack (non cambiarlo senza chiedere)
- HTML5, CSS3, JavaScript vanilla. NIENTE framework, NIENTE build tool, NIENTE npm.
- Nessuna libreria esterna senza mia approvazione.
- Si lavora sul ramo ui-animata; main è il sito pubblicato. Nessuna libreria esterna,
  tranne GSAP.
- GSAP: solo il core, in vendor/gsap.min.js, a versione fissa 3.15.1 (scaricata dal
  pacchetto npm ufficiale, impronta SHA-512 verificata). Mai da CDN, niente plugin.
  Si carica con defer PRIMA di js/busta.js. Per aggiornarlo: chiedere prima.
- Font in auto-hosting: file woff2 (sottoinsieme latino) nella cartella fonts/,
  dichiarati con @font-face in css/style.css. Cormorant Garamond 400/500 per i titoli
  (+ 400 corsivo per le descrizioni del programma), Montserrat 300/400 per i testi.
- Niente Google Fonts né altre risorse caricate da server di terzi (CDN, script,
  widget): ogni richiesta esterna rivela l'indirizzo IP degli invitati. Motivo: privacy.
- Python solo per eventuali script di supporto, mai dentro il sito.

## Struttura file
index.html, css/style.css, js/main.js (conto alla rovescia, pausa della deriva), js/stelle.js (cielo stellato
su canvas, strato leggero sopra l'immagine di sfondo), js/busta.js (busta d'apertura),
vendor/gsap.min.js (GSAP 3.15.1 core), img/ (immagini WebP), fonts/ (woff2 + licenze OFL),
strumenti/ (pagine di servizio come og-image.html: non fanno parte del sito),
CLAUDE.md, .gitignore

## Pubblicazione
- Sito online su GitHub Pages: https://matteopardinihub.github.io/matrimonio-nm-7k2q/
- Repository pubblico MatteoPardiniHub/matrimonio-nm-7k2q, ramo main.
- Tutto ciò che è nel repository è pubblico, compresi questo file e la cronologia
  dei commit.
- Percorsi sempre RELATIVI nel sito (css/style.css, mai /css/style.css): con la /
  iniziale, su GitHub Pages si perde la cartella del repository.
- Nomi di file e cartelle in minuscolo (GitHub Pages distingue maiuscole e minuscole).

## Sezioni della pagina (in questo ordine)
1. Copertina (nomi, data, luogo, pulsante verso RSVP)
2. Conto alla rovescia (verso l'11 settembre 2027)
3. La nostra storia (linea del tempo orizzontale a scorrimento, 5 tappe)
4. Dove e quando (cerimonia e ricevimento nello stesso posto, mappa, parcheggio)
5. RSVP (pulsante verso il modulo Google /viewform)
6. Programma della giornata
7. Dove dormire (camere dell'agriturismo + alternative vicine)
8. FAQ (dress code, accompagnatori, parcheggio, orario di arrivo, allergie).
   Nessuna domanda sui bambini: scelta voluta.
9. Lista nozze
10. Foto degli ospiti (caricamento su Google Drive: fase finale)
NON inserire: meteo, trasporti, cosa vedere in zona, hashtag, contatti per emergenze.

## Il sito non inventa nulla
- Dove manca un dato resta una frase onesta ("a breve", "in arrivo") e nel codice un
  commento HTML DA COMPILARE con i campi previsti.
- Vietato inventare nomi di hotel, prezzi, distanze, telefoni, posti auto, scadenze
  o regole.
- Coerenza dell'orario: 17:00 compare in js/main.js (DATA_MATRIMONIO), nella sezione
  "Dove e quando", nel Programma e nella FAQ. Se cambia, vanno aggiornati tutti.
- Il programma pubblico non include l'orario di fine festa.

## Design
- Tema: cielo stellato, romantico. Palette: blu notte #0B1530, blu profondo #16254D,
  azzurro chiaro #A9C7EA, argento #C9D1DC, oro #C8A862, bianco #F8F9FC.
- Oro solo per dettagli (linee, "&", pulsanti). Testo lungo in bianco/argento/azzurro.
- Leggibilità prima dell'effetto: niente glitter, niente più di 2 font.
- Animazioni leggere; rispetta `prefers-reduced-motion`.
- Mobile-first: scrivi il CSS per 360px, poi allarga con media query.
- Bersagli touch (pulsanti) almeno 44px. Testo base almeno 16px.

## Regole tecniche
- HTML semantico (header, main, section, footer), un solo h1, attributi alt sulle immagini.
- Immagini in WebP, max 200 KB, con width/height e loading="lazy" sotto la copertina.
  Unica eccezione documentata: img/og-image.jpg (1200x630, sotto circa 300 KB) deve
  restare JPG perché serve all'anteprima su WhatsApp (che non legge bene il WebP).
  Non convertirla né ottimizzarla senza chiedermi. Si rigenera da strumenti/og-image.html.
  Ammesse in JPG anche le foto della coppia in img/storia/ (01-primo-incontro.jpg ...
  05-estate-2026.jpg): solo JPG ottimizzati, circa 800 px di larghezza, sotto i 150 KB,
  senza metadati di posizione (EXIF).
- Immagini ammesse nel sito: img/og-image.jpg, le foto della storia in img/storia/,
  img/sfondo-cielo.webp (1672x941, schermi larghi) e img/sfondo-cielo-verticale.webp
  (941x1672, telefono), e img/busta.webp (1170x785). Lo sfondo è l'immagine della
  copertina: niente loading="lazy", ha preload con media. Gli originali PNG restano
  fuori dal repository.
- img/busta.webp è l'unico asset della busta (crop dell'originale, che resta fuori dal
  repository). Le scritte dell'immagine sono "cotte" e non modificabili nel codice.
  Le misure dei pezzi sono variabili CSS da ricalibrare se l'immagine cambia.
- Codice commentato in italiano, semplice e leggibile da un principiante.
- Niente codice "furbo": meglio 10 righe chiare di 3 criptiche.

## Busta d'apertura (Step 10, passo 3)
- File coinvolti: index.html (overlay #busta e salvagente in linea nella <head>),
  css/style.css (sezione 5b), js/busta.js, vendor/gsap.min.js (3.15.1).
- Struttura: #busta (overlay, dialog) > .busta-cornice (misura) > .busta-zoom
  (UNICO elemento che fa lo zoom) > ombra, .busta-scena (perspective) con interno,
  falda (fronte, retro, sigillo) e tasca; pulsante trasparente sul sigillo; "Salta".
- Sequenza al clic sul sigillo: UNA timeline GSAP di 1 s (costante DURATA_TOTALE in
  cima a js/busta.js). Le fasi sono FRAZIONI della durata, nell'oggetto FASI:
  1. sigillo svanisce (0-15%); 2. falda si apre in 3D (0-40%, z-index 5 -> 2 a metà);
  3. zoom di .busta-zoom verso il centro della zona scura dell'interno (15-85%,
  ease power2.in; scala calcolata in JS dalle misure reali, niente numero fisso);
  4. la busta svanisce e il sito appare con scale 1.06 -> 1 (60-100%);
  5. il cielo (.sfondo) passa da scala 1 a 1.08 (0-100%) e resta a 1.08.
  A fine sequenza la busta viene rimossa dal DOM e il focus va sull'h1
  (#titolo-principale, tabindex="-1").
- Interno e fodera della busta: colore piatto da --busta-blu-interno, senza motivi.
- Trappole 3D: sulla scena con perspective, sulla falda (preserve-3d) e su chi ha
  figli 3D NIENTE transform, filter, opacity < 1, overflow, clip-path o contain
  (appiattiscono il 3D); il ritaglio si applica ai figli. Lo zoom va solo su
  .busta-zoom. Animare solo transform e opacity; will-change solo durante la sequenza.
- "Salta" ed Esc: funzionano sempre, fermano la timeline e portano subito allo stato
  finale. prefers-reduced-motion: niente zoom né 3D, solo dissolvenza di 0.2 s.
  Senza GSAP (window.gsap assente): si entra subito nel sito, senza animazione.
  Salvagente invariato: classe con-busta aggiunta in linea nella <head>; se dopo 4 s
  window.__bustaPronta non è true, la classe viene tolta e il sito appare.
- ?debug-busta: pannello di prova con Apri, Chiudi (riporta tutto all'inizio) e
  velocità x1 / x0.25 / x0.1. Provvisorio: va rimosso nel 3e.
- ?debug-deriva (vedi sotto, passo 4): provvisorio anche lui, va rimosso nel 3e
  insieme a ?debug-busta.
- ELIMINATI nel 3c: la lettera ("Nadia & Matteo" e data) e il pulsante
  "Entra nel sito" del 3b, con le loro transizioni CSS.

## Sfondo animato: deriva lenta (Step 10, passo 4)
- Struttura: .sfondo (fixed, overflow hidden; RISERVATO A GSAP, zoom 1 -> 1.08 della
  busta; contiene il velo ::after, che non deriva) > .sfondo-deriva (deriva solo CSS)
  > <picture> (source verticale <=767 px, img orizzontale). Preload invariati.
- Regola: un elemento = un solo transform animato. Mai GSAP e CSS sullo stesso
  elemento: annidati, i movimenti si sommano.
- .sfondo-deriva: inset -8% (116% dello schermo), animation deriva-cielo
  ease-in-out infinite alternate, solo transform (translate3d + scale), niente filter.
  will-change: transform fisso (unica animazione infinita del sito).
- Variabili in :root: --deriva-durata 80s (un'andata), --deriva-x -2.5%,
  --deriva-y -1.5% (percentuali di .sfondo-deriva), --deriva-zoom 1.05.
  Bordi mai visibili finché |x|, |y| <= (8% + 58% * (zoom - 1)) / 1.16 (9.4% con 1.05).
- prefers-reduced-motion: cielo fermo. Scheda nascosta: js/main.js mette html.in-pausa
  (animation-play-state: paused). Senza JavaScript la deriva funziona lo stesso.
- html { scrollbar-gutter: stable }: evita il salto del cielo quando, tolta
  con-busta, compare la barra di scorrimento (sui computer resta una striscia di
  ~15 px riservata alla barra anche durante la busta).
- ?debug-deriva: classe html.deriva-veloce (--deriva-durata 8s). DA RIMUOVERE nel 3e.

## Animazioni allo scorrimento (Step 10, passo 5)
- Regola: effetti allo scroll SOLO dentro @supports (animation-timeline: view()) E
  @media (prefers-reduced-motion: no-preference). Contenuto visibile di default: fuori
  da quei blocchi nessun elemento ha opacity 0 o transform. Solo transform e opacity,
  niente filter né proprietà di layout. Nessun JavaScript, nessuna libreria.
- Classi: .rivela (sale di 24px e appare: animation-timeline view(),
  animation-range entry 0% -> entry 35%), in css/style.css sezione 9b.
  Cascata nei gruppi: style="--i: 0", "--i: 1"... nell'HTML; ritardo
  min(--i * 6%, 24%), sia sull'inizio sia sulla fine dell'intervallo.
- Animati: titoli e blocchi delle sezioni da Conto alla rovescia a FAQ; cascata su
  riquadri del conto (0-3), momenti del programma (0-4), schede di Dove dormire (0-1),
  domande FAQ (0-4). NON animati: copertina, busta, cielo, scorrimento orizzontale
  della storia (e "Scorri"), footer.
- Prove in Edge headless: rAF e fotogrammi quasi assenti, quindi getComputedStyle dà
  valori vecchi. Usare screenshot di una pagina-cornice con iframe (lo screenshot
  diretto dopo uno scorrimento lungo esce vuoto).

## Privacy e sicurezza (obbligatorio)
- Mai nel repository: dati personali degli invitati, IBAN, numeri di telefono privati,
  chiavi API, password. Il sito è pubblico.
- Questo file è pubblico (sta nel repository): non scriverci mai email, telefoni,
  IBAN, password o dati degli invitati.
- L'IBAN non va scritto in chiaro nel sito.
- RSVP e allergie sono dati personali (le allergie sono dati sulla salute): servono
  informativa breve e accesso ai risultati solo a noi due.
- Il documento interno "Programma Matrimonio" (copione di regia su Google Drive) NON
  va copiato nel sito né nel repository: sul sito va solo il programma pubblico.
- Il sito resta noindex (meta robots in index.html).
- Foto pubbliche solo di noi due; niente amici, parenti o minori.
- Nel sito entra solo il link pubblico /viewform del modulo RSVP; mai il link /edit né
  quello del foglio delle risposte. Il modulo e il foglio stanno nel mio Google Drive,
  accessibili solo a noi due.
- Nessun tracciamento o analytics senza mia approvazione.

## Stato del progetto
- Completati: Step 0-5 (scheletro, tema, conto alla rovescia e Dove e quando,
  pubblicazione, programma, dove dormire, FAQ), Step 6a (modulo Google RSVP),
  Step 6b (sezione RSVP collegata al modulo, risposte FAQ aggiornate).
- In corso: Step 7a (La nostra storia): struttura pronta, foto e testi da inserire.
- In verifica (ramo ui-animata): Step 10, passo 2 (cielo stellato con canvas, js/stelle.js;
  stelle cadenti ogni 3-8 s, a volte in coppia, max 2) e passo 2c (sfondo a immagine
  con <picture>, versione verticale e orizzontale, velo per la leggibilità; canvas
  alleggerito con toni caldi). Via Lattea (2b) rimossa: le nebulose sono nell'immagine.
- Step 10, passo 3 (busta, ramo ui-animata): fatti 3a (busta chiusa e statica),
  3b (scena 3D della falda), 3c (sequenza GSAP: apertura + zoom + ingresso nel sito).
  Da fare: 3d (rifinitura dello zoom), 3e (Salta, memoria della prima visita,
  rimozione di ?debug-busta e ?debug-deriva, test su Safari).
- Step 10, passo 4 (deriva lenta dello sfondo, ramo ui-animata): fatto (a778ece).
- Step 10, passo 5 (animazioni allo scorrimento in CSS puro, .rivela): in verifica.
- Da fare: Step 7b (lista nozze), Step 8 (foto degli ospiti),
  Step 9 (rifinitura), Step 10 (UX/UI e apertura a busta).
- Segnaposto da compilare: dress code, dettagli di "Dove dormire".

## Modo di lavorare
- All'inizio di ogni sessione leggi docs/passaggio-consegne.md, se esiste, e riassumilo
  in 5 righe prima di lavorare.
- Un passo alla volta; aspetta la mia conferma prima del successivo.
- Ogni step funzionante va salvato con un commit, con messaggio chiaro in italiano.
  Il commit e il push li faccio io dopo la verifica: tu non li fai mai, a meno che
  te lo chieda.
- Prima di cambiare più file, dimmi quali e perché.
- Se un'idea è complessa, proponimi la versione più semplice prima.
- Quando qualcosa si rompe, aiutami a capire la causa invece di dare solo la soluzione.
