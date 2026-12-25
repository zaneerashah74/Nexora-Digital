"use strict";
const IMG = "https://images.unsplash.com/photo-";
const Q = "?w=800&q=80&auto=format&fit=crop";
const DEPARTMENTS = [
  { name: "General Medicine", icon: "🩺", desc: "Everyday health, check-ups and ongoing care coordination (demo)." },
  { name: "Cardiology", icon: "❤️", desc: "Heart-health screening and consultation workflows (demo)." },
  { name: "Pediatrics", icon: "🧸", desc: "Child health visits and vaccination scheduling (demo)." },
  { name: "Dermatology", icon: "✨", desc: "Skin consultations and treatment planning (demo)." },
  { name: "Dental", icon: "🦷", desc: "Dental check-ups, cleaning and cosmetic enquiries (demo)." },
  { name: "Physiotherapy", icon: "🏃", desc: "Rehabilitation and mobility sessions (demo)." }
];
const DOCTORS = [
  { name: "Dr. Amara Sheikh", dept: "General Medicine", bio: "Fictional demo doctor profile — family medicine focus.", img: IMG + "1594824476967-48c8b964273f" + Q },
  { name: "Dr. Daniel Osei", dept: "Cardiology", bio: "Fictional demo doctor profile — preventive cardiology focus.", img: IMG + "1622253692010-333f2da6031d" + Q },
  { name: "Dr. Priya Nair", dept: "Pediatrics", bio: "Fictional demo doctor profile — child health focus.", img: IMG + "1550831107-1553da8c8464" + Q },
  { name: "Dr. Elena Rossi", dept: "Dermatology", bio: "Fictional demo doctor profile — skin health focus.", img: IMG + "1582750433449-648ed127bb54" + Q },
  { name: "Dr. Omar Farouk", dept: "Dental", bio: "Fictional demo doctor profile — general dentistry focus.", img: IMG + "1576091160550-2173dba999ef" + Q },
  { name: "Dr. Grace Liu", dept: "Physiotherapy", bio: "Fictional demo doctor profile — rehabilitation focus.", img: IMG + "1579684385127-1ef15d508118" + Q }
];
const ALL_SLOTS = ["09:00", "09:40", "10:20", "11:00", "11:40", "13:00", "13:40", "14:20", "15:00", "16:00", "17:00", "18:00"];

// Render departments + doctors
const deptGrid = document.getElementById("deptGrid");
deptGrid.innerHTML = DEPARTMENTS.map(function (d) {
  return '<article class="dept"><div class="icon" aria-hidden="true">' + d.icon + "</div><h3>" + d.name + "</h3><p>" + d.desc +
    '</p><button data-dept="' + d.name + '">Book in ' + d.name + " →</button></article>";
}).join("");

const doctorGrid = document.getElementById("doctorGrid");
doctorGrid.innerHTML = DOCTORS.map(function (d) {
  return '<article class="doctor"><img src="' + d.img + '" alt="' + d.name + ' (fictional demo doctor photo)" loading="lazy" decoding="async" referrerpolicy="no-referrer">' +
    '<div class="doctor-body"><h3>' + d.name + '</h3><p class="spec">' + d.dept + "</p><p>" + d.bio +
    '</p><button data-doctor="' + d.name + '" data-dept="' + d.dept + '">Book with ' + d.name.split(" ")[1] + "</button></div></article>";
}).join("");

// Booking form wiring
const deptSelect = document.getElementById("deptSelect");
const doctorSelect = document.getElementById("doctorSelect");
const dateInput = document.getElementById("apptDate");
const slotGrid = document.getElementById("slotGrid");
let selectedSlot = "";
const today = new Date(); today.setHours(0, 0, 0, 0);
dateInput.min = today.toISOString().slice(0, 10);

DEPARTMENTS.forEach(function (d) {
  const opt = document.createElement("option");
  opt.value = d.name; opt.textContent = d.name;
  deptSelect.appendChild(opt);
});

function refreshDoctors() {
  const dept = deptSelect.value;
  doctorSelect.innerHTML = "";
  if (!dept) {
    doctorSelect.innerHTML = "<option value=''>Select department first…</option>";
    return;
  }
  doctorSelect.innerHTML = "<option value=''>Select doctor…</option>";
  DOCTORS.filter(function (d) { return d.dept === dept; }).forEach(function (d) {
    const opt = document.createElement("option");
    opt.value = d.name; opt.textContent = d.name;
    doctorSelect.appendChild(opt);
  });
}

// Deterministic pseudo-availability so the demo feels real but stable per doctor+date
function slotTaken(doctor, date, slot) {
  const s = doctor + "|" + date + "|" + slot;
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h % 4 === 0;
}

function refreshSlots() {
  selectedSlot = "";
  const doctor = doctorSelect.value;
  const date = dateInput.value;
  if (!doctor || !date) {
    slotGrid.innerHTML = '<p class="note">Choose a doctor and date to see demo slots.</p>';
    return;
  }
  if (new Date(date + "T00:00:00") < today) {
    slotGrid.innerHTML = '<p class="note">That date is in the past — please pick a future date.</p>';
    return;
  }
  slotGrid.innerHTML = ALL_SLOTS.map(function (slot) {
    const taken = slotTaken(doctor, date, slot);
    return '<button type="button" class="slot" data-slot="' + slot + '"' + (taken ? " disabled aria-label='" + slot + " unavailable (demo)'" : "") + ">" + slot + "</button>";
  }).join("");
  slotGrid.querySelectorAll(".slot:not(:disabled)").forEach(function (btn) {
    btn.addEventListener("click", function () {
      slotGrid.querySelectorAll(".slot").forEach(function (b) { b.classList.remove("selected"); b.setAttribute("aria-pressed", "false"); });
      btn.classList.add("selected");
      btn.setAttribute("aria-pressed", "true");
      selectedSlot = btn.getAttribute("data-slot");
    });
  });
}

deptSelect.addEventListener("change", function () { refreshDoctors(); refreshSlots(); });
doctorSelect.addEventListener("change", refreshSlots);
dateInput.addEventListener("change", refreshSlots);

// Deep-link buttons from department / doctor cards
function preselect(dept, doctor) {
  deptSelect.value = dept;
  refreshDoctors();
  if (doctor) doctorSelect.value = doctor;
  refreshSlots();
  document.getElementById("appointment").scrollIntoView({ behavior: "smooth" });
}
deptGrid.querySelectorAll("[data-dept]").forEach(function (btn) {
  btn.addEventListener("click", function () { preselect(btn.getAttribute("data-dept"), ""); });
});
doctorGrid.querySelectorAll("[data-doctor]").forEach(function (btn) {
  btn.addEventListener("click", function () { preselect(btn.getAttribute("data-dept"), btn.getAttribute("data-doctor")); });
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
}, { threshold: 0.1 });
document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

// Submit + localStorage
const form = document.getElementById("apptForm");
const errorBox = document.getElementById("apptError");
const confirmation = document.getElementById("apptConfirmation");
const savedBox = document.getElementById("savedAppointments");
const KEY = "novacare-demo-appointments";

function loadAppts() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; }
}
function renderSaved() {
  const list = loadAppts();
  if (!list.length) { savedBox.innerHTML = ""; return; }
  let html = '<div class="saved"><strong>Your demo appointments (this browser only):</strong><ul>';
  list.forEach(function (a, i) {
    html += "<li>" + a.doctor + " (" + a.department + ") · " + a.date + " at " + a.time + " · " + a.name +
      '<button type="button" data-cancel="' + i + '">Cancel</button></li>';
  });
  savedBox.innerHTML = html + "</ul></div>";
  savedBox.querySelectorAll("[data-cancel]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const arr = loadAppts();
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
  if (!data.name || data.name.trim().length < 2) problems.push("please enter the patient name");
  if (!data.phone || data.phone.replace(/\D/g, "").length < 7) problems.push("please enter a valid phone number");
  if (!data.department) problems.push("please select a department");
  if (!data.doctor) problems.push("please select a doctor");
  if (!data.date) problems.push("please choose a date");
  else if (new Date(data.date + "T00:00:00") < today) problems.push("date cannot be in the past");
  if (!selectedSlot) problems.push("please pick an available time slot");
  if (problems.length) {
    errorBox.textContent = "Almost there: " + problems.join("; ") + ".";
    confirmation.hidden = true;
    return;
  }
  errorBox.textContent = "";
  const appt = { name: data.name.trim(), phone: data.phone.trim(), department: data.department, doctor: data.doctor, date: data.date, time: selectedSlot, reason: (data.reason || "").trim(), createdAt: new Date().toISOString() };
  const arr = loadAppts(); arr.push(appt);
  localStorage.setItem(KEY, JSON.stringify(arr));
  const niceDate = new Date(data.date + "T00:00:00").toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  confirmation.innerHTML = "<h3>✓ Demo appointment confirmed</h3><p><strong>" + appt.name + "</strong> with <strong>" + appt.doctor +
    "</strong> (" + appt.department + ") on <strong>" + niceDate + " at " + appt.time + "</strong>.</p>" +
    "<p>Fictional demo only — no real appointment was made, nothing was sent, and this is not medical advice. Saved in this browser only.</p>";
  confirmation.hidden = false;
  renderSaved();
  form.reset();
  refreshDoctors();
  slotGrid.innerHTML = '<p class="note">Choose a doctor and date to see demo slots.</p>';
  selectedSlot = "";
});
