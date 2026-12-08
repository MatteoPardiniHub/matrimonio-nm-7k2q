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
  tranne GSAP (core) quando servirà, scaricato in vendor/ con versione fissata e mai da CDN.
- Font in auto-hosting: file woff2 (sottoinsieme latino) nella cartella fonts/,
  dichiarati con @font-face in css/style.css. Cormorant Garamond 400/500 per i titoli
  (+ 400 corsivo per le descrizioni del programma), Montserrat 300/400 per i testi.
- Niente Google Fonts né altre risorse caricate da server di terzi (CDN, script,
  widget): ogni richiesta esterna rivela l'indirizzo IP degli invitati. Motivo: privacy.
- Python solo per eventuali script di supporto, mai dentro il sito.

## Struttura file
index.html, css/style.css, js/main.js (conto alla rovescia), js/stelle.js (cielo stellato
su canvas, strato leggero sopra l'immagine di sfondo), js/busta.js (busta d'apertura), img/ (immagini WebP), fonts/ (woff2 + licenze OFL),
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
- In verifica (ramo ui-animata): Step 10, passo 3, sottopasso 3a (busta chiusa e
  statica: tasca, falda e sigillo ritagliati con clip-path dalla stessa immagine,
  salvagente inline di 4 s, pulsanti "Apri l'invito" e "Salta", tasto Esc).
  Sottopassi 3b-3e (animazioni) da fare.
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
