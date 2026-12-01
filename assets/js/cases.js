(function () {
  document.addEventListener("DOMContentLoaded", function () {
    const store = window.PBL_STORE;
    const shell = window.PBL_SHELL;
    const exporter = window.PBL_EXPORT;
    const seed = window.PBL_SEED;
    const esc = store.escapeHtml;

    const filterState = {
      q: "",
      status: store.getQueryParam("status") || "",
      court: "",
      type: "",
      zone: "",
      sort: "next"
    };

    function getSuits() {
      const st = store.getState();
      return Array.isArray(st.suits) ? st.suits : [];
    }

    function populateFilters() {
      const suits = getSuits();
      const statusSel = document.getElementById("cases-f-status");
      const courtSel = document.getElementById("cases-f-court");
      const typeSel = document.getElementById("cases-f-type");
      const zoneSel = document.getElementById("cases-f-zone");

      const statusOptions = [
        ["", "All statuses"],
        ["approved", "Approved"],
        ["new", "New File"],
        ["edit_allowed", "Edit Allowed"],
        ["need_approval", "Need Approval"],
        ["rejected", "Rejected"],
        ["disposed", "Disposed"]
      ];
      statusSel.innerHTML = statusOptions.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("");
      statusSel.value = filterState.status;

      const courts = Array.from(new Set(seed.courts.concat(suits.map((s) => s.court).filter(Boolean)))).sort();
      courtSel.innerHTML = `<option value="">All courts</option>` + courts.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
      courtSel.value = filterState.court;

      const cats = Array.from(new Set(seed.caseCategories.concat(suits.map((s) => s.caseCategory).filter(Boolean)))).sort();
      typeSel.innerHTML = `<option value="">All categories</option>` + cats.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
      typeSel.value = filterState.type;

      const zones = Array.from(new Set(Object.keys(seed.zones).concat(suits.map((s) => s.zone).filter(Boolean)))).sort();
      zoneSel.innerHTML = `<option value="">All zones</option>` + zones.map((z) => `<option value="${esc(z)}">${esc(z)}</option>`).join("");
      zoneSel.value = filterState.zone;
    }

    function getFilteredSuits() {
      const suits = getSuits();
      const q = filterState.q.trim().toLowerCase();

      const filtered = suits.filter((s) => {
        if (filterState.status === "disposed" && !store.isSuitDisposed(s)) return false;
        if (filterState.status && filterState.status !== "disposed" && s.status !== filterState.status) return false;
        if (filterState.court && s.court !== filterState.court) return false;
        if (filterState.type && s.caseCategory !== filterState.type) return false;
        if (filterState.zone && s.zone !== filterState.zone) return false;
        if (q) {
          const lawyers = store.getSuitPanelLawyerDisplay(s).join(" ");
          const hay = [
            s.caseNo,
            s.loanAcNo,
            s.partyName,
            s.defendant,
            s.branch,
            s.zone,
            s.court,
            s.caseCategory,
            s.presentPosition,
            lawyers
          ]
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const far = 9e15;
      return filtered.sort((a, b) => {
        if (filterState.sort === "claim") return store.getSuitClaim(b) - store.getSuitClaim(a);
        if (filterState.sort === "filed") {
          const ma = store.isoToUtcMs(store.parseDateToIso(a.filingDate));
          const mb = store.isoToUtcMs(store.parseDateToIso(b.filingDate));
          return (Number.isNaN(mb) ? -far : mb) - (Number.isNaN(ma) ? -far : ma);
        }
        if (filterState.sort === "case") return String(a.caseNo || "").localeCompare(String(b.caseNo || ""));
        const na = store.isSuitDisposed(a) ? far + 1 : store.isoToUtcMs(store.parseDateToIso(a.nextDate)) || far;
        const nb = store.isSuitDisposed(b) ? far + 1 : store.isoToUtcMs(store.parseDateToIso(b.nextDate)) || far;
        return na - nb;
      });
    }

    function renderSummaryStrip(allSuits, visibleSuits) {
      const strip = document.getElementById("cases-summary-strip");
      const activeCount = visibleSuits.filter((s) => !store.isSuitDisposed(s)).length;
      const claimSum = visibleSuits.reduce((sum, s) => sum + store.getSuitClaim(s), 0);
      const recoveredSum = visibleSuits.reduce((sum, s) => sum + store.getSuitRecovered(s), 0);

      document.getElementById("cases-live-meta").textContent = `${allSuits.length} Total Suit Files`;
      strip.innerHTML = `
        <div class="cases-stat-card">
          <div class="cases-stat-label">Matching Cases</div>
          <div class="cases-stat-val">${visibleSuits.length}</div>
        </div>
        <div class="cases-stat-card">
          <div class="cases-stat-label">Active Open</div>
          <div class="cases-stat-val text-success">${activeCount}</div>
        </div>
        <div class="cases-stat-card">
          <div class="cases-stat-label">Filtered Claim Value</div>
          <div class="cases-stat-val font-mono-num">${esc(store.formatCompactBdt(claimSum))}</div>
        </div>
        <div class="cases-stat-card">
          <div class="cases-stat-label">Filtered Recovered</div>
          <div class="cases-stat-val font-mono-num">${esc(store.formatCompactBdt(recoveredSum))}</div>
        </div>
      `;
    }

    function renderList() {
      const refIso = store.isoTodayLocal();
      const suits = getSuits();
      const list = getFilteredSuits();
      const countEl = document.getElementById("cases-count");
      const mountEl = document.getElementById("cases-list-mount");

      renderSummaryStrip(suits, list);
      countEl.textContent = `Showing ${list.length} of ${suits.length} suit file${suits.length === 1 ? "" : "s"}`;

      if (!suits.length) {
        mountEl.innerHTML = `
          <div class="dash-empty-box">
            <h4 class="fw-bold mb-2">No suits in local ledger</h4>
            <p class="small text-muted mb-3">Create your first suit record or restore demo data via Documentation.</p>
            <a href="suit-create.html" class="btn btn-pbl-green btn-sm">+ Add Case</a>
          </div>
        `;
        return;
      }

      if (!list.length) {
        mountEl.innerHTML = `
          <div class="dash-empty-box">
            <h5 class="fw-bold mb-1">No matching suit files</h5>
            <p class="small text-muted mb-0">Try adjusting your search query or resetting filters above.</p>
          </div>
        `;
        return;
      }

      mountEl.innerHTML = list
        .map((s) => {
          const statusMeta = shell.getStatusMeta(s.status);
          const nextMeta = store.getNextHearingMeta(s, refIso);
          const disposedChip = store.isSuitDisposed(s) ? `<span class="dash-chip chip-teal">Disposed</span>` : "";
          const lawyers = store.getSuitPanelLawyerDisplay(s).join(", ");
          const claim = store.getSuitClaim(s);
          return `
            <article class="cases-card">
              <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-1">
                <div>
                  <h4 class="h6 fw-bold mb-0">${esc(s.caseNo)}</h4>
                  <div class="small text-muted">${esc(s.plaintiff || "Pubali Bank PLC.")} vs. ${esc(s.defendant || s.partyName || "—")}</div>
                </div>
                <div class="d-flex align-items-center gap-1 flex-wrap">
                  ${disposedChip}
                  <span class="status-pill ${statusMeta.cls}">${esc(statusMeta.label)}</span>
                </div>
              </div>
              <div class="small text-secondary mb-2">
                ${esc(s.court || "—")} &bull; ${esc(s.caseCategory || "—")} &bull; ${esc(s.zone || "")}${s.branch ? ` / ${esc(s.branch)}` : ""}
              </div>
              <div class="d-flex flex-wrap gap-2 mb-3">
                ${nextMeta ? `<span class="dash-chip ${nextMeta.cls}">${esc(nextMeta.text)}</span>` : ""}
                ${s.presentPosition ? `<span class="dash-chip">Stage: ${esc(s.presentPosition)}</span>` : ""}
                ${claim > 0 ? `<span class="dash-chip font-mono-num">Claim: BDT ${esc(store.formatMoney(claim))}</span>` : ""}
                ${s.loanAcNo ? `<span class="dash-chip font-mono-num">A/C: ${esc(s.loanAcNo)}</span>` : ""}
                ${lawyers && lawyers !== "—" ? `<span class="dash-chip">${esc(lawyers)}</span>` : ""}
              </div>
              <div class="d-flex flex-wrap gap-2">
                <button type="button" class="btn btn-pbl-green btn-sm" data-case-view="${esc(s.id)}">Open Dossier</button>
                <a href="update-suit.html?suitId=${encodeURIComponent(s.id)}" class="btn btn-pbl-soft btn-sm">Update Status</a>
                <a href="suit-create.html?edit=${encodeURIComponent(s.id)}" class="btn btn-pbl-soft btn-sm">Edit</a>
                <a href="supreme-court.html?suitId=${encodeURIComponent(s.id)}" class="btn btn-pbl-soft btn-sm">Supreme Court Check</a>
                <button type="button" class="btn btn-outline-danger btn-sm ms-auto" data-case-del="${esc(s.id)}">Delete</button>
              </div>
            </article>
          `;
        })
        .join("");
    }

    function exportFilteredCsv() {
      const list = getFilteredSuits();
      const headers = [
        "SL",
        "Zone",
        "Branch",
        "Case No.",
        "Court",
        "Case Category",
        "Party Name",
        "Loan A/C",
        "Claim Value (BDT)",
        "Recovered (BDT)",
        "Filing Date",
        "Next Date",
        "Present Position",
        "Status"
      ];
      const rows = list.map((s, idx) => [
        idx + 1,
        s.zone || "",
        s.branch || "",
        s.caseNo || "",
        s.court || "",
        s.caseCategory || "",
        s.partyName || s.defendant || "",
        s.loanAcNo || "",
        store.formatMoney(store.getSuitClaim(s)),
        store.formatMoney(store.getSuitRecovered(s)),
        s.filingDate || "",
        s.nextDate || "",
        s.presentPosition || "",
        s.status || ""
      ]);
      exporter.exportCsv(headers, rows, "pubali_filtered_cases");
    }

    document.getElementById("cases-q").addEventListener("input", (e) => {
      filterState.q = e.target.value;
      renderList();
    });
    document.getElementById("cases-f-status").addEventListener("change", (e) => {
      filterState.status = e.target.value;
      renderList();
    });
    document.getElementById("cases-f-court").addEventListener("change", (e) => {
      filterState.court = e.target.value;
      renderList();
    });
    document.getElementById("cases-f-type").addEventListener("change", (e) => {
      filterState.type = e.target.value;
      renderList();
    });
    document.getElementById("cases-f-zone").addEventListener("change", (e) => {
      filterState.zone = e.target.value;
      renderList();
    });
    document.getElementById("cases-f-sort").addEventListener("change", (e) => {
      filterState.sort = e.target.value;
      renderList();
    });
    document.getElementById("cases-reset-btn").addEventListener("click", () => {
      filterState.q = "";
      filterState.status = "";
      filterState.court = "";
      filterState.type = "";
      filterState.zone = "";
      filterState.sort = "next";
      document.getElementById("cases-q").value = "";
      document.getElementById("cases-f-status").value = "";
      document.getElementById("cases-f-court").value = "";
      document.getElementById("cases-f-type").value = "";
      document.getElementById("cases-f-zone").value = "";
      document.getElementById("cases-f-sort").value = "next";
      renderList();
    });
    document.getElementById("cases-export-csv-btn").addEventListener("click", exportFilteredCsv);

    document.addEventListener("click", (e) => {
      const viewBtn = e.target.closest("[data-case-view]");
      if (viewBtn) {
        shell.openSuitDetailModal(viewBtn.dataset.caseView, () => {
          renderList();
          shell.updateAlertBadges();
        });
        return;
      }

      const delBtn = e.target.closest("[data-case-del]");
      if (delBtn) {
        const suitId = delBtn.dataset.caseDel;
        const suit = getSuits().find((s) => s.id === suitId);
        if (!suit) return;
        shell.openConfirmModal(`Delete ${suit.caseNo}? This removes the record from local storage.`, () => {
          const st = store.getState();
          st.suits = st.suits.filter((s) => s.id !== suitId);
          store.saveState();
          renderList();
          shell.updateAlertBadges();
          shell.showToast("Suit file deleted.", "success");
        });
      }
    });

    populateFilters();
    renderList();
  });
})();
