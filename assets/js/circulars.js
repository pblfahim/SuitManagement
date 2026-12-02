(function () {
  document.addEventListener("DOMContentLoaded", function () {
    const store = window.PBL_STORE;
    const shell = window.PBL_SHELL;
    const exporter = window.PBL_EXPORT;
    const esc = store.escapeHtml;
    const state = store.getState();

    const leftMount = document.getElementById("cir-left-mount");
    const rightMount = document.getElementById("cir-right-mount");
    const midMount = document.getElementById("cir-mid-mount");
    const kpiGridEl = document.getElementById("cir-kpi-grid");
    const lawsSearchEl = document.getElementById("cir-laws-search");
    const sessionPdfUrls = new Map();

    let activeFilter = "all";
    let activeViewMode = "card";
    let mountedTable = null;

    function getCircularAuthority(cir) {
      const ref = String((cir && cir.ref) || "").toUpperCase();
      const title = String((cir && cir.title) || "").toUpperCase();
      return ref.startsWith("PBL") || title.startsWith("PBL") ? "pbl" : "bb";
    }

    function getCircularYear(cir) {
      const dt = store.parseDmy(cir && cir.date);
      return dt && !Number.isNaN(dt.getTime()) ? dt.getFullYear() : 0;
    }

    function getAllActs() {
      const acts = [];
      (state.necessaryLaws || []).forEach((group) => {
        (group.acts || []).forEach((act) => acts.push(act));
      });
      return acts;
    }

    function getFilteredCirculars() {
      const all = Array.isArray(state.circulars) ? state.circulars : [];
      if (activeFilter === "bb") return all.filter((c) => getCircularAuthority(c) === "bb");
      if (activeFilter === "pbl") return all.filter((c) => getCircularAuthority(c) === "pbl");
      if (activeFilter === "recent") return all.filter((c) => getCircularYear(c) >= 2021);
      return all;
    }

    function downloadCircularText(cir) {
      if (!cir) return;
      const content =
        `PUBALI BANK PLC. - SUIT MANAGEMENT SYSTEM\n` +
        `Reference: ${cir.ref || "Circular"}\n` +
        `Date: ${cir.date || "N/A"}\n` +
        `Title: ${cir.title}\n\n` +
        `Summary:\n${cir.summary || ""}\n`;
      const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Circular_${cir.sl}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      shell.showToast("Circular summary downloaded.", "success");
    }

    function renderKpiAndTabs() {
      const all = Array.isArray(state.circulars) ? state.circulars : [];
      const bbCount = all.filter((c) => getCircularAuthority(c) === "bb").length;
      const pblCount = all.filter((c) => getCircularAuthority(c) === "pbl").length;
      const recentCount = all.filter((c) => getCircularYear(c) >= 2021).length;
      const actCount = getAllActs().length;
      const pdfCount = (state.lawsPdf || []).length;

      document.getElementById("cir-tab-all-count").textContent = all.length;
      document.getElementById("cir-tab-bb-count").textContent = bbCount;
      document.getElementById("cir-tab-pbl-count").textContent = pblCount;
      document.getElementById("cir-tab-recent-count").textContent = recentCount;
      document.getElementById("cir-repo-meta").textContent = `${all.length} Directives Indexed`;

      document.querySelectorAll("[data-cir-filter]").forEach((btn) => {
        const isCurrent = btn.dataset.cirFilter === activeFilter;
        btn.classList.toggle("is-active", isCurrent);
        btn.setAttribute("aria-selected", String(isCurrent));
      });

      const cards = [
        {
          action: "filter",
          value: "all",
          label: "Total Circulars",
          val: all.length,
          sub: "BB & PBL regulatory directives",
          tone: "",
          active: activeFilter === "all",
          icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`
        },
        {
          action: "filter",
          value: "bb",
          label: "Bangladesh Bank",
          val: bbCount,
          sub: "BRPD, PSD & DOS circulars",
          tone: "tone-teal",
          active: activeFilter === "bb",
          icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18"/><path d="M5 21V9"/><path d="M9 21V9"/><path d="M15 21V9"/><path d="M19 21V9"/><path d="M2 9h20L12 3 2 9z"/></svg>`
        },
        {
          action: "filter",
          value: "pbl",
          label: "Pubali Bank PLC.",
          val: pblCount,
          sub: "Head Office Law & Recovery",
          tone: "",
          active: activeFilter === "pbl",
          icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`
        },
        {
          action: "scroll-laws",
          value: "laws",
          label: "Statutory Acts & PDFs",
          val: `${actCount} Acts`,
          sub: `${pdfCount} PDF document${pdfCount === 1 ? "" : "s"} archived`,
          tone: "tone-amber",
          active: false,
          icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v18"/><path d="M5 7h14"/><path d="M3 14l2-7 2 7a2 2 0 0 1-4 0z"/><path d="M17 14l2-7 2 7a2 2 0 0 1-4 0z"/><path d="M8 21h8"/></svg>`
        }
      ];

      kpiGridEl.innerHTML = cards
        .map(
          (c) => `
            <button type="button" class="cir-kpi-card ${c.tone} ${c.active ? "is-active" : ""}" data-cir-kpi="${esc(c.action)}" data-cir-kpi-val="${esc(c.value)}">
              <div class="cir-kpi-head">
                <span class="cir-kpi-label">${esc(c.label)}</span>
                <span class="cir-kpi-badge" aria-hidden="true">${c.icon}</span>
              </div>
              <div class="cir-kpi-value">${esc(c.val)}</div>
              <div class="cir-kpi-sub">${esc(c.sub)}</div>
            </button>
          `
        )
        .join("");
    }

    function buildCircularCard(cir) {
      const auth = getCircularAuthority(cir);
      const authLabel = auth === "pbl" ? "Pubali Bank PLC." : "Bangladesh Bank";
      const authClass = auth === "pbl" ? "cir-auth-pbl" : "cir-auth-bb";
      const prettyDate = store.formatPrettyDate(cir.date);

      const card = document.createElement("article");
      card.className = "cir-card";
      card.innerHTML = `
        <div>
          <div class="cir-card-top">
            <div class="cir-card-badges">
              <span class="cir-auth-pill ${authClass}">${esc(authLabel)}</span>
              ${cir.ref ? `<span class="cir-ref-pill font-mono-num">${esc(cir.ref)}</span>` : ""}
            </div>
            <span class="cir-date-pill font-mono-num">${esc(prettyDate)}</span>
          </div>
          <h4 class="cir-card-title">${esc(cir.title)}</h4>
          <p class="cir-card-summary">${esc(cir.summary || "No summary recorded.")}</p>
        </div>
        <div class="cir-card-actions">
          <span class="cir-sl-tag font-mono-num">#${String(cir.sl).padStart(2, "0")}</span>
          <div class="d-flex align-items-center gap-2">
            <button type="button" class="btn btn-pbl-soft btn-sm" data-cir-dl="${esc(cir.sl)}">Download .txt</button>
            <button type="button" class="btn btn-pbl-green btn-sm" data-cir-view="${esc(cir.sl)}">Read Summary</button>
          </div>
        </div>
      `;
      return card;
    }

    function syncViewButtons() {
      document.querySelectorAll("[data-cir-view-mode]").forEach((btn) => {
        const isCurrent = btn.dataset.cirViewMode === activeViewMode;
        btn.classList.toggle("is-active", isCurrent);
        btn.setAttribute("aria-pressed", String(isCurrent));
      });
    }

    function renderCirculars() {
      renderKpiAndTabs();
      syncViewButtons();
      const prevQuery = mountedTable ? mountedTable.getQuery() : "";
      const rows = getFilteredCirculars();

      mountedTable = exporter.mountTable({
        container: leftMount,
        tableClass: "pbl-table-accent",
        showExports: true,
        exportsInControls: true,
        exportFilename: "pubali_regulatory_circulars",
        pageSize: 6,
        searchPlaceholder: "Search circular title, ref, or summary...",
        initialQuery: prevQuery,
        viewMode: activeViewMode,
        buildCard: buildCircularCard,
        columns: [
          { key: "sl", label: "SL", width: "56px" },
          {
            key: "authority",
            label: "Authority",
            width: "150px",
            renderHtml: (r) => {
              const isPbl = getCircularAuthority(r) === "pbl";
              return `<span class="cir-auth-pill ${isPbl ? "cir-auth-pbl" : "cir-auth-bb"}">${isPbl ? "Pubali Bank PLC." : "Bangladesh Bank"}</span>`;
            },
            exportText: (r) => (getCircularAuthority(r) === "pbl" ? "Pubali Bank PLC." : "Bangladesh Bank")
          },
          {
            key: "title",
            label: "Circular Title & Summary",
            renderHtml: (r) => `
              <div class="fw-semibold text-dark">${esc(r.title)}</div>
              <div class="small text-muted">${esc(r.ref || "")}${r.summary ? ` &mdash; ${esc(r.summary)}` : ""}</div>
            `,
            exportText: (r) => `${r.title} (${r.ref || ""}) ${r.summary || ""}`
          },
          {
            key: "date",
            label: "Issued Date",
            width: "120px",
            renderHtml: (r) => `<span class="text-nowrap font-mono-num small">${esc(store.formatPrettyDate(r.date))}</span>`,
            exportText: (r) => r.date || ""
          },
          {
            key: "action",
            label: "Actions",
            width: "130px",
            exportable: false,
            renderHtml: (r) => `
              <div class="d-flex justify-content-center gap-1">
                <button type="button" class="icon-action-btn" data-cir-view="${esc(r.sl)}" title="Read Summary" aria-label="Read ${esc(r.title)}">${window.PBL_SVG.actionIcons.eye}</button>
                <button type="button" class="icon-action-btn" data-cir-dl="${esc(r.sl)}" title="Download .txt" aria-label="Download ${esc(r.title)}">${window.PBL_SVG.actionIcons.download}</button>
              </div>
            `
          }
        ],
        rows
      });
    }

    function renderNecessaryLaws() {
      const q = lawsSearchEl ? lawsSearchEl.value.trim().toLowerCase() : "";
      const acts = getAllActs().filter((act) => {
        if (!q) return true;
        return `${act.name} ${act.section} ${act.summary}`.toLowerCase().includes(q);
      });

      if (!acts.length) {
        rightMount.innerHTML = `
          <div class="dash-empty-box">
            <p class="small text-muted mb-0">No statutory enactments match "${esc(lawsSearchEl.value.trim())}".</p>
          </div>
        `;
        return;
      }

      rightMount.innerHTML = acts
        .map(
          (act, idx) => `
            <article class="cir-law-card">
              <div class="cir-law-num font-mono-num">${String(idx + 1).padStart(2, "0")}</div>
              <div class="cir-law-body">
                <div class="cir-law-head">
                  <h4 class="cir-law-title">${esc(act.name)}</h4>
                  <span class="cir-law-section-pill">${esc(act.section)}</span>
                </div>
                <p class="cir-law-summary">${esc(act.summary)}</p>
              </div>
            </article>
          `
        )
        .join("");
    }

    function formatBytes(bytes) {
      const n = Number(bytes) || 0;
      if (n < 1024) return `${n} B`;
      if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
      return `${(n / (1024 * 1024)).toFixed(2)} MB`;
    }

    function renderPdfVault() {
      const list = Array.isArray(state.lawsPdf) ? state.lawsPdf : [];
      document.getElementById("cir-pdf-count-pill").textContent = `${list.length} ${list.length === 1 ? "file" : "files"}`;
      renderKpiAndTabs();

      if (!list.length) {
        midMount.innerHTML = `
          <div class="cir-pdf-empty">
            <div class="cir-pdf-icon-badge mb-2" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            </div>
            <div class="fw-semibold small text-dark mb-1">No PDF law documents archived yet</div>
            <p class="small text-muted mb-0">Use the upload bar above to attach statute or circular PDFs for quick reference.</p>
          </div>
        `;
        return;
      }

      midMount.innerHTML = list
        .map((doc) => {
          const hasBlob = sessionPdfUrls.has(String(doc.sl));
          return `
            <div class="cir-pdf-item">
              <div class="cir-pdf-item-main">
                <div class="cir-pdf-item-title">${esc(doc.title)}</div>
                <div class="cir-pdf-item-meta font-mono-num">${esc(doc.fileName || "Document.pdf")}${doc.sizeLabel ? ` &bull; ${esc(doc.sizeLabel)}` : ""}${doc.addedDate ? ` &bull; ${esc(doc.addedDate)}` : ""}</div>
              </div>
              <div class="d-flex align-items-center gap-1 flex-shrink-0">
                ${hasBlob ? `<a href="${esc(sessionPdfUrls.get(String(doc.sl)))}" target="_blank" rel="noopener noreferrer" class="btn btn-pbl-soft btn-sm">Open</a>` : ""}
                <button type="button" class="icon-action-btn" data-pdf-del="${esc(doc.sl)}" title="Remove PDF" aria-label="Remove ${esc(doc.title)}">${window.PBL_SVG.actionIcons.trash}</button>
              </div>
            </div>
          `;
        })
        .join("");
    }

    function openPrimaryLawsModal() {
      const firstGroup = (state.necessaryLaws || [])[0];
      if (firstGroup) shell.openNecessaryLawsModal(firstGroup);
    }

    leftMount.addEventListener("click", (e) => {
      const viewBtn = e.target.closest("[data-cir-view]");
      if (viewBtn) {
        const cir = (state.circulars || []).find((c) => String(c.sl) === String(viewBtn.dataset.cirView));
        if (cir) shell.openCircularModal(cir);
        return;
      }
      const dlBtn = e.target.closest("[data-cir-dl]");
      if (dlBtn) {
        const cir = (state.circulars || []).find((c) => String(c.sl) === String(dlBtn.dataset.cirDl));
        downloadCircularText(cir);
      }
    });

    document.querySelectorAll("[data-cir-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.cirFilter;
        renderCirculars();
      });
    });

    document.querySelectorAll("[data-cir-view-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.cirViewMode === "list" ? "list" : "card";
        if (mode === activeViewMode) return;
        activeViewMode = mode;
        syncViewButtons();
        if (mountedTable) mountedTable.setViewMode(activeViewMode);
        else renderCirculars();
      });
    });

    kpiGridEl.addEventListener("click", (e) => {
      const card = e.target.closest("[data-cir-kpi]");
      if (!card) return;
      if (card.dataset.cirKpi === "filter") {
        activeFilter = card.dataset.cirKpiVal;
        renderCirculars();
      } else if (card.dataset.cirKpi === "scroll-laws") {
        const target = document.getElementById("cir-laws-section");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    if (lawsSearchEl) {
      lawsSearchEl.addEventListener("input", renderNecessaryLaws);
    }

    document.getElementById("cir-open-digest-btn").addEventListener("click", openPrimaryLawsModal);
    document.getElementById("cir-laws-modal-btn").addEventListener("click", openPrimaryLawsModal);

    document.getElementById("cir-export-csv-btn").addEventListener("click", () => {
      const rows = getFilteredCirculars().map((c) => [
        c.sl,
        getCircularAuthority(c) === "pbl" ? "Pubali Bank PLC." : "Bangladesh Bank",
        c.ref || "",
        c.title || "",
        c.date || "",
        c.summary || ""
      ]);
      exporter.exportCsv(["SL", "Authority", "Reference", "Title", "Issued Date", "Summary"], rows, "pubali_circulars");
    });

    const pdfTitleEl = document.getElementById("cir-pdf-title");
    const pdfFileEl = document.getElementById("cir-pdf-file");
    pdfFileEl.addEventListener("change", () => {
      const f = pdfFileEl.files && pdfFileEl.files[0];
      if (f && !pdfTitleEl.value.trim()) {
        pdfTitleEl.value = f.name.replace(/\.pdf$/i, "");
      }
    });

    document.getElementById("cir-pdf-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const file = pdfFileEl.files && pdfFileEl.files[0];
      const title = pdfTitleEl.value.trim() || (file ? file.name.replace(/\.pdf$/i, "") : "");
      if (!file && !title) {
        shell.showToast("Select a PDF file or enter a document title first.", "warning");
        return;
      }
      const nextSl = `pdf-${Date.now()}`;
      if (file) {
        sessionPdfUrls.set(nextSl, URL.createObjectURL(file));
      }
      if (!Array.isArray(state.lawsPdf)) state.lawsPdf = [];
      state.lawsPdf.unshift({
        sl: nextSl,
        title,
        fileName: file ? file.name : `${title}.pdf`,
        sizeLabel: file ? formatBytes(file.size) : "Reference",
        addedDate: store.formatPrettyDate(store.isoTodayLocal())
      });
      store.saveState();
      pdfTitleEl.value = "";
      pdfFileEl.value = "";
      renderPdfVault();
      shell.showToast("PDF document added to archive.", "success");
    });

    midMount.addEventListener("click", (e) => {
      const delBtn = e.target.closest("[data-pdf-del]");
      if (!delBtn) return;
      const targetId = String(delBtn.dataset.pdfDel);
      const doc = (state.lawsPdf || []).find((d) => String(d.sl) === targetId);
      if (!doc) return;
      shell.openConfirmModal(`Remove "${doc.title}" from the PDF archive?`, () => {
        if (sessionPdfUrls.has(targetId)) {
          URL.revokeObjectURL(sessionPdfUrls.get(targetId));
          sessionPdfUrls.delete(targetId);
        }
        state.lawsPdf = state.lawsPdf.filter((d) => String(d.sl) !== targetId);
        store.saveState();
        renderPdfVault();
        shell.showToast("PDF document removed.", "success");
      });
    });

    renderCirculars();
    renderNecessaryLaws();
    renderPdfVault();
  });
})();
