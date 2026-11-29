window.PBL_VIEWS_SUITS = (function () {
  const S = () => window.PBL_STORE;
  const esc = (v) => S().escapeHtml(v);

  function renderSuitList(root, routeState) {
    const store = S();
    const state = store.getState();
    const counts = store.getSuitCounts();
    const activeFilter = (routeState && routeState.filter) || "all";

    const filteredSuits = state.suits.filter((s) => {
      if (activeFilter === "all") return true;
      return s.status === activeFilter;
    });

    root.innerHTML = `
      <div class="surface-card">
        <div class="suit-toolbar-tabs" role="tablist" aria-label="Suit File Filters">
          <button type="button" class="suit-tab-btn tab-create" id="btn-goto-create">Create</button>
          <button type="button" class="suit-tab-btn tab-view-all ${activeFilter === "all" ? "is-active" : ""}" data-filter="all">View All</button>
          <button type="button" class="suit-tab-btn tab-blue ${activeFilter === "new" ? "is-active" : ""}" data-filter="new">New Files (${counts.new})</button>
          <button type="button" class="suit-tab-btn tab-blue ${activeFilter === "edit_allowed" ? "is-active" : ""}" data-filter="edit_allowed">Edit Allowed (${counts.editAllowed})</button>
          <button type="button" class="suit-tab-btn tab-blue ${activeFilter === "rejected" ? "is-active" : ""}" data-filter="rejected">Rejected (${counts.rejected})</button>
          <button type="button" class="suit-tab-btn tab-cyan ${activeFilter === "need_approval" ? "is-active" : ""}" data-filter="need_approval">Need Approval (${counts.needApproval})</button>
        </div>
        <div id="suit-list-table-mount"></div>
      </div>
    `;

    root.querySelector("#btn-goto-create").addEventListener("click", () => {
      window.PBL_APP.navigate("suit-create", { editSuitId: null });
    });

    root.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", function () {
        window.PBL_APP.navigate("suit-list", { filter: this.dataset.filter });
      });
    });

    const columns = [
      { key: "__index", label: "#" },
      { key: "zone", label: "Zone" },
      { key: "branch", label: "Branch" },
      {
        key: "caseNo",
        label: "Suit/Case No.",
        renderHtml: (r) => {
          const acLabel = r.partyName || r.defendant || "";
          return `<div>${esc(r.caseNo)}, dt. ${esc(r.filingDate)}${acLabel ? `, A/C: ${esc(acLabel)}` : ""}</div>`;
        },
        exportText: (r) => `${r.caseNo}, dt. ${r.filingDate}, A/C: ${r.partyName || r.defendant || ""}`
      },
      {
        key: "suitValue",
        label: "Suit Value",
        renderHtml: (r) => `<div class="text-nowrap">${esc(store.formatMoney(r.suitValue))}</div>`,
        exportText: (r) => store.formatMoney(r.suitValue)
      },
      {
        key: "securityInformation",
        label: "Security Information",
        renderHtml: (r) => esc(store.getSuitSecurityDisplay(r)),
        exportText: (r) => store.getSuitSecurityDisplay(r)
      },
      { key: "nextDate", label: "Next Date" },
      { key: "presentPosition", label: "Present Position" },
      {
        key: "panelLawyer",
        label: "Panel Lawyer Name",
        renderHtml: (r) =>
          store.getSuitPanelLawyerDisplay(r).map((n) => `<div>${esc(n)}</div>`).join(""),
        exportText: (r) => store.getSuitPanelLawyerDisplay(r).join("; ")
      },
      { key: "partyContact", label: "Party Contact" },
      {
        key: "action",
        label: "Action",
        exportable: false,
        renderHtml: (r) =>
          `<button type="button" class="icon-action-btn" data-action="view-suit" data-id="${esc(r.id)}" aria-label="View suit ${esc(r.caseNo)}">${window.PBL_SVG.actionIcons.eye}</button>`
      }
    ];

    window.PBL_EXPORT.mountTable({
      container: root.querySelector("#suit-list-table-mount"),
      bannerTitle: "All Suit Files",
      tableClass: "pbl-table-olive",
      columns,
      rows: filteredSuits,
      pageSize: 10,
      exportFilename: "pubali_all_suit_files",
      onRowAction: (action, id) => {
        if (action === "view-suit") {
          window.PBL_APP.openSuitDetailModal(id);
        }
      }
    });
  }

  function renderSuitCreate(root, routeState) {
    const store = S();
    const state = store.getState();
    const seed = window.PBL_SEED;
    const editingSuit = routeState && routeState.editSuitId
      ? state.suits.find((s) => s.id === routeState.editSuitId)
      : null;

    // Local draft state for dual-lists and mentioned accounts
    const involvedOfficerIds = new Set(editingSuit ? editingSuit.lawOfficerIds || [] : []);
    const involvedLawyerIds = new Set(editingSuit ? editingSuit.panelLawyerIds || [] : []);
    let mentionedAccounts = [];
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

    const loanParts = editingSuit && editingSuit.loanAcNo ? editingSuit.loanAcNo.split("-") : ["", "", ""];
    const zoneOptions = Object.keys(seed.zones)
      .map((z) => `<option value="${esc(z)}" ${editingSuit && editingSuit.zone === z ? "selected" : ""}>${esc(z)}</option>`)
      .join("");

    const sampleChips = state.loanAccounts
      .slice(0, 4)
      .map((a) => `<button type="button" class="sample-ac-chip" data-sample-ac="${esc(a.acNo)}">${esc(a.acNo)}</button>`)
      .join("");

    root.innerHTML = `
      <div class="surface-card">
        <div class="mb-3">
          <button type="button" class="btn btn-primary btn-sm px-3" id="btn-create-view-all">View All</button>
        </div>

        <form id="create-suit-form" novalidate>
          <!-- 1. Suit Initiator Information -->
          <div class="inner-subcard">
            <h3 class="section-heading-center">Suit Initiator Information:</h3>
            <div class="row g-3">
              <div class="col-md-6">
                <label class="pbl-form-label" for="cs-zone">Zone<span class="req-star">*</span></label>
                <select id="cs-zone" class="form-select form-select-sm-pbl" required>
                  <option value="">--Choose Zone/Division--</option>
                  ${zoneOptions}
                </select>
              </div>
              <div class="col-md-6">
                <label class="pbl-form-label" for="cs-branch">Branch<span class="req-star">*</span></label>
                <select id="cs-branch" class="form-select form-select-sm-pbl" required>
                  <option value="">--Choose Branch--</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="pbl-form-label" for="cs-sub-branch">Sub Branch</label>
                <select id="cs-sub-branch" class="form-select form-select-sm-pbl">
                  <option value="None">--Choose Sub Branch--</option>
                </select>
              </div>
            </div>
          </div>

          <!-- 2. Suit Related Information -->
          <div class="inner-subcard">
            <h3 class="section-heading-center">Suit Related Information:</h3>

            <div class="inner-subcard">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="pbl-form-label" for="cs-suit-category">Suit/Case Category<span class="req-star">*</span></label>
                  <select id="cs-suit-category" class="form-select form-select-sm-pbl" required>
                    ${seed.suitCategories.map((c) => `<option value="${esc(c)}" ${editingSuit && editingSuit.suitCategory === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="pbl-form-label" for="cs-court">Court<span class="req-star">*</span></label>
                  <select id="cs-court" class="form-select form-select-sm-pbl" required>
                    <option value="">--Choose Court--</option>
                    ${seed.courts.map((c) => `<option value="${esc(c)}" ${editingSuit && editingSuit.court === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="pbl-form-label" for="cs-case-category">Case Category<span class="req-star">*</span></label>
                  <select id="cs-case-category" class="form-select form-select-sm-pbl" required>
                    <option value="">--Choose Case Category--</option>
                    ${seed.caseCategories.map((c) => `<option value="${esc(c)}" ${editingSuit && editingSuit.caseCategory === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="pbl-form-label" for="cs-case-nature">Case Nature<span class="req-star">*</span></label>
                  <select id="cs-case-nature" class="form-select form-select-sm-pbl" required>
                    <option value="">--Please Choose Case Category--</option>
                    ${seed.caseNatures.map((c) => `<option value="${esc(c)}" ${editingSuit && editingSuit.caseNature === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
                  </select>
                </div>
                <div class="col-md-6 offset-md-6">
                  <label class="pbl-form-label" for="cs-suit-type">Suit/Case Type<span class="req-star">*</span></label>
                  <select id="cs-suit-type" class="form-select form-select-sm-pbl" required>
                    <option value="">--Choose Case Type--</option>
                    ${seed.suitTypes.map((c) => `<option value="${esc(c)}" ${editingSuit && editingSuit.suitType === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
                  </select>
                </div>
              </div>
            </div>

            <div class="inner-subcard">
              <div class="row g-3">
                <div class="col-md-4">
                  <label class="pbl-form-label" for="cs-case-no">Suit/Case No.<span class="req-star">*</span></label>
                  <input type="text" id="cs-case-no" class="form-control form-control-sm-pbl" value="${esc(editingSuit ? editingSuit.caseNo : "")}" placeholder="e.g. Artha Rin Suit No. 120/2026" required>
                </div>
                <div class="col-md-4">
                  <label class="pbl-form-label" for="cs-year">Year</label>
                  <input type="number" id="cs-year" class="form-control form-control-sm-pbl" value="${esc(editingSuit ? editingSuit.year : "2026")}" placeholder="2026">
                </div>
                <div class="col-md-4">
                  <label class="pbl-form-label" for="cs-value">Suit Value</label>
                  <input type="number" step="0.01" id="cs-value" class="form-control form-control-sm-pbl" value="${esc(editingSuit ? editingSuit.suitValue : "")}" placeholder="0.00">
                </div>
                <div class="col-md-4">
                  <label class="pbl-form-label" for="cs-filing-date">Filing Date</label>
                  <input type="date" id="cs-filing-date" class="form-control form-control-sm-pbl" value="${esc(editingSuit ? store.dmyToIso(editingSuit.filingDate) : "")}">
                </div>
                <div class="col-md-4">
                  <label class="pbl-form-label" for="cs-next-date">Next Date</label>
                  <input type="date" id="cs-next-date" class="form-control form-control-sm-pbl" value="${esc(editingSuit ? store.dmyToIso(editingSuit.nextDate) : "")}">
                </div>
                <div class="col-md-4">
                  <label class="pbl-form-label" for="cs-position">Position</label>
                  <select id="cs-position" class="form-select form-select-sm-pbl">
                    <option value="">--Choose Present Position--</option>
                    ${seed.positions.map((p) => `<option value="${esc(p)}" ${editingSuit && editingSuit.presentPosition === p ? "selected" : ""}>${esc(p)}</option>`).join("")}
                  </select>
                </div>
              </div>
            </div>

            <div class="inner-subcard mb-0">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="pbl-form-label" for="cs-plaintiff">Plaintiff/Petitioner/Complainant</label>
                  <input type="text" id="cs-plaintiff" class="form-control form-control-sm-pbl" value="${esc(editingSuit ? editingSuit.plaintiff : "Pubali Bank PLC.")}">
                </div>
                <div class="col-md-6">
                  <label class="pbl-form-label" for="cs-defendant">Defendant/Opposite/Accused/Respondent</label>
                  <input type="text" id="cs-defendant" class="form-control form-control-sm-pbl" value="${esc(editingSuit ? editingSuit.defendant : "")}">
                </div>
                <div class="col-md-6">
                  <label class="pbl-form-label" for="cs-additional-ref">Additional Information / Ref. A/C</label>
                  <textarea id="cs-additional-ref" rows="2" class="form-control form-control-sm-pbl">${esc(editingSuit ? editingSuit.additionalRef : "")}</textarea>
                </div>
              </div>
            </div>
          </div>

          <!-- 3. Loan A/C Information -->
          <div class="inner-subcard">
            <h3 class="section-heading-center">Loan A/C Information:</h3>
            <div class="section-heading-green" style="font-size:0.8rem;">Please fill in Loan A/C No. and Press Enter</div>
            <div class="row align-items-end g-2">
              <div class="col-md-6">
                <label class="pbl-form-label">Loan A/C<span class="req-star">*</span></label>
                <div class="loan-ac-group">
                  <input type="text" id="cs-ac-1" maxlength="6" class="form-control form-control-sm-pbl loan-part" value="${esc(loanParts[0] || "")}" placeholder="3555">
                  <span class="loan-ac-dash">-</span>
                  <input type="text" id="cs-ac-2" maxlength="4" class="form-control form-control-sm-pbl loan-part" value="${esc(loanParts[1] || "")}" placeholder="101">
                  <span class="loan-ac-dash">-</span>
                  <input type="text" id="cs-ac-3" maxlength="8" class="form-control form-control-sm-pbl loan-part" value="${esc(loanParts[2] || "")}" placeholder="182719">
                  <button type="button" id="cs-ac-fetch-btn" class="btn btn-sm btn-pbl-green text-nowrap">Fetch</button>
                </div>
                <div class="sample-ac-chips">
                  <span class="text-muted" style="font-size:0.7rem;">Quick fill:</span>
                  ${sampleChips}
                </div>
              </div>
            </div>
          </div>

          <!-- Mentioned Accounts -->
          <div class="inner-subcard">
            <div class="section-heading-green">Mentioned Accounts</div>
            <div class="table-responsive">
              <table class="dual-list-table">
                <thead>
                  <tr>
                    <th class="text-center">A/C Title/Name</th>
                    <th class="text-center">A/C Number</th>
                    <th class="text-center">Outstanding/Remarks</th>
                    <th class="text-center" style="width:70px;">Remove</th>
                  </tr>
                </thead>
                <tbody id="cs-mentioned-accounts-body"></tbody>
              </table>
            </div>
          </div>

          <!-- 4. Security Information -->
          <div class="inner-subcard">
            <div class="section-heading-green">Security Information</div>
            <div class="row g-3">
              <div class="col-md-4">
                <label class="pbl-form-label" for="cs-sec-nature">Security Nature</label>
                <input type="text" id="cs-sec-nature" class="form-control form-control-sm-pbl" value="${esc(editingSuit ? editingSuit.securityNature : "")}" placeholder="e.g. Registered Mortgage">
              </div>
              <div class="col-md-4">
                <label class="pbl-form-label" for="cs-sec-name">Name</label>
                <input type="text" id="cs-sec-name" class="form-control form-control-sm-pbl" value="${esc(editingSuit ? editingSuit.securityName : "")}">
              </div>
              <div class="col-md-4">
                <label class="pbl-form-label" for="cs-sec-mouza">Mouza</label>
                <input type="text" id="cs-sec-mouza" class="form-control form-control-sm-pbl" value="${esc(editingSuit ? editingSuit.mouza : "")}">
              </div>
              <div class="col-md-4">
                <label class="pbl-form-label" for="cs-sec-khatian">Jote / Khatian No.</label>
                <input type="text" id="cs-sec-khatian" class="form-control form-control-sm-pbl" value="${esc(editingSuit ? editingSuit.khatianNo : "")}">
              </div>
              <div class="col-md-4">
                <label class="pbl-form-label" for="cs-sec-area">Area</label>
                <input type="text" id="cs-sec-area" class="form-control form-control-sm-pbl" value="${esc(editingSuit ? editingSuit.area : "")}">
              </div>
              <div class="col-md-4">
                <label class="pbl-form-label" for="cs-sec-val">Value Amount</label>
                <input type="number" step="0.01" id="cs-sec-val" class="form-control form-control-sm-pbl" value="${esc(editingSuit ? editingSuit.securityValue : "")}">
              </div>
              <div class="col-md-4">
                <label class="pbl-form-label" for="cs-sec-remarks">Remark / Other Information</label>
                <input type="text" id="cs-sec-remarks" class="form-control form-control-sm-pbl" value="${esc(editingSuit ? editingSuit.securityRemarks : "")}">
              </div>
            </div>
          </div>

          <!-- 5. Party Information -->
          <div class="inner-subcard">
            <h3 class="section-heading-center">Party Information</h3>
            <div class="row g-3">
              <div class="col-md-6">
                <label class="pbl-form-label" for="cs-party-name">Name</label>
                <input type="text" id="cs-party-name" class="form-control form-control-sm-pbl" value="${esc(editingSuit ? editingSuit.partyName : "")}">
              </div>
              <div class="col-md-6">
                <label class="pbl-form-label" for="cs-party-pos">Position</label>
                <input type="text" id="cs-party-pos" class="form-control form-control-sm-pbl" value="${esc(editingSuit ? editingSuit.partyPosition : "")}" placeholder="e.g. Proprietor / Managing Director">
              </div>
              <div class="col-md-6">
                <label class="pbl-form-label" for="cs-party-contact">Contact</label>
                <input type="text" id="cs-party-contact" class="form-control form-control-sm-pbl" value="${esc(editingSuit ? editingSuit.partyContact : "")}" placeholder="01XXXXXXXXX">
              </div>
              <div class="col-md-6">
                <label class="pbl-form-label" for="cs-party-type">Type</label>
                <input type="text" id="cs-party-type" class="form-control form-control-sm-pbl" value="${esc(editingSuit ? editingSuit.partyType : "Borrower")}">
              </div>
              <div class="col-md-6">
                <label class="pbl-form-label" for="cs-party-addr">Address</label>
                <input type="text" id="cs-party-addr" class="form-control form-control-sm-pbl" value="${esc(editingSuit ? editingSuit.partyAddress : "")}">
              </div>
              <div class="col-md-6">
                <label class="pbl-form-label" for="cs-other-cust">Other Customer Involved</label>
                <select id="cs-other-cust" class="form-select form-select-sm-pbl">
                  <option value="No" ${!editingSuit || editingSuit.otherCustomerInvolved === "No" ? "selected" : ""}>No</option>
                  <option value="Yes" ${editingSuit && editingSuit.otherCustomerInvolved === "Yes" ? "selected" : ""}>Yes</option>
                </select>
              </div>
            </div>
          </div>

          <!-- 6. Law Officer Information -->
          <div class="inner-subcard">
            <h3 class="section-heading-center">Law Officer Information:</h3>
            <div class="row g-3">
              <div class="col-md-6">
                <div class="dual-list-panel">
                  <div class="d-flex justify-content-between align-items-center mb-2 gap-2 flex-wrap">
                    <span class="dual-list-title mb-0">Zone/Corp. Law Officer List</span>
                    <label class="dt-search-wrap mb-0">
                      <span>Search:</span>
                      <input type="search" id="cs-lo-avail-search" class="dt-search-input" style="width:130px;">
                    </label>
                  </div>
                  <div class="dual-list-scroll">
                    <table class="dual-list-table">
                      <thead><tr><th>Name (EMP ID)</th><th class="text-center" style="width:70px;">Action</th></tr></thead>
                      <tbody id="cs-lo-avail-body"></tbody>
                    </table>
                  </div>
                </div>
              </div>
              <div class="col-md-6">
                <div class="dual-list-panel">
                  <div class="d-flex justify-content-between align-items-center mb-2 gap-2 flex-wrap">
                    <span class="dual-list-title mb-0">Involved Law Officers</span>
                    <label class="dt-search-wrap mb-0">
                      <span>Search:</span>
                      <input type="search" id="cs-lo-inv-search" class="dt-search-input" style="width:130px;">
                    </label>
                  </div>
                  <div class="dual-list-scroll">
                    <table class="dual-list-table">
                      <thead><tr><th>Name (EMP ID)</th><th class="text-center" style="width:70px;">Action</th></tr></thead>
                      <tbody id="cs-lo-inv-body"></tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 7. Panel Lawyer Information -->
          <div class="inner-subcard">
            <h3 class="section-heading-center">Panel Lawyer Information</h3>
            <div class="row mb-3">
              <div class="col-md-6">
                <label class="pbl-form-label" for="cs-lawyer-district">District</label>
                <select id="cs-lawyer-district" class="form-select form-select-sm-pbl">
                  <option value="">--Please Select a District--</option>
                  ${seed.districts.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join("")}
                </select>
              </div>
            </div>

            <div class="row g-3">
              <div class="col-md-6">
                <div class="dual-list-panel">
                  <div class="d-flex justify-content-between align-items-center mb-2 gap-2 flex-wrap">
                    <span class="dual-list-title mb-0">Panel Lawyer List</span>
                    <label class="dt-search-wrap mb-0">
                      <span>Search:</span>
                      <input type="search" id="cs-pl-avail-search" class="dt-search-input" style="width:130px;">
                    </label>
                  </div>
                  <div class="dual-list-scroll">
                    <table class="dual-list-table">
                      <thead><tr><th>Name (MEM. ID)</th><th>District</th><th class="text-center" style="width:70px;">Action</th></tr></thead>
                      <tbody id="cs-pl-avail-body"></tbody>
                    </table>
                  </div>
                </div>
              </div>
              <div class="col-md-6">
                <div class="dual-list-panel">
                  <div class="d-flex justify-content-between align-items-center mb-2 gap-2 flex-wrap">
                    <span class="dual-list-title mb-0">Involved Panel Lawyers</span>
                    <label class="dt-search-wrap mb-0">
                      <span>Search:</span>
                      <input type="search" id="cs-pl-inv-search" class="dt-search-input" style="width:130px;">
                    </label>
                  </div>
                  <div class="dual-list-scroll">
                    <table class="dual-list-table">
                      <thead><tr><th>Name (MEM. ID)</th><th>District</th><th class="text-center" style="width:70px;">Action</th></tr></thead>
                      <tbody id="cs-pl-inv-body"></tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            <div class="form-check mt-3">
              <input class="form-check-input" type="checkbox" id="cs-add-panel-check" ${editingSuit && editingSuit.additionalPanelLawyer ? "checked" : ""}>
              <label class="form-check-label fw-semibold" style="font-size:0.8rem;" for="cs-add-panel-check">
                Additional Panel Lawyer (if applicable)
              </label>
            </div>
            <div id="cs-add-panel-extra" class="mt-2 ${editingSuit && editingSuit.additionalPanelLawyer ? "" : "d-none"}">
              <input type="text" id="cs-add-panel-note" class="form-control form-control-sm-pbl" value="${esc(editingSuit && editingSuit.additionalPanelLawyer ? editingSuit.additionalPanelLawyer : "")}" placeholder="Enter additional senior/associate lawyer name and contact">
            </div>
          </div>

          <div class="d-flex justify-content-end gap-2 mt-3">
            <button type="button" id="cs-cancel-btn" class="btn btn-danger btn-sm px-5">Cancel</button>
            <button type="submit" class="btn btn-pbl-green btn-sm px-5">${editingSuit ? "Update" : "Save"}</button>
          </div>
        </form>
      </div>
    `;

    // Cascading Zone -> Branch -> Sub Branch
    const zoneEl = root.querySelector("#cs-zone");
    const branchEl = root.querySelector("#cs-branch");
    const subBranchEl = root.querySelector("#cs-sub-branch");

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
    populateBranches(editingSuit ? editingSuit.branch : "");

    // Mentioned Accounts render & Loan A/C lookup
    const ac1 = root.querySelector("#cs-ac-1");
    const ac2 = root.querySelector("#cs-ac-2");
    const ac3 = root.querySelector("#cs-ac-3");

    function renderMentionedAccounts() {
      const tbody = root.querySelector("#cs-mentioned-accounts-body");
      if (!mentionedAccounts.length) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted">No data available in table</td></tr>`;
        return;
      }
      tbody.innerHTML = mentionedAccounts
        .map((a, idx) => `
          <tr>
            <td>${esc(a.title)}</td>
            <td class="text-center">${esc(a.acNo)}</td>
            <td class="text-end">${esc(store.formatMoney(a.outstanding))} (${esc(a.clStatus)})</td>
            <td class="text-center">
              <button type="button" class="transfer-arrow-btn transfer-remove-btn" data-remove-ac="${idx}" title="Remove">&times;</button>
            </td>
          </tr>
        `)
        .join("");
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
        title: root.querySelector("#cs-party-name").value.trim() || "Borrowing Account Holder",
        outstanding: Number(root.querySelector("#cs-value").value) || 0,
        clStatus: "BL",
        acStatus: "Manual Entry"
      };
      if (!mentionedAccounts.some((m) => store.compactLoanAc(m.acNo) === store.compactLoanAc(entry.acNo))) {
        mentionedAccounts.push(entry);
      }
      if (match && !root.querySelector("#cs-party-name").value.trim()) {
        root.querySelector("#cs-party-name").value = match.title;
      }
      if (match && !root.querySelector("#cs-defendant").value.trim()) {
        root.querySelector("#cs-defendant").value = match.title;
      }
      renderMentionedAccounts();
    }

    store.wireLoanAcInputs(ac1, ac2, ac3, lookupAndAddLoanAc);
    root.querySelector("#cs-ac-fetch-btn").addEventListener("click", () => {
      const full = store.normalizeLoanAc(ac1.value, ac2.value, ac3.value);
      if (!full) {
        window.PBL_APP.showToast("Enter Loan A/C segments first or pick a sample A/C.", "warning");
        return;
      }
      lookupAndAddLoanAc(full);
    });

    root.querySelectorAll("[data-sample-ac]").forEach((chip) => {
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
    const loAvailSearch = root.querySelector("#cs-lo-avail-search");
    const loInvSearch = root.querySelector("#cs-lo-inv-search");

    function renderLawOfficerLists() {
      const qA = loAvailSearch.value.trim().toLowerCase();
      const qI = loInvSearch.value.trim().toLowerCase();
      const avail = state.lawOfficers.filter((o) => !involvedOfficerIds.has(o.empId) && (`${o.name} ${o.empId}`).toLowerCase().includes(qA));
      const inv = state.lawOfficers.filter((o) => involvedOfficerIds.has(o.empId) && (`${o.name} ${o.empId}`).toLowerCase().includes(qI));

      const availBody = root.querySelector("#cs-lo-avail-body");
      availBody.innerHTML = avail.length
        ? avail.map((o) => `
            <tr>
              <td><div>${esc(o.name)}</div><div class="text-muted">(${esc(o.empId)})</div></td>
              <td class="text-center"><button type="button" class="transfer-arrow-btn" data-add-lo="${esc(o.empId)}" aria-label="Add ${esc(o.name)}">&rarr;</button></td>
            </tr>
          `).join("")
        : `<tr><td colspan="2" class="text-center text-muted">No data available in table</td></tr>`;

      const invBody = root.querySelector("#cs-lo-inv-body");
      invBody.innerHTML = inv.length
        ? inv.map((o) => `
            <tr>
              <td><div>${esc(o.name)}</div><div class="text-muted">(${esc(o.empId)})</div></td>
              <td class="text-center"><button type="button" class="transfer-arrow-btn transfer-remove-btn" data-rem-lo="${esc(o.empId)}" aria-label="Remove ${esc(o.name)}">&larr;</button></td>
            </tr>
          `).join("")
        : `<tr><td colspan="2" class="text-center text-muted">No data available in table</td></tr>`;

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
    const plDistrict = root.querySelector("#cs-lawyer-district");
    const plAvailSearch = root.querySelector("#cs-pl-avail-search");
    const plInvSearch = root.querySelector("#cs-pl-inv-search");

    function renderPanelLawyerLists() {
      const dist = plDistrict.value;
      const qA = plAvailSearch.value.trim().toLowerCase();
      const qI = plInvSearch.value.trim().toLowerCase();

      const avail = dist
        ? state.panelLawyers.filter((l) => !involvedLawyerIds.has(l.memId) && l.district === dist && (`${l.name} ${l.memId} ${l.district}`).toLowerCase().includes(qA))
        : [];
      const inv = state.panelLawyers.filter((l) => involvedLawyerIds.has(l.memId) && (`${l.name} ${l.memId} ${l.district}`).toLowerCase().includes(qI));

      const availBody = root.querySelector("#cs-pl-avail-body");
      availBody.innerHTML = avail.length
        ? avail.map((l) => `
            <tr>
              <td><div>${esc(l.name)}</div><div class="text-muted">(${esc(l.memId)})</div></td>
              <td>${esc(l.district)}</td>
              <td class="text-center"><button type="button" class="transfer-arrow-btn" data-add-pl="${esc(l.memId)}" aria-label="Add ${esc(l.name)}">&rarr;</button></td>
            </tr>
          `).join("")
        : `<tr><td colspan="3" class="text-center text-muted">No data available in table</td></tr>`;

      const invBody = root.querySelector("#cs-pl-inv-body");
      invBody.innerHTML = inv.length
        ? inv.map((l) => `
            <tr>
              <td><div>${esc(l.name)}</div><div class="text-muted">(${esc(l.memId)})</div></td>
              <td>${esc(l.district)}</td>
              <td class="text-center"><button type="button" class="transfer-arrow-btn transfer-remove-btn" data-rem-pl="${esc(l.memId)}" aria-label="Remove ${esc(l.name)}">&larr;</button></td>
            </tr>
          `).join("")
        : `<tr><td colspan="3" class="text-center text-muted">No data available in table</td></tr>`;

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

    // Additional panel lawyer toggle
    root.querySelector("#cs-add-panel-check").addEventListener("change", function () {
      root.querySelector("#cs-add-panel-extra").classList.toggle("d-none", !this.checked);
    });

    // View All & Cancel
    root.querySelector("#btn-create-view-all").addEventListener("click", () => {
      window.PBL_APP.navigate("suit-list");
    });
    root.querySelector("#cs-cancel-btn").addEventListener("click", () => {
      window.PBL_APP.navigate("suit-list");
    });

    // Save / Update Suit
    root.querySelector("#create-suit-form").addEventListener("submit", function (e) {
      e.preventDefault();
      const zone = zoneEl.value.trim();
      const branch = branchEl.value.trim();
      const caseNo = root.querySelector("#cs-case-no").value.trim();
      const court = root.querySelector("#cs-court").value.trim();
      const caseCategory = root.querySelector("#cs-case-category").value.trim();

      if (!zone || !branch || !caseNo || !court || !caseCategory) {
        window.PBL_APP.showToast("Please complete all required (*) fields: Zone, Branch, Court, Case Category, and Suit/Case No.", "danger");
        return;
      }

      const loanAcNo = store.normalizeLoanAc(ac1.value, ac2.value, ac3.value) ||
        (mentionedAccounts[0] ? mentionedAccounts[0].acNo : "");
      if (!loanAcNo) {
        window.PBL_APP.showToast("Please enter or quick-fill a Loan A/C number.", "warning");
        return;
      }

      const suitRecord = {
        id: editingSuit ? editingSuit.id : "suit-" + Date.now(),
        zone,
        branch,
        subBranch: subBranchEl.value || "None",
        suitCategory: root.querySelector("#cs-suit-category").value,
        court,
        caseCategory,
        caseNature: root.querySelector("#cs-case-nature").value || "Loan Default / Recovery",
        suitType: root.querySelector("#cs-suit-type").value || "Original Suit",
        caseNo,
        year: root.querySelector("#cs-year").value || "2026",
        filingDate: store.isoToDmy(root.querySelector("#cs-filing-date").value) || store.isoToDmy(new Date().toISOString().slice(0, 10)),
        nextDate: store.isoToDmy(root.querySelector("#cs-next-date").value) || "15/12/2026",
        presentPosition: root.querySelector("#cs-position").value || "Report",
        suitValue: Number(root.querySelector("#cs-value").value) || 0,
        plaintiff: root.querySelector("#cs-plaintiff").value.trim() || "Pubali Bank PLC.",
        defendant: root.querySelector("#cs-defendant").value.trim() || root.querySelector("#cs-party-name").value.trim(),
        additionalRef: root.querySelector("#cs-additional-ref").value.trim(),
        loanAcNo,
        securityNature: root.querySelector("#cs-sec-nature").value.trim(),
        securityName: root.querySelector("#cs-sec-name").value.trim(),
        mouza: root.querySelector("#cs-sec-mouza").value.trim(),
        khatianNo: root.querySelector("#cs-sec-khatian").value.trim(),
        area: root.querySelector("#cs-sec-area").value.trim(),
        securityValue: Number(root.querySelector("#cs-sec-val").value) || 0,
        securityRemarks: root.querySelector("#cs-sec-remarks").value.trim(),
        partyName: root.querySelector("#cs-party-name").value.trim() || root.querySelector("#cs-defendant").value.trim(),
        partyPosition: root.querySelector("#cs-party-pos").value.trim(),
        partyContact: root.querySelector("#cs-party-contact").value.trim(),
        partyType: root.querySelector("#cs-party-type").value.trim(),
        partyAddress: root.querySelector("#cs-party-addr").value.trim(),
        otherCustomerInvolved: root.querySelector("#cs-other-cust").value,
        lawOfficerIds: Array.from(involvedOfficerIds),
        panelLawyerIds: Array.from(involvedLawyerIds),
        additionalPanelLawyer: root.querySelector("#cs-add-panel-check").checked
          ? root.querySelector("#cs-add-panel-note").value.trim()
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
        window.PBL_APP.showToast("Suit file updated and submitted for approval.", "success");
      } else {
        state.suits.unshift(suitRecord);
        window.PBL_APP.showToast("New suit file saved under New Files.", "success");
      }

      store.saveState();
      window.PBL_APP.navigate("suit-list", { filter: "all" });
    });
  }

  function renderSearchView(root) {
    const store = S();
    const state = store.getState();
    let isManualMode = false;
    let searchResults = [];
    let hasSearched = false;

    const categoryMap = {
      Zone: () => Array.from(new Set(state.suits.map((s) => s.zone))).sort(),
      Branch: () => Array.from(new Set(state.suits.map((s) => s.branch))).sort(),
      "Present Position": () => Array.from(new Set(state.suits.map((s) => s.presentPosition).filter(Boolean))).sort(),
      "Security Type": () => Array.from(new Set(state.suits.map((s) => s.securityNature).filter(Boolean))).sort(),
      "Case Category": () => Array.from(new Set(state.suits.map((s) => s.caseCategory).filter(Boolean))).sort(),
      "Panel Lawyer": () => state.panelLawyers.map((l) => `${l.name} (${l.memId})`),
      "Law Officer": () => state.lawOfficers.map((o) => `${o.name} (${o.empId})`)
    };

    root.innerHTML = `
      <div class="surface-card">
        <div class="mb-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
          <button type="button" class="btn btn-pbl-green btn-sm px-3" id="btn-toggle-search-mode">Go to Manual Search</button>
        </div>

        <div id="category-search-panel">
          <div class="row g-3">
            <div class="col-md-6">
              <label class="pbl-form-label" for="sr-from-date">From Date</label>
              <input type="date" id="sr-from-date" class="form-control form-control-sm-pbl">
            </div>
            <div class="col-md-6">
              <label class="pbl-form-label" for="sr-to-date">To Date</label>
              <input type="date" id="sr-to-date" class="form-control form-control-sm-pbl">
            </div>
            <div class="col-md-6">
              <label class="pbl-form-label d-none" for="sr-category">Category</label>
              <select id="sr-category" class="form-select form-select-sm-pbl">
                <option value="">--Choose a Category--</option>
                ${Object.keys(categoryMap).map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("")}
              </select>
            </div>
            <div class="col-md-6">
              <label class="pbl-form-label d-none" for="sr-sub-category">Value</label>
              <select id="sr-sub-category" class="form-select form-select-sm-pbl">
                <option value="">--Please select a category first--</option>
              </select>
            </div>
          </div>
        </div>

        <div id="manual-search-panel" class="d-none">
          <div class="row g-3">
            <div class="col-md-4">
              <label class="pbl-form-label" for="sr-manual-case">Suit / Case No.</label>
              <input type="text" id="sr-manual-case" class="form-control form-control-sm-pbl" placeholder="e.g. 3366/2026 or Artha Rin">
            </div>
            <div class="col-md-4">
              <label class="pbl-form-label" for="sr-manual-ac">Loan A/C No.</label>
              <input type="text" id="sr-manual-ac" class="form-control form-control-sm-pbl" placeholder="e.g. 3555-101-182719">
            </div>
            <div class="col-md-4">
              <label class="pbl-form-label" for="sr-manual-party">Party / Borrower / Lawyer</label>
              <input type="text" id="sr-manual-party" class="form-control form-control-sm-pbl" placeholder="Name or Contact No.">
            </div>
          </div>
        </div>

        <div class="d-flex justify-content-end gap-2 mt-3">
          <button type="button" id="sr-reset-btn" class="btn btn-light border btn-sm px-3">Clear</button>
          <button type="button" id="sr-run-btn" class="btn btn-info text-white btn-sm px-4 fw-semibold">Search</button>
        </div>
      </div>

      <div class="surface-card">
        <div id="search-result-mount"></div>
      </div>
    `;

    const catEl = root.querySelector("#sr-category");
    const subCatEl = root.querySelector("#sr-sub-category");

    catEl.addEventListener("change", function () {
      const cat = this.value;
      if (!cat) {
        subCatEl.innerHTML = `<option value="">--Please select a category first--</option>`;
        return;
      }
      const opts = categoryMap[cat]();
      subCatEl.innerHTML = `<option value="">--All ${esc(cat)}--</option>` +
        opts.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join("");
    });

    root.querySelector("#btn-toggle-search-mode").addEventListener("click", function () {
      isManualMode = !isManualMode;
      root.querySelector("#category-search-panel").classList.toggle("d-none", isManualMode);
      root.querySelector("#manual-search-panel").classList.toggle("d-none", !isManualMode);
      this.textContent = isManualMode ? "Go to Category Search" : "Go to Manual Search";
    });

    function renderResults() {
      const mount = root.querySelector("#search-result-mount");
      const columns = [
        { key: "__index", label: "#" },
        { key: "zone", label: "Zone" },
        { key: "branch", label: "Branch" },
        {
          key: "caseNo",
          label: "Suit/Case No.",
          renderHtml: (r) => `${esc(r.caseNo)}, dt. ${esc(r.filingDate)}`,
          exportText: (r) => `${r.caseNo}, dt. ${r.filingDate}`
        },
        {
          key: "suitValue",
          label: "Suit Value",
          renderHtml: (r) => esc(store.formatMoney(r.suitValue)),
          exportText: (r) => store.formatMoney(r.suitValue)
        },
        {
          key: "securityNature",
          label: "Security Type",
          renderHtml: (r) => esc(r.securityNature || "—"),
          exportText: (r) => r.securityNature || ""
        },
        { key: "nextDate", label: "Next Date" },
        { key: "presentPosition", label: "Present Position" },
        {
          key: "panelLawyer",
          label: "Panel Lawyer Name",
          renderHtml: (r) => store.getSuitPanelLawyerDisplay(r).map((n) => `<div>${esc(n)}</div>`).join(""),
          exportText: (r) => store.getSuitPanelLawyerDisplay(r).join("; ")
        },
        { key: "partyContact", label: "Party Contact" },
        {
          key: "action",
          label: "Action",
          exportable: false,
          renderHtml: (r) =>
            `<button type="button" class="icon-action-btn" data-action="view-suit" data-id="${esc(r.id)}" aria-label="View suit">${window.PBL_SVG.actionIcons.eye}</button>`
        }
      ];

      window.PBL_EXPORT.mountTable({
        container: mount,
        bannerTitle: "Searching Result",
        tableClass: "pbl-table-olive",
        columns,
        rows: searchResults,
        pageSize: 10,
        showExports: hasSearched && searchResults.length > 0,
        emptyMessage: "-- No data available in table --",
        exportFilename: "pubali_search_results",
        onRowAction: (action, id) => {
          if (action === "view-suit") window.PBL_APP.openSuitDetailModal(id);
        }
      });
    }

    root.querySelector("#sr-run-btn").addEventListener("click", () => {
      hasSearched = true;
      if (!isManualMode) {
        const fromIso = root.querySelector("#sr-from-date").value;
        const toIso = root.querySelector("#sr-to-date").value;
        const fromDt = fromIso ? store.parseDmy(fromIso) : null;
        const toDt = toIso ? store.parseDmy(toIso) : null;
        const cat = catEl.value;
        const sub = subCatEl.value;

        searchResults = state.suits.filter((s) => {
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
      } else {
        const qCase = root.querySelector("#sr-manual-case").value.trim().toLowerCase();
        const qAc = store.compactLoanAc(root.querySelector("#sr-manual-ac").value).toLowerCase();
        const qParty = root.querySelector("#sr-manual-party").value.trim().toLowerCase();

        searchResults = state.suits.filter((s) => {
          if (qCase && !(`${s.caseNo} ${s.caseCategory}`).toLowerCase().includes(qCase)) return false;
          if (qAc && !store.compactLoanAc(s.loanAcNo).toLowerCase().includes(qAc)) return false;
          if (qParty) {
            const hay = `${s.partyName} ${s.defendant} ${s.partyContact} ${store.getSuitPanelLawyerDisplay(s).join(" ")}`.toLowerCase();
            if (!hay.includes(qParty)) return false;
          }
          return true;
        });
      }
      renderResults();
      window.PBL_APP.showToast(`Found ${searchResults.length} matching suit record(s).`, "info");
    });

    root.querySelector("#sr-reset-btn").addEventListener("click", () => {
      root.querySelectorAll("#category-search-panel input, #manual-search-panel input").forEach((el) => {
        el.value = "";
      });
      catEl.value = "";
      subCatEl.innerHTML = `<option value="">--Please select a category first--</option>`;
      searchResults = [];
      hasSearched = false;
      renderResults();
    });

    renderResults();
  }

  return {
    renderSuitList,
    renderSuitCreate,
    renderSearchView
  };
})();
