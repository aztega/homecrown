const BUSINESS_WHATSAPP_NUMBERS = [
  { number: "821026042212", label: "+82 10-2604-2212" },
  { number: "821020393180", label: "+82 10-2039-3180" }
];
const storageKey = "homecrown-bookings";
let bookings = [];

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
  bookings = Array.isArray(saved) ? saved : [];
} catch (error) {
  console.warn("Could not read saved booking requests.", error);
}

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[char]));

document.querySelector("#menuToggle").addEventListener("click", (event) => {
  const nav = document.querySelector("#mainNav");
  const open = nav.classList.toggle("open");
  event.currentTarget.setAttribute("aria-expanded", String(open));
});

document.querySelectorAll("#mainNav a").forEach((link) => link.addEventListener("click", () => {
  document.querySelector("#mainNav").classList.remove("open");
  document.querySelector("#menuToggle").setAttribute("aria-expanded", "false");
}));

document.querySelector("#bookingForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;

  const fields = new FormData(form);
  const date = new Date(`${fields.get("date")}T12:00:00`);
  const newBooking = {
    name: fields.get("name").trim(),
    phone: fields.get("phone").trim(),
    service: fields.get("service"),
    date: new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(date),
    location: fields.get("location").trim(),
    price: fields.get("budget") === "₩70,000–100,000" ? "₩70,000–100,000" : fields.get("budget") === "₩50,000–70,000" ? "₩50,000–70,000" : "To confirm",
    details: fields.get("details").trim(),
    status: "Pending",
    createdAt: new Date().toISOString()
  };

  bookings.unshift(newBooking);
  try {
    localStorage.setItem(storageKey, JSON.stringify(bookings));
  } catch (error) {
    bookings.shift();
    console.error("Could not save this booking request in your browser.", error);
    const success = document.querySelector("#bookingSuccess");
    success.textContent = "We couldn't save your request on this device. Please message us on TikTok @homecrown to arrange your visit.";
    success.classList.add("show");
    return;
  }

  const message = `Hi Home Crown! I'd love to book ${newBooking.service} on ${newBooking.date}. My name is ${newBooking.name}, I'm in ${newBooking.location}. My WhatsApp number is ${newBooking.phone}.`;
  const success = document.querySelector("#bookingSuccess");
  const whatsappLinks = BUSINESS_WHATSAPP_NUMBERS.map(({ number, label }) => `<a href="https://wa.me/${number}?text=${encodeURIComponent(message)}" target="_blank" rel="noopener noreferrer">Chat with Home Crown · ${label} ↗</a>`).join("");
  success.innerHTML = `Thanks, ${escapeHtml(newBooking.name)}! Your request is saved on this device. Choose a WhatsApp number and tap Send to share it with us:<span class="whatsapp-options">${whatsappLinks}</span>`;
  success.classList.add("show");
});

const dateInput = document.querySelector("#preferredDate");
dateInput.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
