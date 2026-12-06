# Invito digitale di matrimonio: Nadia e Matteo

## Obiettivo
Sito web a pagina singola, mobile-first, in italiano, che funge da invito digitale
per il matrimonio di Nadia e Matteo. Data: sabato 11 settembre 2027.
Luogo (cerimonia e ricevimento): Agriturismo Cà del Facco, Salvirola (CR).
Indirizzo (verificato): S.P. 20, Cascina Cà del Facco, 6, 26010 Salvirola (CR).
Indirizzo pubblico del sito: https://matteopardinihub.github.io/matrimonio-nm-7k2q/

## Chi sono io
Principiante assoluto. Spiegami ogni concetto la prima volta che compare, come un
professore. Dopo ogni step dimmi cosa hai fatto, perché, e cosa cambierebbe
modificando le parti importanti. Ogni tanto lasciami scrivere io un pezzo piccolo.

## Stack (non cambiarlo senza chiedere)
- HTML5, CSS3, JavaScript vanilla. NIENTE framework, NIENTE build tool, NIENTE npm.
- Nessuna libreria esterna senza mia approvazione. Font in auto-hosting nella
  cartella fonts/ (woff2, sottoinsieme latino), niente Google Fonts:
  Cormorant Garamond 400/500 per i titoli (+ 400 corsivo per le descrizioni del programma),
  Montserrat 300/400 per i testi.
- Python solo per eventuali script di supporto, mai dentro il sito.

## Struttura file
index.html, css/style.css, js/main.js, img/ (immagini WebP), fonts/ (woff2 + licenze OFL),
strumenti/ (pagine di supporto, non fanno parte del sito: es. og-image.html per l'anteprima),
CLAUDE.md, .gitignore

## Sezioni della pagina (in questo ordine)
1. Copertina (nomi, data, luogo, pulsante verso RSVP)
2. Conto alla rovescia (verso l'11 settembre 2027)
3. Dove e quando (cerimonia e ricevimento nello stesso posto, mappa, parcheggio)
4. RSVP (per ora segnaposto)
5. Programma della giornata
6. Dove dormire (camere dell'agriturismo + alternative vicine)
7. FAQ (dress code, bambini, accompagnatori, parcheggio, orario di arrivo)
8. La nostra storia
9. Lista nozze
10. Foto degli ospiti (caricamento su Google Drive: fase finale)
NON inserire: meteo, trasporti, cosa vedere in zona, hashtag, contatti per emergenze.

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
  Unica eccezione: img/og-image.jpg (1200x630, anteprima WhatsApp/Open Graph) è in JPG
  perché WhatsApp non legge bene il WebP. Si rigenera da strumenti/og-image.html.
- Codice commentato in italiano, semplice e leggibile da un principiante.
- Niente codice "furbo": meglio 10 righe chiare di 3 criptiche.

## Privacy e sicurezza (obbligatorio)
- Mai nel repository: dati personali degli invitati, IBAN, numeri di telefono privati,
  chiavi API, password. Il sito sarà pubblico.
- L'IBAN non va scritto in chiaro nel sito.
- RSVP e allergie sono dati personali (le allergie sono dati sulla salute): servono
  informativa breve e accesso ai risultati solo a noi due.
- Nessun tracciamento o analytics senza mia approvazione.

## Modo di lavorare
- Un passo alla volta; aspetta la mia conferma prima del successivo.
- Commit Git a ogni step funzionante, con messaggio chiaro in italiano.
- Prima di cambiare più file, dimmi quali e perché.
- Se un'idea è complessa, proponimi la versione più semplice prima.
- Quando qualcosa si rompe, aiutami a capire la causa invece di dare solo la soluzione.