const STORAGE_KEY = "qvvc_menu_v8";
const LEGACY_STORAGE_KEYS = ["qvvc_menu_v7", "qvvc_menu_v6", "qvvc_menu_v5", "qvvc_menu_v4", "qvvc_menu_v3", "qvvc_menu_v2", "qvvc_menu_v1"];

const SUPABASE_CONFIG = {
  url: "https://evsiahrdfwehclsyxwut.supabase.co",
  anonKey: "sb_publishable_qVw2XghoINOqRf0-E0M1Ng_iOgIZUGj",
  table: "dishes"
};

const FOLDER_CATEGORIES = [
  "Sopas y caldos",
  "Pastas y secos",
  "Carnes y aves",
  "Pescados y mariscos",
  "Antojitos",
  "Ensaladas y frescos",
  "Acompañamientos y guarniciones",
  "Desayunos y cenas",
  "Otros"
];

const DEFAULT_DISHES = [
  { id: "d1", name: "Lentejas", folder: "Sopas y caldos", role: "completo", pairsWith: [], price: "Economico", yieldType: "Que sobre", prep: "Medio", festive: false },
  { id: "d2", name: "Sopa aguada", folder: "Sopas y caldos", role: "completo", pairsWith: [], price: "Economico", yieldType: "Que sobre", prep: "Rapido", festive: false },
  { id: "d3", name: "Sopa de tortilla", folder: "Sopas y caldos", role: "completo", pairsWith: [], price: "Medio", yieldType: "Que sobre", prep: "Medio", festive: false },
  { id: "d4", name: "Caldo de res / tlalpeño", folder: "Sopas y caldos", role: "completo", pairsWith: [], price: "Medio", yieldType: "Que sobre", prep: "Complejo", festive: false },
  { id: "d5", name: "Pozole", folder: "Sopas y caldos", role: "completo", pairsWith: [], price: "Alto", yieldType: "Que sobre", prep: "Complejo", festive: true },
  { id: "d6", name: "Pancita / menudo", folder: "Sopas y caldos", role: "completo", pairsWith: [], price: "Alto", yieldType: "Que sobre", prep: "Complejo", festive: true },
  { id: "d7", name: "Picadillo", folder: "Carnes y aves", role: "completo", pairsWith: [], price: "Medio", yieldType: "Que sobre", prep: "Medio", festive: false },
  { id: "d8", name: "Albóndigas", folder: "Carnes y aves", role: "completo", pairsWith: [], price: "Medio", yieldType: "Que sobre", prep: "Complejo", festive: false },

  { id: "d9", name: "Espagueti a la boloñesa", folder: "Pastas y secos", role: "completo", pairsWith: [], price: "Medio", yieldType: "Que sobre", prep: "Medio", festive: false },
  { id: "d10", name: "Espagueti rojo", folder: "Acompañamientos y guarniciones", role: "complemento", pairsWith: ["Milanesa", "Croquetas de atún"], price: "Economico", yieldType: "Que sobre", prep: "Rapido", festive: false },
  { id: "d11", name: "Puré", folder: "Acompañamientos y guarniciones", role: "complemento", pairsWith: ["Milanesa", "Croquetas de atún"], price: "Economico", yieldType: "Al ras", prep: "Rapido", festive: false },
  { id: "d12", name: "Milanesa", folder: "Carnes y aves", role: "principal", pairsWith: ["Puré", "Espagueti rojo"], price: "Medio", yieldType: "Al ras", prep: "Medio", festive: false },
  { id: "d13", name: "Croquetas de atún", folder: "Pescados y mariscos", role: "principal", pairsWith: ["Puré", "Espagueti rojo"], price: "Economico", yieldType: "Al ras", prep: "Medio", festive: false },

  { id: "d14", name: "Sopes", folder: "Antojitos", role: "completo", pairsWith: [], price: "Economico", yieldType: "Al ras", prep: "Medio", festive: false },
  { id: "d15", name: "Gorditas / huaraches de León", folder: "Antojitos", role: "completo", pairsWith: [], price: "Medio", yieldType: "Al ras", prep: "Complejo", festive: false },
  { id: "d16", name: "Tacos dorados", folder: "Antojitos", role: "completo", pairsWith: [], price: "Economico", yieldType: "Al ras", prep: "Medio", festive: false },
  { id: "d17", name: "Enchiladas", folder: "Antojitos", role: "completo", pairsWith: [], price: "Economico", yieldType: "Al ras", prep: "Medio", festive: false },
  { id: "d18", name: "Chilaquiles", folder: "Desayunos y cenas", role: "completo", pairsWith: [], price: "Economico", yieldType: "Al ras", prep: "Rapido", festive: false },
  { id: "d19", name: "Torta", folder: "Desayunos y cenas", role: "completo", pairsWith: [], price: "Economico", yieldType: "Al ras", prep: "Rapido", festive: false },
  { id: "d20", name: "Molletes", folder: "Desayunos y cenas", role: "completo", pairsWith: [], price: "Economico", yieldType: "Al ras", prep: "Rapido", festive: false },
  { id: "d21", name: "Pambazo", folder: "Antojitos", role: "completo", pairsWith: [], price: "Economico", yieldType: "Al ras", prep: "Medio", festive: false },
  { id: "d22", name: "Molote", folder: "Antojitos", role: "completo", pairsWith: [], price: "Economico", yieldType: "Al ras", prep: "Medio", festive: false },

  { id: "d23", name: "Ceviche de pescado", folder: "Ensaladas y frescos", role: "completo", pairsWith: [], price: "Medio", yieldType: "Al ras", prep: "Medio", festive: false },
  { id: "d24", name: "Ceviche de atún", folder: "Ensaladas y frescos", role: "completo", pairsWith: [], price: "Economico", yieldType: "Al ras", prep: "Rapido", festive: false }
];

const SPELLING_REPLACEMENTS = [
  { pattern: /\bspaghett+i\b/gi, replacement: "espagueti" },
  { pattern: /\bespaghetti+\b/gi, replacement: "espagueti" },
  { pattern: /\bespagetti+\b/gi, replacement: "espagueti" },
  { pattern: /\bespageti+\b/gi, replacement: "espagueti" },
  { pattern: /\bpure\b/gi, replacement: "puré" },
  { pattern: /\bbolonesa\b/gi, replacement: "boloñesa" },
  { pattern: /\bbolognesa\b/gi, replacement: "boloñesa" },
  { pattern: /\bchilaquil\b/gi, replacement: "chilaquiles" },
  { pattern: /\bmilanesas\b/gi, replacement: "milanesa" },
  { pattern: /\bcroqueta de atun\b/gi, replacement: "croquetas de atún" },
  { pattern: /\batun\b/gi, replacement: "atún" },
  { pattern: /\balbondigas\b/gi, replacement: "albóndigas" },
  { pattern: /\btlalpeno\b/gi, replacement: "tlalpeño" },
  { pattern: /\blonches?\b/gi, replacement: "torta" }
];

const LOWERCASE_WORDS = new Set(["de", "del", "la", "las", "el", "los", "y", "e", "o", "u", "con", "a", "al", "en", "por", "para"]);

function stripAccents(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function smartTitleCase(text) {
  const words = text.split(/\s+/).filter(Boolean);
  return words
    .map((word, index) => {
      if (word === "/") return "/";
      const lower = word.toLowerCase();
      if (index > 0 && index < words.length - 1 && LOWERCASE_WORDS.has(lower)) {
        return lower;
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ")
    .replace(/\s*\/\s*/g, " / ");
}

function normalizeDishText(rawName, existingDishes = []) {
  let cleaned = String(rawName || "")
    .replace(/\s+/g, " ")
    .replace(/\s*\/\s*/g, " / ")
    .trim();

  if (!cleaned) return "";

  SPELLING_REPLACEMENTS.forEach(({ pattern, replacement }) => {
    cleaned = cleaned.replace(pattern, replacement);
  });

  cleaned = smartTitleCase(cleaned);

  const normalizedKey = stripAccents(cleaned);
  const existingMatch = existingDishes.find((d) => stripAccents(d.name) === normalizedKey);
  if (existingMatch && existingMatch.name) {
    return existingMatch.name;
  }

  return cleaned;
}

function normalizeFolder(rawFolder) {
  if (!rawFolder || rawFolder === "Festividades") return "Otros";
  const clean = String(rawFolder).trim();
  const matched = FOLDER_CATEGORIES.find((f) => stripAccents(f) === stripAccents(clean));
  return matched || clean;
}

function normalizeRelationalPairs(rawPairs, catalogDishes = [], selfName = "") {
  const list = Array.isArray(rawPairs) ? rawPairs : String(rawPairs || "").split(",");
  const seen = new Set();
  const result = [];

  list.forEach((entry) => {
    const normalized = normalizeDishText(entry, catalogDishes);
    if (!normalized) return;
    if (selfName && stripAccents(normalized) === stripAccents(selfName)) return;

    const matchedDish = catalogDishes.find(
      (d) => stripAccents(d.name) === stripAccents(normalized)
    );
    if (!matchedDish) return;

    const key = stripAccents(matchedDish.name);
    if (!seen.has(key)) {
      seen.add(key);
      result.push(matchedDish.name);
    }
  });

  return result;
}

function normalizeDish(dish, catalogDishes = []) {
  const rawFolder = dish.folder || "Otros";
  const isFestive = Boolean(dish.festive) || rawFolder === "Festividades";
  const safeFolder = normalizeFolder(rawFolder);
  const cleanName = normalizeDishText(dish.name, catalogDishes);
  const cleanPairs = normalizeRelationalPairs(dish.pairsWith, catalogDishes, cleanName);

  return {
    id: dish.id || `d_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    folder: safeFolder,
    role: dish.role || "completo",
    pairsWith: cleanPairs,
    price: dish.price || "Medio",
    yieldType: dish.yieldType || "Al ras",
    prep: dish.prep || "Medio",
    festive: isFestive
  };
}

function rebuildCatalog(rawList) {
  const baseList = Array.isArray(rawList) && rawList.length > 0 ? rawList : DEFAULT_DISHES;
  const firstPass = baseList.map((item) => ({
    ...item,
    id: item.id || `d_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: normalizeDishText(item.name, baseList),
    folder: normalizeFolder(item.folder),
    role: item.role || "completo",
    pairsWith: Array.isArray(item.pairsWith) ? item.pairsWith : [],
    price: item.price || "Medio",
    yieldType: item.yieldType || "Al ras",
    prep: item.prep || "Medio",
    festive: Boolean(item.festive) || item.folder === "Festividades"
  }));

  const normalizedPass = firstPass.map((item) => normalizeDish(item, firstPass));

  return normalizedPass.map((dish) => {
    const dishKey = stripAccents(dish.name);
    const mergedPairs = [...dish.pairsWith];

    normalizedPass.forEach((other) => {
      if (other.id === dish.id) return;
      const otherPointsToDish = (other.pairsWith || []).some(
        (target) => stripAccents(target) === dishKey
      );
      if (otherPointsToDish && !mergedPairs.some((p) => stripAccents(p) === stripAccents(other.name))) {
        mergedPairs.push(other.name);
      }
    });

    return {
      ...dish,
      pairsWith: normalizeRelationalPairs(mergedPairs, normalizedPass, dish.name)
    };
  });
}

function isRemoteConfigured() {
  return Boolean(SUPABASE_CONFIG.url && SUPABASE_CONFIG.anonKey);
}

function getRemoteHeaders(extra = {}) {
  return {
    apikey: SUPABASE_CONFIG.anonKey,
    Authorization: `Bearer ${SUPABASE_CONFIG.anonKey}`,
    ...extra
  };
}

function toRow(dish) {
  return {
    id: dish.id,
    name: dish.name,
    folder: dish.folder,
    role: dish.role,
    pairs_with: dish.pairsWith || [],
    price: dish.price,
    yield_type: dish.yieldType,
    prep: dish.prep,
    festive: Boolean(dish.festive),
    updated_at: new Date().toISOString()
  };
}

function fromRow(row) {
  return {
    id: row.id,
    name: row.name,
    folder: normalizeFolder(row.folder),
    role: row.role,
    pairsWith: Array.isArray(row.pairs_with) ? row.pairs_with : [],
    price: row.price,
    yieldType: row.yield_type,
    prep: row.prep,
    festive: Boolean(row.festive)
  };
}

function writeLocalCache(normalized) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  window.dispatchEvent(new CustomEvent("qvvc:menu-updated", { detail: normalized }));
}

const DB = {
  storageKey: STORAGE_KEY,
  categories: FOLDER_CATEGORIES,

  stripAccents(str) {
    return stripAccents(str);
  },

  normalizeText(text) {
    return normalizeDishText(text, this.getAll());
  },

  normalizePairs(rawPairs, selfName = "") {
    return normalizeRelationalPairs(rawPairs, this.getAll(), selfName);
  },

  getAll() {
    let raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      for (const legacyKey of LEGACY_STORAGE_KEYS) {
        const legacy = localStorage.getItem(legacyKey);
        if (legacy) {
          try {
            const migrated = rebuildCatalog(JSON.parse(legacy));
            localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
            return migrated;
          } catch {
            // Continuar con siguiente clave
          }
        }
      }
      const initial = rebuildCatalog(DEFAULT_DISHES);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }

    try {
      return rebuildCatalog(JSON.parse(raw));
    } catch {
      return rebuildCatalog(DEFAULT_DISHES);
    }
  },

  saveAll(dishes) {
    const normalized = rebuildCatalog(dishes);
    writeLocalCache(normalized);
    this.syncRemote(normalized);
  },

  saveRelationalDish(updatedDish, previousName = "") {
    const current = this.getAll();
    const entry = {
      ...updatedDish,
      id: updatedDish.id || `d_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
    };

    const existingIdx = current.findIndex((item) => item.id === entry.id);
    const nextList = [...current];
    if (existingIdx >= 0) {
      nextList[existingIdx] = entry;
    } else {
      nextList.push(entry);
    }

    const cleanEntryName = normalizeDishText(entry.name, nextList);
    const cleanEntryKey = stripAccents(cleanEntryName);
    const prevKey = stripAccents(previousName);
    const selectedKeys = new Set(
      normalizeRelationalPairs(entry.pairsWith, nextList, cleanEntryName).map((n) => stripAccents(n))
    );

    const syncedList = nextList.map((item) => {
      if (item.id === entry.id) {
        return {
          ...item,
          name: cleanEntryName
        };
      }

      const itemKey = stripAccents(item.name);
      const filteredPairs = (item.pairsWith || []).filter((p) => {
        const pKey = stripAccents(p);
        return pKey !== cleanEntryKey && (!prevKey || pKey !== prevKey);
      });

      if (selectedKeys.has(itemKey)) {
        filteredPairs.push(cleanEntryName);
      }

      return {
        ...item,
        pairsWith: filteredPairs
      };
    });

    this.saveAll(syncedList);
    return this.getAll();
  },

  upsert(dish) {
    return this.saveRelationalDish(dish, "");
  },

  remove(id) {
    const target = this.getAll().find((item) => item.id === id);
    const targetKey = target ? stripAccents(target.name) : "";
    const filtered = this.getAll()
      .filter((item) => item.id !== id)
      .map((item) => ({
        ...item,
        pairsWith: (item.pairsWith || []).filter((p) => stripAccents(p) !== targetKey)
      }));
    this.saveAll(filtered);
    return filtered;
  },

  async pullRemote() {
    if (!isRemoteConfigured()) return this.getAll();

    try {
      const endpoint = `${SUPABASE_CONFIG.url}/rest/v1/${SUPABASE_CONFIG.table}?select=*`;
      const res = await fetch(endpoint, { headers: getRemoteHeaders() });
      if (!res.ok) {
        console.warn("Supabase pullRemote error:", res.status);
        return this.getAll();
      }

      const rows = await res.json();
      if (!Array.isArray(rows)) return this.getAll();

      if (rows.length === 0) {
        const localSeed = rebuildCatalog(this.getAll());
        writeLocalCache(localSeed);
        await this.syncRemote(localSeed);
        return localSeed;
      }

      const normalized = rebuildCatalog(rows.map(fromRow));
      writeLocalCache(normalized);
      return normalized;
    } catch (err) {
      console.warn("Supabase pullRemote network error:", err);
      return this.getAll();
    }
  },

  async syncRemote(dishes) {
    if (!isRemoteConfigured()) return;

    try {
      const normalized = rebuildCatalog(dishes);
      const endpoint = `${SUPABASE_CONFIG.url}/rest/v1/${SUPABASE_CONFIG.table}?on_conflict=id`;
      const headers = getRemoteHeaders({
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates"
      });

      const upsertRes = await fetch(endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify(normalized.map(toRow))
      });

      if (!upsertRes.ok) {
        const errBody = await upsertRes.text();
        console.warn("Supabase syncRemote upsert error:", upsertRes.status, errBody);
        return;
      }

      const remoteIdsRes = await fetch(
        `${SUPABASE_CONFIG.url}/rest/v1/${SUPABASE_CONFIG.table}?select=id`,
        { headers: getRemoteHeaders() }
      );

      if (remoteIdsRes.ok) {
        const remoteRows = await remoteIdsRes.json();
        const localIds = new Set(normalized.map((d) => d.id));
        const obsoleteIds = (remoteRows || [])
          .map((r) => r.id)
          .filter((id) => !localIds.has(id));

        if (obsoleteIds.length > 0) {
          const encodedIds = obsoleteIds.map((id) => `"${encodeURIComponent(id)}"`).join(",");
          await fetch(`${SUPABASE_CONFIG.url}/rest/v1/${SUPABASE_CONFIG.table}?id=in.(${encodedIds})`, {
            method: "DELETE",
            headers
          });
        }
      }
    } catch (err) {
      console.warn("Supabase syncRemote network error:", err);
    }
  }
};