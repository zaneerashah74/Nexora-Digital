"use strict";
const SERVICES = [
  { category: "Hair Couture", items: [
    { name: "Signature Cut & Finish", detail: "Consultation, wash, cut, blow-dry", price: 45 },
    { name: "Balayage / Highlights", detail: "Hand-painted colour + toner", price: 120 },
    { name: "Keratin Smooth Treatment", detail: "Frizz control, up to 3 months", price: 150 },
    { name: "Luxury Blowout", detail: "Wash, style, shine finish", price: 35 }
  ]},
  { category: "Skin & Glow", items: [
    { name: "24k Gold Facial", detail: "60 min radiance ritual", price: 80 },
    { name: "HydraGlow Facial", detail: "Deep hydration + LED", price: 95 },
    { name: "Bridal Makeup", detail: "Trial + wedding-day artistry", price: 200 },
    { name: "Party Makeup", detail: "Soft glam, lashes included", price: 65 }
  ]},
  { category: "Hands, Feet & Rituals", items: [
    { name: "Spa Manicure", detail: "Soak, shape, polish", price: 30 },
    { name: "Spa Pedicure", detail: "Scrub, massage, polish", price: 40 },
    { name: "Bridal Package (Demo)", detail: "Hair, makeup, facial, mani-pedi", price: 320 },
    { name: "Head Massage Ritual", detail: "30 min aromatherapy", price: 25 }
  ]}
];

const grid = document.getElementById("serviceGrid");
const select = document.getElementById("serviceSelect");
SERVICES.forEach(function (cat) {
  const card = document.createElement("article");
  card.className = "service-cat";
  let html = "<h3>" + cat.category + "</h3>";
  cat.items.forEach(function (item) {
    html += '<div class="service"><span>' + item.name + "<small>" + item.detail + '</small></span><span class="dots"></span><span class="price">$' + item.price + "</span></div>";
    const opt = document.createElement("option");
    opt.value = item.name + " ($" + item.price + ")";
    opt.textContent = item.name + " — $" + item.price;
    select.appendChild(opt);
  });
  card.innerHTML = html;
  grid.appendChild(card);
});

// Mobile nav
const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("nav");
toggle.addEventListener("click", function () {
  const open = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
});
nav.addEventListener("click", function (e) {
  if (e.target.tagName === "A") { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
});

// FAQ accordion
document.querySelectorAll(".faq-item button").forEach(function (btn) {
  btn.addEventListener("click", function () {
    const body = btn.nextElementSibling;
    const open = btn.getAttribute("aria-expanded") === "true";
    document.querySelectorAll(".faq-item button").forEach(function (b) {
      b.setAttribute("aria-expanded", "false");
      b.nextElementSibling.hidden = true;
      b.querySelector("span").textContent = "+";
    });
    if (!open) {
      btn.setAttribute("aria-expanded", "true");
      body.hidden = false;
      btn.querySelector("span").textContent = "−";
    }
  });
});

// Scroll reveal
const io = new IntersectionObserver(function (entries) {
  entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); } });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

// Booking
const form = document.getElementById("bookingForm");
const errorBox = document.getElementById("formError");
const confirmation = document.getElementById("confirmation");
const savedBox = document.getElementById("savedBookings");
const dateInput = document.getElementById("dateInput");
const today = new Date(); today.setHours(0, 0, 0, 0);
dateInput.min = today.toISOString().slice(0, 10);
const KEY = "maison-lumiere-demo-bookings";

function loadBookings() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; }
}
function renderSaved() {
  const list = loadBookings();
  if (!list.length) { savedBox.innerHTML = ""; return; }
  let html = '<div class="saved"><strong>Your demo bookings (this browser only):</strong><ul>';
  list.forEach(function (b, i) {
    html += "<li>" + b.service + " · " + b.date + " at " + b.time + " · " + b.name +
      '<button type="button" data-cancel="' + i + '">Cancel</button></li>';
  });
  savedBox.innerHTML = html + "</ul></div>";
  savedBox.querySelectorAll("[data-cancel]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const arr = loadBookings();
      arr.splice(Number(btn.getAttribute("data-cancel")), 1);
      localStorage.setItem(KEY, JSON.stringify(arr));
      renderSaved();
    });
  });
}
renderSaved();

form.addEventListener("submit", function (e) {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  const problems = [];
  if (!data.name || data.name.trim().length < 2) problems.push("please enter your name");
  if (!data.phone || data.phone.replace(/\D/g, "").length < 7) problems.push("please enter a valid phone number");
  if (!data.service) problems.push("please select a service");
  if (!data.date) problems.push("please choose a date");
  else if (new Date(data.date + "T00:00:00") < today) problems.push("date cannot be in the past");
  else if (new Date(data.date + "T00:00:00").getDay() === 1) problems.push("the demo salon is closed on Mondays — pick another day");
  if (!data.time) problems.push("please choose a time");
  if (problems.length) {
    errorBox.textContent = "Almost there: " + problems.join("; ") + ".";
    confirmation.hidden = true;
    return;
  }
  errorBox.textContent = "";
  const booking = { name: data.name.trim(), phone: data.phone.trim(), service: data.service, stylist: data.stylist, date: data.date, time: data.time, notes: (data.notes || "").trim(), createdAt: new Date().toISOString() };
  const arr = loadBookings(); arr.push(booking);
  localStorage.setItem(KEY, JSON.stringify(arr));
  const niceDate = new Date(data.date + "T00:00:00").toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  confirmation.innerHTML = "<h3>✓ Demo booking confirmed</h3><p><strong>" + booking.name + "</strong>, your <strong>" + booking.service +
    "</strong> with <strong>" + booking.stylist + "</strong> is pencilled in for <strong>" + niceDate + " at " + booking.time +
    "</strong>.</p><p>This is a fictional demo — no real appointment was made and nothing was sent. Your booking is saved in this browser only.</p>";
  confirmation.hidden = false;
  renderSaved();
  form.reset();
});
