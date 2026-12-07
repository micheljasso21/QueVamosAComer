const menuState = {
  folder: null,
  prices: new Set(),
  yields: new Set(),
  preps: new Set(),
  selectedRelations: [],
  editingOriginalName: ""
};

let pendingDeleteId = "";
let pendingDeleteTimer = null;

function resetDeleteConfirmation() {
  pendingDeleteId = "";
  clearTimeout(pendingDeleteTimer);
  pendingDeleteTimer = null;
  const deleteBtn = document.getElementById("delete-dish-btn");
  if (deleteBtn) {
    deleteBtn.textContent = "Eliminar";
  }
}

function formatMenuClock() {
  const days = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const now = new Date();
  const timeStr = now.toLocaleTimeString("es-MX", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  }).toUpperCase();
  document.getElementById("menu-datetime").textContent = `${days[now.getDay()]}, ${timeStr}`;
}

function formatPriceText(price) {
  return price === "Economico" ? "Económico" : price;
}

function formatYieldText(yieldType) {
  if (yieldType === "Al ras") return "Solo para la comida";
  if (yieldType === "Que sobre") return "Sobra para despues";
  return yieldType;
}

function formatPrepText(prep) {
  if (prep === "Rapido") return "Rápido";
  if (prep === "Medio") return "Normal";
  return prep;
}

function formatRoleLabel(role) {
  if (role === "principal") return "Plato fuerte";
  if (role === "complemento") return "Complemento";
  return "Plato completo";
}

function escapeText(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function canFestiveAppearInGeneralMenu() {
  return menuState.prices.has("Alto") && menuState.preps.has("Complejo");
}

function getCompatibleWithDish(dish, allDishes) {
  const dishKey = DB.stripAccents(dish.name);
  const byKey = new Map();

  allDishes.forEach((d) => {
    byKey.set(DB.stripAccents(d.name), d.name);
  });

  const names = new Set();

  (dish.pairsWith || []).forEach((n) => {
    const clean = DB.normalizeText(n);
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

function matchesActiveFilters(d) {
  if (menuState.prices.size > 0 && !menuState.prices.has(d.price)) return false;
  if (menuState.yields.size > 0 && !menuState.yields.has(d.yieldType)) return false;
  if (menuState.preps.size > 0 && !menuState.preps.has(d.prep)) return false;
  return true;
}

function getFilteredDishes(allDishes) {
  const allowFestive = canFestiveAppearInGeneralMenu();
  return allDishes.filter((d) => {
    if (d.festive && !allowFestive) return false;
    if (menuState.folder && d.folder !== menuState.folder) return false;
    return matchesActiveFilters(d);
  });
}

function syncFolderSelectOptions(allDishes) {
  const selectEl = document.getElementById("dish-folder");
  if (!selectEl) return;

  const prevValue = selectEl.value;
  const folderNames = [
    ...new Set([
      ...(DB.categories || []),
      ...allDishes.map((d) => d.folder).filter(Boolean)
    ])
  ];

  selectEl.innerHTML = folderNames
    .map((folder) => `<option value="${escapeText(folder)}">${escapeText(folder)}</option>`)
    .join("");

  if (prevValue && folderNames.includes(prevValue)) {
    selectEl.value = prevValue;
  }
}

function renderSelectedRelations() {
  const box = document.getElementById("selected-relations-container");
  if (!box) return;

  if (menuState.selectedRelations.length === 0) {
    box.innerHTML = `<span class="text-muted small">Sin platillos seleccionados todavía.</span>`;
    return;
  }

  box.innerHTML = menuState.selectedRelations
    .map(
      (name) => `
      <span class="relation-tag">
        <span>${escapeText(name)}</span>
        <button type="button" class="relation-tag-remove" data-remove-name="${escapeText(name)}" aria-label="Quitar ${escapeText(name)}">x</button>
      </span>
    `
    )
    .join("");

  box.querySelectorAll(".relation-tag-remove").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetKey = DB.stripAccents(btn.dataset.removeName);
      menuState.selectedRelations = menuState.selectedRelations.filter(
        (n) => DB.stripAccents(n) !== targetKey
      );
      renderSelectedRelations();
      renderRelationSuggestions();
    });
  });
}

function renderRelationSuggestions() {
  const inputEl = document.getElementById("dish-relation-search");
  const listEl = document.getElementById("relation-suggestions");
  if (!inputEl || !listEl) return;

  const currentId = document.getElementById("dish-id").value;
  const currentNameKey = DB.stripAccents(DB.normalizeText(document.getElementById("dish-name").value));
  const queryKey = DB.stripAccents(DB.normalizeText(inputEl.value));
  const allDishes = DB.getAll();
  const selectedKeys = new Set(menuState.selectedRelations.map((n) => DB.stripAccents(n)));

  const candidates = allDishes.filter((d) => {
    if (currentId && d.id === currentId) return false;
    const dishKey = DB.stripAccents(d.name);
    if (currentNameKey && dishKey === currentNameKey) return false;
    if (selectedKeys.has(dishKey)) return false;
    if (!queryKey) return true;
    return dishKey.includes(queryKey) || DB.stripAccents(d.folder).includes(queryKey);
  });

  if (candidates.length === 0) {
    listEl.innerHTML = `<div class="text-muted small py-1">No hay platillos coincidentes en la base de datos.</div>`;
    return;
  }

  listEl.innerHTML = candidates
    .slice(0, 8)
    .map(
      (dish) => `
      <button type="button" class="relation-option-btn" data-pick-name="${escapeText(dish.name)}">
        <span class="fw-semibold">${escapeText(dish.name)}</span>
        <span class="relation-option-role">${escapeText(formatRoleLabel(dish.role))} · ${escapeText(dish.folder)}</span>
      </button>
    `
    )
    .join("");

  listEl.querySelectorAll(".relation-option-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pickedName = btn.dataset.pickName;
      if (!menuState.selectedRelations.some((n) => DB.stripAccents(n) === DB.stripAccents(pickedName))) {
        menuState.selectedRelations.push(pickedName);
      }
      inputEl.value = "";
      renderSelectedRelations();
      renderRelationSuggestions();
    });
  });
}

function renderFestiveSection(allDishes) {
  const container = document.getElementById("menu-festive-container");
  if (!container) return;

  const festiveList = allDishes.filter((d) => Boolean(d.festive) && matchesActiveFilters(d));

  if (festiveList.length === 0) {
    container.innerHTML = `<div class="empty-state">No hay platillos de festividad que coincidan con los filtros actuales.</div>`;
    return;
  }

  container.innerHTML = festiveList
    .map((dish) => {
      const compatible = getCompatibleWithDish(dish, allDishes);
      const goesWithHtml =
        compatible.length > 0
          ? `<div class="idea-goes-with">Va con: ${escapeText(compatible.join(", "))}</div>`
          : "";
      return `
        <article class="festive-card d-flex justify-content-between align-items-center gap-3">
          <div>
            <div class="dish-title">${escapeText(dish.name)}</div>
            ${goesWithHtml}
            <div class="dish-sub">${escapeText(dish.folder)} · ${escapeText(formatRoleLabel(dish.role))} · ${escapeText(formatPriceText(dish.price))} · ${escapeText(formatYieldText(dish.yieldType))} · Prep. ${escapeText(formatPrepText(dish.prep))}</div>
          </div>
          <button type="button" class="btn btn-secondary edit-dish-btn" data-id="${escapeText(dish.id)}">Modificar</button>
        </article>
      `;
    })
    .join("");

  container.querySelectorAll(".edit-dish-btn").forEach((btn) => {
    btn.addEventListener("click", () => openFormForEdit(btn.dataset.id));
  });
}

function renderFolders(allDishes) {
  const allowFestive = canFestiveAppearInGeneralMenu();
  const folderNames = [
    ...new Set([
      ...(DB.categories || []),
      ...allDishes.map((d) => d.folder).filter(Boolean)
    ])
  ];
  const container = document.getElementById("folders-container");

  container.innerHTML = folderNames
    .map((folder) => {
      const count = allDishes.filter(
        (d) => d.folder === folder && (!d.festive || allowFestive)
      ).length;
      const activeClass = menuState.folder === folder ? "is-active" : "";
      return `
        <div class="col-12 col-sm-6">
          <button type="button" class="folder-card ${activeClass}" data-folder="${escapeText(folder)}">
            <span class="folder-name">${escapeText(folder)}</span>
            <span class="folder-count">${count} ${count === 1 ? "platillo" : "platillos"}</span>
          </button>
        </div>
      `;
    })
    .join("");

  container.querySelectorAll(".folder-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      const clicked = btn.dataset.folder;
      menuState.folder = menuState.folder === clicked ? null : clicked;
      renderMenu();
    });
  });
}

function renderDishes(allDishes) {
  const list = getFilteredDishes(allDishes);
  const container = document.getElementById("dishes-container");
  const titleEl = document.getElementById("current-folder-title");

  titleEl.textContent = menuState.folder ? `Carpeta: ${menuState.folder}` : "Todos los platillos";

  if (list.length === 0) {
    container.innerHTML = `<div class="empty-state">No hay platillos que coincidan con los filtros actuales.</div>`;
    return;
  }

  container.innerHTML = list
    .map((dish) => {
      const compatible = getCompatibleWithDish(dish, allDishes);
      const goesWithHtml =
        compatible.length > 0
          ? `<div class="idea-goes-with">Va con: ${escapeText(compatible.join(", "))}</div>`
          : "";
      const festiveTag = dish.festive ? " · Festividad" : "";

      return `
        <article class="dish-item d-flex justify-content-between align-items-center gap-3">
          <div>
            <div class="dish-title">${escapeText(dish.name)}</div>
            ${goesWithHtml}
            <div class="dish-sub">${escapeText(dish.folder)} · ${escapeText(formatRoleLabel(dish.role))} · ${escapeText(formatPriceText(dish.price))} · ${escapeText(formatYieldText(dish.yieldType))} · Prep. ${escapeText(formatPrepText(dish.prep))}${escapeText(festiveTag)}</div>
          </div>
          <button type="button" class="btn btn-secondary edit-dish-btn" data-id="${escapeText(dish.id)}">Modificar</button>
        </article>
      `;
    })
    .join("");

  container.querySelectorAll(".edit-dish-btn").forEach((btn) => {
    btn.addEventListener("click", () => openFormForEdit(btn.dataset.id));
  });
}

function renderMenu() {
  const allDishes = DB.getAll();
  syncFolderSelectOptions(allDishes);
  renderFolders(allDishes);
  renderDishes(allDishes);
  renderFestiveSection(allDishes);
}

function openFormForNew(presetFestive = false) {
  resetDeleteConfirmation();
  syncFolderSelectOptions(DB.getAll());
  document.getElementById("form-heading").textContent = presetFestive ? "Nuevo platillo de festividad" : "Nuevo platillo";
  document.getElementById("dish-id").value = "";
  document.getElementById("dish-name").value = "";
  document.getElementById("dish-folder").value = menuState.folder || "Sopas y caldos";
  document.getElementById("dish-role").value = "completo";
  document.getElementById("dish-relation-search").value = "";
  menuState.selectedRelations = [];
  menuState.editingOriginalName = "";
  document.getElementById("dish-price").value = presetFestive ? "Alto" : "Economico";
  document.getElementById("dish-yield").value = presetFestive ? "Que sobre" : "Al ras";
  document.getElementById("dish-prep").value = presetFestive ? "Complejo" : "Rapido";
  document.getElementById("dish-festive").checked = Boolean(presetFestive);
  document.getElementById("delete-dish-btn").hidden = true;

  renderSelectedRelations();
  renderRelationSuggestions();

  const section = document.getElementById("dish-form-section");
  section.hidden = false;
  section.scrollIntoView({ behavior: "smooth", block: "nearest" });
  document.getElementById("dish-name").focus();
}

function openFormForEdit(id) {
  const allDishes = DB.getAll();
  syncFolderSelectOptions(allDishes);
  const dish = allDishes.find((item) => item.id === id);
  if (!dish) return;

  resetDeleteConfirmation();
  document.getElementById("form-heading").textContent = "Modificar platillo";
  document.getElementById("dish-id").value = dish.id;
  document.getElementById("dish-name").value = dish.name;
  document.getElementById("dish-folder").value = dish.folder;
  document.getElementById("dish-role").value = dish.role;
  document.getElementById("dish-relation-search").value = "";
  menuState.selectedRelations = getCompatibleWithDish(dish, allDishes);
  menuState.editingOriginalName = dish.name;
  document.getElementById("dish-price").value = dish.price;
  document.getElementById("dish-yield").value = dish.yieldType;
  document.getElementById("dish-prep").value = dish.prep || "Medio";
  document.getElementById("dish-festive").checked = Boolean(dish.festive);
  document.getElementById("delete-dish-btn").hidden = false;

  renderSelectedRelations();
  renderRelationSuggestions();

  const section = document.getElementById("dish-form-section");
  section.hidden = false;
  section.scrollIntoView({ behavior: "smooth", block: "nearest" });
  document.getElementById("dish-name").focus();
}

function bindMenuFilters() {
  document.querySelectorAll("#menu-price-filters .chip-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.price;
      if (menuState.prices.has(val)) {
        menuState.prices.delete(val);
        btn.classList.remove("is-active");
      } else {
        menuState.prices.add(val);
        btn.classList.add("is-active");
      }
      renderMenu();
    });
  });

  document.querySelectorAll("#menu-yield-filters .chip-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.yield;
      if (menuState.yields.has(val)) {
        menuState.yields.delete(val);
        btn.classList.remove("is-active");
      } else {
        menuState.yields.add(val);
        btn.classList.add("is-active");
      }
      renderMenu();
    });
  });

  document.querySelectorAll("#menu-prep-filters .chip-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.prep;
      if (menuState.preps.has(val)) {
        menuState.preps.delete(val);
        btn.classList.remove("is-active");
      } else {
        menuState.preps.add(val);
        btn.classList.add("is-active");
      }
      renderMenu();
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  formatMenuClock();
  bindMenuFilters();
  renderMenu();

  document.getElementById("show-all-btn").addEventListener("click", () => {
    menuState.folder = null;
    renderMenu();
  });

  document.getElementById("toggle-form-btn").addEventListener("click", () => openFormForNew(false));
  document.getElementById("new-festive-btn").addEventListener("click", () => openFormForNew(true));

  document.getElementById("focus-festive-btn").addEventListener("click", () => {
    const festiveEl = document.getElementById("festive-section");
    if (festiveEl) {
      festiveEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  document.getElementById("dish-name").addEventListener("input", renderRelationSuggestions);
  document.getElementById("dish-relation-search").addEventListener("input", renderRelationSuggestions);

  document.getElementById("cancel-form-btn").addEventListener("click", () => {
    resetDeleteConfirmation();
    document.getElementById("dish-form-section").hidden = true;
    document.getElementById("dish-id").value = "";
    menuState.selectedRelations = [];
    menuState.editingOriginalName = "";
  });

  document.getElementById("delete-dish-btn").addEventListener("click", () => {
    const id = document.getElementById("dish-id").value;
    if (!id) return;

    const dishName = document.getElementById("dish-name").value.trim() || "este platillo";
    const confirmed = window.confirm(`¿De verdad quieres eliminar "${dishName}"?`);
    if (!confirmed) return;

    resetDeleteConfirmation();
    DB.remove(id);
    document.getElementById("dish-form-section").hidden = true;
    document.getElementById("dish-id").value = "";
    menuState.selectedRelations = [];
    menuState.editingOriginalName = "";
    renderMenu();
  });

  document.getElementById("random-dish-btn").addEventListener("click", () => {
    const allDishes = DB.getAll();
    const pool = getFilteredDishes(allDishes);
    const box = document.getElementById("random-result");
    if (pool.length === 0) {
      box.hidden = false;
      box.innerHTML = `<strong>Sin coincidencias</strong> — Ajusta los filtros o la carpeta actual.`;
      return;
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    const compatible = getCompatibleWithDish(chosen, allDishes);
    const goesWithText = compatible.length > 0 ? `<div class="idea-goes-with">Va con: ${escapeText(compatible.join(", "))}</div>` : "";
    box.hidden = false;
    box.innerHTML = `
      <strong>Opción aleatoria:</strong> ${escapeText(chosen.name)}
      ${goesWithText}
      <div class="dish-sub">${escapeText(chosen.folder)} · ${escapeText(formatRoleLabel(chosen.role))} · ${escapeText(formatPriceText(chosen.price))} · ${escapeText(formatYieldText(chosen.yieldType))} · Prep. ${escapeText(formatPrepText(chosen.prep))}</div>
    `;
  });

  document.getElementById("dish-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const existingId = document.getElementById("dish-id").value;
    const rawName = document.getElementById("dish-name").value.trim();
    if (!rawName) return;

    const cleanName = DB.normalizeText(rawName);
    const pairsWith = DB.normalizePairs(menuState.selectedRelations, cleanName);
    const festive = document.getElementById("dish-festive").checked;

    const dish = {
      id: existingId || `d_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      folder: document.getElementById("dish-folder").value,
      role: document.getElementById("dish-role").value,
      pairsWith,
      price: document.getElementById("dish-price").value,
      yieldType: document.getElementById("dish-yield").value,
      prep: document.getElementById("dish-prep").value,
      festive
    };

    resetDeleteConfirmation();
    DB.saveRelationalDish(dish, menuState.editingOriginalName);
    document.getElementById("dish-form-section").hidden = true;
    document.getElementById("dish-id").value = "";
    menuState.selectedRelations = [];
    menuState.editingOriginalName = "";
    renderMenu();
  });

  window.addEventListener("qvvc:menu-updated", () => {
    renderMenu();
  });

  window.addEventListener("storage", (e) => {
    if (e.key === DB.storageKey) {
      renderMenu();
    }
  });

  DB.pullRemote();
});