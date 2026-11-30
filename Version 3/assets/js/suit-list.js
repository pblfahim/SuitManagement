(function () {
  document.addEventListener("DOMContentLoaded", function () {
    const store = window.PBL_STORE;
    const esc = store.escapeHtml;
    const state = store.getState();

    let activeFilter = store.getQueryParam("filter") || "all";

    function updateKpisAndTabs() {
      const counts = store.getSuitCounts();
      const totalValue = state.suits.reduce((acc, s) => acc + (Number(s.suitValue) || 0), 0);

      document.getElementById("kpi-total-suits").textContent = counts.all;
      document.getElementById("kpi-total-value").textContent = "BDT " + store.formatMoney(totalValue);
      document.getElementById("kpi-approved-suits").textContent = counts.approved;
      document.getElementById("kpi-pending-suits").textContent = counts.new + counts.editAllowed + counts.needApproval;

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

    function renderTable() {
      updateKpisAndTabs();
      const filteredSuits = state.suits.filter((s) =>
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

      window.PBL_EXPORT.mountTable({
        container: document.getElementById("suit-list-table-mount"),
        bannerTitle: "All Suit Files",
        tableClass: "pbl-table-accent",
        columns,
        rows: filteredSuits,
        pageSize: 10,
        exportFilename: "pubali_all_suit_files",
        searchPlaceholder: "Search case, zone, party, lawyer...",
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

    document.querySelectorAll("[data-kpi-filter]").forEach((btn) => {
      btn.addEventListener("click", function () {
        activeFilter = this.dataset.kpiFilter;
        renderTable();
      });
    });

    renderTable();
  });
})();
