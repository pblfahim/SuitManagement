(function () {
  document.addEventListener("DOMContentLoaded", function () {
    const store = window.PBL_STORE;
    const shell = window.PBL_SHELL;
    const esc = store.escapeHtml;
    const mountEl = document.getElementById("suit-list-table-mount");
    const cardTplEl = document.getElementById("suit-card-template");
    const cardTemplate =
      (cardTplEl && cardTplEl.content && cardTplEl.content.querySelector(".cases-card")) ||
      (cardTplEl && cardTplEl.querySelector(".cases-card")) ||
      null;

    let activeFilter = store.getQueryParam("filter") || "all";
    let activeViewMode = store.getQueryParam("view") === "card" ? "card" : "list";
    let mountedTable = null;

    const searchPanel = shell.initSuitSearchPanel({
      requireSearch: false,
      onChange: renderTable
    });

    function computeFilteredCounts(suits) {
      if (!searchPanel.hasSearched()) return store.getSuitCounts();
      const counts = { all: suits.length, approved: 0, new: 0, editAllowed: 0, rejected: 0, needApproval: 0 };
      suits.forEach((s) => {
        if (s.status === "approved") counts.approved++;
        else if (s.status === "new") counts.new++;
        else if (s.status === "edit_allowed") counts.editAllowed++;
        else if (s.status === "rejected") counts.rejected++;
        else if (s.status === "need_approval") counts.needApproval++;
      });
      return counts;
    }

    function updateTabs(scopedSuits) {
      const counts = computeFilteredCounts(scopedSuits);

      document.getElementById("tab-all-count").textContent = counts.all;
      document.getElementById("tab-approved").innerHTML = `Approved <span class="tab-count">${counts.approved}</span>`;
      document.getElementById("tab-new-files").innerHTML = `New Files <span class="tab-count">${counts.new}</span>`;
      document.getElementById("tab-edit-allowed").innerHTML = `Edit Allowed <span class="tab-count">${counts.editAllowed}</span>`;
      document.getElementById("tab-rejected").innerHTML = `Rejected <span class="tab-count">${counts.rejected}</span>`;
      document.getElementById("tab-need-approval").innerHTML = `Need Approval <span class="tab-count">${counts.needApproval}</span>`;

      document.querySelectorAll("[data-filter]").forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.filter === activeFilter);
      });
    }

    function syncViewButtons() {
      document.querySelectorAll("[data-view-mode]").forEach((btn) => {
        const isCurrent = btn.dataset.viewMode === activeViewMode;
        btn.classList.toggle("is-active", isCurrent);
        btn.setAttribute("aria-pressed", String(isCurrent));
      });
    }

    function renderTable() {
      const state = store.getState();
      const refIso = store.isoTodayLocal();
      const prevQuery = mountedTable ? mountedTable.getQuery() : "";
      const scopedSuits = searchPanel.filterSuits(state.suits);
      updateTabs(scopedSuits);
      syncViewButtons();
      const filteredSuits = scopedSuits.filter((s) =>
        activeFilter === "all" ? true : s.status === activeFilter
      );

      const columns = [
        { key: "__index", label: "#" },
        {
          key: "zone",
          label: "Zone / Branch",
          renderHtml: (r) => `
            <div class="fw-semibold text-dark">${esc(r.zone)}</div>
            <div class="small text-muted">${esc(r.branch)}</div>
          `,
          exportText: (r) => `${r.zone} - ${r.branch}`
        },
        {
          key: "caseNo",
          label: "Suit / Case No.",
          renderHtml: (r) => {
            const acLabel = r.partyName || r.defendant || "";
            const st = window.PBL_SHELL.getStatusMeta(r.status);
            return `
              <div class="case-title-cell">
                <div class="d-flex align-items-center gap-2 flex-wrap">
                  <span class="case-no-main">${esc(r.caseNo)}</span>
                  <span class="status-pill ${st.cls}">${esc(st.label)}</span>
                </div>
                <div class="case-meta-sub">Dt. ${esc(r.filingDate)}${acLabel ? ` &bull; A/C: ${esc(acLabel)}` : ""}</div>
              </div>
            `;
          },
          exportText: (r) => `${r.caseNo}, dt. ${r.filingDate}, A/C: ${r.partyName || r.defendant || ""}`
        },
        {
          key: "suitValue",
          label: "Suit Value",
          renderHtml: (r) => `<div class="text-nowrap fw-semibold font-mono-num">BDT ${esc(store.formatMoney(r.suitValue))}</div>`,
          exportText: (r) => store.formatMoney(r.suitValue)
        },
        {
          key: "securityInformation",
          label: "Security Info",
          renderHtml: (r) => {
            const info = store.getSuitSecurityDisplay(r);
            return `<div class="security-summary-cell">${info ? esc(info) : '<span class="text-muted">—</span>'}</div>`;
          },
          exportText: (r) => store.getSuitSecurityDisplay(r)
        },
        {
          key: "nextDate",
          label: "Next Date",
          renderHtml: (r) => `<span class="text-nowrap fw-medium font-mono-num">${esc(r.nextDate)}</span>`
        },
        {
          key: "presentPosition",
          label: "Position",
          renderHtml: (r) => `<span class="badge bg-white text-dark border fw-semibold">${esc(r.presentPosition)}</span>`
        },
        {
          key: "panelLawyer",
          label: "Panel Lawyer",
          renderHtml: (r) =>
            store.getSuitPanelLawyerDisplay(r).map((n) => `<div class="small">${esc(n)}</div>`).join(""),
          exportText: (r) => store.getSuitPanelLawyerDisplay(r).join("; ")
        },
        {
          key: "partyContact",
          label: "Party Contact",
          renderHtml: (r) => `<span class="text-nowrap font-mono-num small">${esc(r.partyContact || "—")}</span>`
        },
        {
          key: "action",
          label: "Action",
          exportable: false,
          renderHtml: (r) =>
            `<button type="button" class="icon-action-btn" data-action="view-suit" data-id="${esc(r.id)}" aria-label="View suit ${esc(r.caseNo)}">${window.PBL_SVG.actionIcons.eye}</button>`
        }
      ];

      mountedTable = window.PBL_EXPORT.mountTable({
        container: mountEl,
        bannerTitle: "All Suit Files",
        tableClass: "pbl-table-accent",
        columns,
        rows: filteredSuits,
        pageSize: 10,
        exportFilename: "pubali_all_suit_files",
        searchPlaceholder: "Search case, zone, party, lawyer...",
        initialQuery: prevQuery,
        viewMode: activeViewMode,
        exportsInControls: true,
        controlsAlign: "left",
        buildCard: (row) => shell.buildSuitCard(cardTemplate, row, refIso),
        onRowAction: (action, id) => {
          if (action === "view-suit") {
            shell.openSuitDetailModal(id, renderTable);
          }
        }
      });
    }

    document.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", function () {
        activeFilter = this.dataset.filter;
        renderTable();
      });
    });

    document.querySelectorAll("[data-view-mode]").forEach((btn) => {
      btn.addEventListener("click", function () {
        const picked = this.dataset.viewMode === "card" ? "card" : "list";
        if (picked === activeViewMode) return;
        activeViewMode = picked;
        syncViewButtons();
        if (mountedTable) {
          mountedTable.setViewMode(activeViewMode);
        } else {
          renderTable();
        }
      });
    });

    if (mountEl) {
      mountEl.addEventListener("click", function (e) {
        const viewBtn = e.target.closest("[data-case-view]");
        if (viewBtn) {
          shell.openSuitDetailModal(viewBtn.dataset.caseView, renderTable);
          return;
        }
        const delBtn = e.target.closest("[data-case-del]");
        if (delBtn) {
          shell.confirmDeleteSuit(delBtn.dataset.caseDel, renderTable);
        }
      });
    }

    renderTable();
  });
})();
