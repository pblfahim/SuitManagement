(function () {
  document.addEventListener("DOMContentLoaded", function () {
    const store = window.PBL_STORE;
    const esc = store.escapeHtml;
    const state = store.getState();

    let activeFilter = store.getQueryParam("filter") || "all";

    function updateFilterTabButtons() {
      const counts = store.getSuitCounts();
      document.getElementById("tab-new-files").textContent = `New Files (${counts.new})`;
      document.getElementById("tab-edit-allowed").textContent = `Edit Allowed (${counts.editAllowed})`;
      document.getElementById("tab-rejected").textContent = `Rejected (${counts.rejected})`;
      document.getElementById("tab-need-approval").textContent = `Need Approval (${counts.needApproval})`;

      document.querySelectorAll("[data-filter]").forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.filter === activeFilter);
      });
    }

    function renderTable() {
      updateFilterTabButtons();
      const filteredSuits = state.suits.filter((s) =>
        activeFilter === "all" ? true : s.status === activeFilter
      );

      const columns = [
        { key: "__index", label: "#" },
        { key: "zone", label: "Zone" },
        { key: "branch", label: "Branch" },
        {
          key: "caseNo",
          label: "Suit/Case No.",
          renderHtml: (r) => {
            const acLabel = r.partyName || r.defendant || "";
            return `<div>${esc(r.caseNo)}, dt. ${esc(r.filingDate)}${acLabel ? `, A/C: ${esc(acLabel)}` : ""}</div>`;
          },
          exportText: (r) => `${r.caseNo}, dt. ${r.filingDate}, A/C: ${r.partyName || r.defendant || ""}`
        },
        {
          key: "suitValue",
          label: "Suit Value",
          renderHtml: (r) => `<div class="text-nowrap">${esc(store.formatMoney(r.suitValue))}</div>`,
          exportText: (r) => store.formatMoney(r.suitValue)
        },
        {
          key: "securityInformation",
          label: "Security Information",
          renderHtml: (r) => esc(store.getSuitSecurityDisplay(r)),
          exportText: (r) => store.getSuitSecurityDisplay(r)
        },
        { key: "nextDate", label: "Next Date" },
        { key: "presentPosition", label: "Present Position" },
        {
          key: "panelLawyer",
          label: "Panel Lawyer Name",
          renderHtml: (r) =>
            store.getSuitPanelLawyerDisplay(r).map((n) => `<div>${esc(n)}</div>`).join(""),
          exportText: (r) => store.getSuitPanelLawyerDisplay(r).join("; ")
        },
        { key: "partyContact", label: "Party Contact" },
        {
          key: "action",
          label: "Action",
          exportable: false,
          renderHtml: (r) =>
            `<button type="button" class="icon-action-btn" data-action="view-suit" data-id="${esc(r.id)}" aria-label="View suit ${esc(r.caseNo)}">${window.PBL_SVG.actionIcons.eye}</button>`
        }
      ];

      window.PBL_EXPORT.mountTable({
        container: document.getElementById("suit-list-table-mount"),
        bannerTitle: "All Suit Files",
        tableClass: "pbl-table-olive",
        columns,
        rows: filteredSuits,
        pageSize: 10,
        exportFilename: "pubali_all_suit_files",
        onRowAction: (action, id) => {
          if (action === "view-suit") {
            window.PBL_SHELL.openSuitDetailModal(id, () => renderTable());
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

    renderTable();
  });
})();
