const state = {
  selectedPrices: new Set(),
  selectedYields: new Set(),
  selectedPreps: new Set()
};

function formatExactDateTime(date = new Date()) {
  const days = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const dayName = days[date.getDay()];
  const timeStr = date.toLocaleTimeString("es-MX", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  }).toUpperCase();
  return `${dayName}, ${timeStr}`;
}

function updateClock() {
  const el = document.getElementById("current-datetime");
  if (el) {
    el.textContent = formatExactDateTime(new Date());
  }
}

function formatPriceLabel(price) {
  return price === "Economico" ? "Económico" : price;
}

function formatYieldLabel(yieldType) {
  if (yieldType === "Al ras") return "Solo para la comida";
  if (yieldType === "Que sobre") return "Sobra para despues";
  return yieldType;
}

function formatPrepLabel(prep) {
  if (prep === "Rapido") return "Rápido";
  if (prep === "Medio") return "Normal";
  return prep;
}

function canFestiveAppearInGeneralViews() {
  return state.selectedPrices.has("Alto") && state.selectedPreps.has("Complejo");
}

function getCompatibleNames(dish, allDishes) {
  const dishKey = DB.stripAccents(dish.name);
  const byKey = new Map();

  allDishes.forEach((d) => {
    byKey.set(DB.stripAccents(d.name), d.name);
  });

  const names = new Set();

  (dish.pairsWith || []).forEach((targetName) => {
    const clean = DB.normalizeText(targetName);
    const key = DB.stripAccents(clean);
    if (!clean || key === dishKey || !byKey.has(key)) return;
    names.add(byKey.get(key));
  });

  allDishes.forEach((other) => {
    if (other.id === dish.id) return;
    const otherKey = DB.stripAccents(other.name);
    if (otherKey === dishKey || !byKey.has(otherKey)) return;

    const mentionsCurrent = (other.pairsWith || []).some(
      (n) => DB.stripAccents(DB.normalizeText(n)) === dishKey
    );
    if (mentionsCurrent) {
      names.add(byKey.get(otherKey));
    }
  });

  return [...names];
}

function buildLooseCards(dishes) {
  const allowFestive = canFestiveAppearInGeneralViews();

  return dishes
    .filter((dish) => !dish.festive || allowFestive)
    .map((dish) => {
      const compatible = getCompatibleNames(dish, dishes);
      const roleLabel = dish.festive
        ? `Festividad · ${dish.folder}`
        : dish.role === "principal"
          ? "Plato fuerte"
          : dish.role === "complemento"
            ? "Complemento"
            : dish.folder;

      const goesWithLine =
        compatible.length > 0 ? `Va con: ${compatible.join(", ")}` : "";

      const metaLine = `${roleLabel} · ${formatPriceLabel(dish.price)} · ${formatYieldLabel(dish.yieldType)} · Prep. ${formatPrepLabel(dish.prep)}`;

      return {
        title: dish.name,
        price: dish.price,
        yieldType: dish.yieldType,
        prep: dish.prep,
        goesWithLine,
        metaLine
      };
    });
}

function getCardWeight(card) {
  let weight = 1.0;

  if (state.selectedPrices.size > 0) {
    weight *= state.selectedPrices.has(card.price) ? 3.2 : 0.35;
  }

  if (state.selectedYields.size > 0) {
    weight *= state.selectedYields.has(card.yieldType) ? 3.0 : 0.4;
  }

  if (state.selectedPreps.size > 0) {
    weight *= state.selectedPreps.has(card.prep) ? 3.0 : 0.4;
  }

  return weight;
}

function weightedSampleWithoutReplacement(items, count) {
  const pool = items.map((item) => ({
    item,
    weight: Math.max(0.05, getCardWeight(item))
  }));

  const picked = [];
  const limit = Math.min(count, pool.length);

  for (let i = 0; i < limit; i++) {
    const totalWeight = pool.reduce((sum, entry) => sum + entry.weight, 0);
    let r = Math.random() * totalWeight;
    let chosenIndex = 0;

    for (let j = 0; j < pool.length; j++) {
      r -= pool[j].weight;
      if (r <= 0) {
        chosenIndex = j;
        break;
      }
    }

    picked.push(pool[chosenIndex].item);
    pool.splice(chosenIndex, 1);
  }

  return picked;
}

function renderIdeas() {
  const container = document.getElementById("ideas-container");
  if (!container) return;

  const allDishes = DB.getAll();
  const loosePool = buildLooseCards(allDishes);

  if (loosePool.length === 0) {
    container.innerHTML = `<div class="empty-state">No hay platillos registrados todavía. Entra a Menú para agregar opciones.</div>`;
    return;
  }

  const selection = weightedSampleWithoutReplacement(loosePool, 6);
  container.innerHTML = selection
    .map(
      (card) => `
      <article class="idea-card">
        <div class="idea-name">${escapeHtml(card.title)}</div>
        ${card.goesWithLine ? `<div class="idea-goes-with">${escapeHtml(card.goesWithLine)}</div>` : ""}
        <div class="idea-meta">${escapeHtml(card.metaLine)}</div>
      </article>
    `
    )
    .join("");
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function bindFilterChips() {
  document.querySelectorAll("#price-filters .chip-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.price;
      if (state.selectedPrices.has(val)) {
        state.selectedPrices.delete(val);
        btn.classList.remove("is-active");
      } else {
        state.selectedPrices.add(val);
        btn.classList.add("is-active");
      }
      renderIdeas();
    });
  });

  document.querySelectorAll("#yield-filters .chip-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.yield;
      if (state.selectedYields.has(val)) {
        state.selectedYields.delete(val);
        btn.classList.remove("is-active");
      } else {
        state.selectedYields.add(val);
        btn.classList.add("is-active");
      }
      renderIdeas();
    });
  });

  document.querySelectorAll("#prep-filters .chip-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.prep;
      if (state.selectedPreps.has(val)) {
        state.selectedPreps.delete(val);
        btn.classList.remove("is-active");
      } else {
        state.selectedPreps.add(val);
        btn.classList.add("is-active");
      }
      renderIdeas();
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  updateClock();
  setInterval(updateClock, 30000);
  bindFilterChips();
  renderIdeas();

  document.getElementById("refresh-ideas-btn").addEventListener("click", renderIdeas);

  window.addEventListener("qvvc:menu-updated", () => {
    renderIdeas();
  });

  window.addEventListener("storage", (e) => {
    if (e.key === DB.storageKey) {
      renderIdeas();
    }
  });

  DB.pullRemote();
});