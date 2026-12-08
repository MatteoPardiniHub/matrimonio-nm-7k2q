// ==========================================================
// busta.js: la busta d'apertura (Step 10, passo 3a: busta FERMA).
//
// Cosa fa:
// - segnala allo script di sicurezza (nella <head>) che è partito;
// - mette il focus sul pulsante del sigillo;
// - clic sul sigillo, clic su "Salta" o tasto Esc: toglie la busta
//   (cioè la classe "con-busta" da <html>) e porta il focus alla copertina.
// Per ora NESSUNA animazione: arriverà nei passi 3b-3e.
// ==========================================================

function avviaBusta() {
  // "Sono partito": il salvagente nella <head> non toglierà la busta
  window.__bustaPronta = true;

  const radice = document.documentElement;   // l'elemento <html>
  const pulsanteApri = document.getElementById("busta-apri");
  const pulsanteSalta = document.getElementById("busta-salta");
  const inizioContenuti = document.getElementById("copertina");

  // Se manca un pezzo dell'HTML, tolgo la busta: meglio il sito senza busta
  // che una busta che non si apre.
  if (!pulsanteApri || !pulsanteSalta) {
    radice.classList.remove("con-busta");
    return;
  }

  // Se il salvagente ha già tolto la busta (script arrivato troppo tardi),
  // non c'è niente da fare.
  if (!radice.classList.contains("con-busta")) {
    return;
  }

  // Toglie la busta e porta il focus all'inizio dei contenuti
  function chiudiBusta() {
    if (!radice.classList.contains("con-busta")) {
      return;   // già chiusa
    }
    radice.classList.remove("con-busta");
    document.removeEventListener("keydown", quandoPremiUnTasto);
    if (inizioContenuti) {
      inizioContenuti.focus();
    }
  }

  // Tasto Esc = chiudi
  function quandoPremiUnTasto(evento) {
    if (evento.key === "Escape") {
      chiudiBusta();
    }
  }

  pulsanteApri.addEventListener("click", chiudiBusta);
  pulsanteSalta.addEventListener("click", chiudiBusta);
  document.addEventListener("keydown", quandoPremiUnTasto);

  // Il focus parte dal sigillo: con la tastiera basta premere Invio
  pulsanteApri.focus();
}

avviaBusta();
