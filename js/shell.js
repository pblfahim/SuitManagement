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
    const body = document.getElementById("confirmModalBody");
    if (body) body.textContent = message;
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
        <li><strong>Suit/Case Entry &amp; View (suit-list.html):</strong> Browse all suit files, filter by workflow status, export to CSV/Excel/PDF/Print, or open <em>Create Suit</em>.</li>
        <li><strong>Search (search.html):</strong> Filter suits by date range and category, or toggle <em>Go to Manual Search</em>.</li>
        <li><strong>Circulars and Laws (circulars.html):</strong> View &amp; download Bangladesh Bank circulars and explore statutory banking laws via <em>&rarr;GO</em>.</li>
        <li><strong>List of Law Officer (law-officers.html) &amp; Panel Lawyer (panel-lawyers.html):</strong> Add, edit, delete, and export rosters.</li>
        <li><strong>Panel Lawyer's Opinion (opinions.html):</strong> Record Loan A/C related or general legal opinions/drafts.</li>
        <li><strong>Update Suit/Case (update-suit.html):</strong> Enter a Loan A/C (e.g., <code>3555-101-182719</code>) to update Present Status, Legal Cost, Disposal, Recovery, or Certificate history.</li>
        <li><strong>Suit Lawyer Update (lawyer-update.html):</strong> Insert, release, or remove assigned Law Officers and Panel Lawyers.</li>
      </ul>
      <div class="alert alert-success small mb-0">
        <strong>Tip:</strong> All data persists across pages in <code>localStorage</code>. Use "Reset Demo Data" below to restore defaults.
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
        window.location.reload();
      });
    });
    showModal("infoModal");
  }

  function openSuitDetailModal(suitId, onStatusChange) {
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
              ${suit.additionalPanelLawyer ? `<tr><th>Additional Lawyer</th><td>${esc(suit.additionalPanelLawyer)}</td></tr>` : ""}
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
      <a href="suit-create.html?edit=${encodeURIComponent(suit.id)}" class="btn btn-primary btn-sm">Edit Suit</a>
      <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Close</button>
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

  function initShell() {
    const brandEl = document.getElementById("sidebar-brand-logo");
    if (brandEl) brandEl.innerHTML = window.PBL_SVG.brandLogo(true);

    const helpEl = document.getElementById("sidebar-help-illustration");
    if (helpEl) helpEl.innerHTML = window.PBL_SVG.sidebarHelpIllustration;

    const waveEl = document.querySelector(".header-wave-bg");
    if (waveEl) waveEl.innerHTML = window.PBL_SVG.headerWaveBg;

    document.querySelectorAll(".nav-icon-wrap[data-icon]").forEach((el) => {
      el.innerHTML = window.PBL_SVG.navIcons[el.dataset.icon] || "";
    });

    const auth = S().getState().auth || {};
    const userEl = document.getElementById("header-user-name");
    const branchEl = document.getElementById("header-user-branch");
    if (userEl) userEl.textContent = auth.fullName || "MUSFIGURE RAHAMAN";
    if (branchEl) branchEl.textContent = auth.branchLabel || "OTHER: ATI BAZAR BRANCH, DHAKA SOUTH ZONE";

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
        window.location.href = "index.html";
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
    openConfirmModal,
    openSuitDetailModal,
    openCircularModal,
    openNecessaryLawsModal
  };
})();
