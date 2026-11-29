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

    plDistrict.innerHTML = `<option value="">--Please Select a District--</option>` +
      seed.districts.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join("");

    document.getElementById("lu-sample-chips").innerHTML =
      `<span class="text-muted" style="font-size:0.7rem;">Quick select:</span>` +
      state.loanAccounts.slice(0, 4).map((a) =>
        `<button type="button" class="sample-ac-chip" data-sample-ac="${esc(a.acNo)}">${esc(a.acNo)}</button>`
      ).join("");

    function renderDualLists() {
      const qLoA = loAvailSearch.value.trim().toLowerCase();
      const qLoI = loInvSearch.value.trim().toLowerCase();
      const availLo = state.lawOfficers.filter((o) => !workingOfficerIds.has(o.empId) && (`${o.name} ${o.empId}`).toLowerCase().includes(qLoA));
      const invLo = state.lawOfficers.filter((o) => workingOfficerIds.has(o.empId) && (`${o.name} ${o.empId}`).toLowerCase().includes(qLoI));

      const loAvailBody = document.getElementById("lu-lo-avail-body");
      loAvailBody.innerHTML = availLo.length
        ? availLo.map((o) => `
            <tr>
              <td><div>${esc(o.name)}</div><div class="text-muted">(${esc(o.empId)})</div></td>
              <td class="text-center">
                ${activeTab === "Insert" ? `<button type="button" class="transfer-arrow-btn" data-lu-add-lo="${esc(o.empId)}" aria-label="Add ${esc(o.name)}">&rarr;</button>` : `<span class="text-muted">&mdash;</span>`}
              </td>
            </tr>
          `).join("")
        : `<tr><td colspan="2" class="text-center text-muted">No data available in table</td></tr>`;

      const loInvBody = document.getElementById("lu-lo-inv-body");
      loInvBody.innerHTML = invLo.length
        ? invLo.map((o) => `
            <tr>
              <td><div>${esc(o.name)}</div><div class="text-muted">(${esc(o.empId)})</div></td>
              <td class="text-center">
                <button type="button" class="transfer-arrow-btn transfer-remove-btn" data-lu-rem-lo="${esc(o.empId)}" title="${activeTab === "Release" ? "Release" : "Remove"}">
                  ${activeTab === "Delete" ? "&times;" : "&larr;"}
                </button>
              </td>
            </tr>
          `).join("")
        : `<tr><td colspan="2" class="text-center text-muted">No data available in table</td></tr>`;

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
      const availPl = dist
        ? state.panelLawyers.filter((l) => !workingLawyerIds.has(l.memId) && l.district === dist && (`${l.name} ${l.memId}`).toLowerCase().includes(qPlA))
        : [];
      const invPl = state.panelLawyers.filter((l) => workingLawyerIds.has(l.memId) && (`${l.name} ${l.memId} ${l.district}`).toLowerCase().includes(qPlI));

      const plAvailBody = document.getElementById("lu-pl-avail-body");
      plAvailBody.innerHTML = availPl.length
        ? availPl.map((l) => `
            <tr>
              <td><div>${esc(l.name)}</div><div class="text-muted">(${esc(l.memId)})</div></td>
              <td>${esc(l.district)}</td>
              <td class="text-center">
                ${activeTab === "Insert" ? `<button type="button" class="transfer-arrow-btn" data-lu-add-pl="${esc(l.memId)}" aria-label="Add ${esc(l.name)}">&rarr;</button>` : `<span class="text-muted">&mdash;</span>`}
              </td>
            </tr>
          `).join("")
        : `<tr><td colspan="3" class="text-center text-muted">No data available in table</td></tr>`;

      const plInvBody = document.getElementById("lu-pl-inv-body");
      plInvBody.innerHTML = invPl.length
        ? invPl.map((l) => `
            <tr>
              <td><div>${esc(l.name)}</div><div class="text-muted">(${esc(l.memId)})</div></td>
              <td>${esc(l.district)}</td>
              <td class="text-center">
                <button type="button" class="transfer-arrow-btn transfer-remove-btn" data-lu-rem-pl="${esc(l.memId)}" title="${activeTab === "Release" ? "Release" : "Remove"}">
                  ${activeTab === "Delete" ? "&times;" : "&larr;"}
                </button>
              </td>
            </tr>
          `).join("")
        : `<tr><td colspan="3" class="text-center text-muted">No data available in table</td></tr>`;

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
      renderDualLists();
    }

    function onLoanAcLookup(fullAc) {
      const suits = store.findSuitsByLoanAc(fullAc);
      if (!suits.length) {
        suitSelect.innerHTML = `<option value="">--No Suit found for this Loan A/C--</option>`;
        loadSuitSelection("");
        return;
      }
      suitSelect.innerHTML = suits
        .map((s) => `<option value="${esc(s.id)}">${esc(s.caseNo)} (${esc(s.branch)})</option>`)
        .join("");
      loadSuitSelection(suits[0].id);
    }

    document.querySelectorAll("[data-lu-tab]").forEach((btn) => {
      btn.addEventListener("click", function () {
        activeTab = this.dataset.luTab;
        document.querySelectorAll("[data-lu-tab]").forEach((b) => {
          b.classList.toggle("btn-danger", b.dataset.luTab === activeTab);
          b.classList.toggle("btn-primary", b.dataset.luTab !== activeTab);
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

    store.wireLoanAcInputs(ac1, ac2, ac3, onLoanAcLookup);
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
      store.saveState();
      window.PBL_SHELL.showToast(`Lawyers updated (${activeTab} mode) for ${suit.caseNo}.`, "success");
    });

    renderDualLists();
  });
})();
