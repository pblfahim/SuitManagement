(function () {
  document.addEventListener("DOMContentLoaded", function () {
    const store = window.PBL_STORE;
    const esc = store.escapeHtml;
    const state = store.getState();

    let isManualMode = false;
    let searchResults = [];
    let hasSearched = false;

    const categoryMap = {
      Zone: () => Array.from(new Set(state.suits.map((s) => s.zone))).sort(),
      Branch: () => Array.from(new Set(state.suits.map((s) => s.branch))).sort(),
      "Present Position": () => Array.from(new Set(state.suits.map((s) => s.presentPosition).filter(Boolean))).sort(),
      "Security Type": () => Array.from(new Set(state.suits.map((s) => s.securityNature).filter(Boolean))).sort(),
      "Case Category": () => Array.from(new Set(state.suits.map((s) => s.caseCategory).filter(Boolean))).sort(),
      "Panel Lawyer": () => state.panelLawyers.map((l) => `${l.name} (${l.memId})`),
      "Law Officer": () => state.lawOfficers.map((o) => `${o.name} (${o.empId})`)
    };

    const catEl = document.getElementById("sr-category");
    const subCatEl = document.getElementById("sr-sub-category");

    catEl.innerHTML = `<option value="">--Choose a Category--</option>` +
      Object.keys(categoryMap).map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");

    catEl.addEventListener("change", function () {
      const cat = this.value;
      if (!cat) {
        subCatEl.innerHTML = `<option value="">--Please select a category first--</option>`;
        return;
      }
      const opts = categoryMap[cat]();
      subCatEl.innerHTML = `<option value="">--All ${esc(cat)}--</option>` +
        opts.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join("");
    });

    document.querySelectorAll("[data-search-mode]").forEach((btn) => {
      btn.addEventListener("click", function () {
        isManualMode = this.dataset.searchMode === "manual";
        document.querySelectorAll("[data-search-mode]").forEach((b) => {
          b.classList.toggle("active", b === this);
        });
        document.getElementById("category-search-panel").classList.toggle("d-none", isManualMode);
        document.getElementById("manual-search-panel").classList.toggle("d-none", !isManualMode);
        document.getElementById("sr-mode-hint").textContent = isManualMode
          ? "Match partial Case No., Loan A/C segments, borrower name, contact, or lawyer"
          : "Filter by next hearing date range and institutional attribute";
      });
    });

    function renderResults() {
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
        rows: searchResults,
        pageSize: 10,
        showExports: hasSearched && searchResults.length > 0,
        emptyMessage: hasSearched
          ? "No suit records match your search criteria."
          : "Choose criteria above and click Run Search to view matching suits.",
        exportFilename: "pubali_search_results",
        onRowAction: (action, id) => {
          if (action === "view-suit") {
            window.PBL_SHELL.openSuitDetailModal(id, () => renderResults());
          }
        }
      });
    }

    function executeSearch() {
      hasSearched = true;
      if (!isManualMode) {
        const fromIso = document.getElementById("sr-from-date").value;
        const toIso = document.getElementById("sr-to-date").value;
        const fromDt = fromIso ? store.parseDmy(fromIso) : null;
        const toDt = toIso ? store.parseDmy(toIso) : null;
        const cat = catEl.value;
        const sub = subCatEl.value;

        searchResults = state.suits.filter((s) => {
          if (fromDt || toDt) {
            const nxt = store.parseDmy(s.nextDate);
            if (!nxt) return false;
            if (fromDt && nxt < fromDt) return false;
            if (toDt && nxt > toDt) return false;
          }
          if (cat && sub) {
            if (cat === "Zone" && s.zone !== sub) return false;
            if (cat === "Branch" && s.branch !== sub) return false;
            if (cat === "Present Position" && s.presentPosition !== sub) return false;
            if (cat === "Security Type" && s.securityNature !== sub) return false;
            if (cat === "Case Category" && s.caseCategory !== sub) return false;
            if (cat === "Panel Lawyer") {
              const m = /\(([^)]+)\)$/.exec(sub);
              if (m && !(s.panelLawyerIds || []).includes(m[1])) return false;
            }
            if (cat === "Law Officer") {
              const m = /\(([^)]+)\)$/.exec(sub);
              if (m && !(s.lawOfficerIds || []).includes(m[1])) return false;
            }
          }
          return true;
        });
      } else {
        const qCase = document.getElementById("sr-manual-case").value.trim().toLowerCase();
        const qAc = store.compactLoanAc(document.getElementById("sr-manual-ac").value).toLowerCase();
        const qParty = document.getElementById("sr-manual-party").value.trim().toLowerCase();

        searchResults = state.suits.filter((s) => {
          if (qCase && !(`${s.caseNo} ${s.caseCategory}`).toLowerCase().includes(qCase)) return false;
          if (qAc && !store.compactLoanAc(s.loanAcNo).toLowerCase().includes(qAc)) return false;
          if (qParty) {
            const hay = `${s.partyName} ${s.defendant} ${s.partyContact} ${store.getSuitPanelLawyerDisplay(s).join(" ")}`.toLowerCase();
            if (!hay.includes(qParty)) return false;
          }
          return true;
        });
      }
      renderResults();
      window.PBL_SHELL.showToast(`Found ${searchResults.length} matching suit record(s).`, "info");
    }

    document.getElementById("sr-run-btn").addEventListener("click", executeSearch);

    document.querySelectorAll("#manual-search-panel input").forEach((inp) => {
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          executeSearch();
        }
      });
    });

    document.getElementById("sr-reset-btn").addEventListener("click", function () {
      document.querySelectorAll("#category-search-panel input, #manual-search-panel input").forEach((el) => {
        el.value = "";
      });
      catEl.value = "";
      subCatEl.innerHTML = `<option value="">--Please select a category first--</option>`;
      searchResults = [];
      hasSearched = false;
      renderResults();
    });

    renderResults();
  });
})();
