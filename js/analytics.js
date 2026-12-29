function detectDelimiter(line) {
  const commas = (line.match(/,/g) || []).length;
  const semicolons = (line.match(/;/g) || []).length;
  return semicolons > commas ? ";" : ",";
}

function splitCsvLine(line, delimiter) {
  const result = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseDataset(text, fileName = "") {
  const trimmed = text.replace(/^\uFEFF/, "").trim();
  if (!trimmed) return [];

  if (fileName.endsWith(".json") || trimmed.startsWith("[")) {
    const data = JSON.parse(trimmed);
    return Array.isArray(data) ? normalizeRows(data) : [];
  }

  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];

  const delimiter = detectDelimiter(lines[0]);
  const headers = splitCsvLine(lines[0], delimiter).map((h) => h.toLowerCase());

  const rows = lines.slice(1).map((line) => {
    const cols = splitCsvLine(line, delimiter);
    return headers.reduce((acc, key, idx) => {
      acc[key] = cols[idx] ?? "";
      return acc;
    }, {});
  });

  return normalizeRows(rows);
}

function parseNumber(raw) {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : 0;
  const cleaned = String(raw).replace(/\s+/g, "").replace(",", ".");
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

function normalizeRows(rows) {
  return rows.map((r, i) => ({
    id: r.id ?? i + 1,
    item: String(r.item ?? r.name ?? r.titulo ?? `Registro ${i + 1}`).trim(),
    category: String(r.category ?? r.categoria ?? "Geral").trim() || "Geral",
    value: parseNumber(r.value ?? r.valor ?? 0),
    date: String(r.date ?? r.data ?? "-").trim() || "-"
  }));
}

export function computeMetrics(records) {
  const count = records.length;
  if (!count) {
    return { count: 0, total: 0, avg: 0, max: 0, min: 0, byCategory: [] };
  }

  let total = 0;
  let max = -Infinity;
  let min = Infinity;
  const byCategoryMap = new Map();

  for (const r of records) {
    total += r.value;
    if (r.value > max) max = r.value;
    if (r.value < min) min = r.value;
    byCategoryMap.set(r.category, (byCategoryMap.get(r.category) ?? 0) + r.value);
  }

  const byCategory = [...byCategoryMap.entries()]
    .map(([category, totalValue]) => ({
      category,
      totalValue,
      share: total ? (totalValue / total) * 100 : 0
    }))
    .sort((a, b) => b.totalValue - a.totalValue);

  return { count, total, avg: total / count, max, min, byCategory };
}

export function toCsv(records) {
  const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = ["item", "category", "value", "date"].join(",");
  const lines = records.map((r) =>
    [escape(r.item), escape(r.category), r.value, escape(r.date)].join(",")
  );
  return [header, ...lines].join("\n");
}