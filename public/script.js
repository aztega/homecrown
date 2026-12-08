const BUSINESS_WHATSAPP_NUMBERS = [
  { number: "821026042212", label: "+82 10-2604-2212" },
  { number: "821020393180", label: "+82 10-2039-3180" },
];
const storageKey = "homecrown-bookings";
let bookings = [];

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
  bookings = Array.isArray(saved) ? saved : [];
} catch (error) {
  console.warn("Could not read saved booking requests.", error);
}

const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );

document.querySelector("#menuToggle").addEventListener("click", (event) => {
  const nav = document.querySelector("#mainNav");
  const open = nav.classList.toggle("open");
  event.currentTarget.setAttribute("aria-expanded", String(open));
});

document.querySelectorAll("#mainNav a").forEach((link) =>
  link.addEventListener("click", () => {
    document.querySelector("#mainNav").classList.remove("open");
    document
      .querySelector("#menuToggle")
      .setAttribute("aria-expanded", "false");
  }),
);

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
    date: new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date),
    location: fields.get("location").trim(),
    price:
      fields.get("budget") === "₩70,000–100,000"
        ? "₩70,000–100,000"
        : fields.get("budget") === "₩50,000–70,000"
          ? "₩50,000–70,000"
          : "To confirm",
    details: fields.get("details").trim(),
    status: "Pending",
    createdAt: new Date().toISOString(),
  };

  bookings.unshift(newBooking);
  try {
    localStorage.setItem(storageKey, JSON.stringify(bookings));
  } catch (error) {
    bookings.shift();
    console.error(
      "Could not save this booking request in your browser.",
      error,
    );
    const success = document.querySelector("#bookingSuccess");
    success.textContent =
      "We couldn't save your request on this device. Please message us on TikTok @homecrown to arrange your visit.";
    success.classList.add("show");
    return;
  }

  const budget = fields.get("budget");
  const depositAmount =
    budget === "₩50,000–70,000"
      ? 30000
      : budget === "₩70,000–100,000"
        ? 42500
        : null;
  const depositEstimate =
    depositAmount === null
      ? "Please confirm the 50% deposit amount with Home Crown on WhatsApp."
      : `Estimated 50% deposit: ₩${new Intl.NumberFormat("ko-KR").format(depositAmount)} (based on the midpoint of the selected budget; confirm the final amount on WhatsApp).`;
  const message = `Hi Home Crown! I'd love to book ${newBooking.service} on ${newBooking.date}. My name is ${newBooking.name}, I'm in ${newBooking.location}. My WhatsApp number is ${newBooking.phone}. ${depositEstimate} After confirming the final quote and making the transfer, I'll send a screenshot here.`;
  const success = document.querySelector("#bookingSuccess");
  const depositDisplay =
    depositAmount === null
      ? "Confirm the 50% deposit amount with Home Crown on WhatsApp."
      : `Estimated 50% deposit: ₩${new Intl.NumberFormat("ko-KR").format(depositAmount)}. This estimate uses the selected budget midpoint; confirm the final amount on WhatsApp.`;
  const whatsappLinks = BUSINESS_WHATSAPP_NUMBERS.map(
    ({ number, label }) =>
      `<a href="https://wa.me/${number}?text=${encodeURIComponent(message)}" target="_blank" rel="noopener noreferrer">WhatsApp · ${label} ↗</a>`,
  ).join("");
  success.innerHTML = `Thanks, ${escapeHtml(newBooking.name)}! PLEASE FOLLOW THE BELOW INSTRUCTIONS TO FINALIZE YOUR BOOKING.
    <div class="deposit-payment-demo">
      <strong>Demo payment instructions</strong>
      <p class="deposit-demo-warning">This is a dummy account for demonstration only. Do not transfer real money.</p>
      <p>${depositDisplay}</p>
      <div class="deposit-account"><span>Bank</span><strong>KB Bank</strong><span>Account name</span><strong>HomeCrown</strong><span>Account number</span><code>01888378934334</code></div>
      <p>TO FINALIZE YOUR BOOKING, confirm the final price and official payment details with Home Crown, pay the 50% deposit before your appointment, then ATTACH A PAYMENT SCREENSHOT in WhatsApp.</p>
    </div>
    <p>Choose a WhatsApp number to share your request and, after payment, its screenshot:</p>
    <span class="whatsapp-options">${whatsappLinks}</span>`;
  success.classList.add("show");
});

const dateInput = document.querySelector("#preferredDate");
dateInput.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
  .toISOString()
  .slice(0, 10);
