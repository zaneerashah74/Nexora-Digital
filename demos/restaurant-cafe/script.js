"use strict";
const IMG = "https://images.unsplash.com/photo-";
const Q = "?w=800&q=80&auto=format&fit=crop";
const MENU = [
  { id: 1, name: "Charred Burrata & Tomatoes", cat: "starters", desc: "Creamy burrata, heirloom tomatoes, basil oil, grilled sourdough.", price: 12, tag: "Vegetarian", img: IMG + "1546069901-ba9599a7e63c" + Q },
  { id: 2, name: "Ember Chicken Wings", cat: "starters", desc: "Smoked chilli glaze, garlic yoghurt, spring onion.", price: 11, tag: "Spicy", img: IMG + "1598103442097-8b74394b95c6" + Q },
  { id: 3, name: "Garden Grain Bowl", cat: "starters", desc: "Quinoa, roasted vegetables, greens, tahini-lemon dressing.", price: 13, tag: "Vegan", img: IMG + "1512621776951-a57141f2eefd" + Q },
  { id: 4, name: "Wood-Fired Margherita", cat: "pizza", desc: "San Marzano tomato, fior di latte, basil, cold-pressed olive oil.", price: 16, tag: "Wood-fired", img: IMG + "1565299624946-b28f40a0ae38" + Q },
  { id: 5, name: "Smoked Pepperoni Pizza", cat: "pizza", desc: "Pepperoni, mozzarella, hot honey, oregano.", price: 19, tag: "House favourite*", img: IMG + "1628840042765-356cda07504e" + Q },
  { id: 6, name: "Grilled Chicken Plate", cat: "mains", desc: "Char-grilled chicken, herbed rice, charred lemon, house sauce.", price: 21, tag: "Grill", img: IMG + "1598103442097-8b74394b95c6" + Q },
  { id: 7, name: "Olive Oil Salmon", cat: "mains", desc: "Pan-seared salmon, fennel, citrus, green olive salsa.", price: 26, tag: "Seafood", img: IMG + "1467003909585-2f8a72700288" + Q },
  { id: 8, name: "Wild Mushroom Pasta", cat: "mains", desc: "Hand-cut pasta, mushrooms, parmesan, thyme butter.", price: 18, tag: "Vegetarian", img: IMG + "1621996346565-e3dbc646d9a9" + Q },
  { id: 9, name: "Burnt Basque Cheesecake", cat: "desserts", desc: "Caramelised top, macerated berries.", price: 9, tag: "Baked daily*", img: IMG + "1533134242443-d4fd215305ad" + Q },
  { id: 10, name: "Dark Chocolate Fondant", cat: "desserts", desc: "Molten centre, vanilla bean gelato.", price: 10, tag: "Warm", img: IMG + "1551024506-0bccd828d307" + Q },
  { id: 11, name: "Citrus Mint Cooler", cat: "drinks", desc: "Orange, lime, mint, sparkling water.", price: 6, tag: "Zero proof", img: IMG + "1553530666-ba11a7da3888" + Q },
  { id: 12, name: "Single-Origin Espresso", cat: "drinks", desc: "Double shot, rotating demo roast.", price: 4, tag: "Coffee", img: IMG + "1509042239860-f550ce710b93" + Q }
];

const grid = document.getElementById("menuGrid");
const emptyMsg = document.getElementById("menuEmpty");
const searchInput = document.getElementById("menuSearch");
let activeCat = "all";
const cart = new Map(); // id -> qty

function money(n) { return "$" + n.toFixed(2); }

function renderMenu() {
  const q = searchInput.value.trim().toLowerCase();
  const items = MENU.filter(function (d) {
    return (activeCat === "all" || d.cat === activeCat) &&
      (!q || (d.name + " " + d.desc + " " + d.tag).toLowerCase().includes(q));
  });
  grid.innerHTML = items.map(function (d) {
    return '<article class="dish"><img src="' + d.img + '" alt="' + d.name + ' (demo photo)" loading="lazy" decoding="async" referrerpolicy="no-referrer">' +
      '<div class="dish-body"><span class="tag">' + d.tag + "</span><h3>" + d.name + "</h3><p>" + d.desc + "</p>" +
      '<div class="dish-meta"><span class="price">' + money(d.price) + '</span>' +
      '<button class="add-btn" data-add="' + d.id + '">Add +</button></div></div></article>';
  }).join("");
  emptyMsg.hidden = items.length > 0;
  grid.querySelectorAll("[data-add]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const id = Number(btn.getAttribute("data-add"));
      cart.set(id, (cart.get(id) || 0) + 1);
      renderCart();
      btn.textContent = "Added ✓";
      setTimeout(function () { btn.textContent = "Add +"; }, 900);
    });
  });
}
document.querySelectorAll(".chip").forEach(function (chip) {
  chip.addEventListener("click", function () {
    document.querySelectorAll(".chip").forEach(function (c) { c.classList.remove("active"); });
    chip.classList.add("active");
    activeCat = chip.getAttribute("data-cat");
    renderMenu();
  });
});
searchInput.addEventListener("input", renderMenu);
renderMenu();

// Cart drawer
const drawer = document.getElementById("cartDrawer");
const backdrop = document.getElementById("drawerBackdrop");
const cartItems = document.getElementById("cartItems");
const cartEmpty = document.getElementById("cartEmpty");
const cartSummary = document.getElementById("cartSummary");
const cartCount = document.getElementById("cartCount");

function renderCart() {
  let count = 0, subtotal = 0, html = "";
  cart.forEach(function (qty, id) {
    const dish = MENU.find(function (d) { return d.id === id; });
    count += qty; subtotal += dish.price * qty;
    html += '<div class="cart-item"><div><h4>' + dish.name + "</h4><small>" + money(dish.price) + " each · " + money(dish.price * qty) + '</small></div>' +
      '<div class="qty"><button data-dec="' + id + '" aria-label="Remove one ' + dish.name + '">−</button><strong>' + qty +
      '</strong><button data-inc="' + id + '" aria-label="Add one ' + dish.name + '">+</button></div></div>';
  });
  cartItems.innerHTML = html;
  cartCount.textContent = String(count);
  cartEmpty.hidden = count > 0;
  cartSummary.hidden = count === 0;
  const service = subtotal * 0.05;
  document.getElementById("cartSubtotal").textContent = money(subtotal);
  document.getElementById("cartService").textContent = money(service);
  document.getElementById("cartTotal").textContent = money(subtotal + service);
  cartItems.querySelectorAll("[data-inc]").forEach(function (b) {
    b.addEventListener("click", function () { const id = Number(b.getAttribute("data-inc")); cart.set(id, cart.get(id) + 1); renderCart(); });
  });
  cartItems.querySelectorAll("[data-dec]").forEach(function (b) {
    b.addEventListener("click", function () {
      const id = Number(b.getAttribute("data-dec"));
      const q = cart.get(id) - 1;
      if (q <= 0) cart.delete(id); else cart.set(id, q);
      renderCart();
    });
  });
}
renderCart();

function openDrawer() { drawer.hidden = false; backdrop.hidden = false; document.getElementById("cartClose").focus(); }
function closeDrawer() { drawer.hidden = true; backdrop.hidden = true; document.getElementById("cartOpen").focus(); }
document.getElementById("cartOpen").addEventListener("click", openDrawer);
document.getElementById("cartClose").addEventListener("click", closeDrawer);
backdrop.addEventListener("click", closeDrawer);
document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !drawer.hidden) closeDrawer(); });

document.getElementById("placeOrder").addEventListener("click", function () {
  if (!cart.size) return;
  const type = document.getElementById("orderType").value;
  const total = document.getElementById("cartTotal").textContent;
  const box = document.getElementById("orderConfirmation");
  box.innerHTML = "<h3>✓ Demo order placed</h3><p>" + type + " · Total <strong>" + total + "</strong>. This is a fictional demo — no food was ordered and no payment was taken.</p>";
  box.hidden = false;
  cart.clear();
  setTimeout(renderCart, 50);
  // Keep confirmation visible after cart clears
  cartSummary.hidden = false;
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

// Scroll reveal
const io = new IntersectionObserver(function (entries) {
  entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); } });
}, { threshold: 0.1 });
document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

// Reservation
const form = document.getElementById("reserveForm");
const resError = document.getElementById("resError");
const resConfirmation = document.getElementById("resConfirmation");
const resDate = document.getElementById("resDate");
const today = new Date(); today.setHours(0, 0, 0, 0);
resDate.min = today.toISOString().slice(0, 10);
const KEY = "ember-olive-demo-reservations";

form.addEventListener("submit", function (e) {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  const problems = [];
  if (!data.name || data.name.trim().length < 2) problems.push("please enter your name");
  if (!data.phone || data.phone.replace(/\D/g, "").length < 7) problems.push("please enter a valid phone number");
  if (!data.date) problems.push("please choose a date");
  else if (new Date(data.date + "T00:00:00") < today) problems.push("date cannot be in the past");
  if (!data.time) problems.push("please choose a time");
  if (!data.guests) problems.push("please select number of guests");
  if (problems.length) {
    resError.textContent = "Almost there: " + problems.join("; ") + ".";
    resConfirmation.hidden = true;
    return;
  }
  resError.textContent = "";
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(KEY)) || []; } catch (err) { saved = []; }
  saved.push({ name: data.name.trim(), phone: data.phone.trim(), date: data.date, time: data.time, guests: data.guests, seating: data.seating, notes: (data.notes || "").trim(), createdAt: new Date().toISOString() });
  localStorage.setItem(KEY, JSON.stringify(saved));
  const niceDate = new Date(data.date + "T00:00:00").toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  resConfirmation.innerHTML = "<h3>✓ Demo table reserved</h3><p><strong>" + data.name.trim() + "</strong> — table for <strong>" + data.guests +
    "</strong> (" + data.seating + ") on <strong>" + niceDate + " at " + data.time + "</strong>.</p>" +
    "<p>Fictional demo only: no real reservation was made. Saved in this browser only.</p>";
  resConfirmation.hidden = false;
  form.reset();
});
