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
    document.getElementById("infoModalFooter").innerHTML = `
      <button type="button" class="btn btn-pbl-green btn-sm" id="btn-download-cir-txt">Download Summary (.txt)</button>
      <button type="button" class="btn btn-pbl-soft btn-sm" data-bs-dismiss="modal">Close</button>
    `;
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
    document.getElementById("infoModalFooter").innerHTML = `
      <button type="button" class="btn btn-pbl-soft btn-sm" data-bs-dismiss="modal">Close</button>
    `;
    showModal("infoModal");
  }

  function openDocumentationModal() {
    document.getElementById("infoModalLabel").textContent = "Suit Management System — Quick Guide (v3.0)";
    document.getElementById("infoModalBody").innerHTML = `
      <h6 class="fw-bold text-success mb-3">Portal Modules Overview</h6>
      <div class="row g-2 mb-3 small">
        <div class="col-md-6"><div class="p-3 glass-dossier-box h-100"><strong>Insights Dashboard, Cases, Alerts &amp; Supreme Court:</strong> Track portfolio KPIs, charts, multi-filter case browser, overdue/upcoming hearing alerts, and Supreme Court verification logs.</div></div>
        <div class="col-md-6"><div class="p-3 glass-dossier-box h-100"><strong>Suit/Case Entry &amp; View:</strong> Browse all suit files, filter by workflow status, inspect dossiers, export CSV/Excel/PDF/Print, or create new suits.</div></div>
        <div class="col-md-6"><div class="p-3 glass-dossier-box h-100"><strong>Search:</strong> Filter suits by next court date range &amp; category, or switch to manual search by Case No., Loan A/C, or Party.</div></div>
        <div class="col-md-6"><div class="p-3 glass-dossier-box h-100"><strong>Circulars and Laws:</strong> View &amp; download Bangladesh Bank / PBL circulars and review statutory laws of Bangladesh.</div></div>
        <div class="col-md-6"><div class="p-3 glass-dossier-box h-100"><strong>Law Officer &amp; Panel Lawyer:</strong> Add, edit, remove, and export official rosters across zones and districts.</div></div>
        <div class="col-md-6"><div class="p-3 glass-dossier-box h-100"><strong>Panel Lawyer's Opinion:</strong> Log Loan A/C related or general legal opinions and drafts.</div></div>
        <div class="col-md-6"><div class="p-3 glass-dossier-box h-100"><strong>Update Suit / Lawyer Update:</strong> Update Present Status, Legal Cost, Disposal, Recovery, Certificate, or manage lawyer assignments.</div></div>
      </div>
      <div class="alert alert-success border-0 small mb-0">
        <strong>Persistence Tip:</strong> Changes persist locally across all pages via <code>localStorage</code>. Use "Reset Demo Data" below to restore original seed records.
      </div>
    `;
    document.getElementById("infoModalFooter").innerHTML = `
      <button type="button" class="btn btn-outline-danger btn-sm me-auto" id="btn-reset-demo-data">Reset Demo Data</button>
      <button type="button" class="btn btn-pbl-soft btn-sm" data-bs-dismiss="modal">Close</button>
    `;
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
              <tr><th class="text-muted">Plaintiff</th><td>${esc(suit.plaintiff)}</td></tr>
              <tr><th class="text-muted">Defendant</th><td>${esc(suit.defendant)}</td></tr>
            </table>
          </div>
        </div>
        <div class="col-md-6">
          <div class="glass-dossier-box p-3 h-100">
            <h6 class="fw-bold text-success border-bottom pb-2 mb-2">Loan A/C, Party &amp; Security</h6>
            <table class="table table-sm table-borderless mb-0 small">
              <tr><th class="text-muted" style="width:38%">Loan A/C No.</th><td><span class="badge bg-light text-dark border font-mono-num">${esc(suit.loanAcNo)}</span></td></tr>
              <tr><th class="text-muted">Party Name</th><td>${esc(suit.partyName)} (${esc(suit.partyType || "Borrower")})</td></tr>
              <tr><th class="text-muted">Party Contact</th><td class="font-mono-num">${esc(suit.partyContact || "—")}</td></tr>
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

    document.getElementById("suitDetailModalFooter").innerHTML = `
      <div class="me-auto d-flex flex-wrap gap-1">
        <button type="button" class="btn btn-outline-success btn-sm" data-wf="approved">Approve</button>
        <button type="button" class="btn btn-outline-warning btn-sm" data-wf="edit_allowed">Allow Edit</button>
        <button type="button" class="btn btn-outline-info btn-sm" data-wf="need_approval">Need Approval</button>
        <button type="button" class="btn btn-outline-danger btn-sm" data-wf="rejected">Reject</button>
      </div>
      <a href="update-suit.html?suitId=${encodeURIComponent(suit.id)}" class="btn btn-pbl-soft btn-sm">Update Status</a>
      <a href="lawyer-update.html?suitId=${encodeURIComponent(suit.id)}" class="btn btn-pbl-soft btn-sm">Manage Counsel</a>
      <a href="suit-create.html?edit=${encodeURIComponent(suit.id)}" class="btn btn-pbl-green btn-sm">Edit Suit</a>
      <button type="button" class="btn btn-pbl-soft btn-sm" data-bs-dismiss="modal">Close</button>
    `;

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
        } catch (_) {}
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
    getStatusMeta
  };
})();
