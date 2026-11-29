window.PBL_APP = (function () {
  const S = () => window.PBL_STORE;
  const esc = (v) => S().escapeHtml(v);

  const ROUTE_META = {
    "suit-list": { nav: "suit-list", breadcrumb: "Pages / All File Suit", title: "All File Suit" },
    "suit-create": { nav: "suit-list", breadcrumb: "Pages / Create Suit", title: "All File Suit" },
    search: { nav: "search", breadcrumb: "Pages / Search Anything", title: "Search Anything" },
    circulars: { nav: "circulars", breadcrumb: "Pages / Necessary Circulars", title: "Necessary Circulars" },
    "law-officers": { nav: "law-officers", breadcrumb: "Pages / Law Officer", title: "Law Officer" },
    "panel-lawyers": { nav: "panel-lawyers", breadcrumb: "Pages / Panel Lawyer", title: "Panel Lawyer" },
    opinions: { nav: "opinions", breadcrumb: "Pages / Opinions/Drafts For Panel Lawyer", title: "Opinions/Drafts For Panel Lawyer" },
    "update-suit": { nav: "update-suit", breadcrumb: "Pages / Suit Parameter Update", title: "Suit Parameter Update" },
    "lawyer-update": { nav: "lawyer-update", breadcrumb: "Pages / Update File Suit Lawyer", title: "Update File Suit Lawyer" }
  };

  let currentRoute = "suit-list";
  let currentRouteState = null;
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
      success: "text-bg-success",
      danger: "text-bg-danger",
      warning: "text-bg-warning",
      info: "text-bg-primary"
    };
    const toastEl = document.createElement("div");
    toastEl.className = `toast align-items-center border-0 ${bgMap[tone] || "text-bg-dark"}`;
    toastEl.setAttribute("role", "status");
    toastEl.innerHTML = `
      <div class="d-flex">
        <div class="toast-body">${esc(message)}</div>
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
    document.getElementById("confirmModalBody").textContent = message;
    confirmCallback = onConfirm;
    showModal("confirmModal");
  }

  function openCircularModal(circular) {
    document.getElementById("infoModalLabel").textContent = circular.ref || "Bangladesh Bank / PBL Circular";
    document.getElementById("infoModalBody").innerHTML = `
      <div class="mb-2"><span class="badge bg-success">${esc(circular.ref || "Circular")}</span> <span class="text-muted ms-2">Date: ${esc(circular.date || "N/A")}</span></div>
      <h6 class="fw-bold mb-3">${esc(circular.title)}</h6>
      <p class="mb-3">${esc(circular.summary)}</p>
      <div class="alert alert-light border small mb-0">
        Circular reference archived in Pubali Bank PLC. Suit Management System Knowledge Repository.
      </div>
    `;
    document.getElementById("infoModalFooter").innerHTML = `
      <button type="button" class="btn btn-pbl-green btn-sm" id="btn-download-cir-txt">Download Circular Summary (.txt)</button>
      <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Close</button>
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
        <div class="border rounded p-3 mb-2 bg-light">
          <div class="fw-bold text-success">${esc(act.name)}</div>
          <div class="small fw-semibold text-secondary mb-1">Key Provisions: ${esc(act.section)}</div>
          <div class="small mb-0">${esc(act.summary)}</div>
        </div>
      `)
      .join("");
    document.getElementById("infoModalBody").innerHTML = `
      <p class="small text-muted">Key statutory enactments governing Pubali Bank PLC. recovery suits and criminal proceedings:</p>
      ${rowsHtml}
    `;
    document.getElementById("infoModalFooter").innerHTML = `
      <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Close</button>
    `;
    showModal("infoModal");
  }

  function openDocumentationModal() {
    document.getElementById("infoModalLabel").textContent = "Suit Management System — Documentation (v1.3.7)";
    document.getElementById("infoModalBody").innerHTML = `
      <h6 class="fw-bold text-success">Quick Reference Guide</h6>
      <ul class="small mb-3">
        <li><strong>Suit/Case Entry &amp; View:</strong> Browse all suit files, filter by status (New Files, Edit Allowed, Rejected, Need Approval), export to CSV/Excel/PDF/Print, or click <em>Create</em> to file a new suit.</li>
        <li><strong>Search:</strong> Filter suits by date range and category, or toggle <em>Go to Manual Search</em> for case no., Loan A/C, and party lookup.</li>
        <li><strong>Circulars and Laws:</strong> View &amp; download Bangladesh Bank circulars and explore statutory banking laws via <em>&rarr;GO</em>.</li>
        <li><strong>List of Law Officer / Panel Lawyer:</strong> Add, edit, delete, and export bank law officers and district panel lawyers.</li>
        <li><strong>Panel Lawyer's Opinion:</strong> Record Loan A/C related or general legal opinions/drafts by district and lawyer.</li>
        <li><strong>Update Suit/Case:</strong> Enter a Loan A/C (e.g., <code>3555-101-182719</code>) to update Present Status, Legal Cost, Disposal, Recovery, or Certificate history.</li>
        <li><strong>Suit Lawyer Update:</strong> Insert, release, or remove assigned Law Officers and Panel Lawyers on an existing suit.</li>
      </ul>
      <div class="alert alert-success small mb-0">
        <strong>Tip:</strong> All changes persist locally in your browser's <code>localStorage</code>. Use "Reset Demo Data" below to restore the original sample dataset.
      </div>
    `;
    document.getElementById("infoModalFooter").innerHTML = `
      <button type="button" class="btn btn-outline-danger btn-sm me-auto" id="btn-reset-demo-data">Reset Demo Data</button>
      <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Close</button>
    `;
    document.getElementById("btn-reset-demo-data").addEventListener("click", () => {
      openConfirmModal("Restore all suits, officers, lawyers, and opinions to original default demo data?", () => {
        S().resetDemoData();
        hideModal("infoModal");
        navigate(currentRoute);
        showToast("Demo data restored.", "info");
      });
    });
    showModal("infoModal");
  }

  function openSuitDetailModal(suitId) {
    const store = S();
    const suit = store.getState().suits.find((s) => s.id === suitId);
    if (!suit) return;

    const statusBadgeMap = {
      approved: { label: "Approved", cls: "bg-success" },
      new: { label: "New File", cls: "bg-primary" },
      edit_allowed: { label: "Edit Allowed", cls: "bg-warning text-dark" },
      rejected: { label: "Rejected", cls: "bg-danger" },
      need_approval: { label: "Need Approval", cls: "bg-info text-dark" }
    };
    const badge = statusBadgeMap[suit.status] || { label: suit.status, cls: "bg-secondary" };

    const lawOfficers = (suit.lawOfficerIds || []).map((empId) => {
      const o = store.getLawOfficerByEmpId(empId);
      return o ? `${o.name} (${o.empId})` : empId;
    });

    const panelLawyers = store.getSuitPanelLawyerDisplay(suit);

    const historyRows = (suit.history || []).length
      ? suit.history.map((h) => `<tr><td>${esc(h.date)}</td><td>${esc(h.forStage)}</td><td>${esc(h.remarks)}</td></tr>`).join("")
      : `<tr><td colspan="3" class="text-muted text-center">No status updates recorded</td></tr>`;

    document.getElementById("suitDetailModalLabel").textContent = `${suit.caseNo} — Suit Dossier`;
    document.getElementById("suitDetailModalBody").innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <div>
          <span class="badge ${badge.cls}">${esc(badge.label)}</span>
          <span class="ms-2 fw-semibold">${esc(suit.zone)} &bull; ${esc(suit.branch)}</span>
        </div>
        <div class="fw-bold text-success">Suit Value: BDT ${esc(store.formatMoney(suit.suitValue))}</div>
      </div>

      <div class="row g-3">
        <div class="col-md-6">
          <div class="border rounded p-2 h-100">
            <h6 class="fw-bold text-success border-bottom pb-1">Suit Information</h6>
            <table class="table table-sm table-borderless mb-0 small">
              <tr><th style="width:38%">Category / Type</th><td>${esc(suit.caseCategory)} (${esc(suit.suitType)})</td></tr>
              <tr><th>Court</th><td>${esc(suit.court)}</td></tr>
              <tr><th>Case Nature</th><td>${esc(suit.caseNature)}</td></tr>
              <tr><th>Filing / Next Date</th><td>${esc(suit.filingDate)} &rarr; <strong>${esc(suit.nextDate)}</strong></td></tr>
              <tr><th>Present Position</th><td>${esc(suit.presentPosition)}</td></tr>
              <tr><th>Plaintiff</th><td>${esc(suit.plaintiff)}</td></tr>
              <tr><th>Defendant</th><td>${esc(suit.defendant)}</td></tr>
            </table>
          </div>
        </div>
        <div class="col-md-6">
          <div class="border rounded p-2 h-100">
            <h6 class="fw-bold text-success border-bottom pb-1">Loan A/C, Party &amp; Security</h6>
            <table class="table table-sm table-borderless mb-0 small">
              <tr><th style="width:38%">Loan A/C No.</th><td><code>${esc(suit.loanAcNo)}</code></td></tr>
              <tr><th>Party Name</th><td>${esc(suit.partyName)} (${esc(suit.partyType || "Borrower")})</td></tr>
              <tr><th>Party Contact</th><td>${esc(suit.partyContact || "—")}</td></tr>
              <tr><th>Security</th><td>${esc(suit.securityNature || "—")} ${suit.securityName ? `- ${esc(suit.securityName)}` : ""}</td></tr>
              <tr><th>Security Value</th><td>BDT ${esc(store.formatMoney(suit.securityValue))}</td></tr>
              <tr><th>Law Officers</th><td>${lawOfficers.length ? lawOfficers.map(esc).join("<br>") : "—"}</td></tr>
              <tr><th>Panel Lawyers</th><td>${panelLawyers.map(esc).join("<br>")}</td></tr>
            </table>
          </div>
        </div>
      </div>

      <div class="mt-3">
        <h6 class="fw-bold text-success">Present Status History</h6>
        <table class="table table-sm table-bordered small mb-0">
          <thead class="table-light"><tr><th>Date</th><th>For</th><th>Remarks</th></tr></thead>
          <tbody>${historyRows}</tbody>
        </table>
      </div>
    `;

    document.getElementById("suitDetailModalFooter").innerHTML = `
      <div class="me-auto d-flex flex-wrap gap-1">
        <button type="button" class="btn btn-outline-success btn-sm" data-wf="approved">Approve</button>
        <button type="button" class="btn btn-outline-warning btn-sm" data-wf="edit_allowed">Allow Edit</button>
        <button type="button" class="btn btn-outline-info btn-sm" data-wf="need_approval">Need Approval</button>
        <button type="button" class="btn btn-outline-danger btn-sm" data-wf="rejected">Reject</button>
      </div>
      <button type="button" class="btn btn-primary btn-sm" id="btn-modal-edit-suit">Edit Suit</button>
      <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Close</button>
    `;

    document.querySelectorAll("#suitDetailModalFooter [data-wf]").forEach((btn) => {
      btn.addEventListener("click", function () {
        suit.status = this.dataset.wf;
        store.saveState();
        hideModal("suitDetailModal");
        navigate(currentRoute, currentRouteState);
        showToast(`Suit status updated to ${this.textContent}.`, "success");
      });
    });

    document.getElementById("btn-modal-edit-suit").addEventListener("click", () => {
      hideModal("suitDetailModal");
      navigate("suit-create", { editSuitId: suit.id });
    });

    showModal("suitDetailModal");
  }

  function renderSidebarIcons() {
    document.getElementById("login-brand-logo").innerHTML = window.PBL_SVG.brandLogo(false);
    document.getElementById("login-illustration").innerHTML = window.PBL_SVG.loginIllustration;
    document.getElementById("sidebar-brand-logo").innerHTML = window.PBL_SVG.brandLogo(true);
    document.getElementById("sidebar-help-illustration").innerHTML = window.PBL_SVG.sidebarHelpIllustration;
    document.querySelector(".header-wave-bg").innerHTML = window.PBL_SVG.headerWaveBg;

    document.querySelectorAll(".nav-icon-wrap[data-icon]").forEach((el) => {
      el.innerHTML = window.PBL_SVG.navIcons[el.dataset.icon] || "";
    });
  }

  function updateAuthUI() {
    const auth = S().getState().auth;
    const loginView = document.getElementById("login-view");
    const appShell = document.getElementById("app-shell");

    if (auth && auth.loggedIn) {
      loginView.classList.add("d-none");
      appShell.classList.remove("d-none");
      document.getElementById("header-user-name").textContent = auth.fullName || auth.userId;
      document.getElementById("header-user-branch").textContent = auth.branchLabel;
      navigate(currentRoute);
    } else {
      appShell.classList.add("d-none");
      loginView.classList.remove("d-none");
    }
  }

  function closeMobileSidebar() {
    document.getElementById("app-sidebar").classList.remove("open");
    document.getElementById("sidebar-backdrop").classList.remove("show");
  }

  function navigate(route, routeState) {
    currentRoute = ROUTE_META[route] ? route : "suit-list";
    currentRouteState = routeState || null;
    const meta = ROUTE_META[currentRoute];
    const isEdit = currentRoute === "suit-create" && routeState && routeState.editSuitId;

    document.getElementById("header-breadcrumb").textContent = isEdit ? "Pages / Edit Suit" : meta.breadcrumb;
    document.getElementById("header-title").textContent = isEdit ? "Edit Suit" : meta.title;

    document.querySelectorAll(".sidebar-nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.route === meta.nav);
    });

    const pageRoot = document.getElementById("page-content");
    if (currentRoute === "suit-list") window.PBL_VIEWS_SUITS.renderSuitList(pageRoot, routeState);
    else if (currentRoute === "suit-create") window.PBL_VIEWS_SUITS.renderSuitCreate(pageRoot, routeState);
    else if (currentRoute === "search") window.PBL_VIEWS_SUITS.renderSearchView(pageRoot);
    else if (currentRoute === "circulars") window.PBL_VIEWS_ADMIN.renderCirculars(pageRoot);
    else if (currentRoute === "law-officers") window.PBL_VIEWS_ADMIN.renderLawOfficers(pageRoot);
    else if (currentRoute === "panel-lawyers") window.PBL_VIEWS_ADMIN.renderPanelLawyers(pageRoot);
    else if (currentRoute === "opinions") window.PBL_VIEWS_ADMIN.renderOpinions(pageRoot);
    else if (currentRoute === "update-suit") window.PBL_VIEWS_ADMIN.renderUpdateSuit(pageRoot);
    else if (currentRoute === "lawyer-update") window.PBL_VIEWS_ADMIN.renderLawyerUpdate(pageRoot);

    closeMobileSidebar();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function initEvents() {
    // Password eye toggle
    const pwdEl = document.getElementById("login-password");
    document.getElementById("toggle-password-btn").addEventListener("click", () => {
      const showing = pwdEl.type === "text";
      pwdEl.type = showing ? "password" : "text";
      document.getElementById("eye-icon-open").classList.toggle("d-none", !showing);
      document.getElementById("eye-icon-closed").classList.toggle("d-none", showing);
    });

    // Forgot Password modal
    document.getElementById("forgot-password-link").addEventListener("click", () => {
      document.getElementById("infoModalLabel").textContent = "PIBS Password Reset";
      document.getElementById("infoModalBody").innerHTML = `
        <p class="small">Suit Management System authenticates via your <strong>Pubali Integrated Banking System (PIBS)</strong> credentials.</p>
        <p class="small mb-0">To reset your PIBS password, contact IT Division Helpdesk (IP: 1700) or use the PIBS self-service portal. For demo access, use User ID <code>MUSFIGURE</code> with any password.</p>
      `;
      document.getElementById("infoModalFooter").innerHTML = `<button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Close</button>`;
      showModal("infoModal");
    });

    // Login form submit
    document.getElementById("login-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const userId = document.getElementById("login-user-id").value.trim().toUpperCase();
      const pwd = document.getElementById("login-password").value;
      const helper = document.getElementById("login-helper-msg");

      if (!userId || !pwd) {
        helper.textContent = "Please enter a valid PIBS User ID and Password";
        helper.classList.add("text-warning", "fw-bold");
        return;
      }

      const store = S();
      const auth = store.getState().auth;
      auth.loggedIn = true;
      auth.userId = userId;
      auth.fullName = userId === "MUSFIGURE" ? "MUSFIGURE RAHAMAN" : userId;
      auth.branchLabel = "OTHER: ATI BAZAR BRANCH, DHAKA SOUTH ZONE";
      store.saveState();
      helper.classList.remove("text-warning", "fw-bold");
      currentRoute = "suit-list";
      updateAuthUI();
    });

    // Sidebar navigation
    document.querySelectorAll(".sidebar-nav-item").forEach((btn) => {
      btn.addEventListener("click", function () {
        navigate(this.dataset.route);
      });
    });

    // Mobile sidebar drawer
    document.getElementById("sidebar-toggle-btn").addEventListener("click", () => {
      document.getElementById("app-sidebar").classList.add("open");
      document.getElementById("sidebar-backdrop").classList.add("show");
    });
    document.getElementById("sidebar-close-btn").addEventListener("click", closeMobileSidebar);
    document.getElementById("sidebar-backdrop").addEventListener("click", closeMobileSidebar);

    // Documentation & Sign Out
    document.getElementById("open-docs-btn").addEventListener("click", openDocumentationModal);
    document.getElementById("sign-out-btn").addEventListener("click", () => {
      const store = S();
      store.getState().auth.loggedIn = false;
      store.saveState();
      updateAuthUI();
    });

    // Confirm modal OK button
    document.getElementById("confirmModalOkBtn").addEventListener("click", () => {
      hideModal("confirmModal");
      if (typeof confirmCallback === "function") {
        const cb = confirmCallback;
        confirmCallback = null;
        cb();
      }
    });

    // Offline fallback if Bootstrap JS is unavailable
    document.addEventListener("click", (e) => {
      if (window.bootstrap && window.bootstrap.Modal) return;
      const dismissBtn = e.target.closest('[data-bs-dismiss="modal"]');
      if (dismissBtn) {
        const modalEl = dismissBtn.closest(".modal");
        if (modalEl) hideModal(modalEl.id);
      }
    });
  }

  function init() {
    renderSidebarIcons();
    initEvents();
    updateAuthUI();
  }

  document.addEventListener("DOMContentLoaded", init);

  return {
    navigate,
    showToast,
    openConfirmModal,
    openSuitDetailModal,
    openCircularModal,
    openNecessaryLawsModal
  };
})();
