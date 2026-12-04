(function () {
  document.addEventListener("DOMContentLoaded", function () {
    const store = window.PBL_STORE;
    const esc = store.escapeHtml;
    const state = store.getState();
    const seed = window.PBL_SEED;

    const editSuitId = store.getQueryParam("edit");
    const editingSuit = editSuitId ? state.suits.find((s) => s.id === editSuitId) : null;

    /**
     * Select an option on a <select> element, appending it first if missing from existing options.
     */
    function setSelectValueWithFallback(selectEl, val) {
      if (!selectEl) return;
      const target = val == null ? "" : String(val);
      if (
        target &&
        !Array.from(selectEl.options || []).some((opt) => opt.value === target) &&
        typeof document.createElement === "function"
      ) {
        const opt = document.createElement("option");
        opt.value = target;
        opt.textContent = target;
        selectEl.appendChild(opt);
      }
      selectEl.value = target;
    }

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
    let hasFetchedAccounts = false;

    const zoneEl = document.getElementById("cs-zone");
    const branchEl = document.getElementById("cs-branch");
    const subBranchEl = document.getElementById("cs-sub-branch");

    zoneEl.innerHTML = `<option value="">Choose Zone/Division</option>` +
      Object.keys(seed.zones).map((z) => `<option value="${esc(z)}">${esc(z)}</option>`).join("");

    const suitCatEl = document.getElementById("cs-suit-category");
    const abCourtCatEl = document.getElementById("cs-ab-court-category");
    const abCourtNameEl = document.getElementById("cs-ab-court-name");

    suitCatEl.innerHTML =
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

    // Populate Security / Collateral controls
    const secNatureEl = document.getElementById("cs-sec-nature");
    const secDistrictEl = document.getElementById("cs-sec-district");
    if (secDistrictEl) {
      secDistrictEl.innerHTML = `<option value="">--Choose District--</option>` +
        seed.districts.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join("");
    }

    function syncSecurityAreaFields() {
      const nature = secNatureEl ? secNatureEl.value : "";
      const isWithConstruction = nature === "Land with Construction";
      const areaWrap = document.getElementById("cs-sec-area-wrap");
      const landWrap = document.getElementById("cs-sec-land-area-wrap");
      const constWrap = document.getElementById("cs-sec-const-area-wrap");
      if (areaWrap) areaWrap.classList.toggle("d-none", isWithConstruction);
      if (landWrap) landWrap.classList.toggle("d-none", !isWithConstruction);
      if (constWrap) constWrap.classList.toggle("d-none", !isWithConstruction);
    }

    if (secNatureEl) {
      secNatureEl.addEventListener("change", syncSecurityAreaFields);
    }

    // Populate Suit/Case Against Bank controls
    const courtCatMap = seed.courtCategories || {};
    document.getElementById("cs-ab-district").innerHTML = `<option value="">--Choose District--</option>` +
      seed.districts.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join("");
    abCourtCatEl.innerHTML = `<option value="">--Choose a Court Category--</option>` +
      Object.keys(courtCatMap).map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
    document.getElementById("cs-ab-suit-type").innerHTML = `<option value="">Choose a Case Type</option>` +
      seed.suitTypes.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
    document.getElementById("cs-ab-fixed-for").innerHTML = `<option value="">Choose Next Date For</option>` +
      seed.positions.map((p) => `<option value="${esc(p)}">${esc(p)}</option>`).join("");
    document.getElementById("cs-ab-plaintiff-type").innerHTML = `<option value="">Select Option</option>` +
      (seed.againstPlaintiffTypes || []).map((p) => `<option value="${esc(p)}">${esc(p)}</option>`).join("");

    function populateAbCourtNames(selectedCourt) {
      const cat = abCourtCatEl.value;
      const courtsList = courtCatMap[cat] || [];
      if (!cat) {
        abCourtNameEl.innerHTML = `<option value="">--Please select a Court Category--</option>`;
        return;
      }
      abCourtNameEl.innerHTML = `<option value="">--Choose Court Name--</option>` +
        courtsList.map((c) => `<option value="${esc(c)}" ${selectedCourt === c ? "selected" : ""}>${esc(c)}</option>`).join("");
    }

    abCourtCatEl.addEventListener("change", () => populateAbCourtNames(""));

    const byBankReqIds = ["cs-court", "cs-case-category", "cs-case-nature", "cs-suit-type", "cs-case-no"];
    const againstBankReqIds = [
      "cs-ab-district", "cs-ab-court-category", "cs-ab-court-name",
      "cs-ab-suit-type", "cs-ab-case-no", "cs-ab-year",
      "cs-ab-plaintiff-type", "cs-ab-defendant-customer"
    ];

    function isAgainstBankMode() {
      return suitCatEl.value === "Suit/Case Against Bank";
    }

    /**
     * Toggle section visibility, validation attributes, and numbering between By Bank and Against Bank modes.
     */
    function applySuitCategoryMode() {
      const against = isAgainstBankMode();
      document.querySelectorAll("[data-by-bank-field], [data-by-bank-only]").forEach((el) => {
        el.classList.toggle("d-none", against);
      });
      document.querySelectorAll("[data-against-bank-field]").forEach((el) => {
        el.classList.toggle("d-none", !against);
      });
      byBankReqIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el) {
          el.required = !against;
          if (against) el.classList.remove("is-invalid");
        }
      });
      againstBankReqIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el) {
          el.required = against;
          if (!against) el.classList.remove("is-invalid");
        }
      });

      const loSec = document.getElementById("sec-law-officers");
      const plSec = document.getElementById("sec-panel-lawyers");
      if (loSec) {
        const b = loSec.querySelector(".section-badge-num");
        const h = loSec.querySelector(".section-heading");
        if (b) b.textContent = against ? "3" : "6";
        if (h) h.textContent = against ? "Law Officer Information" : "Law Officer Assignment";
      }
      if (plSec) {
        const b = plSec.querySelector(".section-badge-num");
        const h = plSec.querySelector(".section-heading");
        if (b) b.textContent = against ? "4" : "7";
        if (h) h.textContent = against ? "Panel Lawyer Information" : "Panel Lawyer Assignment";
      }
      const loPill = document.querySelector('[data-jump-sec="law-officers"]');
      const plPill = document.querySelector('[data-jump-sec="panel-lawyers"]');
      if (loPill) loPill.textContent = against ? "3. Law Officers" : "6. Law Officers";
      if (plPill) plPill.textContent = against ? "4. Panel Lawyers" : "7. Panel Lawyers";
    }

    suitCatEl.addEventListener("change", applySuitCategoryMode);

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
      suitCatEl.value = seed.suitCategories.includes(editingSuit.suitCategory)
        ? editingSuit.suitCategory
        : seed.suitCategories[0];

      if (suitCatEl.value === "Suit/Case Against Bank") {
        document.getElementById("cs-ab-district").value = editingSuit.district || "";
        abCourtCatEl.value = editingSuit.courtCategory || "";
        populateAbCourtNames(editingSuit.court || "");
        document.getElementById("cs-ab-suit-type").value = editingSuit.suitType || "";
        document.getElementById("cs-ab-case-no").value = editingSuit.caseNo || "";
        document.getElementById("cs-ab-year").value = editingSuit.year || "2026";
        document.getElementById("cs-ab-value").value = editingSuit.suitValue || "";
        document.getElementById("cs-ab-filing-date").value = store.dmyToIso(editingSuit.filingDate);
        document.getElementById("cs-ab-fixed-for").value = editingSuit.presentPosition || "";
        document.getElementById("cs-ab-plaintiff-type").value = editingSuit.plaintiff || "";
        document.getElementById("cs-ab-defendant-customer").value = editingSuit.defendant || editingSuit.partyName || "";
        document.getElementById("cs-ab-subject-matter").value = editingSuit.subjectMatter || "";
        document.getElementById("cs-ab-remarks").value = editingSuit.additionalRef || "";
      } else {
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

        if (secNatureEl && editingSuit.securityNature) {
          setSelectValueWithFallback(secNatureEl, editingSuit.securityNature);
        }
        if (secDistrictEl) secDistrictEl.value = editingSuit.securityDistrict || "";
        document.getElementById("cs-sec-thana").value = editingSuit.securityThana || "";
        document.getElementById("cs-sec-mouza").value = editingSuit.mouza || "";
        document.getElementById("cs-sec-area").value = editingSuit.area || "";
        document.getElementById("cs-sec-land-area").value = editingSuit.landArea || "";
        document.getElementById("cs-sec-const-area").value = editingSuit.constructionArea || "";
        document.getElementById("cs-sec-val").value = editingSuit.securityValue || "";
        document.getElementById("cs-sec-val-date").value = store.dmyToIso(editingSuit.securityValidationDate);
        document.getElementById("cs-sec-owner").value = editingSuit.securityOwner || "";
        document.getElementById("cs-sec-remarks").value = editingSuit.securityRemarks || "";

        document.getElementById("cs-party-name").value = editingSuit.partyName || "";
        setSelectValueWithFallback(document.getElementById("cs-party-pos"), editingSuit.partyPosition || "");
        document.getElementById("cs-party-contact").value = editingSuit.partyContact || "";
        setSelectValueWithFallback(document.getElementById("cs-party-type"), editingSuit.partyType || "");
        document.getElementById("cs-other-cust").value = editingSuit.otherCustomerInvolved || "No";
        document.getElementById("cs-party-addr").value = editingSuit.partyAddress || "";
        document.getElementById("cs-party-remarks").value = editingSuit.partyRemarks || "";
      }

      if (editingSuit.additionalPanelLawyer) {
        document.getElementById("cs-add-panel-check").checked = true;
        document.getElementById("cs-add-panel-extra").classList.remove("d-none");
        document.getElementById("cs-add-panel-note").value = editingSuit.additionalPanelLawyer;
      }
    }

    applySuitCategoryMode();
    syncSecurityAreaFields();

    const ac1 = document.getElementById("cs-ac-1");
    const ac2 = document.getElementById("cs-ac-2");
    const ac3 = document.getElementById("cs-ac-3");
    const acOutstandingEl = document.getElementById("cs-ac-outstanding");
    const acOutstandingDisplayEl = document.getElementById("cs-ac-outstanding-display");
    const acLinkedPillEl = document.getElementById("cs-ac-linked-pill");
    const acClStatusEl = document.getElementById("cs-ac-cl-status");
    const mentionedSectionEl = document.getElementById("cs-mentioned-accounts-section");

    function setOutstandingDisplay(amount) {
      const num = Number(amount);
      const hasVal = Number.isFinite(num) && (mentionedAccounts.length > 0 || num > 0);
      if (acOutstandingEl) acOutstandingEl.value = hasVal ? num.toFixed(2) : "";
      if (acOutstandingDisplayEl) acOutstandingDisplayEl.textContent = store.formatMoney(hasVal ? num : 0);
    }

    function getLoanFlagValue(groupName) {
      const checked = document.querySelector(`input[name="${groupName}"]:checked`);
      return checked && checked.value === "Yes" ? "Yes" : "No";
    }

    function setLoanFlagValue(groupName, val) {
      const target = val === "Yes" || val === true ? "Yes" : "No";
      const radio = document.querySelector(`input[name="${groupName}"][value="${target}"]`);
      if (radio) radio.checked = true;
    }

    if (editingSuit && suitCatEl.value !== "Suit/Case Against Bank") {
      setOutstandingDisplay(editingSuit.outstandingAmount || 0);
      if (acClStatusEl && editingSuit.classificationStatus) {
        acClStatusEl.value = editingSuit.classificationStatus;
      }
      setLoanFlagValue("cs-ac-write-off", editingSuit.writeOff);
      setLoanFlagValue("cs-ac-cib-stay", editingSuit.cibStay);
      setLoanFlagValue("cs-ac-suit-stay", editingSuit.suitStay);
    } else {
      setOutstandingDisplay(0);
    }

    function autofillPartyFromAccount(entry, overwriteExisting) {
      if (!entry) return;
      const partyNameEl = document.getElementById("cs-party-name");
      const partyTypeEl = document.getElementById("cs-party-type");
      const partyPosEl = document.getElementById("cs-party-pos");
      const partyContactEl = document.getElementById("cs-party-contact");
      const otherCustEl = document.getElementById("cs-other-cust");
      const partyAddrEl = document.getElementById("cs-party-addr");
      const partyRemarksEl = document.getElementById("cs-party-remarks");
      const autofillBadgeEl = document.getElementById("cs-party-autofill-badge");

      if (partyNameEl && (overwriteExisting || !partyNameEl.value.trim()) && entry.title) {
        partyNameEl.value = entry.title;
      }
      if (partyTypeEl && (overwriteExisting || !partyTypeEl.value) && entry.accountNature) {
        setSelectValueWithFallback(partyTypeEl, entry.accountNature);
      }
      if (partyPosEl && (overwriteExisting || !partyPosEl.value) && entry.position) {
        setSelectValueWithFallback(partyPosEl, entry.position);
      }
      if (partyContactEl && (overwriteExisting || !partyContactEl.value.trim()) && entry.contact) {
        partyContactEl.value = entry.contact;
      }
      if (otherCustEl && (overwriteExisting || otherCustEl.value === "No") && entry.otherCustomerInvolved) {
        otherCustEl.value = entry.otherCustomerInvolved;
      }
      if (partyAddrEl && (overwriteExisting || !partyAddrEl.value.trim()) && entry.address) {
        partyAddrEl.value = entry.address;
      }
      if (partyRemarksEl && (overwriteExisting || !partyRemarksEl.value.trim()) && (entry.remarks || entry.acStatus)) {
        partyRemarksEl.value = entry.remarks || entry.acStatus;
      }
      if (autofillBadgeEl) {
        autofillBadgeEl.classList.remove("d-none");
      }
    }

    function syncFetchedAccountFields(entry) {
      const totalOutstanding = mentionedAccounts.reduce(
        (sum, item) => sum + (Number(item.outstanding) || 0),
        0
      );
      setOutstandingDisplay(totalOutstanding);

      if (acClStatusEl && entry && entry.clStatus) {
        setSelectValueWithFallback(acClStatusEl, entry.clStatus);
      }
      setLoanFlagValue("cs-ac-write-off", getLoanFlagValue("cs-ac-write-off") === "Yes" || Boolean(entry && entry.writeOff));
      setLoanFlagValue("cs-ac-cib-stay", getLoanFlagValue("cs-ac-cib-stay") === "Yes" || Boolean(entry && entry.cibStay));
      setLoanFlagValue("cs-ac-suit-stay", getLoanFlagValue("cs-ac-suit-stay") === "Yes" || Boolean(entry && entry.suitStay));
    }

    function renderMentionedAccounts() {
      if (acLinkedPillEl) {
        const cnt = mentionedAccounts.length;
        acLinkedPillEl.textContent = `${cnt} A/C Linked`;
      }
      if (mentionedSectionEl) {
        mentionedSectionEl.classList.toggle("d-none", !hasFetchedAccounts);
      }
      if (!hasFetchedAccounts) return;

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
          const primaryRemaining = mentionedAccounts[0] || null;
          syncFetchedAccountFields(primaryRemaining);
          if (primaryRemaining) {
            autofillPartyFromAccount(primaryRemaining, true);
          } else {
            const autofillBadgeEl = document.getElementById("cs-party-autofill-badge");
            if (autofillBadgeEl) autofillBadgeEl.classList.add("d-none");
          }
          renderMentionedAccounts();
        });
      });
    }

    function lookupAndAddLoanAc(fullAc) {
      if (!fullAc) return;
      hasFetchedAccounts = true;
      const match = store.findLoanAccount(fullAc);
      const entry = match || {
        acNo: fullAc,
        title: document.getElementById("cs-party-name").value.trim() || "Borrowing Account Holder",
        outstanding: Number(document.getElementById("cs-value").value) || 0,
        clStatus: "BL (Bad/Loss)",
        acStatus: "Manual Entry"
      };
      if (!mentionedAccounts.some((m) => store.compactLoanAc(m.acNo) === store.compactLoanAc(entry.acNo))) {
        mentionedAccounts.push(entry);
      }
      if (match) {
        autofillPartyFromAccount(match, mentionedAccounts.length === 1);
        if (!document.getElementById("cs-defendant").value.trim()) {
          document.getElementById("cs-defendant").value = match.title;
        }
        window.PBL_SHELL.showToast(`Loan A/C & Party Information loaded for ${match.title}.`, "success");
      } else {
        window.PBL_SHELL.showToast(`Added Loan A/C ${fullAc} (manual entry).`, "info");
      }
      syncFetchedAccountFields(entry);
      renderMentionedAccounts();
    }

    store.wireLoanAcInputs(ac1, ac2, ac3);
    document.getElementById("cs-ac-fetch-btn").addEventListener("click", () => {
      const full = store.normalizeLoanAc(ac1.value, ac2.value, ac3.value);
      if (!full) {
        window.PBL_SHELL.showToast("Enter Loan A/C segments first.", "warning");
        return;
      }
      lookupAndAddLoanAc(full);
    });

    const addAnotherBtn = document.getElementById("cs-ac-add-another-btn");
    if (addAnotherBtn) {
      addAnotherBtn.addEventListener("click", () => {
        const full = store.normalizeLoanAc(ac1.value, ac2.value, ac3.value);
        if (full && !mentionedAccounts.some((m) => store.compactLoanAc(m.acNo) === store.compactLoanAc(full))) {
          lookupAndAddLoanAc(full);
        }
        ac1.value = "";
        ac2.value = "";
        ac3.value = "";
        ac1.focus();
        window.PBL_SHELL.showToast(
          full
            ? "Loan A/C inputs cleared — enter the next A/C and click Fetch A/C."
            : "Enter Loan A/C segments and click Fetch A/C to add another account.",
          "info"
        );
      });
    }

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

    const requiredIds = [
      "cs-zone", "cs-branch", "cs-court", "cs-case-category", "cs-case-no",
      ...againstBankReqIds
    ];
    requiredIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", function () {
        this.classList.remove("is-invalid");
      });
      el.addEventListener("change", function () {
        this.classList.remove("is-invalid");
      });
    });

    function validateRequiredIds(ids) {
      let valid = true;
      ids.forEach((id) => {
        const el = document.getElementById(id);
        const missing = !el || !el.value.trim();
        if (el) el.classList.toggle("is-invalid", missing);
        if (missing) valid = false;
      });
      return valid;
    }

    document.getElementById("create-suit-form").addEventListener("submit", function (e) {
      e.preventDefault();
      const zone = zoneEl.value.trim();
      const branch = branchEl.value.trim();
      const against = isAgainstBankMode();

      const sharedBase = {
        id: editingSuit ? editingSuit.id : "suit-" + Date.now(),
        zone,
        branch,
        subBranch: subBranchEl.value || "None",
        suitCategory: suitCatEl.value,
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

      let suitRecord;
      if (against) {
        if (!validateRequiredIds(["cs-zone", "cs-branch", ...againstBankReqIds])) {
          window.PBL_SHELL.showToast("Please complete all required (*) fields before saving.", "danger");
          return;
        }
        const abSuitType = document.getElementById("cs-ab-suit-type").value;
        const abDefendant = document.getElementById("cs-ab-defendant-customer").value.trim();
        suitRecord = {
          ...sharedBase,
          district: document.getElementById("cs-ab-district").value,
          courtCategory: abCourtCatEl.value,
          court: abCourtNameEl.value,
          caseCategory: abSuitType || "Original Suit",
          caseNature: "Litigation Against Bank",
          suitType: abSuitType || "Original Suit",
          caseNo: document.getElementById("cs-ab-case-no").value.trim(),
          year: document.getElementById("cs-ab-year").value.trim() || "2026",
          suitValue: Number(document.getElementById("cs-ab-value").value) || 0,
          filingDate:
            store.isoToDmy(document.getElementById("cs-ab-filing-date").value) ||
            store.isoToDmy(new Date().toISOString().slice(0, 10)),
          nextDate: editingSuit && editingSuit.nextDate ? editingSuit.nextDate : "15/12/2026",
          presentPosition: document.getElementById("cs-ab-fixed-for").value || "Report",
          plaintiffRole: "Plaintiff",
          plaintiff: document.getElementById("cs-ab-plaintiff-type").value,
          defendantRole: "Defendant",
          defendant: abDefendant,
          partyName: abDefendant,
          subjectMatter: document.getElementById("cs-ab-subject-matter").value.trim(),
          additionalRef: document.getElementById("cs-ab-remarks").value.trim(),
          loanAcNo: editingSuit ? editingSuit.loanAcNo || "" : ""
        };
      } else {
        if (!validateRequiredIds(["cs-zone", "cs-branch", "cs-court", "cs-case-category", "cs-case-no"])) {
          window.PBL_SHELL.showToast("Please complete all required (*) fields: Zone, Branch, Court, Case Category, and Suit/Case No.", "danger");
          return;
        }

        const loanAcNo = store.normalizeLoanAc(ac1.value, ac2.value, ac3.value) ||
          (mentionedAccounts[0] ? mentionedAccounts[0].acNo : "");
        if (!loanAcNo) {
          window.PBL_SHELL.showToast("Please enter a Loan A/C number.", "warning");
          ac1.focus();
          return;
        }

        const secNatureVal = secNatureEl ? secNatureEl.value.trim() : "";
        const landAreaVal = document.getElementById("cs-sec-land-area").value.trim();
        const constAreaVal = document.getElementById("cs-sec-const-area").value.trim();
        const combinedArea = secNatureVal === "Land with Construction"
          ? [landAreaVal ? `Land: ${landAreaVal} Decimal` : "", constAreaVal ? `Construction: ${constAreaVal} Sq. Ft.` : ""]
              .filter(Boolean)
              .join(" | ")
          : document.getElementById("cs-sec-area").value.trim();

        suitRecord = {
          ...sharedBase,
          court: document.getElementById("cs-court").value.trim(),
          caseCategory: document.getElementById("cs-case-category").value.trim(),
          caseNature: document.getElementById("cs-case-nature").value || "Loan Default / Recovery",
          suitType: document.getElementById("cs-suit-type").value || "Original Suit",
          caseNo: document.getElementById("cs-case-no").value.trim(),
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
          outstandingAmount: acOutstandingEl ? Number(acOutstandingEl.value) || 0 : 0,
          classificationStatus: acClStatusEl ? acClStatusEl.value : "",
          writeOff: getLoanFlagValue("cs-ac-write-off"),
          cibStay: getLoanFlagValue("cs-ac-cib-stay"),
          suitStay: getLoanFlagValue("cs-ac-suit-stay"),
          securityNature: secNatureVal,
          securityDistrict: secDistrictEl ? secDistrictEl.value : "",
          securityThana: document.getElementById("cs-sec-thana").value.trim(),
          securityName: editingSuit ? editingSuit.securityName || "" : "",
          mouza: document.getElementById("cs-sec-mouza").value.trim(),
          khatianNo: editingSuit ? editingSuit.khatianNo || "" : "",
          area: combinedArea,
          landArea: secNatureVal === "Land with Construction" ? landAreaVal : "",
          constructionArea: secNatureVal === "Land with Construction" ? constAreaVal : "",
          securityValue: Number(document.getElementById("cs-sec-val").value) || 0,
          securityValidationDate: store.isoToDmy(document.getElementById("cs-sec-val-date").value),
          securityOwner: document.getElementById("cs-sec-owner").value.trim(),
          securityRemarks: document.getElementById("cs-sec-remarks").value.trim(),
          partyName: document.getElementById("cs-party-name").value.trim() || document.getElementById("cs-defendant").value.trim(),
          partyPosition: document.getElementById("cs-party-pos").value.trim(),
          partyContact: document.getElementById("cs-party-contact").value.trim(),
          partyType: document.getElementById("cs-party-type").value.trim(),
          partyAddress: document.getElementById("cs-party-addr").value.trim(),
          partyRemarks: document.getElementById("cs-party-remarks").value.trim(),
          otherCustomerInvolved: document.getElementById("cs-other-cust").value
        };
      }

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
