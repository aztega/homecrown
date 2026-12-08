const BUSINESS_WHATSAPP_NUMBERS = [
  { number: "821026042212", label: "+82 10-2604-2212" },
  { number: "821020393180", label: "+82 10-2039-3180" },
];
const sampleBookings = [
  {
    name: "Amara O.",
    service: "Knotless braids",
    date: "Dec 12, 2026",
    location: "Joyang-dong",
    price: "₩90,000",
    status: "Confirmed",
  },
  {
    name: "Chioma N.",
    service: "Cornrows",
    date: "Dec 13, 2026",
    location: "Cheongho-dong",
    price: "₩60,000",
    status: "Pending",
  },
  {
    name: "Zara K.",
    service: "Loc retwist",
    date: "Dec 14, 2026",
    location: "Gyo-dong",
    price: "₩75,000",
    status: "Confirmed",
  },
  {
    name: "Nia B.",
    service: "Two-strand twists",
    date: "Dec 16, 2026",
    location: "Joyang-dong",
    price: "₩70,000",
    status: "Pending",
  },
  {
    name: "Adaeze E.",
    service: "Box braids",
    date: "Dec 08, 2026",
    location: "Cheonghak-dong",
    price: "₩95,000",
    status: "Completed",
  },
];
const storageKey = "homecrown-bookings";
let bookings = [];
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
  bookings = Array.isArray(saved) ? saved : [];
} catch (error) {
  console.warn("Could not read saved booking requests.", error);
  bookings = [];
}
const allBookings = () => [
  ...bookings.map((item, index) => ({
    ...item,
    source: "New request",
    key: `new-${index}`,
  })),
  ...sampleBookings.map((item, index) => ({
    ...item,
    source: "Sample",
    key: `sample-${index}`,
  })),
];
const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
function renderBookings() {
  const search = (
    document.querySelector("#bookingSearch")?.value || ""
  ).toLowerCase();
  const filter = document.querySelector("#statusFilter")?.value || "all";
  const rows = allBookings().filter((booking) => {
    const matchesText = [booking.name, booking.service, booking.location]
      .join(" ")
      .toLowerCase()
      .includes(search);
    return matchesText && (filter === "all" || booking.status === filter);
  });
  document.querySelector("#bookingRows").innerHTML = rows.length
    ? rows
        .map((booking) => {
          const status = ["Pending", "Confirmed", "Completed"].includes(
            booking.status,
          )
            ? booking.status
            : "Pending";
          const statusClass = status.toLowerCase();
          return `<tr><td>${escapeHtml(booking.name)}</td><td>${escapeHtml(booking.service)}</td><td>${escapeHtml(booking.date)}</td><td>${escapeHtml(booking.location)}</td><td>${escapeHtml(booking.price)}</td><td>${booking.source === "New request" ? `<select class="status-select" data-status-index="${Number(booking.key.slice(4))}" aria-label="Update status for ${escapeHtml(booking.name)}"><option${status === "Pending" ? " selected" : ""}>Pending</option><option${status === "Confirmed" ? " selected" : ""}>Confirmed</option><option${status === "Completed" ? " selected" : ""}>Completed</option></select>` : `<span class="status ${statusClass}">${status}</span>`}</td></tr>`;
        })
        .join("")
    : '<tr><td colspan="6">No bookings match your search.</td></tr>';
  document.querySelector("#metricBookings").textContent = String(
    38 + bookings.length,
  );
}
document.querySelectorAll("[data-admin]").forEach((button) =>
  button.addEventListener("click", () => {
    document.body.classList.toggle("admin-open");
    if (document.body.classList.contains("admin-open")) {
      renderBookings();
      document.querySelector("#adminDate").textContent =
        new Intl.DateTimeFormat("en", {
          weekday: "short",
          month: "short",
          day: "numeric",
          year: "numeric",
        }).format(new Date());
      window.scrollTo(0, 0);
    } else {
      window.scrollTo(0, 0);
    }
  }),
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
document
  .querySelector("#bookingSearch")
  .addEventListener("input", renderBookings);
document
  .querySelector("#statusFilter")
  .addEventListener("change", renderBookings);
document.querySelector("#bookingRows").addEventListener("change", (event) => {
  const index = Number(event.target.dataset.statusIndex);
  if (!Number.isInteger(index) || !bookings[index]) return;
  bookings[index].status = event.target.value;
  localStorage.setItem(storageKey, JSON.stringify(bookings));
  renderBookings();
});
document.querySelector("#exportBookings").addEventListener("click", () => {
  const rows = [
    [
      "Name",
      "WhatsApp",
      "Style",
      "Preferred date",
      "Location",
      "Price estimate",
      "Status",
    ],
    ...bookings.map((booking) => [
      booking.name,
      booking.phone,
      booking.service,
      booking.date,
      booking.location,
      booking.price,
      booking.status,
    ]),
  ];
  const csv = rows
    .map((row) =>
      row
        .map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`)
        .join(","),
    )
    .join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  link.download = "home-crown-bookings.csv";
  link.click();
  URL.revokeObjectURL(link.href);
});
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
    document.querySelector("#bookingSuccess").textContent =
      "We couldn't save your request on this device. Please message us on TikTok @homecrown to arrange your visit.";
    document.querySelector("#bookingSuccess").classList.add("show");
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
  success.innerHTML = `Thanks, ${escapeHtml(newBooking.name)}! PLEASE FOLLOW THE BELOW INSTRUCTIONS TO FINALIZE YOUR BOOKING. THANK YOU
        <div class="deposit-payment-demo">
          <strong>Demo payment instructions</strong>
          <p class="deposit-demo-warning">This is a dummy account for demonstration only. Do not transfer real money.</p>
          <p>${depositDisplay}</p>
          <div class="deposit-account"><span>Bank</span><strong>KB Bank</strong><span>Account name</span><strong>HomeCrown</strong><span>Account number</span><code>01888378934334</code></div>
          <p>TO FINALIZE YOUR BOOKING, confirm the final price and official payment details with Home Crown, pay the 50% deposit before your appointment, then attach the transfer screenshot in WhatsApp.</p>
        </div>
        <p>Choose a WhatsApp number to share your request and, after payment, ATTACH THE PAYMENT SCREENSHOT:</p>
        <span class="whatsapp-options">${whatsappLinks}</span>`;
  success.classList.add("show");
  renderBookings();
});
const dateInput = document.querySelector("#preferredDate");
dateInput.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
  .toISOString()
  .slice(0, 10);
