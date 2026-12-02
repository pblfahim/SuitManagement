(function () {
  document.addEventListener("DOMContentLoaded", function () {
    const store = window.PBL_STORE;
    const shell = window.PBL_SHELL;
    const esc = store.escapeHtml;

    const searchPanel = shell.initSuitSearchPanel({
      requireSearch: true,
      onChange: renderResults
    });

    function renderResults() {
      const hasSearched = searchPanel.hasSearched();
      const results = searchPanel.filterSuits(store.getState().suits);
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
          renderHtml: (r) => `
            <div class="fw-semibold text-dark">${esc(r.caseNo)}</div>
            <div class="small text-muted">Dt. ${esc(r.filingDate)}</div>
          `,
          exportText: (r) => `${r.caseNo}, dt. ${r.filingDate}`
        },
        {
          key: "suitValue",
          label: "Suit Value",
          renderHtml: (r) => `<span class="fw-semibold font-mono-num text-nowrap">BDT ${esc(store.formatMoney(r.suitValue))}</span>`,
          exportText: (r) => store.formatMoney(r.suitValue)
        },
        {
          key: "securityNature",
          label: "Security Type",
          renderHtml: (r) => esc(r.securityNature || "—"),
          exportText: (r) => r.securityNature || ""
        },
        {
          key: "nextDate",
          label: "Next Date",
          renderHtml: (r) => `<span class="font-mono-num text-nowrap">${esc(r.nextDate)}</span>`
        },
        {
          key: "presentPosition",
          label: "Position",
          renderHtml: (r) => `<span class="badge bg-white text-dark border fw-semibold">${esc(r.presentPosition)}</span>`
        },
        {
          key: "panelLawyer",
          label: "Panel Lawyer",
          renderHtml: (r) => store.getSuitPanelLawyerDisplay(r).map((n) => `<div class="small">${esc(n)}</div>`).join(""),
          exportText: (r) => store.getSuitPanelLawyerDisplay(r).join("; ")
        },
        {
          key: "partyContact",
          label: "Party Contact",
          renderHtml: (r) => `<span class="font-mono-num small text-nowrap">${esc(r.partyContact || "—")}</span>`
        },
        {
          key: "action",
          label: "Action",
          exportable: false,
          renderHtml: (r) =>
            `<button type="button" class="icon-action-btn" data-action="view-suit" data-id="${esc(r.id)}" aria-label="View suit ${esc(r.caseNo)}">${window.PBL_SVG.actionIcons.eye}</button>`
        }
      ];

      window.PBL_EXPORT.mountTable({
        container: document.getElementById("search-result-mount"),
        bannerTitle: "Search Results",
        tableClass: "pbl-table-accent",
        columns,
        rows: results,
        pageSize: 10,
        showExports: hasSearched && results.length > 0,
        emptyMessage: hasSearched
          ? "No suit records match your search criteria."
          : "Choose criteria above and click Run Search to view matching suits.",
        exportFilename: "pubali_search_results",
        onRowAction: (action, id) => {
          if (action === "view-suit") {
            shell.openSuitDetailModal(id, renderResults);
          }
        }
      });
    }

    renderResults();
  });
})();
