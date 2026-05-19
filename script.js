const WHATSAPP_NUMBER = "5561995966029"; // Exemplo: "5511999999999", com DDI e DDD, sem espaços.

const state = {
  movie: localStorage.getItem("marugoflixMovie") || "The drama",
  seat: localStorage.getItem("marugoflixSeat") || "Sofá completo para dois",
  ticket: localStorage.getItem("marugoflixTicket") || "Inteira - 2 mil beijos"
};

document.addEventListener("DOMContentLoaded", () => {
  initMovieSelection();
  initSeatSelection();
  initCheckout();
});

function initMovieSelection() {
  const movieGrid = document.querySelector("#movieGrid");
  if (!movieGrid) return;

  const cards = [...movieGrid.querySelectorAll(".movie-card")];
  selectByData(cards, "movie", state.movie);

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      cards.forEach((item) => item.classList.remove("selected"));
      card.classList.add("selected");
      localStorage.setItem("marugoflixMovie", card.dataset.movie);
    });
  });

  document.querySelector("#continueMovie")?.addEventListener("click", () => {
    const selected = movieGrid.querySelector(".movie-card.selected");
    localStorage.setItem("marugoflixMovie", selected?.dataset.movie || state.movie);
  });
}

function initSeatSelection() {
  const seatOptions = document.querySelector("#seatOptions");
  const confirmSeat = document.querySelector("#confirmSeat");
  if (!seatOptions || !confirmSeat) return;

  const seats = [...seatOptions.querySelectorAll(".seat-choice")];
  selectByData(seats, "seat", state.seat);

  seats.forEach((seat) => {
    seat.addEventListener("click", () => {
      seats.forEach((item) => item.classList.remove("selected"));
      seat.classList.add("selected");
    });
  });

  confirmSeat.addEventListener("click", () => {
    const selected = seatOptions.querySelector(".seat-choice.selected");
    localStorage.setItem("marugoflixSeat", selected?.dataset.seat || state.seat);
    window.location.href = "confirmacao.html";
  });
}

function initCheckout() {
  const ticketOptions = document.querySelector("#ticketOptions");
  const sendButton = document.querySelector("#sendWhatsapp");
  if (!ticketOptions || !sendButton) return;

  const ticketButtons = [...ticketOptions.querySelectorAll(".option-card")];
  selectByData(ticketButtons, "ticket", state.ticket);

  ticketButtons.forEach((button) => {
    button.addEventListener("click", () => {
      ticketButtons.forEach((item) => item.classList.remove("selected"));
      button.classList.add("selected");
      localStorage.setItem("marugoflixTicket", button.dataset.ticket);
      updateSummary();
    });
  });

  document.querySelectorAll(".snack").forEach((snack) => {
    snack.addEventListener("change", updateSummary);
  });

  updateSummary();

  sendButton.addEventListener("click", () => {
    const message = buildWhatsappMessage();
    const phone = WHATSAPP_NUMBER.trim();
    const url = phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;

    window.open(url, "_blank", "noopener,noreferrer");
  });
}

function selectByData(elements, dataKey, value) {
  const fallback = elements[0];
  const selected = elements.find((element) => element.dataset[dataKey] === value) || fallback;
  elements.forEach((element) => element.classList.toggle("selected", element === selected));
}

function getCheckoutData() {
  const movie = localStorage.getItem("marugoflixMovie") || state.movie;
  const seat = localStorage.getItem("marugoflixSeat") || state.seat;
  const selectedTicket = document.querySelector(".option-card.selected");
  const ticket = selectedTicket?.dataset.ticket || localStorage.getItem("marugoflixTicket") || state.ticket;
  const snacks = [...document.querySelectorAll(".snack:checked")].map((item) => item.value);
  const note = document.querySelector("#message")?.value.trim() || "";

  return { movie, seat, ticket, snacks, note };
}

function updateSummary() {
  const { movie, seat, ticket, snacks } = getCheckoutData();
  setText("#summaryMovie", movie);
  setText("#summarySeat", seat);
  setText("#summaryTicket", ticket);
  setText("#summarySnacks", snacks.length ? snacks.join(", ") : "Sem snacks por enquanto");
}

function buildWhatsappMessage() {
  const { movie, seat, ticket, snacks, note } = getCheckoutData();
  const snackText = snacks.length ? snacks.join(", ") : "Sem snacks por enquanto";

  return [
    "Confirmação para a sessão exclusiva",
    "",
    `Filme: ${movie}`,
    `Lugar: ${seat}`,
    `Ingresso: ${ticket}`,
    `Combo: ${snackText}`,
    "",
    note,
    "",
    "Confirmado para nosso dia <3."
  ].filter(Boolean).join("\n");
}

function setText(selector, value) {
  const element = document.querySelector(selector);
  if (element) element.textContent = value;
}
