(function () {
  document.addEventListener("DOMContentLoaded", function () {
    const store = window.PBL_STORE;
    const esc = store.escapeHtml;
    const state = store.getState();
    const seed = window.PBL_SEED;

    let editingId = null;

    const distEl = document.getElementById("op-district");
    const lawyerEl = document.getElementById("op-lawyer");
    const ac1 = document.getElementById("op-ac-1");
    const ac2 = document.getElementById("op-ac-2");
    const ac3 = document.getElementById("op-ac-3");
    const suitEl = document.getElementById("op-suit");
    const summaryEl = document.getElementById("op-summary");
    const dateEl = document.getElementById("op-date");
    const saveBtn = document.getElementById("op-save-btn");
    const formTitleEl = document.getElementById("op-form-title");
    const editingBadgeEl = document.getElementById("op-editing-badge");

    distEl.innerHTML = `<option value="">--Choose District--</option>` +
      seed.districts.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join("");

    document.getElementById("op-sample-chips").innerHTML =
      `<span class="text-muted small me-1">Sample:</span>` +
      state.loanAccounts.slice(0, 4).map((a) =>
        `<button type="button" class="sample-ac-chip" data-sample-ac="${esc(a.acNo)}">${esc(a.acNo)}</button>`
      ).join("");

    [distEl, lawyerEl, summaryEl, dateEl].forEach((el) => {
      el.addEventListener("input", () => el.classList.remove("is-invalid"));
      el.addEventListener("change", () => el.classList.remove("is-invalid"));
    });

    function populateLawyers(selectedMemId) {
      const dist = distEl.value;
      if (!dist) {
        lawyerEl.innerHTML = `<option value="">--Please Select a District first--</option>`;
        return;
      }
      const list = state.panelLawyers.filter((l) => l.district === dist);
      lawyerEl.innerHTML = `<option value="">--Choose Panel Lawyer--</option>` +
        list.map((l) => `<option value="${esc(l.memId)}" ${selectedMemId === l.memId ? "selected" : ""}>${esc(l.name)} (${esc(l.memId)})</option>`).join("");
    }

    function populateSuitsForAc(fullAc, selectedCase) {
      const suits = store.findSuitsByLoanAc(fullAc);
      if (!fullAc) {
        suitEl.innerHTML = `<option value="">--Please Enter a Loan A/C first--</option>`;
        return;
      }
      if (!suits.length) {
        suitEl.innerHTML = `<option value="General Legal Opinion">General Legal Opinion (No filed suit yet)</option>`;
        return;
      }
      suitEl.innerHTML = suits
        .map((s) => `<option value="${esc(s.caseNo)}" ${selectedCase === s.caseNo ? "selected" : ""}>${esc(s.caseNo)} (${esc(s.branch)})</option>`)
        .join("");
    }

    distEl.addEventListener("change", () => populateLawyers(""));
    store.wireLoanAcInputs(ac1, ac2, ac3, (full) => populateSuitsForAc(full, ""));

    document.querySelectorAll("[data-sample-ac]").forEach((chip) => {
      chip.addEventListener("click", function () {
        const parts = this.dataset.sampleAc.split("-");
        ac1.value = parts[0] || "";
        ac2.value = parts[1] || "";
        ac3.value = parts[2] || "";
        populateSuitsForAc(this.dataset.sampleAc, "");
      });
    });

    document.querySelectorAll('input[name="op-rel-type"]').forEach((r) => {
      r.addEventListener("change", function () {
        const isLoan = this.value === "loan";
        document.querySelectorAll(".op-loan-row").forEach((el) => el.classList.toggle("d-none", !isLoan));
      });
    });

    function resetForm() {
      editingId = null;
      document.getElementById("op-form").reset();
      [distEl, lawyerEl, summaryEl, dateEl].forEach((el) => el.classList.remove("is-invalid"));
      document.getElementById("op-rel-loan").checked = true;
      document.querySelectorAll(".op-loan-row").forEach((el) => el.classList.remove("d-none"));
      populateLawyers("");
      populateSuitsForAc("", "");
      saveBtn.textContent = "Save Opinion";
      formTitleEl.textContent = "Record Opinion / Draft";
      editingBadgeEl.classList.add("d-none");
    }

    function renderGrid() {
      const columns = [
        { key: "__index", label: "#" },
        {
          key: "panelLawyerId",
          label: "Panel Lawyer ID",
          renderHtml: (r) => {
            const l = store.getPanelLawyerByMemId(r.panelLawyerId);
            return `
              <span class="badge bg-white text-dark border font-mono-num">${esc(r.panelLawyerId)}</span>
              ${l ? `<div class="small text-muted mt-1">${esc(l.name)}</div>` : ""}
            `;
          },
          exportText: (r) => r.panelLawyerId
        },
        {
          key: "district",
          label: "District",
          renderHtml: (r) => `<span class="badge bg-white text-dark border">${esc(r.district)}</span>`
        },
        {
          key: "accountNo",
          label: "Account No",
          renderHtml: (r) => `<span class="font-mono-num small">${esc(r.formattedAc || r.accountNo)}</span>`
        },
        {
          key: "summary",
          label: "Opinions",
          renderHtml: (r) => `
            <div class="fw-semibold text-dark">${esc(r.summary)}</div>
            ${r.suitCaseName ? `<div class="small text-muted">${esc(r.suitCaseName)}</div>` : ""}
          `,
          exportText: (r) => r.summary
        },
        {
          key: "date",
          label: "Opinion Date",
          renderHtml: (r) => `<span class="font-mono-num small text-nowrap">${esc(r.date)}</span>`
        },
        {
          key: "action",
          label: "Action",
          exportable: false,
          renderHtml: (r) => `
            <div class="text-nowrap">
              <button type="button" class="icon-action-btn" data-action="edit-op" data-id="${esc(r.id)}" title="Edit" aria-label="Edit opinion">${window.PBL_SVG.actionIcons.pencil}</button>
              <button type="button" class="icon-action-btn" data-action="del-op" data-id="${esc(r.id)}" title="Delete" aria-label="Delete opinion">${window.PBL_SVG.actionIcons.trash}</button>
            </div>`
        }
      ];

      window.PBL_EXPORT.mountTable({
        container: document.getElementById("op-grid-mount"),
        bannerTitle: "Opinions Grid View",
        tableClass: "pbl-table-accent",
        columns,
        rows: state.opinions,
        pageSize: 5,
        exportFilename: "pubali_panel_lawyer_opinions",
        searchPlaceholder: "Search opinion, account, lawyer...",
        onRowAction: (action, id) => {
          const item = state.opinions.find((o) => o.id === id);
          if (!item) return;
          if (action === "edit-op") {
            editingId = id;
            const isLoan = item.relatedType !== "other";
            document.getElementById(isLoan ? "op-rel-loan" : "op-rel-other").checked = true;
            document.querySelectorAll(".op-loan-row").forEach((el) => el.classList.toggle("d-none", !isLoan));
            distEl.value = item.district;
            populateLawyers(item.panelLawyerId);
            if (isLoan && item.formattedAc) {
              const segs = item.formattedAc.split("-");
              ac1.value = segs[0] || "";
              ac2.value = segs[1] || "";
              ac3.value = segs[2] || "";
              populateSuitsForAc(item.formattedAc, item.suitCaseName);
            } else {
              ac1.value = "";
              ac2.value = "";
              ac3.value = "";
              populateSuitsForAc("", "");
            }
            summaryEl.value = item.summary;
            dateEl.value = store.dmyToIso(item.date);
            saveBtn.textContent = "Update Opinion";
            formTitleEl.textContent = "Edit Opinion / Draft";
            editingBadgeEl.classList.remove("d-none");
            window.scrollTo({ top: 0, behavior: "smooth" });
          } else if (action === "del-op") {
            window.PBL_SHELL.openConfirmModal(`Delete opinion "${item.summary}"?`, () => {
              state.opinions = state.opinions.filter((o) => o.id !== id);
              store.saveState();
              if (editingId === id) resetForm();
              renderGrid();
              window.PBL_SHELL.showToast("Opinion deleted.", "success");
            });
          }
        }
      });
    }

    document.getElementById("op-cancel-btn").addEventListener("click", resetForm);

    document.getElementById("op-delete-all-btn").addEventListener("click", function () {
      if (!state.opinions.length) {
        window.PBL_SHELL.showToast("No opinions to delete.", "info");
        return;
      }
      window.PBL_SHELL.openConfirmModal("Delete ALL Panel Lawyer opinions from the grid?", () => {
        state.opinions = [];
        store.saveState();
        resetForm();
        renderGrid();
        window.PBL_SHELL.showToast("All opinions cleared.", "success");
      });
    });

    document.getElementById("op-form").addEventListener("submit", function (e) {
      e.preventDefault();
      const isLoan = document.getElementById("op-rel-loan").checked;
      const dist = distEl.value;
      const lawyerId = lawyerEl.value;
      const summary = summaryEl.value.trim();
      const dateStr = store.isoToDmy(dateEl.value, "-");

      distEl.classList.toggle("is-invalid", !dist);
      lawyerEl.classList.toggle("is-invalid", !lawyerId);
      summaryEl.classList.toggle("is-invalid", !summary);
      dateEl.classList.toggle("is-invalid", !dateStr);

      if (!dist || !lawyerId || !summary || !dateStr) {
        window.PBL_SHELL.showToast("Please complete District, Panel Lawyer, Opinion Summary, and Opinion Date.", "danger");
        return;
      }

      const fullAc = store.normalizeLoanAc(ac1.value, ac2.value, ac3.value);
      if (isLoan && !fullAc) {
        window.PBL_SHELL.showToast("Please enter a Loan A/C number for Loan A/C Related opinion.", "warning");
        ac1.focus();
        return;
      }

      const payload = {
        id: editingId || "op-" + Date.now(),
        relatedType: isLoan ? "loan" : "other",
        district: dist,
        panelLawyerId: lawyerId,
        accountNo: isLoan ? store.compactLoanAc(fullAc) : "N/A (Non-Loan)",
        formattedAc: isLoan ? fullAc : "",
        suitCaseName: isLoan ? (suitEl.value || "General Opinion") : "Other Matter",
        summary: summary.toUpperCase(),
        date: dateStr
      };

      if (editingId) {
        const idx = state.opinions.findIndex((o) => o.id === editingId);
        if (idx >= 0) state.opinions[idx] = payload;
        window.PBL_SHELL.showToast("Opinion updated.", "success");
      } else {
        state.opinions.unshift(payload);
        const lawyer = store.getPanelLawyerByMemId(lawyerId);
        if (lawyer) lawyer.opinionCount = (lawyer.opinionCount || 0) + 1;
        window.PBL_SHELL.showToast("Opinion saved.", "success");
      }

      store.saveState();
      resetForm();
      renderGrid();
    });

    renderGrid();
  });
})();
