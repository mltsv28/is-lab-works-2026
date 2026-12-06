"use strict";

const stock = [
  { sku: "SK-101", name: "Коробка 400 × 300", amount: 48, min: 20 },
  { sku: "SK-102", name: "Этикетка 60 × 40", amount: 120, min: 50 },
  { sku: "SK-103", name: "Стрейч-плёнка", amount: 8, min: 12 },
  { sku: "SK-104", name: "Скотч упаковочный", amount: 34, min: 15 },
  { sku: "SK-105", name: "Пакет защитный", amount: 5, min: 10 },
];

const element = (id) => document.getElementById(id);
const login = element("login");
const dashboard = element("dashboard");
const form = element("login-form");
const username = element("username");
const password = element("password");
const passwordToggle = element("toggle-password");
const error = element("login-error");
const search = element("search");
const sort = element("sort");
const tabs = Array.from(document.querySelectorAll("[data-tab]"));
let filter = "all";

const needsRestock = (item) => item.amount < item.min;
element("sku-count").textContent = stock.length;
element("unit-count").textContent = stock.reduce((total, item) => total + item.amount, 0);
element("low-count").textContent = stock.filter(needsRestock).length;

function renderStock() {
  const query = search.value.trim().toLocaleLowerCase("ru");
  const rows = stock.filter((item) => (filter === "all" || needsRestock(item))
    && [item.sku, item.name].some((value) => value.toLocaleLowerCase("ru").includes(query)));
  if (sort.value === "amount") {
    rows.sort((a, b) => a.amount - b.amount || a.sku.localeCompare(b.sku));
  }
  const contents = rows.map((item) => {
    const row = document.createElement("tr");
    for (const value of [item.sku, item.name, item.amount, item.min]) {
      row.insertCell().textContent = value;
    }
    const status = document.createElement("span");
    const low = needsRestock(item);
    status.className = low ? "status low" : "status";
    status.textContent = low ? "Пополнить" : "В норме";
    row.insertCell().append(status);
    return row;
  });
  element("items").replaceChildren(...contents);
  element("count").textContent = rows.length
    ? `Показано ${rows.length} из ${stock.length} позиций`
    : "По заданным условиям ничего не найдено.";
}

function setFilter(nextFilter) {
  filter = nextFilter;
  for (const tab of tabs) {
    if (tab.dataset.tab === filter) {
      tab.setAttribute("aria-current", "page");
    } else {
      tab.removeAttribute("aria-current");
    }
  }
  renderStock();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const loginValid = username.value.trim().length >= 3;
  const passwordValid = password.value.length >= 8;
  if (!loginValid || !passwordValid) {
    error.hidden = false;
    username.setAttribute("aria-invalid", String(!loginValid));
    password.setAttribute("aria-invalid", String(!passwordValid));
    (loginValid ? password : username).focus();
    return;
  }
  error.hidden = true;
  username.removeAttribute("aria-invalid");
  password.removeAttribute("aria-invalid");
  login.hidden = true;
  dashboard.hidden = false;
  renderStock();
  element("dashboard-title").focus();
});

passwordToggle.addEventListener("click", () => {
  const wasHidden = password.type === "password";
  password.type = wasHidden ? "text" : "password";
  passwordToggle.textContent = wasHidden ? "Скрыть" : "Показать";
  passwordToggle.setAttribute("aria-pressed", String(wasHidden));
});

element("logout").addEventListener("click", () => {
  dashboard.hidden = true;
  login.hidden = false;
  form.reset();
  error.hidden = true;
  username.removeAttribute("aria-invalid");
  password.removeAttribute("aria-invalid");
  password.type = "password";
  passwordToggle.textContent = "Показать";
  passwordToggle.setAttribute("aria-pressed", "false");
  search.value = "";
  sort.selectedIndex = 0;
  setFilter("all");
  username.focus();
});

for (const tab of tabs) {
  tab.addEventListener("click", () => setFilter(tab.dataset.tab));
}
search.addEventListener("input", renderStock);
sort.addEventListener("change", renderStock);
