import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyAneKLHU21vf_1dUOBIB8ucd7pqY-RKEEs",
  authDomain: "home-crown.firebaseapp.com",
  projectId: "home-crown",
  storageBucket: "home-crown.firebasestorage.app",
  messagingSenderId: "708169076177",
  appId: "1:708169076177:web:60d282225600c2b9bfa4f0"
};
const adminEmail = "admin@home-crown.web.app";
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const loginView = document.querySelector("#loginView");
const loginForm = document.querySelector("#loginForm");
const loginStatus = document.querySelector("#loginStatus");
const loginButton = document.querySelector("#loginButton");
const sampleBookings = [
  { name: "Amara O.", service: "Knotless braids", date: "Dec 12, 2026", location: "Joyang-dong", price: "₩90,000", status: "Confirmed" },
  { name: "Chioma N.", service: "Cornrows", date: "Dec 13, 2026", location: "Cheongho-dong", price: "₩60,000", status: "Pending" },
  { name: "Zara K.", service: "Loc retwist", date: "Dec 14, 2026", location: "Gyo-dong", price: "₩75,000", status: "Confirmed" },
  { name: "Nia B.", service: "Two-strand twists", date: "Dec 16, 2026", location: "Joyang-dong", price: "₩70,000", status: "Pending" },
  { name: "Adaeze E.", service: "Box braids", date: "Dec 08, 2026", location: "Cheonghak-dong", price: "₩95,000", status: "Completed" }
];

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[char]));

function showLogin(message = "") {
  document.body.classList.remove("admin-open");
  loginView.hidden = false;
  loginStatus.textContent = message;
}

function renderBookings() {
  const search = document.querySelector("#bookingSearch").value.trim().toLowerCase();
  const filter = document.querySelector("#statusFilter").value;
  const rows = sampleBookings.filter((booking) => {
    const matchesText = [booking.name, booking.service, booking.location].join(" ").toLowerCase().includes(search);
    return matchesText && (filter === "all" || booking.status === filter);
  });
  document.querySelector("#bookingRows").innerHTML = rows.length ? rows.map((booking) => `
    <tr>
      <td>${escapeHtml(booking.name)}</td>
      <td>${escapeHtml(booking.service)}</td>
      <td>${escapeHtml(booking.date)}</td>
      <td>${escapeHtml(booking.location)}</td>
      <td>${escapeHtml(booking.price)}</td>
      <td><select class="status-select" data-booking-name="${escapeHtml(booking.name)}" aria-label="Update status for ${escapeHtml(booking.name)}">
        ${["Pending", "Confirmed", "Completed"].map((status) => `<option${status === booking.status ? " selected" : ""}>${status}</option>`).join("")}
      </select></td>
    </tr>`).join("") : '<tr><td colspan="6">No bookings match your search.</td></tr>';
  document.querySelector("#metricBookings").textContent = "38";
}

function showDashboard() {
  loginView.hidden = true;
  loginStatus.textContent = "";
  document.body.classList.add("admin-open");
  document.querySelector("#adminDate").textContent = new Intl.DateTimeFormat("en", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date());
  renderBookings();
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const fields = new FormData(loginForm);
  const username = String(fields.get("username")).trim();
  const password = String(fields.get("password"));
  loginStatus.textContent = "";

  if (username !== "admin") {
    loginStatus.textContent = "Use the admin username.";
    return;
  }

  loginButton.disabled = true;
  try {
    await signInWithEmailAndPassword(auth, adminEmail, password);
  } catch (error) {
    console.error("Firebase admin sign-in failed.", error);
    if (error.code === "auth/operation-not-allowed") {
      loginStatus.textContent = "Email/Password sign-in is not enabled for this Firebase project yet. Follow the setup steps in the README.";
    } else if (error.code === "auth/too-many-requests") {
      loginStatus.textContent = "Too many sign-in attempts. Please wait before trying again.";
    } else if (["auth/invalid-credential", "auth/user-not-found", "auth/wrong-password"].includes(error.code)) {
      loginStatus.textContent = "The admin username or password is incorrect.";
    } else {
      loginStatus.textContent = "Sign-in failed. Check Firebase setup and try again.";
    }
  } finally {
    loginButton.disabled = false;
  }
});

onAuthStateChanged(auth, (user) => {
  if (!user) {
    showLogin();
    return;
  }
  if (user.email !== adminEmail) {
    signOut(auth).then(
      () => showLogin("This account is not authorized for the Home Crown admin dashboard."),
      (error) => {
        console.error("Could not sign out an unauthorized account.", error);
        showLogin("This account is not authorized. Close this page and try again.");
      }
    );
    return;
  }
  showDashboard();
});

document.querySelector("#signOutButton").addEventListener("click", async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Firebase admin sign-out failed.", error);
    loginStatus.textContent = "Sign-out failed. Please close this browser tab.";
  }
});

document.querySelector("#bookingSearch").addEventListener("input", renderBookings);
document.querySelector("#statusFilter").addEventListener("change", renderBookings);
document.querySelector("#bookingRows").addEventListener("change", (event) => {
  const booking = sampleBookings.find((item) => item.name === event.target.dataset.bookingName);
  if (!booking || !["Pending", "Confirmed", "Completed"].includes(event.target.value)) return;
  booking.status = event.target.value;
  renderBookings();
});
document.querySelector("#exportBookings").addEventListener("click", () => {
  const rows = [
    ["Name", "Style", "Date", "Location", "Price estimate", "Status"],
    ...sampleBookings.map((booking) => [booking.name, booking.service, booking.date, booking.location, booking.price, booking.status])
  ];
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  link.download = "home-crown-sample-bookings.csv";
  link.click();
  URL.revokeObjectURL(link.href);
});
