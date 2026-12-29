import { clearRecords, loadRecords, saveRecords } from "./db.js";
import { computeMetrics, parseDataset, toCsv } from "./analytics.js";
import {
  renderBars,
  renderCategoryOptions,
  renderKpis,
  renderTable,
  updateSortIndicators
} from "./ui.js";

const SAMPLE_DATA = [
  { item: "Dashboard Vendas", category: "BI", value: 4200, date: "2026-12-01" },
  { item: "Pipeline ETL", category: "Dados", value: 3100, date: "2026-12-05" },
  { item: "Landing Page", category: "Web", value: 1950, date: "2026-12-10" },
  { item: "Automação API", category: "Dados", value: 2800, date: "2026-12-18" }
];

const els = {
  fileInput: document.getElementById("fileInput"),
  loadSampleBtn: document.getElementById("loadSampleBtn"),
  searchInput: document.getElementById("searchInput"),
  categoryFilter: document.getElementById("categoryFilter"),
  exportCsvBtn: document.getElementById("exportCsvBtn"),
  exportJsonBtn: document.getElementById("exportJsonBtn"),
  clearDbBtn: document.getElementById("clearDbBtn"),
  statusMsg: document.getElementById("statusMsg"),
  kpiGrid: document.getElementById("kpiGrid"),
  chartBars: document.getElementById("chartBars"),
  recordsBody: document.getElementById("recordsBody"),
  sortButtons: [...document.querySelectorAll(".sort-btn")]
};

let allRecords = [];
let sortState = { key: "value", dir: "descending" };

function getCategoryFromUrl() {
  return new URLSearchParams(window.location.search).get("category") || "all";
}

function setCategoryInUrl(category) {
  const url = new URL(window.location.href);
  if (category === "all") url.searchParams.delete("category");
  else url.searchParams.set("category", category);
  window.history.replaceState({}, "", url);
}

function sortRecords(list) {
  const { key, dir } = sortState;
  const factor = dir === "ascending" ? 1 : -1;
  return [...list].sort((a, b) => {
    if (key === "value") return (a.value - b.value) * factor;
    return String(a[key]).localeCompare(String(b[key]), "pt-BR") * factor;
  });
}

function getFilteredRecords() {
  const selected = getCategoryFromUrl();
  const query = els.searchInput.value.trim().toLowerCase();
  return allRecords.filter((r) => {
    const matchCategory = selected === "all" || r.category === selected;
    const matchQuery =
      !query ||
      r.item.toLowerCase().includes(query) ||
      r.category.toLowerCase().includes(query);
    return matchCategory && matchQuery;
  });
}

function refresh() {
  const selected = getCategoryFromUrl();
  renderCategoryOptions(els.categoryFilter, allRecords, selected);
  updateSortIndicators(els.sortButtons, sortState);

  const filtered = sortRecords(getFilteredRecords());
  const metrics = computeMetrics(filtered);
  renderKpis(els.kpiGrid, metrics);
  renderBars(els.chartBars, metrics.byCategory);
  renderTable(els.recordsBody, filtered);
}

function downloadFile(content, fileName, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(a.href);
}

async function applyRecords(records, label) {
  allRecords = records;
  await saveRecords(records);
  els.statusMsg.textContent = `${label}: ${records.length} registro(s) salvo(s) no IndexedDB.`;
  refresh();
}

els.loadSampleBtn.addEventListener("click", () => applyRecords(SAMPLE_DATA, "Exemplo carregado"));

els.fileInput.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = parseDataset(text, file.name.toLowerCase());
    if (!parsed.length) {
      els.statusMsg.textContent = "Nenhum registo válido encontrado no ficheiro.";
      return;
    }
    await applyRecords(parsed, `Arquivo ${file.name}`);
  } catch {
    els.statusMsg.textContent = "Erro ao ler o ficheiro. Verifique o formato CSV ou JSON.";
  } finally {
    e.target.value = "";
  }
});

els.searchInput.addEventListener("input", refresh);

els.categoryFilter.addEventListener("change", (e) => {
  setCategoryInUrl(e.target.value);
  refresh();
});

window.addEventListener("popstate", refresh);

for (const btn of els.sortButtons) {
  btn.addEventListener("click", () => {
    const key = btn.dataset.sort;
    sortState =
      sortState.key === key
        ? { key, dir: sortState.dir === "ascending" ? "descending" : "ascending" }
        : { key, dir: key === "value" ? "descending" : "ascending" };
    refresh();
  });
}

els.exportJsonBtn.addEventListener("click", () => {
  downloadFile(JSON.stringify(allRecords, null, 2), "pulse-board-export.json", "application/json");
});

els.exportCsvBtn.addEventListener("click", () => {
  downloadFile(toCsv(allRecords), "pulse-board-export.csv", "text/csv;charset=utf-8;");
});

els.clearDbBtn.addEventListener("click", async () => {
  await clearRecords();
  allRecords = [];
  setCategoryInUrl("all");
  els.searchInput.value = "";
  els.statusMsg.textContent = "Dados removidos do IndexedDB.";
  refresh();
});

(async function init() {
  allRecords = await loadRecords();
  if (!allRecords.length) allRecords = SAMPLE_DATA;
  refresh();
})();