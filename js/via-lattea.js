// ==========================================================
// via-lattea.js: una fascia di Via Lattea, tenue, dietro alle stelle.
//
// Disegna nel <canvas id="via-lattea">, che sta SOTTO il canvas delle
// stelle (#cielo) e sotto tutti i contenuti (vedi css/style.css).
//
// È uno strato STATICO: si disegna una volta all'avvio e di nuovo solo
// quando la finestra cambia misura. Nessuna animazione, nessun ciclo.
// Se lo script non parte, resta la sfumatura blu del CSS.
// Nessuna libreria: solo JavaScript del browser.
// ==========================================================


// ----------------------------------------------------------
// COSTANTI: cambia questi valori per regolare la Via Lattea.
// ----------------------------------------------------------

// Seme del generatore di numeri casuali. Stesso seme = stesso disegno,
// sempre. Cambialo (un numero intero qualsiasi) per un'altra Via Lattea.
const SEME = 20270911;

// Inclinazione della fascia in gradi (0 = orizzontale, numeri negativi =
// sale verso destra, positivi = scende verso destra).
const ANGOLO = -28;

// Centro della fascia, in frazioni dello schermo (0.5 = metà esatta).
// Leggermente fuori centro: sembra più naturale.
const CENTRO_X = 0.56;
const CENTRO_Y = 0.42;

// Larghezza della fascia, in percentuale del lato minore dello schermo.
const LARGHEZZA_FASCIA = 45;

// Intensità generale, da 0 (invisibile) a 1 (piena).
// Moltiplica TUTTE le opacità: è la "manopola" principale.
const INTENSITA = 0.6;

// Quantità degli elementi: dipendono dalla superficie dello schermo.
// Su uno schermo grande come AREA_RIFERIMENTO (o più) uso il massimo,
// su schermi più piccoli proporzionalmente meno, ma mai meno del minimo.
const AREA_RIFERIMENTO = 1920 * 1080;   // un monitor Full HD
const ALONI_MIN = 25;                   // aloni luminosi
const ALONI_MAX = 40;
const NUBI_MIN = 6;                     // nubi di polvere scure
const NUBI_MAX = 12;
const MICROSTELLE_MIN = 400;            // puntini minuscoli
const MICROSTELLE_MAX = 900;

// Prestazioni.
const VL_RISOLUZIONE_MAX = 1.5;         // mai più di 1.5 pixel reali per pixel CSS
const VL_RIDIMENSIONA_ATTESA = 200;     // millisecondi di pausa prima di ridisegnare

// Colori, come "rosso, verde, blu".
// ECCEZIONE MOTIVATA alla regola "colori solo dalle variabili CSS"
// (la stessa di js/stelle.js): il canvas disegna con JavaScript e non legge
// le variabili CSS; inoltre sono colori "naturali" del cielo, non colori
// dell'interfaccia. Il colore delle nubi è il blu notte #0B1530 del sito.
const COLORI_FREDDI = [
  "169, 199, 234",   // azzurro (come l'azzurro chiaro del sito)
  "150, 165, 230",   // azzurro-viola
  "175, 160, 220"    // lilla tenue
];
const COLORE_CALDO = "235, 210, 180";   // tono caldo, solo vicino al centro
const COLORE_NUBI = "11, 21, 48";       // blu notte #0B1530
const COLORE_MICROSTELLE = "235, 240, 255";


// ----------------------------------------------------------
// GENERATORE DI NUMERI CASUALI CON SEME ("mulberry32")
// Math.random() dà numeri sempre diversi; questo generatore, partendo
// dallo stesso seme, dà SEMPRE la stessa sequenza di numeri.
// Le operazioni dentro sono "rimescolamenti" di bit: non serve capirle
// riga per riga, basta sapere che ogni chiamata restituisce un numero
// tra 0 e 1 che sembra casuale.
// ----------------------------------------------------------
function creaGeneratore(seme) {
  let stato = seme;
  return function () {
    stato = (stato + 0x6D2B79F5) | 0;
    let t = stato;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t = t ^ (t + Math.imul(t ^ (t >>> 7), t | 61));
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}


// ----------------------------------------------------------
// LA VIA LATTEA
// Tutto dentro una funzione, per non mescolare le variabili con gli altri script.
// ----------------------------------------------------------
function avviaViaLattea() {

  // --- Controllo che il browser sappia disegnare su un canvas ---
  const canvas = document.getElementById("via-lattea");
  if (!canvas || !canvas.getContext) {
    return;   // niente canvas: resta la sfumatura del CSS, nessun errore
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }

  // --- Funzioni di aiuto che usano il generatore con seme ---
  let casuale = creaGeneratore(SEME);

  // Un numero "casuale" tra min e max
  function tra(min, max) {
    return min + casuale() * (max - min);
  }

  // Un numero con distribuzione gaussiana ("a campana"): quasi sempre
  // vicino a 0, raramente lontano. Metodo di Box-Muller.
  // Lo limito tra -3 e 3 per non avere elementi troppo lontani.
  function gaussiana() {
    const u = 1 - casuale();   // evito lo 0 (il logaritmo di 0 non esiste)
    const v = casuale();
    const g = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    return Math.max(-3, Math.min(3, g));
  }

  // Quanti elementi disegnare, in base alla superficie
  function quantita(minimo, massimo, area) {
    const frazione = Math.min(1, area / AREA_RIFERIMENTO);
    return Math.round(minimo + frazione * (massimo - minimo));
  }

  // Disegna una macchia sfumata (gradiente radiale) allungata lungo la fascia.
  // allungamento 2 = larga il doppio lungo la fascia rispetto all'altezza.
  function macchia(x, y, raggio, allungamento, rgb, opacita) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(allungamento, 1);
    const sfumatura = ctx.createRadialGradient(0, 0, 0, 0, 0, raggio);
    sfumatura.addColorStop(0, "rgba(" + rgb + ", " + opacita + ")");
    sfumatura.addColorStop(0.5, "rgba(" + rgb + ", " + (opacita * 0.4) + ")");
    sfumatura.addColorStop(1, "rgba(" + rgb + ", 0)");
    ctx.fillStyle = sfumatura;
    ctx.fillRect(-raggio, -raggio, raggio * 2, raggio * 2);
    ctx.restore();
  }


  // --- Il disegno completo ---
  function disegna() {
    // 0) Misure e risoluzione
    const rapporto = Math.min(window.devicePixelRatio || 1, VL_RISOLUZIONE_MAX);
    const larghezza = canvas.clientWidth;
    const altezza = canvas.clientHeight;
    canvas.width = Math.round(larghezza * rapporto);    // cambiare la misura cancella il canvas
    canvas.height = Math.round(altezza * rapporto);
    ctx.setTransform(rapporto, 0, 0, rapporto, 0, 0);    // da qui disegno in pixel CSS

    const area = larghezza * altezza;
    const fascia = Math.min(larghezza, altezza) * LARGHEZZA_FASCIA / 100;  // larghezza in pixel
    // Lunghezza: la diagonale dello schermo, così la fascia lo attraversa tutto
    const lunghezza = Math.sqrt(larghezza * larghezza + altezza * altezza) * 1.1;

    // Riparto SEMPRE dallo stesso seme: disegno identico a ogni ridimensionamento
    casuale = creaGeneratore(SEME);

    // 1) Sistema di coordinate: sposto l'origine al centro della fascia
    //    e la ruoto di ANGOLO. Da qui in poi l'asse x corre LUNGO la fascia
    //    e l'asse y la attraversa: y = 0 è la linea centrale.
    ctx.translate(larghezza * CENTRO_X, altezza * CENTRO_Y);
    ctx.rotate(ANGOLO * Math.PI / 180);

    // 2) Alone luminoso: le luci si SOMMANO ("lighter")
    //    Genero sempre il numero massimo di aloni (così la sequenza dei
    //    numeri casuali non cambia) ma ne disegno solo "numeroAloni".
    ctx.globalCompositeOperation = "lighter";
    const numeroAloni = quantita(ALONI_MIN, ALONI_MAX, area);
    for (let i = 0; i < ALONI_MAX; i++) {
      const x = tra(-0.5, 0.5) * lunghezza;               // lungo la fascia
      const y = gaussiana() * 0.18 * fascia;              // di lato: quasi sempre vicino al centro
      const raggio = tra(0.3, 0.7) * fascia;
      const allungamento = tra(1.4, 2.4);
      // Tono caldo solo vicino al centro dello schermo: più sono lontano, meno è probabile
      const distanzaDalCentro = Math.abs(x) / (lunghezza / 2);       // da 0 a 1
      const probabilitaCaldo = Math.max(0, 0.4 - distanzaDalCentro);
      const caldo = casuale() < probabilitaCaldo;
      const colore = caldo ? COLORE_CALDO : COLORI_FREDDI[Math.floor(casuale() * COLORI_FREDDI.length)];
      const opacita = tra(0.04, 0.08) * INTENSITA;
      if (i < numeroAloni) {
        macchia(x, y, raggio, allungamento, colore, opacita);
      }
    }

    // 3) Nubi di polvere: macchie scure del colore dello sfondo, che COPRONO
    //    (source-over, il modo normale) e creano zone scure dentro la fascia.
    ctx.globalCompositeOperation = "source-over";
    const numeroNubi = quantita(NUBI_MIN, NUBI_MAX, area);
    for (let i = 0; i < NUBI_MAX; i++) {
      const x = tra(-0.4, 0.4) * lunghezza;
      const y = gaussiana() * 0.1 * fascia;               // vicine alla linea centrale
      const raggio = tra(0.1, 0.25) * fascia;
      const allungamento = tra(2, 3.5);                   // lunghe e sottili, come "corsie" scure
      const opacita = tra(0.1, 0.25) * INTENSITA;
      if (i < numeroNubi) {
        macchia(x, y, raggio, allungamento, COLORE_NUBI, opacita);
      }
    }

    // 4) Micro-stelle: tanti puntini, fitti al centro e radi ai bordi
    const numeroMicro = quantita(MICROSTELLE_MIN, MICROSTELLE_MAX, area);
    ctx.fillStyle = "rgb(" + COLORE_MICROSTELLE + ")";
    for (let i = 0; i < MICROSTELLE_MAX; i++) {
      const x = tra(-0.5, 0.5) * lunghezza;
      const y = gaussiana() * 0.2 * fascia;
      const raggio = tra(0.3, 0.6);
      const opacita = tra(0.1, 0.5) * INTENSITA;
      if (i < numeroMicro) {
        ctx.globalAlpha = opacita;
        ctx.beginPath();
        ctx.arc(x, y, raggio, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Rimetto tutto come prima
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }


  // --- Ridisegno solo quando la finestra cambia misura (con "debounce") ---
  let attesaRidimensiona = null;
  window.addEventListener("resize", function () {
    clearTimeout(attesaRidimensiona);
    attesaRidimensiona = setTimeout(disegna, VL_RIDIMENSIONA_ATTESA);
  });

  // --- Partenza: un solo disegno ---
  disegna();
}

avviaViaLattea();
