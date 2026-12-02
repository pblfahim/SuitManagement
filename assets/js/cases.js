(function () {
  document.addEventListener("DOMContentLoaded", function () {
    const store = window.PBL_STORE;
    const shell = window.PBL_SHELL;
    const exporter = window.PBL_EXPORT;
    const seed = window.PBL_SEED;
    const esc = store.escapeHtml;
    const mountEl = document.getElementById("cases-list-mount");
    const sampleCard = mountEl ? mountEl.querySelector(".cases-card") : null;
    const cardTemplate = sampleCard ? sampleCard.cloneNode(true) : null;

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

    function syncStatusTabs() {
      const counts = store.getSuitCounts();
      const countByFilter = {
        all: counts.all,
        approved: counts.approved,
        new: counts.new,
        edit_allowed: counts.editAllowed,
        rejected: counts.rejected,
        need_approval: counts.needApproval
      };
      const activeTabFilter = filterState.status || "all";

      document.querySelectorAll(".suit-tab-btn[data-filter]").forEach((btn) => {
        const f = btn.dataset.filter;
        const badge = btn.querySelector(".tab-count");
        if (badge && Object.prototype.hasOwnProperty.call(countByFilter, f)) {
          badge.textContent = countByFilter[f];
        }
        const isSelected = f === activeTabFilter;
        btn.classList.toggle("is-active", isSelected);
        btn.setAttribute("aria-selected", String(isSelected));
      });
    }

    function toggleChip(el, visible, text, className) {
      if (!el) return;
      el.classList.toggle("d-none", !visible);
      if (visible) {
        if (className) el.className = className;
        if (text !== undefined) el.textContent = text;
      }
    }

    function buildCaseCard(s, refIso) {
      if (!cardTemplate) return null;
      const card = cardTemplate.cloneNode(true);
      const statusMeta = shell.getStatusMeta(s.status);
      const nextMeta = store.getNextHearingMeta(s, refIso);
      const lawyers = store.getSuitPanelLawyerDisplay(s).join(", ");
      const claim = store.getSuitClaim(s);
      const setField = (name) => card.querySelector(`[data-case-field="${name}"]`);

      const caseNoEl = setField("caseNo");
      if (caseNoEl) caseNoEl.textContent = s.caseNo || "";

      const partiesEl = setField("parties");
      if (partiesEl) {
        partiesEl.textContent = `${s.plaintiff || "Pubali Bank PLC."} vs. ${s.defendant || s.partyName || "—"}`;
      }

      toggleChip(setField("disposed"), store.isSuitDisposed(s));

      const statusEl = setField("status");
      if (statusEl) {
        statusEl.className = `status-pill ${statusMeta.cls}`;
        statusEl.textContent = statusMeta.label;
      }

      const metaEl = setField("meta");
      if (metaEl) {
        metaEl.textContent = `${s.court || "—"} \u2022 ${s.caseCategory || "—"} \u2022 ${s.zone || ""}${s.branch ? ` / ${s.branch}` : ""}`;
      }

      toggleChip(
        setField("nextDate"),
        Boolean(nextMeta),
        nextMeta ? nextMeta.text : "",
        nextMeta ? `dash-chip ${nextMeta.cls}` : ""
      );
      toggleChip(setField("stage"), Boolean(s.presentPosition), s.presentPosition ? `Stage: ${s.presentPosition}` : "");
      toggleChip(setField("claim"), claim > 0, claim > 0 ? `Claim: BDT ${store.formatMoney(claim)}` : "");
      toggleChip(setField("loanAc"), Boolean(s.loanAcNo), s.loanAcNo ? `A/C: ${s.loanAcNo}` : "");
      toggleChip(setField("lawyers"), Boolean(lawyers && lawyers !== "—"), lawyers);

      const viewBtn = card.querySelector("[data-case-view]");
      if (viewBtn) viewBtn.dataset.caseView = s.id;

      const delBtn = card.querySelector("[data-case-del]");
      if (delBtn) delBtn.dataset.caseDel = s.id;

      const encId = encodeURIComponent(s.id);
      const linkMap = {
        update: `update-suit.html?suitId=${encId}`,
        edit: `suit-create.html?edit=${encId}`,
        supreme: `supreme-court.html?suitId=${encId}`
      };
      Object.entries(linkMap).forEach(([key, href]) => {
        const link = card.querySelector(`[data-case-link="${key}"]`);
        if (link) link.setAttribute("href", href);
      });

      return card;
    }

    function renderList() {
      const refIso = store.isoTodayLocal();
      const suits = getSuits();
      const list = getFilteredSuits();
      const countEl = document.getElementById("cases-count");

      renderSummaryStrip(suits, list);
      syncStatusTabs();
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

      const frag = document.createDocumentFragment();
      list.forEach((s) => {
        const card = buildCaseCard(s, refIso);
        if (card) frag.appendChild(card);
      });
      mountEl.replaceChildren(frag);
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
      const tabBtn = e.target.closest(".suit-tab-btn[data-filter]");
      if (tabBtn) {
        const picked = tabBtn.dataset.filter;
        filterState.status = picked === "all" ? "" : picked;
        document.getElementById("cases-f-status").value = filterState.status;
        renderList();
        return;
      }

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
