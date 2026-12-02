window.PBL_EXPORT = (function () {
  function esc(v) {
    return window.PBL_STORE.escapeHtml(v);
  }

  function downloadBlob(content, mimeType, filename) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function toCsvCell(val) {
    const s = String(val === null || val === undefined ? "" : val).replace(/\r?\n/g, " ");
    if (/[",]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  }

  function notify(msg, tone) {
    const ui = window.PBL_SHELL || window.PBL_APP;
    if (ui && typeof ui.showToast === "function") {
      ui.showToast(msg, tone);
    }
  }

  function copyRows(headers, rows) {
    const lines = [headers.join("\t")].concat(
      rows.map((r) => r.map((c) => String(c ?? "").replace(/\r?\n/g, " ")).join("\t"))
    );
    const text = lines.join("\n");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => notify("Copied " + rows.length + " rows to clipboard.", "success"),
        () => notify("Clipboard permission denied; try CSV export.", "warning")
      );
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      notify("Copied " + rows.length + " rows to clipboard.", "success");
    }
  }

  function exportCsv(headers, rows, filename) {
    const csv = [headers.map(toCsvCell).join(",")]
      .concat(rows.map((r) => r.map(toCsvCell).join(",")))
      .join("\n");
    downloadBlob("\uFEFF" + csv, "text/csv;charset=utf-8;", filename + ".csv");
    notify("Exported " + filename + ".csv", "success");
  }

  function exportExcel(headers, rows, filename, title) {
    const headHtml = headers.map((h) => `<th>${esc(h)}</th>`).join("");
    const bodyHtml = rows
      .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`)
      .join("");
    const html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
      <head><meta charset="UTF-8"><title>${esc(title || filename)}</title></head>
      <body>
        <h3>Pubali Bank PLC. — ${esc(title || filename)}</h3>
        <table border="1"><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table>
      </body></html>`;
    downloadBlob(html, "application/vnd.ms-excel", filename + ".xls");
    notify("Exported " + filename + ".xls", "success");
  }

  function openPrintView(headers, rows, title, mode) {
    const headHtml = headers.map((h) => `<th>${esc(h)}</th>`).join("");
    const bodyHtml = rows
      .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`)
      .join("");
    const win = window.open("", "_blank", "width=1024,height=720");
    if (!win) {
      window.print();
      return;
    }
    const logoUrl = new URL("assets/images/pubali-bank-logo.svg", window.location.href).href;
    win.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>${esc(title)} — Pubali Bank PLC.</title>
        <style>
          body { font-family: Arial, sans-serif; font-size: 11px; color: #111; padding: 18px; }
          .report-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0b6b41; padding-bottom: 8px; margin-bottom: 12px; }
          .report-head h2 { margin: 2px 0 0; color: #0b6b41; font-size: 15px; }
          .report-logo { height: 32px; width: auto; display: block; margin-bottom: 4px; }
          table { width: 100%; border-collapse: collapse; }
          th, td { border: 1px solid #cbd5e1; padding: 5px 6px; text-align: left; vertical-align: top; }
          th { background: #0b6b41; color: #fff; }
          tr:nth-child(even) td { background: #f8fafc; }
          .note { font-size: 10px; color: #64748b; margin-top: 8px; }
        </style>
      </head>
      <body>
        <div class="report-head">
          <div>
            <img src="${esc(logoUrl)}" alt="Pubali Bank PLC." class="report-logo">
            <h2>Suit Management System &mdash; ${esc(title)}</h2>
          </div>
          <div style="text-align:right;">
            <div>Printed: ${new Date().toLocaleString()}</div>
            <div>Total Records: ${rows.length}</div>
          </div>
        </div>
        <table><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table>
        <div class="note">${mode === "pdf" ? "Use browser Print destination 'Save as PDF' to save PDF." : ""}</div>
      </body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 250);
  }

  /**
   * Reusable glassmorphic DataTable renderer with export toolbar, flicker-free search, and pagination.
   */
  function mountTable(options) {
    const {
      container,
      bannerTitle,
      tableClass = "",
      columns,
      rows,
      pageSize = 10,
      emptyMessage = "No data available in table",
      exportFilename = "pubali_suit_report",
      showExports = true,
      searchPlaceholder = "Search records...",
      initialQuery = "",
      viewMode = "list",
      buildCard = null,
      exportsInControls = false,
      controlsAlign = "between",
      onRowAction
    } = options;

    const state = {
      query: initialQuery,
      page: 1,
      viewMode: viewMode === "card" && typeof buildCard === "function" ? "card" : "list"
    };

    function getFiltered() {
      const q = state.query.trim().toLowerCase();
      if (!q) return rows;
      return rows.filter((row) =>
        columns.some((col) => {
          const text = col.exportText ? col.exportText(row) : row[col.key];
          return String(text ?? "").toLowerCase().includes(q);
        })
      );
    }

    function getExportMatrix(filteredRows) {
      const exportCols = columns.filter((c) => c.exportable !== false);
      const headers = exportCols.map((c) => c.label);
      const matrix = filteredRows.map((row, i) =>
        exportCols.map((c) => {
          if (c.key === "__index") return String(i + 1);
          return c.exportText ? c.exportText(row, i) : String(row[c.key] ?? "");
        })
      );
      return { headers, matrix };
    }

    const ths = columns
      .map((c) => `<th${c.width ? ` style="width:${c.width}"` : ""}>${esc(c.label)}</th>`)
      .join("");

    const exportHtml = showExports
      ? `<div class="dt-export-group" role="group" aria-label="Export table data">
           <button type="button" class="dt-export-btn" data-export="copy">Copy</button>
           <button type="button" class="dt-export-btn" data-export="csv">CSV</button>
           <button type="button" class="dt-export-btn" data-export="excel">Excel</button>
           <button type="button" class="dt-export-btn" data-export="pdf">PDF</button>
           <button type="button" class="dt-export-btn" data-export="print">Print</button>
         </div>`
      : "";

    const showExportsInHeader = Boolean(bannerTitle && !exportsInControls);
    const titleHeaderHtml = bannerTitle
      ? `<div class="dt-header-strip">
           <div class="dt-title-block">
             <h3 class="dt-title-text">${esc(bannerTitle)}</h3>
             <span class="dt-count-pill" data-dt-count>0 records</span>
           </div>
           ${showExportsInHeader ? exportHtml : ""}
         </div>`
      : "";

    const controlsLeftSlot =
      exportsInControls || !bannerTitle
        ? exportHtml || (controlsAlign === "left" ? "" : "<div></div>")
        : controlsAlign === "left"
          ? ""
          : "<div></div>";

    const controlsHtml = `
      <div class="dt-controls-bar${controlsAlign === "left" ? " dt-controls-bar-left" : ""}">
        ${controlsLeftSlot}
        <label class="dt-search-wrap mb-0">
          <span class="dt-search-icon" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </span>
          <input type="search" class="dt-search-input" value="${esc(state.query)}" placeholder="${esc(searchPlaceholder)}" aria-label="Search ${esc(bannerTitle || "table")}">
        </label>
      </div>
    `;

    container.innerHTML = `
      ${titleHeaderHtml}
      ${controlsHtml}
      <div class="pbl-table-responsive" data-dt-table-wrap>
        <table class="pbl-table ${tableClass}">
          <thead><tr>${ths}</tr></thead>
          <tbody data-dt-tbody></tbody>
        </table>
      </div>
      <div class="cases-list-cards d-none" data-dt-cards></div>
      <div class="dt-footer-bar">
        <div data-dt-summary>Showing <strong>0</strong> to <strong>0</strong> of <strong>0</strong> entries</div>
        <div class="dt-pagination" data-dt-pagination></div>
      </div>
    `;

    const countEl = container.querySelector("[data-dt-count]");
    const tableWrapEl = container.querySelector("[data-dt-table-wrap]");
    const tbodyEl = container.querySelector("[data-dt-tbody]");
    const cardsEl = container.querySelector("[data-dt-cards]");
    const summaryEl = container.querySelector("[data-dt-summary]");
    const paginationEl = container.querySelector("[data-dt-pagination]");
    const searchEl = container.querySelector(".dt-search-input");

    function updateBodyAndFooter() {
      const filtered = getFiltered();
      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      if (state.page > totalPages) state.page = totalPages;

      const startIdx = total === 0 ? 0 : (state.page - 1) * pageSize;
      const pageRows = filtered.slice(startIdx, startIdx + pageSize);

      if (countEl) {
        countEl.textContent = `${total} ${total === 1 ? "record" : "records"}`;
      }

      const useCards = state.viewMode === "card" && typeof buildCard === "function" && cardsEl;
      if (tableWrapEl) tableWrapEl.classList.toggle("d-none", Boolean(useCards));
      if (cardsEl) cardsEl.classList.toggle("d-none", !useCards);

      if (useCards) {
        if (pageRows.length === 0) {
          cardsEl.innerHTML = `<div class="dash-empty-box"><p class="small text-muted mb-0">${esc(emptyMessage)}</p></div>`;
        } else {
          const frag = document.createDocumentFragment();
          pageRows.forEach((row, idx) => {
            const card = buildCard(row, startIdx + idx + 1);
            if (card) frag.appendChild(card);
          });
          cardsEl.replaceChildren(frag);
        }
      } else if (pageRows.length === 0) {
        tbodyEl.innerHTML = `<tr><td colspan="${columns.length}" class="text-center py-4 text-muted">${esc(emptyMessage)}</td></tr>`;
      } else {
        tbodyEl.innerHTML = pageRows
          .map((row, idx) => {
            const globalIdx = startIdx + idx + 1;
            const tds = columns
              .map((col) => {
                if (col.key === "__index") return `<td class="text-muted fw-semibold">${globalIdx}</td>`;
                if (typeof col.renderHtml === "function") return `<td>${col.renderHtml(row, globalIdx)}</td>`;
                return `<td>${esc(row[col.key] ?? "")}</td>`;
              })
              .join("");
            return `<tr>${tds}</tr>`;
          })
          .join("");
      }

      const startDisp = total === 0 ? 0 : startIdx + 1;
      const endDisp = Math.min(startIdx + pageSize, total);
      summaryEl.innerHTML = `Showing <strong>${startDisp}</strong> to <strong>${endDisp}</strong> of <strong>${total}</strong> entries`;

      const pageNums = [];
      for (let p = 1; p <= totalPages; p++) {
        if (p === 1 || p === totalPages || Math.abs(p - state.page) <= 2) {
          pageNums.push(p);
        } else if (pageNums[pageNums.length - 1] !== "...") {
          pageNums.push("...");
        }
      }

      const pageButtonsHtml = pageNums
        .map((p) => {
          if (p === "...") return `<span class="px-1 text-muted">...</span>`;
          return `<button type="button" class="dt-page-btn ${p === state.page ? "active" : ""}" data-page="${p}">${p}</button>`;
        })
        .join("");

      paginationEl.innerHTML = `
        <button type="button" class="dt-page-btn" data-page="prev" ${state.page <= 1 ? "disabled" : ""}>Prev</button>
        ${pageButtonsHtml}
        <button type="button" class="dt-page-btn" data-page="next" ${state.page >= totalPages ? "disabled" : ""}>Next</button>
      `;

      paginationEl.querySelectorAll("[data-page]").forEach((btn) => {
        btn.addEventListener("click", function () {
          const val = this.dataset.page;
          if (val === "prev") state.page = Math.max(1, state.page - 1);
          else if (val === "next") state.page = Math.min(totalPages, state.page + 1);
          else state.page = Number(val);
          updateBodyAndFooter();
        });
      });

      if (typeof onRowAction === "function") {
        tbodyEl.querySelectorAll("[data-action]").forEach((btn) => {
          btn.addEventListener("click", function () {
            onRowAction(this.dataset.action, this.dataset.id, this);
          });
        });
      }
    }

    if (searchEl) {
      searchEl.addEventListener("input", function (e) {
        state.query = e.target.value;
        state.page = 1;
        updateBodyAndFooter();
      });
    }

    container.querySelectorAll("[data-export]").forEach((btn) => {
      btn.addEventListener("click", function () {
        const kind = this.dataset.export;
        const { headers, matrix } = getExportMatrix(getFiltered());
        if (kind === "copy") copyRows(headers, matrix);
        else if (kind === "csv") exportCsv(headers, matrix, exportFilename);
        else if (kind === "excel") exportExcel(headers, matrix, exportFilename, bannerTitle || exportFilename);
        else if (kind === "pdf") openPrintView(headers, matrix, bannerTitle || exportFilename, "pdf");
        else if (kind === "print") openPrintView(headers, matrix, bannerTitle || exportFilename, "print");
      });
    });

    updateBodyAndFooter();
    return {
      refresh: updateBodyAndFooter,
      setViewMode: function (mode) {
        state.viewMode = mode === "card" && typeof buildCard === "function" ? "card" : "list";
        updateBodyAndFooter();
      },
      getQuery: function () {
        return state.query;
      }
    };
  }

  return {
    mountTable,
    copyRows,
    exportCsv,
    exportExcel,
    openPrintView
  };
})();
