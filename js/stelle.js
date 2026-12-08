
// ==========================================================
// stelle.js: il cielo stellato animato, disegnato su un <canvas>.
//
// Il <canvas id="cielo"> sta sopra l'immagine di sfondo (.sfondo) e dietro
// a tutti i contenuti (vedi css/style.css). È uno strato LEGGERO: poche
// stelle che scintillano e qualche stella cadente.
// Se questo script non parte, resta comunque l'immagine del cielo:
// il sito funziona lo stesso ("miglioramento progressivo").
// Nessuna libreria: solo JavaScript del browser.
// ==========================================================


// ----------------------------------------------------------
// COSTANTI: cambia questi valori per regolare il cielo.
// ----------------------------------------------------------

// Quante stelle: una ogni AREA_PER_STELLA pixel quadrati di schermo,
// ma mai meno di STELLE_MIN né più di STELLE_MAX.
const STELLE_MIN = 120;
const STELLE_MAX = 300;
const AREA_PER_STELLA = 3500;

// Quota di stelle davvero disegnate (0.4 = 40%, cioè il 60% in meno).
// Le stelle principali ora sono nell'immagine di sfondo: il canvas
// aggiunge solo un leggero scintillio sopra.
const QUOTA_STELLE_DISEGNATE = 0.4;

// Dimensioni. Il raggio è in pixel.
// ESPONENTE_DIMENSIONI: più è alto, più stelle piccole e meno stelle grandi.
// (1 = tutte le dimensioni ugualmente probabili; 3 = cielo "naturale")
const ESPONENTE_DIMENSIONI = 3;
const RAGGIO_MIN = 0.35;
const RAGGIO_MAX = 1.6;

// Alone morbido attorno alle stelle più grandi.
// MOSTRA_ALONE = false: spento, perché le stelle grandi con i raggi
// sono già nell'immagine. Metti true per riaccenderlo.
const MOSTRA_ALONE = false;
const SOGLIA_ALONE = 1.0;          // raggio minimo per avere l'alone
const ALONE_MOLTIPLICATORE = 7;    // l'alone è largo 7 volte il raggio della stella
const ALONE_OPACITA = 0.45;        // quanto è visibile l'alone (0 = invisibile, 1 = pieno)

// Scintillio.
const QUOTA_SCINTILLANTI = 0.3;    // 30% delle stelle scintilla in modo visibile
const SCINTILLIO_FORTE = 0.55;     // di quanto si abbassa la luce delle stelle scintillanti (0..1)
const SCINTILLIO_LIEVE = 0.08;     // le altre variano appena
const SCINTILLIO_VELOCITA_MIN = 0.6;  // velocità dell'oscillazione: più alto = più veloce
const SCINTILLIO_VELOCITA_MAX = 2.2;

// Strati di profondità. "peso" = quante stelle finiscono in quello strato,
// "scala" = quanto sono grandi, "parallasse" = quanto si spostano
// quando la pagina scorre (0.05 = 5 pixel ogni 100 pixel di scorrimento).
const STRATI = [
  { nome: "lontane", peso: 0.55, scala: 0.75, parallasse: 0.01 },
  { nome: "medie",   peso: 0.30, scala: 1.0,  parallasse: 0.025 },
  { nome: "vicine",  peso: 0.15, scala: 1.3,  parallasse: 0.05 }
];

// Colori delle stelle, come "rosso, verde, blu".
// ECCEZIONE MOTIVATA alla regola "colori solo dalle variabili CSS":
// il canvas disegna con JavaScript e non legge direttamente le variabili CSS;
// inoltre i toni caldi delle stelle non fanno parte della palette del sito.
// Sono colori "naturali" del cielo, scelti per accordarsi con le stelle
// dorate dell'immagine di sfondo: non sono colori dell'interfaccia.
const COLORI_STELLE = [
  { rgb: "255, 244, 226", peso: 0.55 },   // bianco caldo
  { rgb: "255, 214, 150", peso: 0.28 },   // oro chiaro
  { rgb: "240, 185, 110", peso: 0.12 },   // ambra
  { rgb: "215, 228, 255", peso: 0.05 }    // un pizzico di azzurro
];

// Stelle cadenti (tempi in secondi).
const CADENTE_ATTESA_INIZIALE = 3;    // mai prima di 3 secondi
const INTERVALLO_CADENTI_MIN = 3;     // tra la partenza di una stella cadente e la successiva:
const INTERVALLO_CADENTI_MAX = 8;     // un tempo casuale tra 3 e 8 secondi
const PROBABILITA_COPPIA = 0.15;      // 15% delle volte ne parte una seconda subito dopo...
const COPPIA_RITARDO_MIN = 0.5;       // ...dopo un tempo casuale
const COPPIA_RITARDO_MAX = 1;         //    tra 0.5 e 1 secondo
const MAX_CADENTI = 2;                // mai più di 2 stelle cadenti nello stesso momento
const CADENTE_DURATA = 1.0;           // quanto dura
const CADENTE_VELOCITA = 450;         // pixel al secondo
const CADENTE_LUNGHEZZA_SCIA = 110;   // pixel
const CADENTE_OPACITA = 0.65;         // luminosità massima (discreta)
const CADENTE_SPESSORE = 1.2;         // spessore della scia in pixel

// Prestazioni.
const DELTA_MAX = 0.1;                // massimo "salto" di tempo tra due fotogrammi (secondi)
const RISOLUZIONE_MAX = 2;            // mai più di 2 pixel reali per pixel CSS
const RIDIMENSIONA_ATTESA = 200;      // millisecondi di pausa prima di adattarsi alla finestra
const DEGRADO_FOTOGRAMMI = 60;        // quanti fotogrammi misurare all'inizio
const DEGRADO_SOGLIA_MS = 25;         // se in media sono più lenti di così, dimezzo le stelle


// ----------------------------------------------------------
// FUNZIONI DI AIUTO
// ----------------------------------------------------------

// Un numero casuale tra min e max.
function numeroCasuale(min, max) {
  return min + Math.random() * (max - min);
}

// Sceglie a caso un elemento di una lista, rispettando i "peso".
// Restituisce la sua posizione (indice) nella lista.
function scegliConPeso(lista) {
  let totale = 0;
  for (let i = 0; i < lista.length; i++) {
    totale = totale + lista[i].peso;
  }
  let estratto = Math.random() * totale;
  for (let i = 0; i < lista.length; i++) {
    estratto = estratto - lista[i].peso;
    if (estratto <= 0) {
      return i;
    }
  }
  return lista.length - 1;
}


// ----------------------------------------------------------
// IL CIELO
// Tutto il resto sta dentro questa funzione: così le sue variabili
// restano "private" e non si mescolano con quelle di main.js.
// ----------------------------------------------------------
function avviaCieloStellato() {

  // --- Controllo che il browser sappia disegnare su un canvas ---
  const canvas = document.getElementById("cielo");
  if (!canvas || !canvas.getContext) {
    return;   // niente canvas: resta la sfumatura del CSS, nessun errore
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }

  // --- Stato del cielo ---
  let larghezza = 0;          // dimensioni del canvas in pixel CSS
  let altezza = 0;
  let stelleAttive = 0;       // quante stelle disegno (dipende dalla superficie)
  let fattoreDegrado = 1;     // diventa 0.5 se il dispositivo è lento
  let movimentoRidotto = false;

  let idAnimazione = null;    // "numero" del prossimo fotogramma prenotato (serve per fermarlo)
  let ultimoIstante = null;   // istante del fotogramma precedente
  let tempo = 0;              // secondi di animazione trascorsi (si ferma se la scheda è nascosta)

  let stelleCadenti = [];     // le stelle cadenti in volo (al massimo MAX_CADENTI)
  let prossimaCadente = Math.max(
    CADENTE_ATTESA_INIZIALE,
    numeroCasuale(INTERVALLO_CADENTI_MIN, INTERVALLO_CADENTI_MAX)
  );
  let prossimaCoppia = null;  // quando parte la "compagna" di una coppia, oppure null
  let primaDellaCoppia = null; // la stella cadente a cui la compagna deve essere diversa

  // Per il degrado automatico
  let sommaIntervalli = 0;
  let fotogrammiMisurati = 0;
  let degradoControllato = false;


  // --- 1. Creo le stelle UNA SOLA VOLTA ---
  // Le posizioni x e y sono "normalizzate": numeri tra 0 e 1
  // (0 = bordo sinistro/alto, 1 = bordo destro/basso).
  // Ne creo sempre STELLE_MAX e poi ne disegno solo "stelleAttive".
  const stelle = [];
  for (let i = 0; i < STELLE_MAX; i++) {
    // Math.random() elevato a 3: quasi sempre un numero piccolo,
    // raramente vicino a 1. Così ho tante stelle piccole e poche grandi.
    const t = Math.pow(Math.random(), ESPONENTE_DIMENSIONI);
    const strato = scegliConPeso(STRATI);
    const colore = scegliConPeso(COLORI_STELLE);
    const scintilla = Math.random() < QUOTA_SCINTILLANTI;

    stelle.push({
      x: Math.random(),
      y: Math.random(),
      raggio: (RAGGIO_MIN + t * (RAGGIO_MAX - RAGGIO_MIN)) * STRATI[strato].scala,
      luminosita: 0.35 + 0.65 * t,          // le stelle grandi sono anche più luminose
      colore: colore,
      riempimento: "rgb(" + COLORI_STELLE[colore].rgb + ")",
      strato: strato,
      intensita: scintilla ? SCINTILLIO_FORTE : SCINTILLIO_LIEVE,
      fase: Math.random() * Math.PI * 2,    // ogni stella parte da un punto diverso dell'onda
      velocita: numeroCasuale(SCINTILLIO_VELOCITA_MIN, SCINTILLIO_VELOCITA_MAX)
    });
  }


  // --- 2. Disegno gli aloni UNA SOLA VOLTA, su piccoli canvas nascosti ("sprite") ---
  // A ogni fotogramma copierò questi disegni già pronti, invece di
  // ricalcolare ogni volta una sfumatura.
  const DIMENSIONE_SPRITE = 64;

  function creaSpriteAlone(rgb) {
    const sprite = document.createElement("canvas");
    sprite.width = DIMENSIONE_SPRITE;
    sprite.height = DIMENSIONE_SPRITE;
    const c = sprite.getContext("2d");
    if (!c) {
      return null;
    }
    const centro = DIMENSIONE_SPRITE / 2;
    const sfumatura = c.createRadialGradient(centro, centro, 0, centro, centro, centro);
    sfumatura.addColorStop(0, "rgba(" + rgb + ", 1)");
    sfumatura.addColorStop(0.2, "rgba(" + rgb + ", 0.35)");
    sfumatura.addColorStop(0.5, "rgba(" + rgb + ", 0.08)");
    sfumatura.addColorStop(1, "rgba(" + rgb + ", 0)");
    c.fillStyle = sfumatura;
    c.fillRect(0, 0, DIMENSIONE_SPRITE, DIMENSIONE_SPRITE);
    return sprite;
  }

  const spriteAloni = [];
  for (let i = 0; i < COLORI_STELLE.length; i++) {
    spriteAloni.push(creaSpriteAlone(COLORI_STELLE[i].rgb));
  }


  // --- 3. Adatto il canvas alla finestra ---
  function calcolaStelleAttive() {
    let numero = Math.round((larghezza * altezza) / AREA_PER_STELLA);
    if (numero < STELLE_MIN) {
      numero = STELLE_MIN;
    }
    if (numero > STELLE_MAX) {
      numero = STELLE_MAX;
    }
    stelleAttive = Math.round(numero * QUOTA_STELLE_DISEGNATE * fattoreDegrado);
  }

  function ridimensiona() {
    // Sugli schermi nitidi (Retina) 1 pixel CSS = 2 o 3 pixel reali.
    // Uso fino a 2 pixel reali: stelle nitide, ma senza appesantire troppo.
    const rapporto = Math.min(window.devicePixelRatio || 1, RISOLUZIONE_MAX);
    larghezza = canvas.clientWidth;
    altezza = canvas.clientHeight;
    canvas.width = Math.round(larghezza * rapporto);
    canvas.height = Math.round(altezza * rapporto);
    // Da qui in poi disegno in pixel CSS: il canvas moltiplica da solo per "rapporto".
    ctx.setTransform(rapporto, 0, 0, rapporto, 0, 0);
    calcolaStelleAttive();
  }


  // --- 4. Stelle cadenti ---

  // Crea una stella cadente. "x" (da 0 a 1), "gradi" e "versoDestra"
  // descrivono il punto di partenza, l'inclinazione e il verso.
  function costruisciStellaCadente(x, gradi, versoDestra) {
    const angolo = gradi * Math.PI / 180;                   // da gradi a radianti
    return {
      x: x * larghezza,
      y: numeroCasuale(0.05, 0.45) * altezza,               // parte nella metà alta
      gradi: gradi,                                         // lo conservo per la coppia
      versoDestra: versoDestra,
      dx: Math.cos(angolo) * (versoDestra ? 1 : -1),        // direzione orizzontale
      dy: Math.sin(angolo),                                 // direzione verticale (giù)
      eta: 0                                                // da quanti secondi è in volo
    };
  }

  // Una stella cadente qualsiasi: punto, angolo e verso casuali.
  function creaStellaCadente() {
    return costruisciStellaCadente(
      numeroCasuale(0.15, 0.85),
      numeroCasuale(20, 40),                                // inclinazione verso il basso
      Math.random() < 0.5
    );
  }

  // La "compagna" di una coppia: stesso verso (come uno sciame),
  // ma parte nell'altra metà dello schermo e con un angolo diverso.
  function creaCompagna(prima) {
    const posizionePrima = prima.x / larghezza;             // da pixel a 0..1
    let x;
    if (posizionePrima < 0.5) {
      x = numeroCasuale(0.5, 0.85);                         // la prima era a sinistra: io a destra
    } else {
      x = numeroCasuale(0.15, 0.5);                         // la prima era a destra: io a sinistra
    }
    let gradi;
    if (prima.gradi < 30) {
      gradi = numeroCasuale(32, 40);                        // la prima era poco inclinata: io di più
    } else {
      gradi = numeroCasuale(20, 28);                        // la prima era molto inclinata: io di meno
    }
    return costruisciStellaCadente(x, gradi, prima.versoDestra);
  }

  function aggiornaStelleCadenti(dt) {
    // Una nuova stella cadente, se è l'ora e c'è posto
    if (tempo >= prossimaCadente && stelleCadenti.length < MAX_CADENTI) {
      const nuova = creaStellaCadente();
      stelleCadenti.push(nuova);
      // L'intervallo si conta dalla partenza di questa stella
      prossimaCadente = tempo + numeroCasuale(INTERVALLO_CADENTI_MIN, INTERVALLO_CADENTI_MAX);
      // Ogni tanto prenoto una compagna (se non ce n'è già una in attesa)
      if (prossimaCoppia === null && Math.random() < PROBABILITA_COPPIA) {
        prossimaCoppia = tempo + numeroCasuale(COPPIA_RITARDO_MIN, COPPIA_RITARDO_MAX);
        primaDellaCoppia = nuova;
      }
    }

    // La compagna prenotata, se è l'ora e c'è posto
    if (prossimaCoppia !== null && tempo >= prossimaCoppia && stelleCadenti.length < MAX_CADENTI) {
      stelleCadenti.push(creaCompagna(primaDellaCoppia));
      prossimaCoppia = null;
      primaDellaCoppia = null;
    }

    // Faccio avanzare quelle in volo e tolgo quelle finite.
    // Scorro la lista al contrario: così togliere un elemento non salta il successivo.
    for (let i = stelleCadenti.length - 1; i >= 0; i--) {
      stelleCadenti[i].eta = stelleCadenti[i].eta + dt;
      if (stelleCadenti[i].eta >= CADENTE_DURATA) {
        stelleCadenti.splice(i, 1);                         // la tolgo dalla lista
      }
    }
  }

  function disegnaStellaCadente(c) {
    const avanzamento = c.eta / CADENTE_DURATA;              // da 0 a 1
    const testaX = c.x + c.dx * CADENTE_VELOCITA * c.eta;
    const testaY = c.y + c.dy * CADENTE_VELOCITA * c.eta;
    const lunghezza = CADENTE_LUNGHEZZA_SCIA * Math.min(1, avanzamento * 3); // la scia cresce all'inizio
    const codaX = testaX - c.dx * lunghezza;
    const codaY = testaY - c.dy * lunghezza;
    // Si accende e si spegne dolcemente (curva a "campana")
    const opacita = CADENTE_OPACITA * Math.sin(Math.PI * avanzamento);

    // Scia: dalla testa luminosa alla coda trasparente
    const scia = ctx.createLinearGradient(testaX, testaY, codaX, codaY);
    scia.addColorStop(0, "rgba(255, 255, 255, " + opacita + ")");
    scia.addColorStop(1, "rgba(255, 255, 255, 0)");

    ctx.strokeStyle = scia;
    ctx.lineWidth = CADENTE_SPESSORE;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(testaX, testaY);
    ctx.lineTo(codaX, codaY);
    ctx.stroke();
  }


  // --- 5. Disegno di un fotogramma ---
  // animato = true: scintillio, parallasse e stelle cadenti.
  // animato = false: fotogramma fermo (per "riduci animazioni").
  function disegnaCielo(animato) {
    ctx.clearRect(0, 0, larghezza, altezza);
    const scorrimento = animato ? window.scrollY : 0;

    for (let i = 0; i < stelleAttive; i++) {
      const s = stelle[i];

      // Da coordinate 0..1 a pixel
      const x = s.x * larghezza;
      let y = s.y * altezza - scorrimento * STRATI[s.strato].parallasse;
      // Se una stella esce dall'alto, rientra dal basso (e viceversa)
      y = ((y % altezza) + altezza) % altezza;

      // Scintillio: un'onda (seno) che abbassa un po' la luce e la rialza
      let luce = s.luminosita;
      if (animato) {
        const onda = 0.5 + 0.5 * Math.sin(tempo * s.velocita + s.fase);   // da 0 a 1
        luce = luce * (1 - s.intensita * onda);
      }

      // Alone (solo stelle grandi): copio lo sprite già pronto
      const sprite = spriteAloni[s.colore];
      if (MOSTRA_ALONE && s.raggio >= SOGLIA_ALONE && sprite) {
        const r = s.raggio * ALONE_MOLTIPLICATORE;
        ctx.globalAlpha = luce * ALONE_OPACITA;
        ctx.drawImage(sprite, x - r, y - r, r * 2, r * 2);
      }

      // Il punto luminoso della stella
      ctx.globalAlpha = luce;
      ctx.fillStyle = s.riempimento;
      ctx.beginPath();
      ctx.arc(x, y, s.raggio, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (animato) {
      for (let i = 0; i < stelleCadenti.length; i++) {
        disegnaStellaCadente(stelleCadenti[i]);
      }
    }
  }


  // --- 6. Degrado automatico: se il dispositivo fatica, dimezzo le stelle (una volta sola) ---
  function misuraPrestazioni(intervalloMs) {
    if (degradoControllato) {
      return;
    }
    // Ignoro le pause lunghe (es. ritorno sulla scheda): non sono lentezza del disegno
    if (intervalloMs > DELTA_MAX * 1000) {
      return;
    }
    sommaIntervalli = sommaIntervalli + intervalloMs;
    fotogrammiMisurati = fotogrammiMisurati + 1;
    if (fotogrammiMisurati >= DEGRADO_FOTOGRAMMI) {
      degradoControllato = true;
      if (sommaIntervalli / fotogrammiMisurati > DEGRADO_SOGLIA_MS) {
        fattoreDegrado = 0.5;
        calcolaStelleAttive();
      }
    }
  }


  // --- 7. Il ciclo di animazione ---
  // requestAnimationFrame chiede al browser: "chiama questa funzione
  // prima del prossimo aggiornamento dello schermo" (di solito 60 volte al secondo).
  function fotogramma(istante) {
    if (ultimoIstante !== null) {
      const intervalloMs = istante - ultimoIstante;
      misuraPrestazioni(intervalloMs);

      // Delta time: quanti secondi sono passati dal fotogramma precedente.
      // Lo limito, così dopo una pausa non c'è un salto improvviso.
      let dt = intervalloMs / 1000;
      if (dt > DELTA_MAX) {
        dt = DELTA_MAX;
      }
      tempo = tempo + dt;
      aggiornaStelleCadenti(dt);
    }
    ultimoIstante = istante;

    disegnaCielo(true);

    // Prenoto il fotogramma successivo e ne conservo il "numero"
    idAnimazione = requestAnimationFrame(fotogramma);
  }

  function avviaAnimazione() {
    if (idAnimazione !== null) {
      return;   // è già in corso: non ne avvio un secondo
    }
    ultimoIstante = null;   // il primo fotogramma non deve contare la pausa
    idAnimazione = requestAnimationFrame(fotogramma);
  }

  function fermaAnimazione() {
    if (idAnimazione !== null) {
      cancelAnimationFrame(idAnimazione);   // annullo il fotogramma prenotato
      idAnimazione = null;
    }
  }

  function disegnaStatico() {
    stelleCadenti = [];         // da fermo nessuna stella cadente
    prossimaCoppia = null;      // e nessuna compagna in attesa
    primaDellaCoppia = null;
    disegnaCielo(false);
  }

  // Decide se animare o restare fermi
  function applicaPreferenzaMovimento() {
    if (movimentoRidotto) {
      fermaAnimazione();
      disegnaStatico();
    } else if (!document.hidden) {
      avviaAnimazione();
    }
  }


  // --- 8. Eventi del browser ---

  // Ridimensionamento con "debounce": aspetto che la finestra smetta
  // di cambiare per RIDIMENSIONA_ATTESA millisecondi, poi mi adatto una volta sola.
  let attesaRidimensiona = null;
  window.addEventListener("resize", function () {
    clearTimeout(attesaRidimensiona);
    attesaRidimensiona = setTimeout(function () {
      ridimensiona();
      // Cambiare la dimensione cancella il canvas: se non sto animando, ridisegno
      if (idAnimazione === null) {
        disegnaStatico();
      }
    }, RIDIMENSIONA_ATTESA);
  });

  // Scheda nascosta: fermo tutto. Scheda di nuovo visibile: riparto.
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      fermaAnimazione();
    } else if (!movimentoRidotto) {
      avviaAnimazione();
    }
  });

  // Preferenza "riduci animazioni" del sistema, anche se cambia mentre la pagina è aperta
  if (typeof window.matchMedia === "function") {
    const preferenza = window.matchMedia("(prefers-reduced-motion: reduce)");
    movimentoRidotto = preferenza.matches;

    const quandoCambia = function (evento) {
      movimentoRidotto = evento.matches;
      applicaPreferenzaMovimento();
    };
    if (preferenza.addEventListener) {
      preferenza.addEventListener("change", quandoCambia);
    } else if (preferenza.addListener) {
      preferenza.addListener(quandoCambia);   // browser più vecchi (Safari < 14)
    }
  }


  // --- 9. Partenza ---
  ridimensiona();
  disegnaStatico();             // un primo cielo subito, anche prima dell'animazione
  applicaPreferenzaMovimento();
}

avviaCieloStellato();
