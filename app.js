const VAT_RATE = 0.25;
const RAW_KEY = "rawItems";

function readRawItems() {
  return JSON.parse(localStorage.getItem(RAW_KEY) || "[]");
}

function saveRawItems(items) {
  localStorage.setItem(RAW_KEY, JSON.stringify(items));
}

function formatMoney(value) {
  return Number(value).toFixed(2);
}

function formatWeight(value) {
  return Number(value).toFixed(3);
}

function withComputedFields(item) {
  const pricePerKg = item.price / item.weight;
  const priceInclVat = item.price * (1 + VAT_RATE);
  return { ...item, pricePerKg, priceInclVat };
}

function renderRawPage() {
  const form = document.getElementById("rawForm");
  const body = document.getElementById("rawTableBody");
  if (!form || !body) return;

  const paint = () => {
    const rows = readRawItems().map(withComputedFields);
    body.innerHTML = rows
      .map(
        (r) => `
        <tr>
          <td>${r.name}</td>
          <td>${r.unit}</td>
          <td>${formatMoney(r.price)} DKK</td>
          <td>${formatWeight(r.weight)}</td>
          <td>${formatMoney(r.pricePerKg)} DKK/kg</td>
          <td>${formatMoney(r.priceInclVat)} DKK</td>
        </tr>`
      )
      .join("");
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("name").value.trim();
    const unit = document.getElementById("unit").value.trim();
    const price = Number(document.getElementById("price").value);
    const weight = Number(document.getElementById("weight").value);

    const items = readRawItems();
    items.push({ name, unit, price, weight });
    saveRawItems(items);
    form.reset();
    paint();
  });

  paint();
}

function renderRecipePage() {
  const form = document.getElementById("recipeForm");
  const select = document.getElementById("rawSelect");
  const body = document.getElementById("recipeTableBody");
  const totalWeightEl = document.getElementById("totalWeight");
  const totalPriceEl = document.getElementById("totalPrice");
  const totalPricePerKgEl = document.getElementById("totalPricePerKg");
  if (!form || !select || !body) return;

  let recipeLines = [];

  const fillSelect = () => {
    const raws = readRawItems().map(withComputedFields);
    if (raws.length === 0) {
      select.innerHTML = `<option value="">Ingen råvarer endnu</option>`;
      select.disabled = true;
      return;
    }

    select.disabled = false;
    select.innerHTML = raws
      .map(
        (r, i) =>
          `<option value="${i}">${r.name} (${formatMoney(r.pricePerKg)} DKK/kg)</option>`
      )
      .join("");
  };

  const paint = () => {
    body.innerHTML = recipeLines
      .map(
        (line) => `
        <tr>
          <td>${line.name}</td>
          <td>${formatWeight(line.amountKg)}</td>
          <td>${formatMoney(line.pricePerKg)} DKK/kg</td>
          <td>${formatMoney(line.linePrice)} DKK</td>
        </tr>`
      )
      .join("");

    const totalWeight = recipeLines.reduce((sum, l) => sum + l.amountKg, 0);
    const totalPrice = recipeLines.reduce((sum, l) => sum + l.linePrice, 0);
    const totalPricePerKg = totalWeight > 0 ? totalPrice / totalWeight : 0;

    totalWeightEl.textContent = formatWeight(totalWeight);
    totalPriceEl.textContent = formatMoney(totalPrice);
    totalPricePerKgEl.textContent = formatMoney(totalPricePerKg);
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const raws = readRawItems().map(withComputedFields);
    const idx = Number(select.value);
    const amountKg = Number(document.getElementById("amount").value);
    const chosen = raws[idx];

    if (!chosen || !amountKg) return;

    recipeLines.push({
      name: chosen.name,
      amountKg,
      pricePerKg: chosen.pricePerKg,
      linePrice: chosen.pricePerKg * amountKg,
    });

    form.reset();
    paint();
  });

  fillSelect();
  paint();
}
