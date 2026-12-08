// ==========================================================
// busta.js: la busta d'apertura (Step 10, passo 3c).
//
// Al clic sul sigillo parte UNA sequenza (timeline GSAP) di 1 secondo:
//   1. il sigillo svanisce;
//   2. la falda si apre in 3D;
//   3. la busta si ingrandisce verso la zona scura dell'interno
//      (zoom) finché lo scuro riempie lo schermo;
//   4. la busta svanisce e il sito "arriva" (da un po' più grande a normale);
//   5. il cielo di sfondo si avvicina appena, per tutta la durata.
//
// Sicurezza: se GSAP non c'è, si entra nel sito senza animazione.
// "Salta" ed Esc portano SUBITO allo stato finale, in qualunque momento.
// Con "riduci animazioni": niente zoom né 3D, solo una dissolvenza breve.
// ==========================================================


// ----------------------------------------------------------
// COSTANTI: cambia questi valori per regolare la sequenza.
// ----------------------------------------------------------

// Durata dell'intera sequenza, in secondi. Tutte le fasi qui sotto sono
// FRAZIONI di questa durata: cambiando solo questo numero, l'intera
// sequenza diventa più lenta o più veloce mantenendo le proporzioni.
const DURATA_TOTALE = 1;

// Le fasi: "inizio" e "fine" sono frazioni della durata totale
// (0 = all'istante del clic, 1 = alla fine della sequenza).
const FASI = {
  sigillo:     { inizio: 0.00, fine: 0.15 },   // il sigillo svanisce
  falda:       { inizio: 0.00, fine: 0.40 },   // la falda si apre in 3D
  zoom:        { inizio: 0.15, fine: 0.85 },   // la busta si ingrandisce verso l'interno
  dissolvenza: { inizio: 0.60, fine: 1.00 },   // la busta svanisce, il sito arriva
  cielo:       { inizio: 0.00, fine: 1.00 }    // il cielo si avvicina piano
};

// Gli "ease" (curve di accelerazione) di GSAP per ogni fase.
// "none" = velocità costante; ".in" = parte piano e accelera;
// ".out" = parte veloce e frena; ".inOut" = piano, veloce, piano.
const ANDAMENTI = {
  sigillo: "none",
  falda: "power1.inOut",
  zoom: "power2.in",
  dissolvenza: "power1.inOut",
  sito: "power2.out",
  cielo: "none"
};

const SCALA_CIELO_FINALE = 1.08;   // il cielo arriva al 108% della sua misura
const SCALA_SITO_INIZIALE = 1.06;  // il sito parte dal 106% e scende al 100%
const MARGINE_ZOOM = 1.05;         // zoom 5% più forte del minimo: nessun bordo di tasca in vista
const DURATA_RIDOTTA = 0.2;        // secondi della dissolvenza con "riduci animazioni"


// ----------------------------------------------------------
// LA BUSTA
// ----------------------------------------------------------
function avviaBusta() {
  // "Sono partito": il salvagente nella <head> non toglierà la busta
  window.__bustaPronta = true;

  const radice = document.documentElement;   // l'elemento <html>
  const overlay = document.getElementById("busta");
  const zoom = document.getElementById("busta-zoom");
  const interno = document.getElementById("busta-interno");
  const falda = document.getElementById("busta-falda");
  const sigillo = document.getElementById("busta-sigillo");
  const pulsanteApri = document.getElementById("busta-apri");
  const pulsanteSalta = document.getElementById("busta-salta");
  const sfondo = document.querySelector(".sfondo");
  const titolo = document.getElementById("titolo-principale");
  // Il contenuto del sito: i figli del body che la busta tiene nascosti
  const contenuti = Array.prototype.slice.call(
    document.querySelectorAll("body > header, body > main, body > footer")
  );

  // Se manca un pezzo dell'HTML, tolgo la busta: meglio il sito senza busta
  // che una busta che non si apre.
  if (!overlay || !zoom || !interno || !falda || !sigillo || !pulsanteApri || !pulsanteSalta) {
    radice.classList.remove("con-busta");
    return;
  }

  // Se il salvagente ha già tolto la busta (script arrivato troppo tardi),
  // non c'è niente da fare.
  if (!radice.classList.contains("con-busta")) {
    return;
  }

  // GSAP c'è? (vendor/gsap.min.js potrebbe non essersi caricato)
  const gsap = window.gsap;

  // DA RIMUOVERE nel 3e: modalità di prova (?debug-busta)
  const modoProva = new URLSearchParams(window.location.search).has("debug-busta");

  let timeline = null;     // la sequenza in corso (o null)
  let inCorso = false;     // true mentre la sequenza gira: altri clic ignorati
  let finito = false;      // true quando si è entrati nel sito
  let velocita = 1;        // DA RIMUOVERE nel 3e: rallentatore di prova


  // --- "riduci animazioni" è attivo? ---
  function movimentoRidotto() {
    return typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  // --- Da frazione a secondi ---
  function inizio(fase) {
    return FASI[fase].inizio * DURATA_TOTALE;
  }
  function durata(fase) {
    return (FASI[fase].fine - FASI[fase].inizio) * DURATA_TOTALE;
  }

  // --- Legge una misura della busta dalle variabili CSS (pixel dell'immagine) ---
  function misuraCSS(nome) {
    return parseFloat(getComputedStyle(overlay).getPropertyValue(nome));
  }


  // --- CALCOLO DELLO ZOOM ---
  // La zona scura dell'interno è l'apertura a "V" sopra la tasca.
  // Cerco il rettangolo più grande, con le stesse proporzioni dello schermo,
  // che sta tutto dentro la V (in alto tocca il bordo della busta, in basso
  // tocca i due lati della V). Poi calcolo di quanto ingrandire perché quel
  // rettangolo copra tutta la finestra.
  // Restituisce: scala, spostamento (x, y) e punto fisso dello zoom (origine).
  function calcolaZoom() {
    const finestraL = window.innerWidth;
    const finestraA = window.innerHeight;
    const rapportoFinestra = finestraL / finestraA;   // es. 0.46 telefono, 1.78 computer

    // Misure dell'immagine (in pixel dell'immagine 1170x785)
    const imgL = misuraCSS("--img-larghezza");
    const margine = misuraCSS("--sovrapposizione");   // il bordo della tasca sta 3 px sopra la falda
    const spallaSx = misuraCSS("--falda-spalla-sx") - margine;
    const spallaDx = misuraCSS("--falda-spalla-dx") - margine;
    const puntaX = misuraCSS("--punta-x");
    const puntaY = misuraCSS("--punta-y") - margine;

    // Dove sta la busta sullo schermo ADESSO (prima dello zoom)
    const rettInterno = interno.getBoundingClientRect();
    const rettZoom = zoom.getBoundingClientRect();
    const pixelPerUnita = rettInterno.width / imgL;   // pixel di schermo per pixel d'immagine

    // Pendenza dei due lati della V (quanto scendono per ogni pixel in orizzontale)
    const pendenzaSx = (puntaY - spallaSx) / puntaX;
    const pendenzaDx = (puntaY - spallaDx) / (imgL - puntaX);
    const pendenza = Math.max(pendenzaSx, pendenzaDx);   // il lato più ripido comanda

    // Altezza del rettangolo: più lo schermo è largo, più il rettangolo
    // deve essere basso per non uscire dalla V (formula della retta).
    let altezza = puntaY / (1 + pendenza * rapportoFinestra / 2);
    if (altezza * rapportoFinestra > imgL) {
      altezza = imgL / rapportoFinestra;   // mai più largo della busta
    }

    // Centro del rettangolo, in pixel di schermo
    const centroX = rettInterno.left + puntaX * pixelPerUnita;
    const centroY = rettInterno.top + (altezza / 2) * pixelPerUnita;
    const altezzaSchermo = altezza * pixelPerUnita;

    let scala = (finestraA / altezzaSchermo) * MARGINE_ZOOM;
    if (!isFinite(scala) || scala < 1) {
      // Misure CSS mancanti o strane: copro almeno tutto l'interno
      scala = Math.max(finestraL / rettInterno.width, finestraA / rettInterno.height) * MARGINE_ZOOM;
    }

    return {
      scala: scala,
      // Spostamento che porta il centro del rettangolo al centro dello schermo
      x: finestraL / 2 - centroX,
      y: finestraA / 2 - centroY,
      // ORIGINE dello zoom (transform-origin): il centro del rettangolo,
      // in pixel misurati dall'angolo in alto a sinistra di .busta-zoom.
      // È il punto che resta FERMO mentre tutto il resto si ingrandisce.
      origine: (centroX - rettZoom.left) + "px " + (centroY - rettZoom.top) + "px"
    };
  }


  // --- LA SEQUENZA COMPLETA (timeline GSAP) ---
  // Una timeline è come una partitura: ogni riga dice COSA si muove,
  // VERSO QUALE valore, per QUANTO tempo e A CHE SECONDO parte
  // (l'ultimo numero di ogni riga).
  function creaSequenza() {
    const z = calcolaZoom();
    const tl = gsap.timeline({ paused: true, onComplete: entraNelSito });

    // will-change solo durante l'animazione (lo tolgo alla fine)
    tl.set([zoom, falda, sfondo].concat(contenuti), { willChange: "transform" }, 0);
    tl.set(overlay, { willChange: "opacity" }, 0);

    // Punti fissi delle trasformazioni
    tl.set(falda, { transformOrigin: "50% 0%" }, 0);        // la cerniera in alto
    tl.set(zoom, { transformOrigin: z.origine }, 0);         // il centro della zona scura

    // 1. Il sigillo svanisce
    tl.to(sigillo, { opacity: 0, duration: durata("sigillo"), ease: ANDAMENTI.sigillo }, inizio("sigillo"));

    // 2. La falda si apre: rotationX positivo = la punta viene verso di noi
    tl.to(falda, { rotationX: 180, duration: durata("falda"), ease: ANDAMENTI.falda }, inizio("falda"));
    // A metà rotazione (falda "di taglio") passa sotto alla tasca: z-index 5 -> 2
    tl.set(falda, { zIndex: 2 }, inizio("falda") + durata("falda") / 2);

    // 3. Zoom verso la zona scura
    tl.to(zoom, {
      x: z.x,
      y: z.y,
      scale: z.scala,
      duration: durata("zoom"),
      ease: ANDAMENTI.zoom
    }, inizio("zoom"));

    // 4. Il sito diventa visibile e "arriva"; la busta svanisce
    tl.set(contenuti, {
      visibility: "visible",
      // Ogni pezzo del sito si rimpicciolisce verso il centro dello SCHERMO
      transformOrigin: function (indice, elemento) {
        const r = elemento.getBoundingClientRect();
        return (window.innerWidth / 2 - r.left) + "px " + (window.innerHeight / 2 - r.top) + "px";
      }
    }, inizio("dissolvenza"));
    tl.fromTo(contenuti,
      { scale: SCALA_SITO_INIZIALE },
      { scale: 1, duration: durata("dissolvenza"), ease: ANDAMENTI.sito, immediateRender: false },
      inizio("dissolvenza"));
    tl.to(overlay, { opacity: 0, duration: durata("dissolvenza"), ease: ANDAMENTI.dissolvenza }, inizio("dissolvenza"));

    // 5. Il cielo si avvicina piano, per tutta la durata
    tl.to(sfondo, { scale: SCALA_CIELO_FINALE, duration: durata("cielo"), ease: ANDAMENTI.cielo }, inizio("cielo"));

    return tl;
  }

  // --- La sequenza ridotta ("riduci animazioni"): solo una dissolvenza ---
  function creaSequenzaRidotta() {
    const tl = gsap.timeline({ paused: true, onComplete: entraNelSito });
    tl.set(contenuti, { visibility: "visible" }, 0);
    tl.to(overlay, { opacity: 0, duration: DURATA_RIDOTTA, ease: "none" }, 0);
    return tl;
  }


  // --- Clic sul sigillo ---
  function avviaSequenza() {
    if (inCorso || finito) {
      return;   // già partita: ignoro i clic in più
    }
    // Senza GSAP: si entra subito (l'invito deve funzionare sempre)
    if (!gsap) {
      entraNelSito();
      return;
    }
    inCorso = true;

    // Il sigillo non è più un comando. Il focus resta dentro la busta.
    pulsanteApri.disabled = true;
    overlay.focus();

    timeline = movimentoRidotto() ? creaSequenzaRidotta() : creaSequenza();
    timeline.timeScale(velocita);
    timeline.play();
  }


  // --- Entrare nel sito: lo stato finale ---
  // La chiamano: la fine della sequenza, "Salta", Esc, e il caso senza GSAP.
  function entraNelSito() {
    if (finito) {
      return;
    }
    finito = true;
    inCorso = false;

    if (timeline) {
      // Se la sequenza è a metà (Salta / Esc), la porto alla fine in un
      // colpo solo, senza richiamare questa funzione, poi la fermo.
      timeline.eventCallback("onComplete", null);
      timeline.progress(1);
      if (!modoProva) {
        timeline.kill();   // in prova la tengo, per poterla annullare con "Chiudi"
      }
    }

    radice.classList.remove("con-busta");

    if (gsap) {
      // Tolgo gli stili lasciati dall'animazione sul sito (era già a scala 1)
      gsap.set(contenuti, { clearProps: "transform,transformOrigin,visibility,willChange" });
      // Il cielo resta alla sua scala finale: tolgo solo will-change
      gsap.set(sfondo, { clearProps: "willChange" });
    }

    if (modoProva) {
      // DA RIMUOVERE nel 3e: in prova la busta resta nel DOM (nascosta),
      // così "Chiudi" può riportare tutto all'inizio.
      if (titolo) {
        titolo.focus();
      }
      return;
    }

    // La busta non serve più: tolgo i ruoli di dialogo e la elimino dal DOM
    document.removeEventListener("keydown", quandoPremiUnTasto);
    overlay.removeAttribute("role");
    overlay.removeAttribute("aria-modal");
    overlay.remove();

    // Il focus va al titolo del sito (lo screen reader parte da lì)
    if (titolo) {
      titolo.focus();
    }
  }


  // --- Tasto Esc = entra subito ---
  function quandoPremiUnTasto(evento) {
    if (evento.key === "Escape") {
      entraNelSito();
    }
  }

  pulsanteApri.addEventListener("click", avviaSequenza);
  pulsanteSalta.addEventListener("click", entraNelSito);
  document.addEventListener("keydown", quandoPremiUnTasto);

  // Il focus parte dal sigillo: con la tastiera basta premere Invio
  pulsanteApri.focus();


  // ========================================================
  // DA RIMUOVERE nel 3e: pannello di prova (?debug-busta).
  // "Apri" fa partire la sequenza, "Chiudi" riporta TUTTO all'inizio
  // (busta, falda, zoom, cielo, sito nascosto), il menu imposta la
  // velocità (timeScale: 0.25 = quattro volte più lenta).
  // ========================================================
  if (modoProva) {
    const pannello = document.createElement("div");
    pannello.className = "busta-debug";

    const provaApri = document.createElement("button");
    provaApri.type = "button";
    provaApri.textContent = "Apri";
    provaApri.addEventListener("click", avviaSequenza);

    const provaChiudi = document.createElement("button");
    provaChiudi.type = "button";
    provaChiudi.textContent = "Chiudi";
    provaChiudi.addEventListener("click", function () {
      if (timeline) {
        timeline.revert();   // GSAP rimette ogni stile com'era prima della sequenza
        timeline = null;
      }
      radice.classList.add("con-busta");
      inCorso = false;
      finito = false;
      pulsanteApri.disabled = false;
      pulsanteApri.focus();
    });

    const sceltaVelocita = document.createElement("select");
    sceltaVelocita.setAttribute("aria-label", "Velocità della sequenza");
    ["1", "0.25", "0.1"].forEach(function (valore) {
      const opzione = document.createElement("option");
      opzione.value = valore;
      opzione.textContent = "x" + valore;
      sceltaVelocita.appendChild(opzione);
    });
    sceltaVelocita.addEventListener("change", function () {
      velocita = parseFloat(sceltaVelocita.value);
      if (timeline) {
        timeline.timeScale(velocita);
      }
    });

    pannello.appendChild(provaApri);
    pannello.appendChild(provaChiudi);
    pannello.appendChild(sceltaVelocita);
    document.body.appendChild(pannello);
  }
  // ===== fine DA RIMUOVERE nel 3e =====
}

avviaBusta();
