// main.js: il comportamento interattivo del sito.


// ==========================================================
// CONTO ALLA ROVESCIA
// ==========================================================

// La data e l'ora del matrimonio.
// "+02:00" è il fuso orario: l'Italia a settembre è in ora legale,
// cioè 2 ore avanti rispetto all'orario universale (UTC).
// Così le 17:00 sono le 17:00 italiane, ovunque si trovi chi guarda il sito.
const DATA_MATRIMONIO = new Date("2027-09-11T17:00:00+02:00");

// Quanti millisecondi ci sono in un secondo, un minuto, un'ora, un giorno.
// (Il computer misura il tempo in millisecondi: 1 secondo = 1000 millisecondi.)
const MS_SECONDO = 1000;
const MS_MINUTO = 60 * MS_SECONDO;
const MS_ORA = 60 * MS_MINUTO;
const MS_GIORNO = 24 * MS_ORA;

// Cerco nella pagina gli elementi da aggiornare, usando il loro id.
const elementoGiorni = document.getElementById("giorni");
const elementoOre = document.getElementById("ore");
const elementoMinuti = document.getElementById("minuti");
const elementoSecondi = document.getElementById("secondi");
const elementoConto = document.getElementById("conto");
const elementoMessaggio = document.getElementById("messaggio-data-passata");


// Trasforma un numero in testo con almeno 2 cifre: 7 diventa "07".
function dueCifre(numero) {
  if (numero < 10) {
    return "0" + numero;
  }
  return String(numero);
}


// Calcola il tempo mancante e lo scrive nei riquadri.
function aggiornaContoAllaRovescia() {
  const adesso = new Date();

  // Sottraendo due date si ottengono i millisecondi di differenza.
  const msMancanti = DATA_MATRIMONIO - adesso;

  // Se la data è passata: niente numeri negativi, mostro il messaggio e mi fermo.
  if (msMancanti <= 0) {
    elementoConto.hidden = true;        // nasconde i riquadri
    elementoMessaggio.hidden = false;   // mostra il messaggio
    clearInterval(timer);               // ferma l'aggiornamento ogni secondo
    return;
  }

  // Divido il tempo mancante in giorni, ore, minuti e secondi.
  // Math.floor arrotonda per difetto (2,9 diventa 2).
  // L'operatore % dà il RESTO della divisione: quello che avanza
  // dopo aver tolto i giorni interi, le ore intere, ecc.
  const giorni = Math.floor(msMancanti / MS_GIORNO);
  const ore = Math.floor((msMancanti % MS_GIORNO) / MS_ORA);
  const minuti = Math.floor((msMancanti % MS_ORA) / MS_MINUTO);
  const secondi = Math.floor((msMancanti % MS_MINUTO) / MS_SECONDO);

  // Scrivo i numeri nella pagina.
  elementoGiorni.textContent = giorni;
  elementoOre.textContent = dueCifre(ore);
  elementoMinuti.textContent = dueCifre(minuti);
  elementoSecondi.textContent = dueCifre(secondi);
}


// Ripeto il calcolo ogni 1000 millisecondi (1 secondo).
// setInterval restituisce un "numero di timer" che serve per fermarlo.
const timer = setInterval(aggiornaContoAllaRovescia, MS_SECONDO);

// Lo eseguo anche subito, una prima volta, così i numeri compaiono
// immediatamente invece di aspettare il primo secondo.
aggiornaContoAllaRovescia();


// ==========================================================
// DERIVA DEL CIELO: pausa quando la scheda non si vede
// Il movimento lo fa il CSS (.sfondo-deriva). Qui aggiungo solo la
// classe "in-pausa" a <html> quando la scheda è nascosta (un'altra
// scheda aperta, telefono bloccato) e la tolgo quando torna visibile:
// così la deriva non consuma batteria mentre nessuno la guarda.
// ==========================================================

const radicePagina = document.documentElement;   // l'elemento <html>

function aggiornaPausaDeriva() {
  // document.hidden è true quando la scheda non è visibile.
  // classList.toggle(nome, condizione): aggiunge la classe se la
  // condizione è vera, la toglie se è falsa.
  radicePagina.classList.toggle("in-pausa", document.hidden);
}

// "visibilitychange" scatta ogni volta che la scheda si nasconde o riappare
document.addEventListener("visibilitychange", aggiornaPausaDeriva);

// Una volta subito: la pagina potrebbe aprirsi già nascosta
aggiornaPausaDeriva();

// DA RIMUOVERE nel 3e (insieme a ?debug-busta): con ?debug-deriva
// nell'indirizzo la deriva diventa veloce (8 s), per vederla subito.
if (new URLSearchParams(window.location.search).has("debug-deriva")) {
  radicePagina.classList.add("deriva-veloce");
}
