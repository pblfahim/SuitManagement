(function () {
  document.addEventListener("DOMContentLoaded", function () {
    const store = window.PBL_STORE;
    const esc = store.escapeHtml;
    const state = store.getState();
    const seed = window.PBL_SEED;

    let activeTab = "Insert";
    let selectedSuitId = "";
    let workingOfficerIds = new Set();
    let workingLawyerIds = new Set();

    const ac1 = document.getElementById("lu-ac-1");
    const ac2 = document.getElementById("lu-ac-2");
    const ac3 = document.getElementById("lu-ac-3");
    const suitSelect = document.getElementById("lu-suit-select");
    const loAvailSearch = document.getElementById("lu-lo-avail-search");
    const loInvSearch = document.getElementById("lu-lo-inv-search");
    const plDistrict = document.getElementById("lu-district");
    const plAvailSearch = document.getElementById("lu-pl-avail-search");
    const plInvSearch = document.getElementById("lu-pl-inv-search");
    const addPanelCheck = document.getElementById("lu-add-panel-check");
    const addPanelExtra = document.getElementById("lu-add-panel-extra");
    const addPanelNote = document.getElementById("lu-add-panel-note");

    plDistrict.innerHTML = `<option value="">All Districts</option>` +
      seed.districts.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join("");

    document.getElementById("lu-sample-chips").innerHTML =
      `<span class="text-muted small me-1">Quick select:</span>` +
      state.loanAccounts.slice(0, 4).map((a) =>
        `<button type="button" class="sample-ac-chip" data-sample-ac="${esc(a.acNo)}">${esc(a.acNo)}</button>`
      ).join("");

    function renderDualLists() {
      const qLoA = loAvailSearch.value.trim().toLowerCase();
      const qLoI = loInvSearch.value.trim().toLowerCase();
      const availLo = state.lawOfficers.filter((o) => !workingOfficerIds.has(o.empId) && (`${o.name} ${o.empId}`).toLowerCase().includes(qLoA));
      const invLo = state.lawOfficers.filter((o) => workingOfficerIds.has(o.empId) && (`${o.name} ${o.empId}`).toLowerCase().includes(qLoI));

      document.getElementById("lu-lo-avail-count").textContent = availLo.length;
      document.getElementById("lu-lo-inv-count").textContent = invLo.length;

      const loAvailBody = document.getElementById("lu-lo-avail-body");
      loAvailBody.innerHTML = availLo.length
        ? availLo.map((o) => `
            <tr>
              <td><div class="fw-semibold">${esc(o.name)}</div><div class="text-muted small font-mono-num">${esc(o.empId)}</div></td>
              <td class="text-center">
                ${activeTab === "Insert" ? `<button type="button" class="transfer-arrow-btn" data-lu-add-lo="${esc(o.empId)}" aria-label="Add ${esc(o.name)}">&rarr;</button>` : `<span class="text-muted">&mdash;</span>`}
              </td>
            </tr>
          `).join("")
        : `<tr><td colspan="2" class="text-center text-muted py-3">No matching law officers</td></tr>`;

      const loInvBody = document.getElementById("lu-lo-inv-body");
      loInvBody.innerHTML = invLo.length
        ? invLo.map((o) => `
            <tr>
              <td><div class="fw-semibold">${esc(o.name)}</div><div class="text-muted small font-mono-num">${esc(o.empId)}</div></td>
              <td class="text-center">
                <button type="button" class="transfer-arrow-btn transfer-remove-btn" data-lu-rem-lo="${esc(o.empId)}" title="${activeTab === "Release" ? "Release" : "Remove"}" aria-label="${activeTab === "Release" ? "Release" : "Remove"} ${esc(o.name)}">
                  ${activeTab === "Delete" ? "&times;" : "&larr;"}
                </button>
              </td>
            </tr>
          `).join("")
        : `<tr><td colspan="2" class="text-center text-muted py-3">No law officers assigned</td></tr>`;

      loAvailBody.querySelectorAll("[data-lu-add-lo]").forEach((b) => {
        b.addEventListener("click", function () {
          workingOfficerIds.add(this.dataset.luAddLo);
          renderDualLists();
        });
      });
      loInvBody.querySelectorAll("[data-lu-rem-lo]").forEach((b) => {
        b.addEventListener("click", function () {
          workingOfficerIds.delete(this.dataset.luRemLo);
          renderDualLists();
        });
      });

      const dist = plDistrict.value;
      const qPlA = plAvailSearch.value.trim().toLowerCase();
      const qPlI = plInvSearch.value.trim().toLowerCase();
      const availPl = state.panelLawyers.filter(
        (l) => !workingLawyerIds.has(l.memId) && (!dist || l.district === dist) && (`${l.name} ${l.memId} ${l.district}`).toLowerCase().includes(qPlA)
      );
      const invPl = state.panelLawyers.filter((l) => workingLawyerIds.has(l.memId) && (`${l.name} ${l.memId} ${l.district}`).toLowerCase().includes(qPlI));

      document.getElementById("lu-pl-avail-count").textContent = availPl.length;
      document.getElementById("lu-pl-inv-count").textContent = invPl.length;

      const plAvailBody = document.getElementById("lu-pl-avail-body");
      plAvailBody.innerHTML = availPl.length
        ? availPl.map((l) => `
            <tr>
              <td><div class="fw-semibold">${esc(l.name)}</div><div class="text-muted small font-mono-num">${esc(l.memId)}</div></td>
              <td><span class="badge bg-white text-dark border">${esc(l.district)}</span></td>
              <td class="text-center">
                ${activeTab === "Insert" ? `<button type="button" class="transfer-arrow-btn" data-lu-add-pl="${esc(l.memId)}" aria-label="Add ${esc(l.name)}">&rarr;</button>` : `<span class="text-muted">&mdash;</span>`}
              </td>
            </tr>
          `).join("")
        : `<tr><td colspan="3" class="text-center text-muted py-3">No panel lawyers match filter</td></tr>`;

      const plInvBody = document.getElementById("lu-pl-inv-body");
      plInvBody.innerHTML = invPl.length
        ? invPl.map((l) => `
            <tr>
              <td><div class="fw-semibold">${esc(l.name)}</div><div class="text-muted small font-mono-num">${esc(l.memId)}</div></td>
              <td><span class="badge bg-white text-dark border">${esc(l.district)}</span></td>
              <td class="text-center">
                <button type="button" class="transfer-arrow-btn transfer-remove-btn" data-lu-rem-pl="${esc(l.memId)}" title="${activeTab === "Release" ? "Release" : "Remove"}" aria-label="${activeTab === "Release" ? "Release" : "Remove"} ${esc(l.name)}">
                  ${activeTab === "Delete" ? "&times;" : "&larr;"}
                </button>
              </td>
            </tr>
          `).join("")
        : `<tr><td colspan="3" class="text-center text-muted py-3">No panel lawyers assigned</td></tr>`;

      plAvailBody.querySelectorAll("[data-lu-add-pl]").forEach((b) => {
        b.addEventListener("click", function () {
          workingLawyerIds.add(this.dataset.luAddPl);
          renderDualLists();
        });
      });
      plInvBody.querySelectorAll("[data-lu-rem-pl]").forEach((b) => {
        b.addEventListener("click", function () {
          workingLawyerIds.delete(this.dataset.luRemPl);
          renderDualLists();
        });
      });
    }

    function loadSuitSelection(suitId) {
      selectedSuitId = suitId;
      const suit = state.suits.find((s) => s.id === suitId);
      workingOfficerIds = new Set(suit ? suit.lawOfficerIds || [] : []);
      workingLawyerIds = new Set(suit ? suit.panelLawyerIds || [] : []);
      const extraNote = suit ? (suit.additionalPanelLawyer || "") : "";
      addPanelCheck.checked = Boolean(extraNote);
      addPanelExtra.classList.toggle("d-none", !extraNote);
      addPanelNote.value = extraNote;
      renderDualLists();
    }

    function onLoanAcLookup(fullAc, preferredSuitId) {
      const suits = store.findSuitsByLoanAc(fullAc);
      if (!suits.length) {
        suitSelect.innerHTML = `<option value="">--No Suit found for this Loan A/C--</option>`;
        loadSuitSelection("");
        return;
      }
      suitSelect.innerHTML = suits
        .map((s) => `<option value="${esc(s.id)}">${esc(s.caseNo)} (${esc(s.branch)})</option>`)
        .join("");
      const targetId = preferredSuitId && suits.some((s) => s.id === preferredSuitId)
        ? preferredSuitId
        : suits[0].id;
      suitSelect.value = targetId;
      loadSuitSelection(targetId);
    }

    document.querySelectorAll("[data-lu-tab]").forEach((btn) => {
      btn.addEventListener("click", function () {
        activeTab = this.dataset.luTab;
        document.querySelectorAll("[data-lu-tab]").forEach((b) => {
          b.classList.toggle("active", b.dataset.luTab === activeTab);
        });
        const headings = {
          Insert: "Add more Law officer/Panel Lawyer",
          Release: "Release Involved Law officer/Panel Lawyer",
          Delete: "Delete Law officer/Panel Lawyer Assignment"
        };
        document.getElementById("lu-mode-heading").textContent = headings[activeTab];
        renderDualLists();
      });
    });

    addPanelCheck.addEventListener("change", function () {
      addPanelExtra.classList.toggle("d-none", !this.checked);
    });

    store.wireLoanAcInputs(ac1, ac2, ac3, (fullAc) => onLoanAcLookup(fullAc));
    suitSelect.addEventListener("change", function () {
      loadSuitSelection(this.value);
    });

    document.querySelectorAll("[data-sample-ac]").forEach((chip) => {
      chip.addEventListener("click", function () {
        const parts = this.dataset.sampleAc.split("-");
        ac1.value = parts[0] || "";
        ac2.value = parts[1] || "";
        ac3.value = parts[2] || "";
        onLoanAcLookup(this.dataset.sampleAc);
      });
    });

    [loAvailSearch, loInvSearch, plAvailSearch, plInvSearch].forEach((el) => {
      el.addEventListener("input", renderDualLists);
    });
    plDistrict.addEventListener("change", renderDualLists);

    document.getElementById("lu-cancel-btn").addEventListener("click", () => {
      loadSuitSelection(selectedSuitId);
      window.PBL_SHELL.showToast("Changes discarded.", "info");
    });

    document.getElementById("lu-update-btn").addEventListener("click", () => {
      const suit = state.suits.find((s) => s.id === selectedSuitId);
      if (!suit) {
        window.PBL_SHELL.showToast("Please select a Loan A/C and Suit/Case Name first.", "warning");
        return;
      }
      suit.lawOfficerIds = Array.from(workingOfficerIds);
      suit.panelLawyerIds = Array.from(workingLawyerIds);
      suit.additionalPanelLawyer = addPanelCheck.checked ? addPanelNote.value.trim() : "";
      store.saveState();
      window.PBL_SHELL.showToast(`Lawyers updated (${activeTab} mode) for ${suit.caseNo}.`, "success");
    });

    renderDualLists();

    const preSuitId = store.getQueryParam("suitId");
    if (preSuitId) {
      const targetSuit = state.suits.find((s) => s.id === preSuitId);
      if (targetSuit && targetSuit.loanAcNo) {
        const segs = targetSuit.loanAcNo.split("-");
        ac1.value = segs[0] || "";
        ac2.value = segs[1] || "";
        ac3.value = segs[2] || "";
        onLoanAcLookup(targetSuit.loanAcNo, targetSuit.id);
      }
    }
  });
})();
