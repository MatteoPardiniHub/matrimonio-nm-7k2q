// ==========================================================
// busta.js: la busta d'apertura (Step 10, passo 3b: apertura con
// transizioni CSS; nel 3c i tempi li gestirà una timeline GSAP).
//
// Cosa fa:
// - segnala allo script di sicurezza (nella <head>) che è partito;
// - mette il focus sul pulsante del sigillo;
// - clic (o Invio) sul sigillo: apre la busta (classe "is-aperta" sulla
//   scena); quando la lettera è uscita mostra "Entra nel sito";
//   con "riduci animazioni" invece entra subito nel sito;
// - "Salta" e tasto Esc: entrano subito nel sito, in qualunque momento.
// ==========================================================

// Tempo massimo di attesa della fine dell'apertura (millisecondi).
// Le transizioni CSS durano 0.7 s di ritardo + 0.8 s della lettera = 1.5 s:
// se l'evento "transitionend" non arriva, dopo questo tempo andiamo avanti
// lo stesso. Se allunghi i tempi in css/style.css, allunga anche questo.
const BUSTA_ATTESA_MASSIMA = 2500;

function avviaBusta() {
  // "Sono partito": il salvagente nella <head> non toglierà la busta
  window.__bustaPronta = true;

  const radice = document.documentElement;   // l'elemento <html>
  const scena = document.getElementById("busta-scena");
  const lettera = document.querySelector(".busta__lettera");
  const pulsanteApri = document.getElementById("busta-apri");
  const pulsanteEntra = document.getElementById("busta-entra");
  const pulsanteSalta = document.getElementById("busta-salta");
  const inizioContenuti = document.getElementById("copertina");

  // Se manca un pezzo dell'HTML, tolgo la busta: meglio il sito senza busta
  // che una busta che non si apre.
  if (!scena || !lettera || !pulsanteApri || !pulsanteEntra || !pulsanteSalta) {
    radice.classList.remove("con-busta");
    return;
  }

  // Se il salvagente ha già tolto la busta (script arrivato troppo tardi),
  // non c'è niente da fare.
  if (!radice.classList.contains("con-busta")) {
    return;
  }

  let aperturaIniziata = false;     // per non aprire due volte
  let attesaFine = null;            // il timeout di sicurezza
  let attesaMovimento = null;       // il timeout che toglie will-change

  // --- Entrare nel sito: toglie la busta e porta il focus alla copertina ---
  function chiudiBusta() {
    if (!radice.classList.contains("con-busta")) {
      return;   // già chiusa
    }
    radice.classList.remove("con-busta");
    document.removeEventListener("keydown", quandoPremiUnTasto);
    clearTimeout(attesaFine);
    if (inizioContenuti) {
      inizioContenuti.focus();
    }
  }

  // --- "riduci animazioni" è attivo? ---
  function movimentoRidotto() {
    return typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  // --- will-change solo durante il movimento ---
  // Aggiunge la classe "is-in-movimento" e la toglie quando le transizioni
  // sono certamente finite.
  function segnaMovimento() {
    scena.classList.add("is-in-movimento");
    clearTimeout(attesaMovimento);
    attesaMovimento = setTimeout(function () {
      scena.classList.remove("is-in-movimento");
    }, BUSTA_ATTESA_MASSIMA + 500);
  }

  // --- Fine dell'apertura: compare "Entra nel sito" e riceve il focus ---
  function aperturaFinita() {
    if (!radice.classList.contains("con-busta") || !pulsanteEntra.hidden) {
      return;   // busta già chiusa, oppure pulsante già mostrato
    }
    clearTimeout(attesaFine);
    lettera.removeEventListener("transitionend", quandoFinisceUnaTransizione);
    scena.classList.remove("is-in-movimento");
    pulsanteEntra.hidden = false;
    pulsanteEntra.focus();
  }

  // transitionend arriva per OGNI proprietà che finisce di cambiare:
  // mi interessa solo il transform della lettera stessa.
  function quandoFinisceUnaTransizione(evento) {
    if (evento.target === lettera && evento.propertyName === "transform") {
      aperturaFinita();
    }
  }

  // --- Clic sul sigillo ---
  function apriBusta() {
    if (movimentoRidotto()) {
      chiudiBusta();   // come nel 3a: si entra subito, nessuna animazione
      return;
    }
    if (aperturaIniziata) {
      return;
    }
    aperturaIniziata = true;

    // Il sigillo non è più un comando. Togliendolo, il focus resterebbe
    // "nel vuoto": lo appoggio sul dialogo finché compare "Entra nel sito".
    pulsanteApri.disabled = true;
    const dialogo = document.getElementById("busta");
    if (dialogo) {
      dialogo.focus();
    }

    lettera.addEventListener("transitionend", quandoFinisceUnaTransizione);
    attesaFine = setTimeout(aperturaFinita, BUSTA_ATTESA_MASSIMA);

    segnaMovimento();
    scena.classList.add("is-aperta");
  }

  // --- Tasto Esc = entra subito ---
  function quandoPremiUnTasto(evento) {
    if (evento.key === "Escape") {
      chiudiBusta();
    }
  }

  pulsanteApri.addEventListener("click", apriBusta);
  pulsanteEntra.addEventListener("click", chiudiBusta);
  pulsanteSalta.addEventListener("click", chiudiBusta);
  document.addEventListener("keydown", quandoPremiUnTasto);

  // Il focus parte dal sigillo: con la tastiera basta premere Invio
  pulsanteApri.focus();


  // ========================================================
  // DA RIMUOVERE nel 3e: pulsanti di prova "Apri" e "Chiudi".
  // Compaiono solo se l'indirizzo contiene ?debug-busta.
  // Aggiungono / tolgono "is-aperta" senza entrare nel sito,
  // per rivedere l'animazione senza ricaricare la pagina.
  // ========================================================
  const parametri = new URLSearchParams(window.location.search);
  if (parametri.has("debug-busta")) {
    const pannello = document.createElement("div");
    pannello.className = "busta-debug";

    const provaApri = document.createElement("button");
    provaApri.type = "button";
    provaApri.textContent = "Apri";
    provaApri.addEventListener("click", function () {
      segnaMovimento();
      scena.classList.add("is-aperta");
    });

    const provaChiudi = document.createElement("button");
    provaChiudi.type = "button";
    provaChiudi.textContent = "Chiudi";
    provaChiudi.addEventListener("click", function () {
      segnaMovimento();
      scena.classList.remove("is-aperta");
      // Rimetto tutto come all'inizio, così si può riaprire dal sigillo
      aperturaIniziata = false;
      pulsanteApri.disabled = false;
      pulsanteEntra.hidden = true;
      clearTimeout(attesaFine);
    });

    pannello.appendChild(provaApri);
    pannello.appendChild(provaChiudi);
    document.getElementById("busta").appendChild(pannello);
  }
  // ===== fine DA RIMUOVERE nel 3e =====
}

avviaBusta();
