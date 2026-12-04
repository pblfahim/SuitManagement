window.PBL_SHELL = (function () {
  const S = () => window.PBL_STORE;
  const esc = (v) => S().escapeHtml(v);

  let confirmCallback = null;

  function showModal(id) {
    const el = document.getElementById(id);
    if (!el) return null;
    if (window.bootstrap && window.bootstrap.Modal) {
      const instance = window.bootstrap.Modal.getOrCreateInstance(el);
      instance.show();
      return instance;
    }
    el.classList.add("show");
    el.style.display = "block";
    return null;
  }

  function hideModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    if (window.bootstrap && window.bootstrap.Modal) {
      const instance = window.bootstrap.Modal.getInstance(el);
      if (instance) instance.hide();
    } else {
      el.classList.remove("show");
      el.style.display = "none";
    }
  }

  function showToast(message, variant) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const tone = variant || "success";
    const bgMap = {
      success: "toast-glass-success",
      danger: "toast-glass-danger",
      warning: "toast-glass-warning",
      info: "toast-glass-info"
    };
    const toastEl = document.createElement("div");
    toastEl.className = `toast align-items-center border-0 ${bgMap[tone] || "toast-glass-success"}`;
    toastEl.setAttribute("role", "status");
    toastEl.innerHTML = `
      <div class="d-flex">
        <div class="toast-body fw-medium">${esc(message)}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
    `;
    container.appendChild(toastEl);

    if (window.bootstrap && window.bootstrap.Toast) {
      const t = new window.bootstrap.Toast(toastEl, { delay: 3200 });
      toastEl.addEventListener("hidden.bs.toast", () => toastEl.remove());
      t.show();
    } else {
      toastEl.classList.add("show");
      setTimeout(() => toastEl.remove(), 3200);
    }
  }

  function setModalFooter(modalId, footerId, actionsHtml) {
    const modalEl = document.getElementById(modalId);
    const footerEl = document.getElementById(footerId);
    if (!footerEl) return;
    const hideClose = Boolean(modalEl && modalEl.hasAttribute("data-hide-footer-close"));
    const closeBtn = hideClose ? "" : `<button type="button" class="btn btn-pbl-soft btn-sm" data-bs-dismiss="modal">Close</button>`;
    const fullHtml = [actionsHtml || "", closeBtn].filter(Boolean).join("\n");
    footerEl.innerHTML = fullHtml;
    footerEl.classList.toggle("d-none", !fullHtml.trim());
  }

  function openConfirmModal(message, onConfirm) {
    const body = document.getElementById("confirmModalBody");
    if (body) body.textContent = message;
    confirmCallback = onConfirm;
    showModal("confirmModal");
  }

  function openCircularModal(circular) {
    document.getElementById("infoModalLabel").textContent = circular.ref || "Bangladesh Bank / PBL Circular";
    document.getElementById("infoModalBody").innerHTML = `
      <div class="d-flex align-items-center gap-2 flex-wrap mb-3">
        <span class="badge rounded-pill bg-success-subtle text-success border border-success-subtle px-3 py-2">${esc(circular.ref || "Circular")}</span>
        <span class="text-muted small fw-medium">Issued Date: ${esc(circular.date || "N/A")}</span>
      </div>
      <h5 class="fw-bold mb-3">${esc(circular.title)}</h5>
      <div class="p-3 rounded-3 glass-dossier-box mb-3">
        <p class="mb-0 text-secondary">${esc(circular.summary)}</p>
      </div>
      <div class="small text-muted">
        Archived in Pubali Bank PLC. Suit Management System Legal Knowledge Repository.
      </div>
    `;
    setModalFooter(
      "infoModal",
      "infoModalFooter",
      `<button type="button" class="btn btn-pbl-green btn-sm" id="btn-download-cir-txt">Download Summary (.txt)</button>`
    );
    document.getElementById("btn-download-cir-txt").addEventListener("click", () => {
      const content = `PUBALI BANK PLC. - SUIT MANAGEMENT SYSTEM\nReference: ${circular.ref}\nDate: ${circular.date}\nTitle: ${circular.title}\n\nSummary:\n${circular.summary}\n`;
      const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Circular_${circular.sl}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("Circular summary downloaded.", "success");
    });
    showModal("infoModal");
  }

  function openNecessaryLawsModal(lawGroup) {
    document.getElementById("infoModalLabel").textContent = lawGroup.title || "Laws of Bangladesh";
    const rowsHtml = (lawGroup.acts || [])
      .map((act) => `
        <div class="glass-dossier-box p-3 mb-2">
          <div class="fw-bold text-success mb-1">${esc(act.name)}</div>
          <div class="small fw-semibold text-dark mb-1">Key Provisions: <span class="badge bg-white text-secondary border">${esc(act.section)}</span></div>
          <div class="small text-secondary mb-0">${esc(act.summary)}</div>
        </div>
      `)
      .join("");
    document.getElementById("infoModalBody").innerHTML = `
      <p class="small text-muted mb-3">Key statutory enactments governing Pubali Bank PLC. recovery suits and criminal proceedings:</p>
      ${rowsHtml}
    `;
    setModalFooter("infoModal", "infoModalFooter", "");
    showModal("infoModal");
  }

  function openDocumentationModal() {
    document.getElementById("infoModalLabel").textContent = "Suit Management System — Quick Guide (v3.0)";
    document.getElementById("infoModalBody").innerHTML = `
      <h6 class="fw-bold text-success mb-3">Portal Modules Overview</h6>
      <div class="row g-2 mb-3 small">
        <div class="col-md-6"><div class="p-3 glass-dossier-box h-100"><strong>Insights Dashboard, Alerts &amp; Supreme Court:</strong> Track portfolio KPIs, charts, overdue/upcoming hearing alerts, and Supreme Court verification logs.</div></div>
        <div class="col-md-6"><div class="p-3 glass-dossier-box h-100"><strong>Suit/Case Entry, View &amp; Search:</strong> Browse suit files in list or card view, filter by workflow status, date range, category, or keyword, inspect dossiers, export CSV/Excel/PDF/Print, or create new suits.</div></div>
        <div class="col-md-6"><div class="p-3 glass-dossier-box h-100"><strong>Circulars and Laws:</strong> View &amp; download Bangladesh Bank / PBL circulars and review statutory laws of Bangladesh.</div></div>
        <div class="col-md-6"><div class="p-3 glass-dossier-box h-100"><strong>Law Officer &amp; Panel Lawyer:</strong> Add, edit, remove, and export official rosters across zones and districts.</div></div>
        <div class="col-md-6"><div class="p-3 glass-dossier-box h-100"><strong>Panel Lawyer's Opinion:</strong> Log Loan A/C related or general legal opinions and drafts.</div></div>
        <div class="col-md-6"><div class="p-3 glass-dossier-box h-100"><strong>Update Suit / Lawyer Update:</strong> Update Present Status, Legal Cost, Disposal, Recovery, Certificate, or manage lawyer assignments.</div></div>
      </div>
      <div class="alert alert-success border-0 small mb-0">
        <strong>Persistence Tip:</strong> Changes persist locally across all pages via <code>localStorage</code>. Use "Reset Demo Data" below to restore original seed records.
      </div>
    `;
    setModalFooter(
      "infoModal",
      "infoModalFooter",
      `<button type="button" class="btn btn-outline-danger btn-sm me-auto" id="btn-reset-demo-data">Reset Demo Data</button>`
    );
    document.getElementById("btn-reset-demo-data").addEventListener("click", () => {
      openConfirmModal("Restore all suits, officers, lawyers, and opinions to original default demo data?", () => {
        S().resetDemoData();
        hideModal("infoModal");
        window.location.reload();
      });
    });
    showModal("infoModal");
  }

  function getStatusMeta(status) {
    const map = {
      approved: { label: "Approved", cls: "status-approved" },
      new: { label: "New File", cls: "status-new" },
      edit_allowed: { label: "Edit Allowed", cls: "status-edit_allowed" },
      rejected: { label: "Rejected", cls: "status-rejected" },
      need_approval: { label: "Need Approval", cls: "status-need_approval" }
    };
    return map[status] || { label: status || "Unknown", cls: "status-new" };
  }

  function toggleCardChip(el, visible, text, className) {
    if (!el) return;
    el.classList.toggle("d-none", !visible);
    if (visible) {
      if (className) el.className = className;
      if (text !== undefined) el.textContent = text;
    }
  }

  /**
   * Clone and hydrate a .cases-card HTML template element with suit data.
   */
  function buildSuitCard(cardTemplate, suit, refIso) {
    if (!cardTemplate || !suit) return null;
    const store = S();
    const card = cardTemplate.cloneNode(true);
    const statusMeta = getStatusMeta(suit.status);
    const nextMeta = store.getNextHearingMeta(suit, refIso || store.isoTodayLocal());
    const lawyers = store.getSuitPanelLawyerDisplay(suit).join(", ");
    const claim = store.getSuitClaim(suit);
    const getField = (name) => card.querySelector(`[data-case-field="${name}"]`);

    const caseNoEl = getField("caseNo");
    if (caseNoEl) caseNoEl.textContent = suit.caseNo || "";

    const partiesEl = getField("parties");
    if (partiesEl) {
      partiesEl.textContent = `${suit.plaintiff || "Pubali Bank PLC."} vs. ${suit.defendant || suit.partyName || "—"}`;
    }

    toggleCardChip(getField("disposed"), store.isSuitDisposed(suit));

    const statusEl = getField("status");
    if (statusEl) {
      statusEl.className = `status-pill ${statusMeta.cls}`;
      statusEl.textContent = statusMeta.label;
    }

    const metaEl = getField("meta");
    if (metaEl) {
      metaEl.textContent = `${suit.court || "—"} \u2022 ${suit.caseCategory || "—"} \u2022 ${suit.zone || ""}${suit.branch ? ` / ${suit.branch}` : ""}`;
    }

    toggleCardChip(
      getField("nextDate"),
      Boolean(nextMeta),
      nextMeta ? nextMeta.text : "",
      nextMeta ? `dash-chip ${nextMeta.cls}` : ""
    );
    toggleCardChip(getField("stage"), Boolean(suit.presentPosition), suit.presentPosition ? `Stage: ${suit.presentPosition}` : "");
    toggleCardChip(getField("claim"), claim > 0, claim > 0 ? `Claim: BDT ${store.formatMoney(claim)}` : "");
    toggleCardChip(getField("loanAc"), Boolean(suit.loanAcNo), suit.loanAcNo ? `A/C: ${suit.loanAcNo}` : "");
    toggleCardChip(getField("lawyers"), Boolean(lawyers && lawyers !== "—"), lawyers);

    const viewBtn = card.querySelector("[data-case-view]");
    if (viewBtn) viewBtn.dataset.caseView = suit.id;

    const delBtn = card.querySelector("[data-case-del]");
    if (delBtn) delBtn.dataset.caseDel = suit.id;

    const encId = encodeURIComponent(suit.id);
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

  function confirmDeleteSuit(suitId, onDeleted) {
    const store = S();
    const st = store.getState();
    const suit = (st.suits || []).find((s) => s.id === suitId);
    if (!suit) return;
    openConfirmModal(`Delete ${suit.caseNo}? This removes the record from local storage.`, () => {
      st.suits = st.suits.filter((s) => s.id !== suitId);
      store.saveState();
      updateAlertBadges();
      if (typeof onDeleted === "function") onDeleted(suitId);
      showToast("Suit file deleted.", "success");
    });
  }

  /**
   * Bind the shared Category & Date / Manual Keyword search card and return a suit filter helper.
   */
  function initSuitSearchPanel(options) {
    const opts = options || {};
    const store = S();
    const requireSearch = Boolean(opts.requireSearch);
    const onChange = opts.onChange;
    const catEl = document.getElementById("sr-category");
    const subCatEl = document.getElementById("sr-sub-category");
    const runBtn = document.getElementById("sr-run-btn");
    const resetBtn = document.getElementById("sr-reset-btn");

    if (!catEl || !subCatEl || !runBtn || !resetBtn) {
      return {
        filterSuits: (list) => (requireSearch ? [] : list),
        hasSearched: () => false
      };
    }

    let isManualMode = false;
    let searchActive = false;

    const categoryMap = {
      Zone: (st) => Array.from(new Set(st.suits.map((s) => s.zone))).sort(),
      Branch: (st) => Array.from(new Set(st.suits.map((s) => s.branch))).sort(),
      "Present Position": (st) => Array.from(new Set(st.suits.map((s) => s.presentPosition).filter(Boolean))).sort(),
      "Security Type": (st) => Array.from(new Set(st.suits.map((s) => s.securityNature).filter(Boolean))).sort(),
      "Case Category": (st) => Array.from(new Set(st.suits.map((s) => s.caseCategory).filter(Boolean))).sort(),
      "Panel Lawyer": (st) => st.panelLawyers.map((l) => `${l.name} (${l.memId})`),
      "Law Officer": (st) => st.lawOfficers.map((o) => `${o.name} (${o.empId})`)
    };

    catEl.innerHTML = `<option value="">--Choose a Category--</option>` +
      Object.keys(categoryMap).map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");

    catEl.addEventListener("change", function () {
      const cat = this.value;
      if (!cat || !categoryMap[cat]) {
        subCatEl.innerHTML = `<option value="">--Please select a category first--</option>`;
        return;
      }
      const list = categoryMap[cat](store.getState());
      subCatEl.innerHTML = `<option value="">--All ${esc(cat)}--</option>` +
        list.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join("");
    });

    document.querySelectorAll("[data-search-mode]").forEach((btn) => {
      btn.addEventListener("click", function () {
        isManualMode = this.dataset.searchMode === "manual";
        document.querySelectorAll("[data-search-mode]").forEach((b) => {
          b.classList.toggle("active", b === this);
        });
        document.getElementById("category-search-panel").classList.toggle("d-none", isManualMode);
        document.getElementById("manual-search-panel").classList.toggle("d-none", !isManualMode);
        const hintEl = document.getElementById("sr-mode-hint");
        if (hintEl) {
          hintEl.textContent = isManualMode
            ? "Match partial Case No., Loan A/C segments, borrower name, contact, or lawyer"
            : "Filter by next hearing date range and institutional attribute";
        }
      });
    });

    function filterSuits(sourceSuits) {
      const suits = Array.isArray(sourceSuits) ? sourceSuits : [];
      if (!searchActive) return requireSearch ? [] : suits;

      if (!isManualMode) {
        const fromIso = document.getElementById("sr-from-date").value;
        const toIso = document.getElementById("sr-to-date").value;
        const fromDt = fromIso ? store.parseDmy(fromIso) : null;
        const toDt = toIso ? store.parseDmy(toIso) : null;
        const cat = catEl.value;
        const sub = subCatEl.value;

        return suits.filter((s) => {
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
      }

      const qCase = document.getElementById("sr-manual-case").value.trim().toLowerCase();
      const qAc = store.compactLoanAc(document.getElementById("sr-manual-ac").value).toLowerCase();
      const qParty = document.getElementById("sr-manual-party").value.trim().toLowerCase();

      return suits.filter((s) => {
        if (qCase && !(`${s.caseNo} ${s.caseCategory}`).toLowerCase().includes(qCase)) return false;
        if (qAc && !store.compactLoanAc(s.loanAcNo).toLowerCase().includes(qAc)) return false;
        if (qParty) {
          const hay = `${s.partyName} ${s.defendant} ${s.partyContact} ${store.getSuitPanelLawyerDisplay(s).join(" ")}`.toLowerCase();
          if (!hay.includes(qParty)) return false;
        }
        return true;
      });
    }

    function executeSearch() {
      searchActive = true;
      const matches = filterSuits(store.getState().suits);
      if (typeof onChange === "function") onChange(matches);
      showToast(`Found ${matches.length} matching suit record(s).`, "info");
    }

    runBtn.addEventListener("click", executeSearch);

    document.querySelectorAll("#manual-search-panel input").forEach((inp) => {
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          executeSearch();
        }
      });
    });

    resetBtn.addEventListener("click", function () {
      document.querySelectorAll("#category-search-panel input, #manual-search-panel input").forEach((el) => {
        el.value = "";
      });
      catEl.value = "";
      subCatEl.innerHTML = `<option value="">--Please select a category first--</option>`;
      searchActive = false;
      if (typeof onChange === "function") onChange([]);
    });

    return {
      filterSuits,
      hasSearched: () => searchActive
    };
  }

  function openSuitDetailModal(suitId, onStatusChange) {
    const store = S();
    const suit = store.getState().suits.find((s) => s.id === suitId);
    if (!suit) return;

    const badge = getStatusMeta(suit.status);

    const lawOfficers = (suit.lawOfficerIds || []).map((empId) => {
      const o = store.getLawOfficerByEmpId(empId);
      return o ? `${o.name} (${o.empId})` : empId;
    });

    const panelLawyers = store.getSuitPanelLawyerDisplay(suit);

    const historyRows = (suit.history || []).length
      ? suit.history.map((h) => `<tr><td class="text-nowrap font-mono-num">${esc(h.date)}</td><td><span class="badge bg-light text-dark border">${esc(h.forStage)}</span></td><td>${esc(h.remarks)}</td></tr>`).join("")
      : `<tr><td colspan="3" class="text-muted text-center py-3">No status updates recorded</td></tr>`;

    document.getElementById("suitDetailModalLabel").textContent = `${suit.caseNo} — Suit Dossier`;
    document.getElementById("suitDetailModalBody").innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-3 p-3 glass-dossier-box flex-wrap gap-2">
        <div class="d-flex align-items-center gap-2 flex-wrap">
          <span class="status-pill ${badge.cls}">${esc(badge.label)}</span>
          <span class="fw-semibold text-dark">${esc(suit.zone)} &bull; ${esc(suit.branch)}</span>
        </div>
        <div class="fw-bold text-success fs-6 font-mono-num">BDT ${esc(store.formatMoney(suit.suitValue))}</div>
      </div>

      <div class="row g-3">
        <div class="col-md-6">
          <div class="glass-dossier-box p-3 h-100">
            <h6 class="fw-bold text-success border-bottom pb-2 mb-2">Suit Information</h6>
            <table class="table table-sm table-borderless mb-0 small">
              <tr><th class="text-muted" style="width:38%">Category / Type</th><td>${esc(suit.caseCategory)} (${esc(suit.suitType)})</td></tr>
              <tr><th class="text-muted">Court</th><td>${esc(suit.court)}</td></tr>
              <tr><th class="text-muted">Case Nature</th><td>${esc(suit.caseNature)}</td></tr>
              <tr><th class="text-muted">Filing / Next Date</th><td>${esc(suit.filingDate)} &rarr; <strong>${esc(suit.nextDate)}</strong></td></tr>
              <tr><th class="text-muted">Present Position</th><td><span class="badge bg-success-subtle text-success border border-success-subtle">${esc(suit.presentPosition)}</span></td></tr>
              <tr><th class="text-muted">${esc(suit.plaintiffRole || "Plaintiff")}</th><td>${esc(suit.plaintiff)}</td></tr>
              <tr><th class="text-muted">${esc(suit.defendantRole || "Defendant")}</th><td>${esc(suit.defendant)}</td></tr>
            </table>
          </div>
        </div>
        <div class="col-md-6">
          <div class="glass-dossier-box p-3 h-100">
            <h6 class="fw-bold text-success border-bottom pb-2 mb-2">Loan A/C, Party &amp; Security</h6>
            <table class="table table-sm table-borderless mb-0 small">
              <tr><th class="text-muted" style="width:38%">Loan A/C No.</th><td><span class="badge bg-light text-dark border font-mono-num">${esc(suit.loanAcNo)}</span></td></tr>
              <tr><th class="text-muted">Name of Account</th><td>${esc(suit.partyName)}${suit.partyType ? ` (${esc(suit.partyType)})` : ""}</td></tr>
              ${suit.partyPosition ? `<tr><th class="text-muted">Position</th><td>${esc(suit.partyPosition)}</td></tr>` : ""}
              <tr><th class="text-muted">Contact Details</th><td class="font-mono-num">${esc(suit.partyContact || "—")}</td></tr>
              ${suit.partyRemarks ? `<tr><th class="text-muted">Party Remarks</th><td>${esc(suit.partyRemarks)}</td></tr>` : ""}
              <tr><th class="text-muted">Security</th><td>${esc(suit.securityNature || "—")} ${suit.securityName ? `- ${esc(suit.securityName)}` : ""}</td></tr>
              <tr><th class="text-muted">Security Value</th><td class="font-mono-num">BDT ${esc(store.formatMoney(suit.securityValue))}</td></tr>
              <tr><th class="text-muted">Law Officers</th><td>${lawOfficers.length ? lawOfficers.map(esc).join("<br>") : "—"}</td></tr>
              <tr><th class="text-muted">Panel Lawyers</th><td>${panelLawyers.map(esc).join("<br>")}</td></tr>
              ${suit.additionalPanelLawyer ? `<tr><th class="text-muted">Additional Lawyer</th><td>${esc(suit.additionalPanelLawyer)}</td></tr>` : ""}
            </table>
          </div>
        </div>
      </div>

      <div class="mt-3">
        <h6 class="fw-bold text-success mb-2">Present Status History</h6>
        <div class="pbl-table-responsive">
          <table class="table table-sm table-hover small mb-0">
            <thead class="table-light"><tr><th>Date</th><th>For</th><th>Remarks</th></tr></thead>
            <tbody>${historyRows}</tbody>
          </table>
        </div>
      </div>
    `;

    setModalFooter(
      "suitDetailModal",
      "suitDetailModalFooter",
      `<div class="me-auto d-flex flex-wrap gap-1">
        <button type="button" class="btn btn-outline-success btn-sm" data-wf="approved">Approve</button>
        <button type="button" class="btn btn-outline-warning btn-sm" data-wf="edit_allowed">Allow Edit</button>
        <button type="button" class="btn btn-outline-info btn-sm" data-wf="need_approval">Need Approval</button>
        <button type="button" class="btn btn-outline-danger btn-sm" data-wf="rejected">Reject</button>
      </div>
      <a href="update-suit.html?suitId=${encodeURIComponent(suit.id)}" class="btn btn-pbl-soft btn-sm">Update Status</a>
      <a href="lawyer-update.html?suitId=${encodeURIComponent(suit.id)}" class="btn btn-pbl-soft btn-sm">Manage Counsel</a>
      <a href="suit-create.html?edit=${encodeURIComponent(suit.id)}" class="btn btn-pbl-green btn-sm">Edit Suit</a>`
    );

    document.querySelectorAll("#suitDetailModalFooter [data-wf]").forEach((btn) => {
      btn.addEventListener("click", function () {
        suit.status = this.dataset.wf;
        store.saveState();
        hideModal("suitDetailModal");
        if (typeof onStatusChange === "function") onStatusChange(suit);
        showToast(`Suit status updated to ${this.textContent}.`, "success");
      });
    });

    showModal("suitDetailModal");
  }

  function closeMobileSidebar() {
    const sidebar = document.getElementById("app-sidebar");
    const backdrop = document.getElementById("sidebar-backdrop");
    if (sidebar) sidebar.classList.remove("open");
    if (backdrop) backdrop.classList.remove("show");
  }

  function computeInitials(name) {
    const parts = String(name || "MR").trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return (parts[0] || "MR").slice(0, 2).toUpperCase();
  }

  function updateAlertBadges() {
    const store = S();
    if (!store || typeof store.computePortfolioInsights !== "function") return;
    const count = store.computePortfolioInsights().urgentCount;
    document.querySelectorAll("[data-alert-badge], #dash-alert-badge").forEach((el) => {
      el.textContent = String(count);
      el.classList.toggle("d-none", count === 0);
    });
  }

  function copyText(text, successMsg) {
    const val = String(text || "");
    if (!val) return;
    const fallback = () => {
      const ta = document.createElement("textarea");
      ta.value = val;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast(successMsg || "Copied to clipboard.", "success");
      } catch (_) {
        showToast("Copy unavailable; please copy manually.", "warning");
      }
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).then(
        () => showToast(successMsg || "Copied to clipboard.", "success"),
        fallback
      );
    } else {
      fallback();
    }
  }

  function initShell() {
    const brandEl = document.getElementById("sidebar-brand-logo");
    if (brandEl && !brandEl.querySelector("img")) {
      brandEl.innerHTML = window.PBL_SVG.brandLogo(true, false);
    }

    const helpEl = document.getElementById("sidebar-help-illustration");
    if (helpEl) helpEl.innerHTML = window.PBL_SVG.sidebarHelpIllustration;

    document.querySelectorAll(".nav-icon-wrap[data-icon]").forEach((el) => {
      el.innerHTML = window.PBL_SVG.navIcons[el.dataset.icon] || "";
    });

    updateAlertBadges();

    const datePillEl = document.getElementById("header-live-date");
    if (datePillEl) {
      try {
        datePillEl.textContent = new Intl.DateTimeFormat("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric"
        }).format(new Date());
      } catch (_) {
        datePillEl.textContent = new Date().toLocaleDateString();
      }
    }

    const auth = S().getState().auth || {};
    const fullName = auth.fullName || "MUSFIGURE RAHAMAN";
    const userEl = document.getElementById("header-user-name");
    const branchEl = document.getElementById("header-user-branch");
    const avatarEl = document.getElementById("header-user-avatar");
    if (userEl) userEl.textContent = fullName;
    if (branchEl) branchEl.textContent = auth.branchLabel || "OTHER: ATI BAZAR BRANCH, DHAKA SOUTH ZONE";
    if (avatarEl) avatarEl.textContent = computeInitials(fullName);

    const toggleBtn = document.getElementById("sidebar-toggle-btn");
    const closeBtn = document.getElementById("sidebar-close-btn");
    const backdrop = document.getElementById("sidebar-backdrop");

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        document.getElementById("app-sidebar").classList.add("open");
        document.getElementById("sidebar-backdrop").classList.add("show");
      });
    }
    if (closeBtn) closeBtn.addEventListener("click", closeMobileSidebar);
    if (backdrop) backdrop.addEventListener("click", closeMobileSidebar);

    const docsBtn = document.getElementById("open-docs-btn");
    if (docsBtn) docsBtn.addEventListener("click", openDocumentationModal);

    const signOutBtn = document.getElementById("sign-out-btn");
    if (signOutBtn) {
      signOutBtn.addEventListener("click", () => {
        const store = S();
        store.getState().auth.loggedIn = false;
        store.saveState();
        try {
          const rawAuth = localStorage.getItem("pbl_auth_v3");
          if (rawAuth) {
            const authObj = JSON.parse(rawAuth);
            authObj.loggedIn = false;
            localStorage.setItem("pbl_auth_v3", JSON.stringify(authObj));
          }
        } catch (_) { }
        window.location.href = "login.html";
      });
    }

    const okBtn = document.getElementById("confirmModalOkBtn");
    if (okBtn) {
      okBtn.addEventListener("click", () => {
        hideModal("confirmModal");
        if (typeof confirmCallback === "function") {
          const cb = confirmCallback;
          confirmCallback = null;
          cb();
        }
      });
    }

    document.addEventListener("click", (e) => {
      if (window.bootstrap && window.bootstrap.Modal) return;
      const dismissBtn = e.target.closest('[data-bs-dismiss="modal"]');
      if (dismissBtn) {
        const modalEl = dismissBtn.closest(".modal");
        if (modalEl) hideModal(modalEl.id);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", initShell);

  return {
    showModal,
    hideModal,
    showToast,
    copyText,
    updateAlertBadges,
    openConfirmModal,
    openSuitDetailModal,
    openCircularModal,
    openNecessaryLawsModal,
    getStatusMeta,
    buildSuitCard,
    confirmDeleteSuit,
    initSuitSearchPanel
  };
})();
