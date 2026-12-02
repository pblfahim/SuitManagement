(function () {
  document.addEventListener("DOMContentLoaded", function () {
    const store = window.PBL_STORE;
    const esc = store.escapeHtml;
    const state = store.getState();
    const seed = window.PBL_SEED;

    const editSuitId = store.getQueryParam("edit");
    const editingSuit = editSuitId ? state.suits.find((s) => s.id === editSuitId) : null;

    if (editingSuit) {
      document.getElementById("page-breadcrumb").textContent = "Suit Management / Edit Suit";
      document.getElementById("page-title").textContent = "Edit Suit";
      document.getElementById("intro-heading").textContent = `Edit Suit: ${editingSuit.caseNo}`;
      document.getElementById("cs-submit-btn").textContent = "Update Suit";
      document.title = "Edit Suit — Suit Management System | Pubali Bank PLC.";
    }

    const jumpPills = Array.from(document.querySelectorAll(".jump-pill"));
    function setActivePill(href) {
      jumpPills.forEach((p) => p.classList.toggle("active", p.getAttribute("href") === href));
    }

    jumpPills.forEach((pill) => {
      pill.addEventListener("click", function () {
        setActivePill(this.getAttribute("href"));
      });
    });

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActivePill("#" + entry.target.id);
            }
          });
        },
        { rootMargin: "-25% 0px -60% 0px", threshold: 0 }
      );
      document.querySelectorAll('.surface-card[id^="sec-"]').forEach((sec) => observer.observe(sec));
    }

    const involvedOfficerIds = new Set(editingSuit ? editingSuit.lawOfficerIds || [] : []);
    const involvedLawyerIds = new Set(editingSuit ? editingSuit.panelLawyerIds || [] : []);
    const mentionedAccounts = [];

    if (editingSuit && editingSuit.loanAcNo) {
      const found = store.findLoanAccount(editingSuit.loanAcNo);
      if (found) mentionedAccounts.push(found);
      else {
        mentionedAccounts.push({
          acNo: editingSuit.loanAcNo,
          title: editingSuit.partyName || editingSuit.defendant || "Linked Account",
          outstanding: editingSuit.suitValue || 0,
          clStatus: "BL",
          acStatus: "Suit Active"
        });
      }
    }

    const zoneEl = document.getElementById("cs-zone");
    const branchEl = document.getElementById("cs-branch");
    const subBranchEl = document.getElementById("cs-sub-branch");

    zoneEl.innerHTML = `<option value="">--Choose Zone/Division--</option>` +
      Object.keys(seed.zones).map((z) => `<option value="${esc(z)}">${esc(z)}</option>`).join("");

    document.getElementById("cs-suit-category").innerHTML =
      seed.suitCategories.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
    document.getElementById("cs-court").innerHTML = `<option value="">--Choose Court--</option>` +
      seed.courts.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
    document.getElementById("cs-case-category").innerHTML = `<option value="">--Choose Case Category--</option>` +
      seed.caseCategories.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
    document.getElementById("cs-case-nature").innerHTML = `<option value="">--Please Choose Case Category--</option>` +
      seed.caseNatures.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
    document.getElementById("cs-suit-type").innerHTML = `<option value="">--Choose Case Type--</option>` +
      seed.suitTypes.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
    document.getElementById("cs-position").innerHTML = `<option value="">--Choose Present Position--</option>` +
      seed.positions.map((p) => `<option value="${esc(p)}">${esc(p)}</option>`).join("");
    document.getElementById("cs-lawyer-district").innerHTML = `<option value="">All Districts</option>` +
      seed.districts.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join("");

    document.getElementById("cs-sample-chips").innerHTML =
      `<span class="text-muted small me-1">Quick fill:</span>` +
      state.loanAccounts.slice(0, 4).map((a) =>
        `<button type="button" class="sample-ac-chip" data-sample-ac="${esc(a.acNo)}">${esc(a.acNo)}</button>`
      ).join("");

    function populateBranches(selectedBranch) {
      const z = zoneEl.value;
      const list = seed.zones[z] || [];
      branchEl.innerHTML = `<option value="">--Choose Branch--</option>` +
        list.map((b) => `<option value="${esc(b)}" ${selectedBranch === b ? "selected" : ""}>${esc(b)}</option>`).join("");
      populateSubBranches(editingSuit ? editingSuit.subBranch : "");
    }

    function populateSubBranches(selectedSub) {
      const b = branchEl.value;
      const list = seed.subBranches[b] || ["None"];
      subBranchEl.innerHTML = list.map((sb) => `<option value="${esc(sb)}" ${selectedSub === sb ? "selected" : ""}>${esc(sb)}</option>`).join("");
    }

    zoneEl.addEventListener("change", () => populateBranches(""));
    branchEl.addEventListener("change", () => populateSubBranches(""));

    /**
     * Read the selected value for a party-role radio group.
     */
    function getSelectedPartyRole(groupName, fallback) {
      const checked = document.querySelector(`input[name="${groupName}"]:checked`);
      return checked ? checked.value : fallback;
    }

    /**
     * Select a party-role radio option and sync the linked input's accessible label.
     */
    function setSelectedPartyRole(groupName, inputId, role, fallback) {
      const target = role || fallback;
      const radios = Array.from(document.querySelectorAll(`input[name="${groupName}"]`));
      const match = radios.find((r) => r.value === target) || radios.find((r) => r.value === fallback) || radios[0];
      if (match) match.checked = true;
      const inputEl = document.getElementById(inputId);
      if (inputEl && match) inputEl.setAttribute("aria-label", match.value);
    }

    /**
     * Keep a party text input's aria-label synced with its radio group selection.
     */
    function wirePartyRoleGroup(groupName, inputId, fallback) {
      document.querySelectorAll(`input[name="${groupName}"]`).forEach((radio) => {
        radio.addEventListener("change", () => {
          const inputEl = document.getElementById(inputId);
          if (inputEl && radio.checked) inputEl.setAttribute("aria-label", radio.value);
        });
      });
      setSelectedPartyRole(groupName, inputId, getSelectedPartyRole(groupName, fallback), fallback);
    }

    wirePartyRoleGroup("cs-plaintiff-role", "cs-plaintiff", "Plaintiff");
    wirePartyRoleGroup("cs-defendant-role", "cs-defendant", "Defendant");

    if (editingSuit) {
      zoneEl.value = editingSuit.zone;
      populateBranches(editingSuit.branch);
      document.getElementById("cs-suit-category").value = editingSuit.suitCategory || seed.suitCategories[0];
      document.getElementById("cs-court").value = editingSuit.court || "";
      document.getElementById("cs-case-category").value = editingSuit.caseCategory || "";
      document.getElementById("cs-case-nature").value = editingSuit.caseNature || "";
      document.getElementById("cs-suit-type").value = editingSuit.suitType || "";
      document.getElementById("cs-case-no").value = editingSuit.caseNo || "";
      document.getElementById("cs-year").value = editingSuit.year || "2026";
      document.getElementById("cs-value").value = editingSuit.suitValue || "";
      document.getElementById("cs-filing-date").value = store.dmyToIso(editingSuit.filingDate);
      document.getElementById("cs-next-date").value = store.dmyToIso(editingSuit.nextDate);
      document.getElementById("cs-position").value = editingSuit.presentPosition || "";
      setSelectedPartyRole("cs-plaintiff-role", "cs-plaintiff", editingSuit.plaintiffRole, "Plaintiff");
      setSelectedPartyRole("cs-defendant-role", "cs-defendant", editingSuit.defendantRole, "Defendant");
      document.getElementById("cs-plaintiff").value = editingSuit.plaintiff || "";
      document.getElementById("cs-defendant").value = editingSuit.defendant || "";
      document.getElementById("cs-additional-ref").value = editingSuit.additionalRef || "";

      const parts = (editingSuit.loanAcNo || "").split("-");
      document.getElementById("cs-ac-1").value = parts[0] || "";
      document.getElementById("cs-ac-2").value = parts[1] || "";
      document.getElementById("cs-ac-3").value = parts[2] || "";

      document.getElementById("cs-sec-nature").value = editingSuit.securityNature || "";
      document.getElementById("cs-sec-name").value = editingSuit.securityName || "";
      document.getElementById("cs-sec-mouza").value = editingSuit.mouza || "";
      document.getElementById("cs-sec-khatian").value = editingSuit.khatianNo || "";
      document.getElementById("cs-sec-area").value = editingSuit.area || "";
      document.getElementById("cs-sec-val").value = editingSuit.securityValue || "";
      document.getElementById("cs-sec-remarks").value = editingSuit.securityRemarks || "";

      document.getElementById("cs-party-name").value = editingSuit.partyName || "";
      document.getElementById("cs-party-pos").value = editingSuit.partyPosition || "";
      document.getElementById("cs-party-contact").value = editingSuit.partyContact || "";
      document.getElementById("cs-party-type").value = editingSuit.partyType || "Borrower";
      document.getElementById("cs-party-addr").value = editingSuit.partyAddress || "";
      document.getElementById("cs-other-cust").value = editingSuit.otherCustomerInvolved || "No";

      if (editingSuit.additionalPanelLawyer) {
        document.getElementById("cs-add-panel-check").checked = true;
        document.getElementById("cs-add-panel-extra").classList.remove("d-none");
        document.getElementById("cs-add-panel-note").value = editingSuit.additionalPanelLawyer;
      }
    }

    const ac1 = document.getElementById("cs-ac-1");
    const ac2 = document.getElementById("cs-ac-2");
    const ac3 = document.getElementById("cs-ac-3");

    function renderMentionedAccounts() {
      const tbody = document.getElementById("cs-mentioned-accounts-body");
      if (!mentionedAccounts.length) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-3">No loan accounts linked yet</td></tr>`;
        return;
      }
      tbody.innerHTML = mentionedAccounts.map((a, idx) => `
        <tr>
          <td class="fw-medium">${esc(a.title)}</td>
          <td class="text-center font-mono-num">${esc(a.acNo)}</td>
          <td class="text-end font-mono-num">${esc(store.formatMoney(a.outstanding))} <span class="badge bg-white text-dark border ms-1">${esc(a.clStatus)}</span></td>
          <td class="text-center">
            <button type="button" class="transfer-arrow-btn transfer-remove-btn" data-remove-ac="${idx}" title="Remove" aria-label="Remove account ${esc(a.acNo)}">&times;</button>
          </td>
        </tr>
      `).join("");
      tbody.querySelectorAll("[data-remove-ac]").forEach((btn) => {
        btn.addEventListener("click", function () {
          mentionedAccounts.splice(Number(this.dataset.removeAc), 1);
          renderMentionedAccounts();
        });
      });
    }

    function lookupAndAddLoanAc(fullAc) {
      if (!fullAc) return;
      const match = store.findLoanAccount(fullAc);
      const entry = match || {
        acNo: fullAc,
        title: document.getElementById("cs-party-name").value.trim() || "Borrowing Account Holder",
        outstanding: Number(document.getElementById("cs-value").value) || 0,
        clStatus: "BL",
        acStatus: "Manual Entry"
      };
      if (!mentionedAccounts.some((m) => store.compactLoanAc(m.acNo) === store.compactLoanAc(entry.acNo))) {
        mentionedAccounts.push(entry);
      }
      if (match && !document.getElementById("cs-party-name").value.trim()) {
        document.getElementById("cs-party-name").value = match.title;
      }
      if (match && !document.getElementById("cs-defendant").value.trim()) {
        document.getElementById("cs-defendant").value = match.title;
      }
      renderMentionedAccounts();
    }

    store.wireLoanAcInputs(ac1, ac2, ac3, lookupAndAddLoanAc);
    document.getElementById("cs-ac-fetch-btn").addEventListener("click", () => {
      const full = store.normalizeLoanAc(ac1.value, ac2.value, ac3.value);
      if (!full) {
        window.PBL_SHELL.showToast("Enter Loan A/C segments first or pick a sample A/C.", "warning");
        return;
      }
      lookupAndAddLoanAc(full);
    });

    document.querySelectorAll("[data-sample-ac]").forEach((chip) => {
      chip.addEventListener("click", function () {
        const parts = this.dataset.sampleAc.split("-");
        ac1.value = parts[0] || "";
        ac2.value = parts[1] || "";
        ac3.value = parts[2] || "";
        lookupAndAddLoanAc(this.dataset.sampleAc);
      });
    });

    renderMentionedAccounts();

    // Dual-list Law Officers
    const loAvailSearch = document.getElementById("cs-lo-avail-search");
    const loInvSearch = document.getElementById("cs-lo-inv-search");

    function renderLawOfficerLists() {
      const qA = loAvailSearch.value.trim().toLowerCase();
      const qI = loInvSearch.value.trim().toLowerCase();
      const avail = state.lawOfficers.filter((o) => !involvedOfficerIds.has(o.empId) && (`${o.name} ${o.empId}`).toLowerCase().includes(qA));
      const inv = state.lawOfficers.filter((o) => involvedOfficerIds.has(o.empId) && (`${o.name} ${o.empId}`).toLowerCase().includes(qI));

      document.getElementById("cs-lo-avail-count").textContent = avail.length;
      document.getElementById("cs-lo-inv-count").textContent = inv.length;

      const availBody = document.getElementById("cs-lo-avail-body");
      availBody.innerHTML = avail.length
        ? avail.map((o) => `
            <tr>
              <td><div class="fw-semibold">${esc(o.name)}</div><div class="text-muted small font-mono-num">${esc(o.empId)}</div></td>
              <td class="text-center"><button type="button" class="transfer-arrow-btn" data-add-lo="${esc(o.empId)}" aria-label="Add ${esc(o.name)}">&rarr;</button></td>
            </tr>
          `).join("")
        : `<tr><td colspan="2" class="text-center text-muted py-3">No matching law officers</td></tr>`;

      const invBody = document.getElementById("cs-lo-inv-body");
      invBody.innerHTML = inv.length
        ? inv.map((o) => `
            <tr>
              <td><div class="fw-semibold">${esc(o.name)}</div><div class="text-muted small font-mono-num">${esc(o.empId)}</div></td>
              <td class="text-center"><button type="button" class="transfer-arrow-btn transfer-remove-btn" data-rem-lo="${esc(o.empId)}" aria-label="Remove ${esc(o.name)}">&larr;</button></td>
            </tr>
          `).join("")
        : `<tr><td colspan="2" class="text-center text-muted py-3">No law officers assigned</td></tr>`;

      availBody.querySelectorAll("[data-add-lo]").forEach((b) => {
        b.addEventListener("click", function () {
          involvedOfficerIds.add(this.dataset.addLo);
          renderLawOfficerLists();
        });
      });
      invBody.querySelectorAll("[data-rem-lo]").forEach((b) => {
        b.addEventListener("click", function () {
          involvedOfficerIds.delete(this.dataset.remLo);
          renderLawOfficerLists();
        });
      });
    }

    loAvailSearch.addEventListener("input", renderLawOfficerLists);
    loInvSearch.addEventListener("input", renderLawOfficerLists);
    renderLawOfficerLists();

    // Dual-list Panel Lawyers
    const plDistrict = document.getElementById("cs-lawyer-district");
    const plAvailSearch = document.getElementById("cs-pl-avail-search");
    const plInvSearch = document.getElementById("cs-pl-inv-search");

    function renderPanelLawyerLists() {
      const dist = plDistrict.value;
      const qA = plAvailSearch.value.trim().toLowerCase();
      const qI = plInvSearch.value.trim().toLowerCase();

      const avail = state.panelLawyers.filter(
        (l) => !involvedLawyerIds.has(l.memId) && (!dist || l.district === dist) && (`${l.name} ${l.memId} ${l.district}`).toLowerCase().includes(qA)
      );
      const inv = state.panelLawyers.filter(
        (l) => involvedLawyerIds.has(l.memId) && (`${l.name} ${l.memId} ${l.district}`).toLowerCase().includes(qI)
      );

      document.getElementById("cs-pl-avail-count").textContent = avail.length;
      document.getElementById("cs-pl-inv-count").textContent = inv.length;

      const availBody = document.getElementById("cs-pl-avail-body");
      availBody.innerHTML = avail.length
        ? avail.map((l) => `
            <tr>
              <td><div class="fw-semibold">${esc(l.name)}</div><div class="text-muted small font-mono-num">${esc(l.memId)}</div></td>
              <td><span class="badge bg-white text-dark border">${esc(l.district)}</span></td>
              <td class="text-center"><button type="button" class="transfer-arrow-btn" data-add-pl="${esc(l.memId)}" aria-label="Add ${esc(l.name)}">&rarr;</button></td>
            </tr>
          `).join("")
        : `<tr><td colspan="3" class="text-center text-muted py-3">No panel lawyers match filter</td></tr>`;

      const invBody = document.getElementById("cs-pl-inv-body");
      invBody.innerHTML = inv.length
        ? inv.map((l) => `
            <tr>
              <td><div class="fw-semibold">${esc(l.name)}</div><div class="text-muted small font-mono-num">${esc(l.memId)}</div></td>
              <td><span class="badge bg-white text-dark border">${esc(l.district)}</span></td>
              <td class="text-center"><button type="button" class="transfer-arrow-btn transfer-remove-btn" data-rem-pl="${esc(l.memId)}" aria-label="Remove ${esc(l.name)}">&larr;</button></td>
            </tr>
          `).join("")
        : `<tr><td colspan="3" class="text-center text-muted py-3">No panel lawyers assigned</td></tr>`;

      availBody.querySelectorAll("[data-add-pl]").forEach((b) => {
        b.addEventListener("click", function () {
          involvedLawyerIds.add(this.dataset.addPl);
          renderPanelLawyerLists();
        });
      });
      invBody.querySelectorAll("[data-rem-pl]").forEach((b) => {
        b.addEventListener("click", function () {
          involvedLawyerIds.delete(this.dataset.remPl);
          renderPanelLawyerLists();
        });
      });
    }

    plDistrict.addEventListener("change", renderPanelLawyerLists);
    plAvailSearch.addEventListener("input", renderPanelLawyerLists);
    plInvSearch.addEventListener("input", renderPanelLawyerLists);
    renderPanelLawyerLists();

    document.getElementById("cs-add-panel-check").addEventListener("change", function () {
      document.getElementById("cs-add-panel-extra").classList.toggle("d-none", !this.checked);
    });

    const requiredIds = ["cs-zone", "cs-branch", "cs-court", "cs-case-category", "cs-case-no"];
    requiredIds.forEach((id) => {
      document.getElementById(id).addEventListener("input", function () {
        this.classList.remove("is-invalid");
      });
      document.getElementById(id).addEventListener("change", function () {
        this.classList.remove("is-invalid");
      });
    });

    document.getElementById("create-suit-form").addEventListener("submit", function (e) {
      e.preventDefault();
      const zone = zoneEl.value.trim();
      const branch = branchEl.value.trim();
      const caseNoEl = document.getElementById("cs-case-no");
      const courtEl = document.getElementById("cs-court");
      const catEl = document.getElementById("cs-case-category");
      const caseNo = caseNoEl.value.trim();
      const court = courtEl.value.trim();
      const caseCategory = catEl.value.trim();

      zoneEl.classList.toggle("is-invalid", !zone);
      branchEl.classList.toggle("is-invalid", !branch);
      courtEl.classList.toggle("is-invalid", !court);
      catEl.classList.toggle("is-invalid", !caseCategory);
      caseNoEl.classList.toggle("is-invalid", !caseNo);

      if (!zone || !branch || !caseNo || !court || !caseCategory) {
        window.PBL_SHELL.showToast("Please complete all required (*) fields: Zone, Branch, Court, Case Category, and Suit/Case No.", "danger");
        return;
      }

      const loanAcNo = store.normalizeLoanAc(ac1.value, ac2.value, ac3.value) ||
        (mentionedAccounts[0] ? mentionedAccounts[0].acNo : "");
      if (!loanAcNo) {
        window.PBL_SHELL.showToast("Please enter or quick-fill a Loan A/C number.", "warning");
        ac1.focus();
        return;
      }

      const suitRecord = {
        id: editingSuit ? editingSuit.id : "suit-" + Date.now(),
        zone,
        branch,
        subBranch: subBranchEl.value || "None",
        suitCategory: document.getElementById("cs-suit-category").value,
        court,
        caseCategory,
        caseNature: document.getElementById("cs-case-nature").value || "Loan Default / Recovery",
        suitType: document.getElementById("cs-suit-type").value || "Original Suit",
        caseNo,
        year: document.getElementById("cs-year").value || "2026",
        filingDate: store.isoToDmy(document.getElementById("cs-filing-date").value) || store.isoToDmy(new Date().toISOString().slice(0, 10)),
        nextDate: store.isoToDmy(document.getElementById("cs-next-date").value) || "15/12/2026",
        presentPosition: document.getElementById("cs-position").value || "Report",
        suitValue: Number(document.getElementById("cs-value").value) || 0,
        plaintiffRole: getSelectedPartyRole("cs-plaintiff-role", "Plaintiff"),
        plaintiff: document.getElementById("cs-plaintiff").value.trim() || "Pubali Bank PLC.",
        defendantRole: getSelectedPartyRole("cs-defendant-role", "Defendant"),
        defendant: document.getElementById("cs-defendant").value.trim() || document.getElementById("cs-party-name").value.trim(),
        additionalRef: document.getElementById("cs-additional-ref").value.trim(),
        loanAcNo,
        securityNature: document.getElementById("cs-sec-nature").value.trim(),
        securityName: document.getElementById("cs-sec-name").value.trim(),
        mouza: document.getElementById("cs-sec-mouza").value.trim(),
        khatianNo: document.getElementById("cs-sec-khatian").value.trim(),
        area: document.getElementById("cs-sec-area").value.trim(),
        securityValue: Number(document.getElementById("cs-sec-val").value) || 0,
        securityRemarks: document.getElementById("cs-sec-remarks").value.trim(),
        partyName: document.getElementById("cs-party-name").value.trim() || document.getElementById("cs-defendant").value.trim(),
        partyPosition: document.getElementById("cs-party-pos").value.trim(),
        partyContact: document.getElementById("cs-party-contact").value.trim(),
        partyType: document.getElementById("cs-party-type").value.trim(),
        partyAddress: document.getElementById("cs-party-addr").value.trim(),
        otherCustomerInvolved: document.getElementById("cs-other-cust").value,
        lawOfficerIds: Array.from(involvedOfficerIds),
        panelLawyerIds: Array.from(involvedLawyerIds),
        additionalPanelLawyer: document.getElementById("cs-add-panel-check").checked
          ? document.getElementById("cs-add-panel-note").value.trim()
          : "",
        status: editingSuit ? "need_approval" : "new",
        history: editingSuit ? editingSuit.history || [] : [],
        costs: editingSuit ? editingSuit.costs || [] : [],
        disposals: editingSuit ? editingSuit.disposals || [] : [],
        recoveries: editingSuit ? editingSuit.recoveries || [] : [],
        certificates: editingSuit ? editingSuit.certificates || [] : []
      };

      if (editingSuit) {
        const idx = state.suits.findIndex((s) => s.id === editingSuit.id);
        if (idx >= 0) state.suits[idx] = suitRecord;
      } else {
        state.suits.unshift(suitRecord);
      }

      store.saveState();
      window.location.href = "suit-list.html";
    });
  });
})();
