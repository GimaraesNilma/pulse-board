function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function renderCategoryOptions(selectEl, records, selectedValue) {
  const categories = [...new Set(records.map((r) => r.category))].sort();
  selectEl.innerHTML = `<option value="all">Todas as categorias</option>`;
  for (const cat of categories) {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    if (cat === selectedValue) opt.selected = true;
    selectEl.appendChild(opt);
  }
}

export function renderKpis(container, metrics) {
  const fmt = (n) => n.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
  container.innerHTML = `
    <div class="kpi-card"><div class="kpi-label">Registros</div><div class="kpi-value">${metrics.count}</div></div>
    <div class="kpi-card"><div class="kpi-label">Soma total</div><div class="kpi-value">${fmt(metrics.total)}</div></div>
    <div class="kpi-card"><div class="kpi-label">Média</div><div class="kpi-value">${fmt(metrics.avg)}</div></div>
    <div class="kpi-card"><div class="kpi-label">Máximo</div><div class="kpi-value">${fmt(metrics.max)}</div></div>
    <div class="kpi-card"><div class="kpi-label">Mínimo</div><div class="kpi-value">${fmt(metrics.min)}</div></div>
  `;
}

export function renderBars(container, byCategory) {
  if (!byCategory.length) {
    container.innerHTML = `<p class="status">Sem dados para exibir.</p>`;
    return;
  }
  const max = Math.max(...byCategory.map((c) => c.totalValue), 1);
  container.innerHTML = byCategory
    .map((c) => {
      const pct = Math.round((c.totalValue / max) * 100);
      return `
        <div class="bar-row">
          <span>${escapeHtml(c.category)}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
          <span>${c.totalValue.toLocaleString("pt-BR")} (${c.share.toFixed(1)}%)</span>
        </div>
      `;
    })
    .join("");
}

export function renderTable(tbody, records) {
  if (!records.length) {
    tbody.innerHTML = `<tr><td colspan="4" class="status">Nenhum registo corresponde ao filtro.</td></tr>`;
    return;
  }
  tbody.innerHTML = records
    .map(
      (r) => `
        <tr>
          <td>${escapeHtml(r.item)}</td>
          <td>${escapeHtml(r.category)}</td>
          <td>${r.value.toLocaleString("pt-BR")}</td>
          <td>${escapeHtml(r.date)}</td>
        </tr>
      `
    )
    .join("");
}

export function updateSortIndicators(buttons, sortState) {
  for (const btn of buttons) {
    const key = btn.dataset.sort;
    btn.setAttribute("aria-sort", key === sortState.key ? sortState.dir : "none");
  }
}