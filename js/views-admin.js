window.PBL_VIEWS_ADMIN = (function () {
  const S = () => window.PBL_STORE;
  const esc = (v) => S().escapeHtml(v);

  /* ==================== 3. CIRCULARS AND LAWS ==================== */
  function renderCirculars(root) {
    const state = S().getState();

    root.innerHTML = `
      <div class="surface-card">
        <h3 class="mb-3" style="font-size:1.3rem;font-weight:500;color:#212529;">Necessary Circulars and Laws</h3>
        <div class="row g-3">
          <div class="col-xl-5 col-lg-12">
            <div class="inner-subcard h-100 mb-0" id="cir-left-mount"></div>
          </div>
          <div class="col-xl-3 col-lg-6">
            <div class="inner-subcard h-100 mb-0" id="cir-mid-mount"></div>
          </div>
          <div class="col-xl-4 col-lg-6">
            <div class="inner-subcard h-100 mb-0" id="cir-right-mount"></div>
          </div>
        </div>
      </div>
    `;

    window.PBL_EXPORT.mountTable({
      container: root.querySelector("#cir-left-mount"),
      bannerTitle: "List of Circulars",
      tableClass: "pbl-table-olive",
      showExports: false,
      pageSize: 4,
      columns: [
        { key: "sl", label: "SL", width: "42px" },
        { key: "title", label: "Circular Title" },
        { key: "date", label: "Date", width: "86px" },
        {
          key: "action",
          label: "Action",
          width: "62px",
          exportable: false,
          renderHtml: (r) =>
            `<div class="text-center"><button type="button" class="icon-action-btn" data-action="dl-circular" data-id="${esc(r.sl)}" aria-label="Download ${esc(r.title)}">${window.PBL_SVG.actionIcons.download}</button></div>`
        }
      ],
      rows: state.circulars,
      onRowAction: (action, id) => {
        if (action === "dl-circular") {
          const cir = state.circulars.find((c) => String(c.sl) === String(id));
          if (cir) window.PBL_APP.openCircularModal(cir);
        }
      }
    });

    window.PBL_EXPORT.mountTable({
      container: root.querySelector("#cir-mid-mount"),
      bannerTitle: "List of Laws(Pdf)",
      tableClass: "pbl-table-olive",
      showExports: false,
      pageSize: 5,
      columns: [
        { key: "sl", label: "SL", width: "42px" },
        { key: "title", label: "Law Title" },
        { key: "action", label: "Action", width: "62px", exportable: false }
      ],
      rows: state.lawsPdf,
      emptyMessage: "No data available in table"
    });

    window.PBL_EXPORT.mountTable({
      container: root.querySelector("#cir-right-mount"),
      bannerTitle: "List of Necessary Laws",
      tableClass: "pbl-table-olive",
      showExports: false,
      pageSize: 5,
      columns: [
        { key: "sl", label: "SL", width: "42px" },
        { key: "title", label: "Title of the Law" },
        {
          key: "action",
          label: "Action",
          width: "70px",
          exportable: false,
          renderHtml: (r) =>
            `<div class="text-center"><button type="button" class="go-badge-btn" data-action="open-laws" data-id="${esc(r.sl)}">&rarr;GO</button></div>`
        }
      ],
      rows: state.necessaryLaws,
      onRowAction: (action, id) => {
        if (action === "open-laws") {
          const item = state.necessaryLaws.find((l) => String(l.sl) === String(id));
          if (item) window.PBL_APP.openNecessaryLawsModal(item);
        }
      }
    });
  }

  /* ==================== 4. LIST OF LAW OFFICER ==================== */
  function renderLawOfficers(root) {
    const store = S();
    const state = store.getState();
    const seed = window.PBL_SEED;
    let editingId = null;

    root.innerHTML = `
      <div class="surface-card">
        <form id="lo-form" novalidate>
          <div class="row g-3">
            <div class="col-md-6">
              <label class="pbl-form-label" for="lo-emp-id">Employee Id <span class="req-star">*</span></label>
              <input type="text" id="lo-emp-id" class="form-control form-control-sm-pbl" required>
            </div>
            <div class="col-md-6">
              <label class="pbl-form-label" for="lo-name">Employee Name <span class="req-star">*</span></label>
              <input type="text" id="lo-name" class="form-control form-control-sm-pbl" required>
            </div>
            <div class="col-md-6">
              <label class="pbl-form-label" for="lo-designation">Designation <span class="req-star">*</span></label>
              <select id="lo-designation" class="form-select form-select-sm-pbl" required>
                <option value="">--Choose a Designation--</option>
                ${seed.designations.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join("")}
              </select>
            </div>
            <div class="col-md-6">
              <label class="pbl-form-label" for="lo-contact">Contact No <span class="req-star">*</span></label>
              <input type="text" id="lo-contact" class="form-control form-control-sm-pbl" required>
            </div>
            <div class="col-md-6">
              <label class="pbl-form-label" for="lo-posting-type">Type of Posting Place <span class="req-star">*</span></label>
              <select id="lo-posting-type" class="form-select form-select-sm-pbl" required>
                <option value="">--Choose Type of Posting Place--</option>
                ${seed.postingTypes.map((p) => `<option value="${esc(p)}">${esc(p)}</option>`).join("")}
              </select>
            </div>
            <div class="col-md-6">
              <label class="pbl-form-label" for="lo-posting-place">Posting Place<span class="req-star">*</span></label>
              <select id="lo-posting-place" class="form-select form-select-sm-pbl" required>
                <option value="">--Choose Posting Place--</option>
                ${seed.postingPlaces.map((p) => `<option value="${esc(p)}">${esc(p)}</option>`).join("")}
              </select>
            </div>
            <div class="col-md-6">
              <label class="pbl-form-label" for="lo-ip">IP No</label>
              <input type="text" id="lo-ip" class="form-control form-control-sm-pbl">
            </div>
          </div>

          <div class="d-flex justify-content-end gap-2 mt-3">
            <button type="button" id="lo-cancel-btn" class="btn btn-danger btn-sm px-5">Cancel</button>
            <button type="submit" id="lo-save-btn" class="btn btn-pbl-green btn-sm px-5">Save</button>
          </div>
        </form>
      </div>

      <div class="surface-card">
        <div id="lo-grid-mount"></div>
      </div>
    `;

    const empIdEl = root.querySelector("#lo-emp-id");
    const nameEl = root.querySelector("#lo-name");
    const desEl = root.querySelector("#lo-designation");
    const contactEl = root.querySelector("#lo-contact");
    const typeEl = root.querySelector("#lo-posting-type");
    const placeEl = root.querySelector("#lo-posting-place");
    const ipEl = root.querySelector("#lo-ip");
    const saveBtn = root.querySelector("#lo-save-btn");

    function resetForm() {
      editingId = null;
      root.querySelector("#lo-form").reset();
      saveBtn.textContent = "Save";
    }

    function renderGrid() {
      const columns = [
        { key: "__index", label: "#" },
        { key: "empId", label: "Employee ID" },
        { key: "name", label: "Employee Name" },
        { key: "contact", label: "Contact No" },
        { key: "designation", label: "Designation" },
        { key: "postingPlace", label: "Posting Place" },
        {
          key: "dealingCaseCount",
          label: "Dealing Case Count",
          renderHtml: (r) => `<div class="text-end">${esc(r.dealingCaseCount)}</div>`
        },
        { key: "ipNo", label: "IP No" },
        {
          key: "action",
          label: "Action",
          exportable: false,
          renderHtml: (r) => `
            <div class="text-nowrap">
              <button type="button" class="icon-action-btn" data-action="edit-lo" data-id="${esc(r.id)}" aria-label="Edit ${esc(r.name)}">${window.PBL_SVG.actionIcons.pencil}</button>
              <button type="button" class="icon-action-btn" data-action="del-lo" data-id="${esc(r.id)}" aria-label="Delete ${esc(r.name)}">${window.PBL_SVG.actionIcons.trash}</button>
            </div>`
        }
      ];

      window.PBL_EXPORT.mountTable({
        container: root.querySelector("#lo-grid-mount"),
        bannerTitle: "Grid View",
        tableClass: "pbl-table-grid",
        columns,
        rows: state.lawOfficers,
        pageSize: 10,
        exportFilename: "pubali_law_officers",
        onRowAction: (action, id) => {
          const item = state.lawOfficers.find((o) => o.id === id);
          if (!item) return;
          if (action === "edit-lo") {
            editingId = id;
            empIdEl.value = item.empId;
            nameEl.value = item.name;
            desEl.value = item.designation;
            contactEl.value = item.contact;
            typeEl.value = item.postingType;
            placeEl.value = item.postingPlace;
            ipEl.value = item.ipNo;
            saveBtn.textContent = "Update";
            window.scrollTo({ top: 0, behavior: "smooth" });
          } else if (action === "del-lo") {
            window.PBL_APP.openConfirmModal(`Delete Law Officer "${item.name}"?`, () => {
              state.lawOfficers = state.lawOfficers.filter((o) => o.id !== id);
              store.saveState();
              if (editingId === id) resetForm();
              renderGrid();
              window.PBL_APP.showToast("Law Officer removed.", "success");
            });
          }
        }
      });
    }

    root.querySelector("#lo-cancel-btn").addEventListener("click", resetForm);

    root.querySelector("#lo-form").addEventListener("submit", function (e) {
      e.preventDefault();
      if (!empIdEl.value.trim() || !nameEl.value.trim() || !desEl.value || !contactEl.value.trim() || !typeEl.value || !placeEl.value) {
        window.PBL_APP.showToast("Please fill in all required (*) Law Officer fields.", "danger");
        return;
      }

      const payload = {
        id: editingId || "lo-" + Date.now(),
        empId: empIdEl.value.trim(),
        name: nameEl.value.trim().toUpperCase(),
        contact: contactEl.value.trim(),
        designation: desEl.value,
        postingType: typeEl.value,
        postingPlace: placeEl.value,
        dealingCaseCount: editingId ? (state.lawOfficers.find((o) => o.id === editingId)?.dealingCaseCount ?? 0) : 0,
        ipNo: ipEl.value.trim()
      };

      if (editingId) {
        const idx = state.lawOfficers.findIndex((o) => o.id === editingId);
        if (idx >= 0) state.lawOfficers[idx] = payload;
        window.PBL_APP.showToast("Law Officer updated.", "success");
      } else {
        state.lawOfficers.unshift(payload);
        window.PBL_APP.showToast("Law Officer added.", "success");
      }

      store.saveState();
      resetForm();
      renderGrid();
    });

    renderGrid();
  }

  /* ==================== 5. LIST OF PANEL LAWYER ==================== */
  function renderPanelLawyers(root) {
    const store = S();
    const state = store.getState();
    const seed = window.PBL_SEED;
    let editingId = null;

    root.innerHTML = `
      <div class="surface-card">
        <form id="pl-form" novalidate>
          <div class="row g-3">
            <div class="col-md-6">
              <label class="pbl-form-label" for="pl-name">Lawyer Name<span class="req-star">*</span></label>
              <input type="text" id="pl-name" class="form-control form-control-sm-pbl" required>
            </div>
            <div class="col-md-6">
              <label class="pbl-form-label" for="pl-date">Enlisted Date</label>
              <input type="date" id="pl-date" class="form-control form-control-sm-pbl">
            </div>
            <div class="col-md-6">
              <label class="pbl-form-label" for="pl-district">District<span class="req-star">*</span></label>
              <select id="pl-district" class="form-select form-select-sm-pbl" required>
                <option value="">--Choose District--</option>
                ${seed.districts.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join("")}
              </select>
            </div>
            <div class="col-md-6">
              <label class="pbl-form-label" for="pl-contact">Contact No<span class="req-star">*</span></label>
              <input type="text" id="pl-contact" class="form-control form-control-sm-pbl" required>
            </div>
            <div class="col-md-6 offset-md-6">
              <label class="pbl-form-label" for="pl-address">Address<span class="req-star">*</span></label>
              <textarea id="pl-address" rows="2" class="form-control form-control-sm-pbl" required></textarea>
            </div>
          </div>

          <div class="d-flex justify-content-end gap-2 mt-3">
            <button type="button" id="pl-cancel-btn" class="btn btn-danger btn-sm px-5">Cancel</button>
            <button type="submit" id="pl-save-btn" class="btn btn-pbl-green btn-sm px-5">Save</button>
          </div>
        </form>
      </div>

      <div class="surface-card">
        <div id="pl-grid-mount"></div>
      </div>
    `;

    const nameEl = root.querySelector("#pl-name");
    const dateEl = root.querySelector("#pl-date");
    const distEl = root.querySelector("#pl-district");
    const contactEl = root.querySelector("#pl-contact");
    const addrEl = root.querySelector("#pl-address");
    const saveBtn = root.querySelector("#pl-save-btn");

    function resetForm() {
      editingId = null;
      root.querySelector("#pl-form").reset();
      saveBtn.textContent = "Save";
    }

    function renderGrid() {
      const columns = [
        { key: "__index", label: "#" },
        { key: "memId", label: "Panel Lawyer ID" },
        { key: "name", label: "Lawyer Name" },
        { key: "contact", label: "Contact No" },
        { key: "engagedDate", label: "Date of Engagement" },
        { key: "district", label: "District" },
        {
          key: "dealingCaseCount",
          label: "Dealing Case Count",
          renderHtml: (r) => `<div class="text-end">${esc(r.dealingCaseCount)}</div>`
        },
        {
          key: "opinionCount",
          label: "Opinions/Drafts Count",
          renderHtml: (r) => `<div class="text-end">${esc(r.opinionCount)}</div>`
        },
        {
          key: "action",
          label: "Action",
          exportable: false,
          renderHtml: (r) => `
            <div class="text-nowrap">
              <button type="button" class="icon-action-btn" data-action="edit-pl" data-id="${esc(r.id)}" aria-label="Edit ${esc(r.name)}">${window.PBL_SVG.actionIcons.pencil}</button>
              <button type="button" class="icon-action-btn" data-action="del-pl" data-id="${esc(r.id)}" aria-label="Delete ${esc(r.name)}">${window.PBL_SVG.actionIcons.trash}</button>
            </div>`
        }
      ];

      window.PBL_EXPORT.mountTable({
        container: root.querySelector("#pl-grid-mount"),
        bannerTitle: "Grid View",
        tableClass: "pbl-table-grid",
        columns,
        rows: state.panelLawyers,
        pageSize: 10,
        exportFilename: "pubali_panel_lawyers",
        onRowAction: (action, id) => {
          const item = state.panelLawyers.find((l) => l.id === id);
          if (!item) return;
          if (action === "edit-pl") {
            editingId = id;
            nameEl.value = item.name;
            dateEl.value = store.dmyToIso(item.engagedDate);
            distEl.value = item.district;
            contactEl.value = item.contact;
            addrEl.value = item.address;
            saveBtn.textContent = "Update";
            window.scrollTo({ top: 0, behavior: "smooth" });
          } else if (action === "del-pl") {
            window.PBL_APP.openConfirmModal(`Delete Panel Lawyer "${item.name}"?`, () => {
              state.panelLawyers = state.panelLawyers.filter((l) => l.id !== id);
              store.saveState();
              if (editingId === id) resetForm();
              renderGrid();
              window.PBL_APP.showToast("Panel Lawyer removed.", "success");
            });
          }
        }
      });
    }

    root.querySelector("#pl-cancel-btn").addEventListener("click", resetForm);

    root.querySelector("#pl-form").addEventListener("submit", function (e) {
      e.preventDefault();
      if (!nameEl.value.trim() || !distEl.value || !contactEl.value.trim() || !addrEl.value.trim()) {
        window.PBL_APP.showToast("Please fill in all required (*) Panel Lawyer fields.", "danger");
        return;
      }

      const existing = editingId ? state.panelLawyers.find((l) => l.id === editingId) : null;
      const nextIdNum = 1553 + state.panelLawyers.length;
      const payload = {
        id: editingId || "pl-" + Date.now(),
        memId: existing ? existing.memId : String(nextIdNum),
        name: nameEl.value.trim(),
        contact: contactEl.value.trim(),
        engagedDate: store.isoToDmy(dateEl.value),
        district: distEl.value,
        address: addrEl.value.trim(),
        dealingCaseCount: existing ? existing.dealingCaseCount : 0,
        opinionCount: existing ? existing.opinionCount : 0
      };

      if (editingId) {
        const idx = state.panelLawyers.findIndex((l) => l.id === editingId);
        if (idx >= 0) state.panelLawyers[idx] = payload;
        window.PBL_APP.showToast("Panel Lawyer updated.", "success");
      } else {
        state.panelLawyers.unshift(payload);
        window.PBL_APP.showToast("Panel Lawyer enlisted.", "success");
      }

      store.saveState();
      resetForm();
      renderGrid();
    });

    renderGrid();
  }

  /* ==================== 6. PANEL LAWYER'S OPINION ==================== */
  function renderOpinions(root) {
    const store = S();
    const state = store.getState();
    const seed = window.PBL_SEED;
    let editingId = null;

    const sampleChips = state.loanAccounts
      .slice(0, 4)
      .map((a) => `<button type="button" class="sample-ac-chip" data-sample-ac="${esc(a.acNo)}">${esc(a.acNo)}</button>`)
      .join("");

    root.innerHTML = `
      <div class="d-flex align-items-center gap-4 mb-2 ps-1">
        <div class="form-check">
          <input class="form-check-input" type="radio" name="op-rel-type" id="op-rel-loan" value="loan" checked>
          <label class="form-check-label fw-semibold" style="font-size:0.82rem;" for="op-rel-loan">Loan A/C Related</label>
        </div>
        <div class="form-check">
          <input class="form-check-input" type="radio" name="op-rel-type" id="op-rel-other" value="other">
          <label class="form-check-label fw-semibold" style="font-size:0.82rem;" for="op-rel-other">Other than Loan A/C</label>
        </div>
      </div>

      <div class="surface-card">
        <form id="op-form" novalidate>
          <div class="row g-3">
            <div class="col-md-6">
              <label class="pbl-form-label" for="op-district">District<span class="req-star">*</span></label>
              <select id="op-district" class="form-select form-select-sm-pbl" required>
                <option value="">--Choose District--</option>
                ${seed.districts.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join("")}
              </select>
            </div>
            <div class="col-md-6">
              <label class="pbl-form-label" for="op-lawyer">Panel Lawyer<span class="req-star">*</span></label>
              <select id="op-lawyer" class="form-select form-select-sm-pbl" required>
                <option value="">--Please Select a District first--</option>
              </select>
            </div>

            <div class="col-md-6 op-loan-row">
              <label class="pbl-form-label">Loan A/C<span class="req-star">*</span></label>
              <div class="loan-ac-group">
                <input type="text" id="op-ac-1" maxlength="6" class="form-control form-control-sm-pbl loan-part" placeholder="3555">
                <span class="loan-ac-dash">-</span>
                <input type="text" id="op-ac-2" maxlength="4" class="form-control form-control-sm-pbl loan-part" placeholder="101">
                <span class="loan-ac-dash">-</span>
                <input type="text" id="op-ac-3" maxlength="8" class="form-control form-control-sm-pbl loan-part" placeholder="182719">
              </div>
              <div class="sample-ac-chips">
                <span class="text-muted" style="font-size:0.7rem;">Sample:</span>
                ${sampleChips}
              </div>
            </div>
            <div class="col-md-6 op-loan-row">
              <label class="pbl-form-label" for="op-suit">Suit/Case Name<span class="req-star">*</span></label>
              <select id="op-suit" class="form-select form-select-sm-pbl">
                <option value="">--Please Enter a Loan A/C first--</option>
              </select>
            </div>

            <div class="col-md-6">
              <label class="pbl-form-label" for="op-summary">Opinion Summary<span class="req-star">*</span></label>
              <textarea id="op-summary" rows="2" class="form-control form-control-sm-pbl" required></textarea>
            </div>
            <div class="col-md-6">
              <label class="pbl-form-label" for="op-date">Opinion Date<span class="req-star">*</span></label>
              <input type="date" id="op-date" class="form-control form-control-sm-pbl" required>
            </div>
          </div>

          <div class="d-flex justify-content-end gap-2 mt-3">
            <button type="button" id="op-cancel-btn" class="btn btn-danger btn-sm px-5">Cancel</button>
            <button type="submit" id="op-save-btn" class="btn btn-pbl-green btn-sm px-5">Save</button>
          </div>
        </form>
      </div>

      <div class="surface-card">
        <div id="op-grid-mount"></div>
        <div class="mt-2">
          <button type="button" id="op-delete-all-btn" class="btn btn-danger btn-sm px-3">Delete All</button>
        </div>
      </div>
    `;

    const distEl = root.querySelector("#op-district");
    const lawyerEl = root.querySelector("#op-lawyer");
    const ac1 = root.querySelector("#op-ac-1");
    const ac2 = root.querySelector("#op-ac-2");
    const ac3 = root.querySelector("#op-ac-3");
    const suitEl = root.querySelector("#op-suit");
    const summaryEl = root.querySelector("#op-summary");
    const dateEl = root.querySelector("#op-date");
    const saveBtn = root.querySelector("#op-save-btn");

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

    root.querySelectorAll("[data-sample-ac]").forEach((chip) => {
      chip.addEventListener("click", function () {
        const parts = this.dataset.sampleAc.split("-");
        ac1.value = parts[0] || "";
        ac2.value = parts[1] || "";
        ac3.value = parts[2] || "";
        populateSuitsForAc(this.dataset.sampleAc, "");
      });
    });

    root.querySelectorAll('input[name="op-rel-type"]').forEach((r) => {
      r.addEventListener("change", function () {
        const isLoan = this.value === "loan";
        root.querySelectorAll(".op-loan-row").forEach((el) => el.classList.toggle("d-none", !isLoan));
      });
    });

    function resetForm() {
      editingId = null;
      root.querySelector("#op-form").reset();
      root.querySelector("#op-rel-loan").checked = true;
      root.querySelectorAll(".op-loan-row").forEach((el) => el.classList.remove("d-none"));
      populateLawyers("");
      populateSuitsForAc("", "");
      saveBtn.textContent = "Save";
    }

    function renderGrid() {
      const columns = [
        { key: "__index", label: "#" },
        { key: "panelLawyerId", label: "Panel Lawyer ID" },
        { key: "district", label: "District" },
        { key: "accountNo", label: "Account No" },
        { key: "summary", label: "Opinions" },
        { key: "date", label: "Opinions Date" },
        {
          key: "action",
          label: "Action",
          exportable: false,
          renderHtml: (r) => `
            <div class="text-nowrap">
              <button type="button" class="icon-action-btn" data-action="edit-op" data-id="${esc(r.id)}" aria-label="Edit opinion">${window.PBL_SVG.actionIcons.pencil}</button>
              <button type="button" class="icon-action-btn" data-action="del-op" data-id="${esc(r.id)}" aria-label="Delete opinion">${window.PBL_SVG.actionIcons.trash}</button>
            </div>`
        }
      ];

      window.PBL_EXPORT.mountTable({
        container: root.querySelector("#op-grid-mount"),
        bannerTitle: "Grid View",
        tableClass: "pbl-table-grid",
        columns,
        rows: state.opinions,
        pageSize: 5,
        exportFilename: "pubali_panel_lawyer_opinions",
        onRowAction: (action, id) => {
          const item = state.opinions.find((o) => o.id === id);
          if (!item) return;
          if (action === "edit-op") {
            editingId = id;
            const isLoan = item.relatedType !== "other";
            root.querySelector(isLoan ? "#op-rel-loan" : "#op-rel-other").checked = true;
            root.querySelectorAll(".op-loan-row").forEach((el) => el.classList.toggle("d-none", !isLoan));
            distEl.value = item.district;
            populateLawyers(item.panelLawyerId);
            if (isLoan && item.formattedAc) {
              const segs = item.formattedAc.split("-");
              ac1.value = segs[0] || "";
              ac2.value = segs[1] || "";
              ac3.value = segs[2] || "";
              populateSuitsForAc(item.formattedAc, item.suitCaseName);
            }
            summaryEl.value = item.summary;
            dateEl.value = store.dmyToIso(item.date);
            saveBtn.textContent = "Update";
            window.scrollTo({ top: 0, behavior: "smooth" });
          } else if (action === "del-op") {
            window.PBL_APP.openConfirmModal(`Delete opinion "${item.summary}"?`, () => {
              state.opinions = state.opinions.filter((o) => o.id !== id);
              store.saveState();
              if (editingId === id) resetForm();
              renderGrid();
              window.PBL_APP.showToast("Opinion deleted.", "success");
            });
          }
        }
      });
    }

    root.querySelector("#op-cancel-btn").addEventListener("click", resetForm);

    root.querySelector("#op-delete-all-btn").addEventListener("click", () => {
      if (!state.opinions.length) {
        window.PBL_APP.showToast("No opinions to delete.", "info");
        return;
      }
      window.PBL_APP.openConfirmModal("Delete ALL Panel Lawyer opinions from the grid?", () => {
        state.opinions = [];
        store.saveState();
        resetForm();
        renderGrid();
        window.PBL_APP.showToast("All opinions cleared.", "success");
      });
    });

    root.querySelector("#op-form").addEventListener("submit", function (e) {
      e.preventDefault();
      const isLoan = root.querySelector("#op-rel-loan").checked;
      const dist = distEl.value;
      const lawyerId = lawyerEl.value;
      const summary = summaryEl.value.trim();
      const dateStr = store.isoToDmy(dateEl.value, "-");

      if (!dist || !lawyerId || !summary || !dateStr) {
        window.PBL_APP.showToast("Please complete District, Panel Lawyer, Opinion Summary, and Opinion Date.", "danger");
        return;
      }

      const fullAc = store.normalizeLoanAc(ac1.value, ac2.value, ac3.value);
      if (isLoan && !fullAc) {
        window.PBL_APP.showToast("Please enter a Loan A/C number for Loan A/C Related opinion.", "warning");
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
        window.PBL_APP.showToast("Opinion updated.", "success");
      } else {
        state.opinions.unshift(payload);
        const lawyer = store.getPanelLawyerByMemId(lawyerId);
        if (lawyer) lawyer.opinionCount = (lawyer.opinionCount || 0) + 1;
        window.PBL_APP.showToast("Opinion saved.", "success");
      }

      store.saveState();
      resetForm();
      renderGrid();
    });

    renderGrid();
  }

  /* ==================== 7. UPDATE SUIT/CASE (SUIT PARAMETER UPDATE) ==================== */
  function renderUpdateSuit(root) {
    const store = S();
    const state = store.getState();
    const seed = window.PBL_SEED;
    let activeOption = "Present Status";
    let selectedSuitId = "";

    const sampleChips = state.loanAccounts
      .slice(0, 4)
      .map((a) => `<button type="button" class="sample-ac-chip" data-sample-ac="${esc(a.acNo)}">${esc(a.acNo)}</button>`)
      .join("");

    root.innerHTML = `
      <div class="surface-card">
        <div class="row g-3 align-items-start">
          <div class="col-md-6">
            <label class="pbl-form-label">Loan A/C</label>
            <div class="loan-ac-group">
              <input type="text" id="up-ac-1" maxlength="6" class="form-control form-control-sm-pbl loan-part" placeholder="3555">
              <span class="loan-ac-dash">-</span>
              <input type="text" id="up-ac-2" maxlength="4" class="form-control form-control-sm-pbl loan-part" placeholder="101">
              <span class="loan-ac-dash">-</span>
              <input type="text" id="up-ac-3" maxlength="8" class="form-control form-control-sm-pbl loan-part" placeholder="182719">
            </div>
            <div class="sample-ac-chips">
              <span class="text-muted" style="font-size:0.7rem;">Quick select:</span>
              ${sampleChips}
            </div>
          </div>

          <div class="col-md-6">
            <label class="pbl-form-label" for="up-suit-select">Suit/Case Name <span class="req-star">*</span></label>
            <select id="up-suit-select" class="form-select form-select-sm-pbl">
              <option value="">--Please Enter a Loan A/C first--</option>
            </select>
          </div>
        </div>

        <div class="row g-3 mt-2 align-items-start">
          <div class="col-lg-5">
            <div class="section-heading-green mb-2">Involved Accounts</div>
            <div class="table-responsive">
              <table class="pbl-table pbl-table-sage">
                <thead>
                  <tr>
                    <th>A/C No.</th>
                    <th>A/C Title</th>
                    <th>Outstanding</th>
                    <th>C/L Status</th>
                    <th>A/C Status</th>
                  </tr>
                </thead>
                <tbody id="up-involved-ac-body"></tbody>
              </table>
            </div>
          </div>

          <div class="col-lg-7">
            <div class="pbl-form-label mb-2">Please select an option</div>
            <div class="d-flex flex-wrap gap-3">
              ${["Present Status", "Legal Cost", "Disposal", "Recovery", "Certificate"]
                .map((opt, idx) => `
                  <div class="form-check">
                    <input class="form-check-input" type="radio" name="up-param-opt" id="up-opt-${idx}" value="${esc(opt)}" ${opt === "Present Status" ? "checked" : ""}>
                    <label class="form-check-label" style="font-size:0.8rem;" for="up-opt-${idx}">${esc(opt)}</label>
                  </div>
                `)
                .join("")}
            </div>
          </div>
        </div>

        <div class="param-subcard" id="up-param-subcard"></div>

        <div id="up-history-mount"></div>
      </div>
    `;

    const ac1 = root.querySelector("#up-ac-1");
    const ac2 = root.querySelector("#up-ac-2");
    const ac3 = root.querySelector("#up-ac-3");
    const suitSelect = root.querySelector("#up-suit-select");
    const acBody = root.querySelector("#up-involved-ac-body");
    const subcard = root.querySelector("#up-param-subcard");

    function renderInvolvedAccount(acNo) {
      const acc = store.findLoanAccount(acNo);
      if (!acc) {
        acBody.innerHTML = "";
        return;
      }
      acBody.innerHTML = `
        <tr>
          <td>${esc(acc.acNo)}</td>
          <td>${esc(acc.title)}</td>
          <td class="text-end">${esc(store.formatMoney(acc.outstanding))}</td>
          <td>${esc(acc.clStatus)}</td>
          <td>${esc(acc.acStatus)}</td>
        </tr>
      `;
    }

    function renderSubcardForm() {
      if (activeOption === "Present Status") {
        subcard.innerHTML = `
          <form id="up-subcard-form">
            <div class="row mb-2 align-items-center">
              <label class="col-sm-4 col-form-label col-form-label-sm text-sm-end" for="ps-next-date">Next Date:</label>
              <div class="col-sm-8"><input type="date" id="ps-next-date" class="form-control form-control-sm-pbl" required></div>
            </div>
            <div class="row mb-2 align-items-center">
              <label class="col-sm-4 col-form-label col-form-label-sm text-sm-end" for="ps-for">For:</label>
              <div class="col-sm-8">
                <select id="ps-for" class="form-select form-select-sm-pbl" required>
                  <option value="">--Choose Next Date For--</option>
                  ${seed.positions.map((p) => `<option value="${esc(p)}">${esc(p)}</option>`).join("")}
                </select>
              </div>
            </div>
            <div class="row mb-3 align-items-start">
              <label class="col-sm-4 col-form-label col-form-label-sm text-sm-end" for="ps-remarks">Remarks/Step:</label>
              <div class="col-sm-8"><textarea id="ps-remarks" rows="2" class="form-control form-control-sm-pbl"></textarea></div>
            </div>
            <div class="text-center"><button type="submit" class="btn btn-param-save">Save</button></div>
          </form>`;
      } else if (activeOption === "Legal Cost") {
        subcard.innerHTML = `
          <form id="up-subcard-form">
            <div class="row mb-2 align-items-center">
              <label class="col-sm-4 col-form-label col-form-label-sm text-sm-end" for="lc-date">Date:</label>
              <div class="col-sm-8"><input type="date" id="lc-date" class="form-control form-control-sm-pbl" required></div>
            </div>
            <div class="row mb-2 align-items-center">
              <label class="col-sm-4 col-form-label col-form-label-sm text-sm-end" for="lc-head">Cost Head:</label>
              <div class="col-sm-8">
                <select id="lc-head" class="form-select form-select-sm-pbl" required>
                  <option value="">--Choose Cost Head--</option>
                  <option value="Court Fee">Court Fee</option>
                  <option value="Panel Lawyer Fee">Panel Lawyer Fee</option>
                  <option value="Auction / Newspaper Publication">Auction / Newspaper Publication</option>
                  <option value="Misc / Commission Expense">Misc / Commission Expense</option>
                </select>
              </div>
            </div>
            <div class="row mb-2 align-items-center">
              <label class="col-sm-4 col-form-label col-form-label-sm text-sm-end" for="lc-amount">Amount (BDT):</label>
              <div class="col-sm-8"><input type="number" step="0.01" id="lc-amount" class="form-control form-control-sm-pbl" required></div>
            </div>
            <div class="row mb-3 align-items-start">
              <label class="col-sm-4 col-form-label col-form-label-sm text-sm-end" for="lc-remarks">Voucher / Remarks:</label>
              <div class="col-sm-8"><textarea id="lc-remarks" rows="2" class="form-control form-control-sm-pbl"></textarea></div>
            </div>
            <div class="text-center"><button type="submit" class="btn btn-param-save">Save</button></div>
          </form>`;
      } else if (activeOption === "Disposal") {
        subcard.innerHTML = `
          <form id="up-subcard-form">
            <div class="row mb-2 align-items-center">
              <label class="col-sm-4 col-form-label col-form-label-sm text-sm-end" for="dp-date">Disposal Date:</label>
              <div class="col-sm-8"><input type="date" id="dp-date" class="form-control form-control-sm-pbl" required></div>
            </div>
            <div class="row mb-2 align-items-center">
              <label class="col-sm-4 col-form-label col-form-label-sm text-sm-end" for="dp-mode">Disposal Mode:</label>
              <div class="col-sm-8">
                <select id="dp-mode" class="form-select form-select-sm-pbl" required>
                  <option value="">--Choose Disposal Mode--</option>
                  <option value="Decreed in Bank's Favour">Decreed in Bank's Favour</option>
                  <option value="Compromise Settlement (Solenama)">Compromise Settlement (Solenama)</option>
                  <option value="Dismissed / Withdrawn">Dismissed / Withdrawn</option>
                </select>
              </div>
            </div>
            <div class="row mb-3 align-items-start">
              <label class="col-sm-4 col-form-label col-form-label-sm text-sm-end" for="dp-remarks">Order Remarks:</label>
              <div class="col-sm-8"><textarea id="dp-remarks" rows="2" class="form-control form-control-sm-pbl"></textarea></div>
            </div>
            <div class="text-center"><button type="submit" class="btn btn-param-save">Save</button></div>
          </form>`;
      } else if (activeOption === "Recovery") {
        subcard.innerHTML = `
          <form id="up-subcard-form">
            <div class="row mb-2 align-items-center">
              <label class="col-sm-4 col-form-label col-form-label-sm text-sm-end" for="rc-date">Recovery Date:</label>
              <div class="col-sm-8"><input type="date" id="rc-date" class="form-control form-control-sm-pbl" required></div>
            </div>
            <div class="row mb-2 align-items-center">
              <label class="col-sm-4 col-form-label col-form-label-sm text-sm-end" for="rc-mode">Recovery Mode:</label>
              <div class="col-sm-8">
                <select id="rc-mode" class="form-select form-select-sm-pbl" required>
                  <option value="">--Choose Mode--</option>
                  <option value="Cash Deposit">Cash Deposit</option>
                  <option value="Auction Proceeds (Sec 33)">Auction Proceeds (Sec 33)</option>
                  <option value="Pay Order / Cheque">Pay Order / Cheque</option>
                </select>
              </div>
            </div>
            <div class="row mb-2 align-items-center">
              <label class="col-sm-4 col-form-label col-form-label-sm text-sm-end" for="rc-amount">Recovered Amount:</label>
              <div class="col-sm-8"><input type="number" step="0.01" id="rc-amount" class="form-control form-control-sm-pbl" required></div>
            </div>
            <div class="row mb-3 align-items-start">
              <label class="col-sm-4 col-form-label col-form-label-sm text-sm-end" for="rc-remarks">Remarks:</label>
              <div class="col-sm-8"><textarea id="rc-remarks" rows="2" class="form-control form-control-sm-pbl"></textarea></div>
            </div>
            <div class="text-center"><button type="submit" class="btn btn-param-save">Save</button></div>
          </form>`;
      } else {
        subcard.innerHTML = `
          <form id="up-subcard-form">
            <div class="row mb-2 align-items-center">
              <label class="col-sm-4 col-form-label col-form-label-sm text-sm-end" for="ct-date">Certificate Date:</label>
              <div class="col-sm-8"><input type="date" id="ct-date" class="form-control form-control-sm-pbl" required></div>
            </div>
            <div class="row mb-2 align-items-center">
              <label class="col-sm-4 col-form-label col-form-label-sm text-sm-end" for="ct-no">Certificate No.:</label>
              <div class="col-sm-8"><input type="text" id="ct-no" class="form-control form-control-sm-pbl" required></div>
            </div>
            <div class="row mb-3 align-items-start">
              <label class="col-sm-4 col-form-label col-form-label-sm text-sm-end" for="ct-remarks">Authority / Remarks:</label>
              <div class="col-sm-8"><textarea id="ct-remarks" rows="2" class="form-control form-control-sm-pbl"></textarea></div>
            </div>
            <div class="text-center"><button type="submit" class="btn btn-param-save">Save</button></div>
          </form>`;
      }

      subcard.querySelector("#up-subcard-form").addEventListener("submit", handleParamSave);
    }

    function getHistoryRows() {
      const suit = state.suits.find((s) => s.id === selectedSuitId);
      if (!suit) return [];
      let list = [];
      if (activeOption === "Present Status") {
        list = (suit.history || []).map((h, i) => ({ idx: i, suitName: suit.caseNo, date: h.date, forText: h.forStage, remarks: h.remarks }));
      } else if (activeOption === "Legal Cost") {
        list = (suit.costs || []).map((c, i) => ({ idx: i, suitName: suit.caseNo, date: c.date, forText: `${c.head} (${store.formatMoney(c.amount)})`, remarks: c.remarks }));
      } else if (activeOption === "Disposal") {
        list = (suit.disposals || []).map((d, i) => ({ idx: i, suitName: suit.caseNo, date: d.date, forText: d.mode, remarks: d.remarks }));
      } else if (activeOption === "Recovery") {
        list = (suit.recoveries || []).map((r, i) => ({ idx: i, suitName: suit.caseNo, date: r.date, forText: `${r.mode} (${store.formatMoney(r.amount)})`, remarks: r.remarks }));
      } else {
        list = (suit.certificates || []).map((c, i) => ({ idx: i, suitName: suit.caseNo, date: c.date, forText: `Cert #${c.certNo}`, remarks: c.remarks }));
      }
      return list;
    }

    function renderHistoryTable() {
      const rows = getHistoryRows();
      window.PBL_EXPORT.mountTable({
        container: root.querySelector("#up-history-mount"),
        bannerTitle: "",
        tableClass: "pbl-table-grid",
        columns: [
          { key: "__index", label: "SL." },
          { key: "suitName", label: "Suit/Case Name" },
          { key: "date", label: "Date" },
          { key: "forText", label: "For" },
          { key: "remarks", label: "Remarks" },
          {
            key: "delete",
            label: "Delete",
            exportable: false,
            renderHtml: (r) =>
              `<button type="button" class="icon-action-btn" data-action="del-param" data-id="${r.idx}" aria-label="Delete entry">${window.PBL_SVG.actionIcons.trash}</button>`
          }
        ],
        rows,
        pageSize: 10,
        exportFilename: "pubali_suit_parameter_history",
        onRowAction: (action, idxStr) => {
          if (action !== "del-param") return;
          const suit = state.suits.find((s) => s.id === selectedSuitId);
          if (!suit) return;
          const idx = Number(idxStr);
          if (activeOption === "Present Status") suit.history.splice(idx, 1);
          else if (activeOption === "Legal Cost") suit.costs.splice(idx, 1);
          else if (activeOption === "Disposal") suit.disposals.splice(idx, 1);
          else if (activeOption === "Recovery") suit.recoveries.splice(idx, 1);
          else suit.certificates.splice(idx, 1);
          store.saveState();
          renderHistoryTable();
          window.PBL_APP.showToast("Parameter entry deleted.", "success");
        }
      });
    }

    function handleParamSave(e) {
      e.preventDefault();
      const suit = state.suits.find((s) => s.id === selectedSuitId);
      if (!suit) {
        window.PBL_APP.showToast("Please select a Loan A/C and Suit/Case Name first.", "warning");
        return;
      }

      if (activeOption === "Present Status") {
        const dt = store.isoToDmy(root.querySelector("#ps-next-date").value);
        const stage = root.querySelector("#ps-for").value;
        const remarks = root.querySelector("#ps-remarks").value.trim();
        if (!dt || !stage) {
          window.PBL_APP.showToast("Next Date and For stage are required.", "danger");
          return;
        }
        suit.nextDate = dt;
        suit.presentPosition = stage;
        suit.history = suit.history || [];
        suit.history.unshift({ date: dt, forStage: stage, remarks });
      } else if (activeOption === "Legal Cost") {
        const dt = store.isoToDmy(root.querySelector("#lc-date").value);
        const head = root.querySelector("#lc-head").value;
        const amount = Number(root.querySelector("#lc-amount").value) || 0;
        const remarks = root.querySelector("#lc-remarks").value.trim();
        if (!dt || !head || amount <= 0) {
          window.PBL_APP.showToast("Date, Cost Head, and positive Amount are required.", "danger");
          return;
        }
        suit.costs = suit.costs || [];
        suit.costs.unshift({ date: dt, head, amount, remarks });
      } else if (activeOption === "Disposal") {
        const dt = store.isoToDmy(root.querySelector("#dp-date").value);
        const mode = root.querySelector("#dp-mode").value;
        const remarks = root.querySelector("#dp-remarks").value.trim();
        if (!dt || !mode) {
          window.PBL_APP.showToast("Disposal Date and Mode are required.", "danger");
          return;
        }
        suit.presentPosition = mode;
        suit.disposals = suit.disposals || [];
        suit.disposals.unshift({ date: dt, mode, remarks });
      } else if (activeOption === "Recovery") {
        const dt = store.isoToDmy(root.querySelector("#rc-date").value);
        const mode = root.querySelector("#rc-mode").value;
        const amount = Number(root.querySelector("#rc-amount").value) || 0;
        const remarks = root.querySelector("#rc-remarks").value.trim();
        if (!dt || !mode || amount <= 0) {
          window.PBL_APP.showToast("Recovery Date, Mode, and Amount are required.", "danger");
          return;
        }
        suit.recoveries = suit.recoveries || [];
        suit.recoveries.unshift({ date: dt, mode, amount, remarks });
      } else {
        const dt = store.isoToDmy(root.querySelector("#ct-date").value);
        const certNo = root.querySelector("#ct-no").value.trim();
        const remarks = root.querySelector("#ct-remarks").value.trim();
        if (!dt || !certNo) {
          window.PBL_APP.showToast("Certificate Date and Certificate No. are required.", "danger");
          return;
        }
        suit.certificates = suit.certificates || [];
        suit.certificates.unshift({ date: dt, certNo, remarks });
      }

      store.saveState();
      renderSubcardForm();
      renderHistoryTable();
      window.PBL_APP.showToast(`${activeOption} saved for ${suit.caseNo}.`, "success");
    }

    function onLoanAcLookup(fullAc) {
      renderInvolvedAccount(fullAc);
      const suits = store.findSuitsByLoanAc(fullAc);
      if (!suits.length) {
        suitSelect.innerHTML = `<option value="">--No Suit found for this Loan A/C--</option>`;
        selectedSuitId = "";
        renderHistoryTable();
        return;
      }
      suitSelect.innerHTML = suits
        .map((s) => `<option value="${esc(s.id)}">${esc(s.caseNo)} (${esc(s.branch)})</option>`)
        .join("");
      selectedSuitId = suits[0].id;
      renderHistoryTable();
    }

    store.wireLoanAcInputs(ac1, ac2, ac3, onLoanAcLookup);
    suitSelect.addEventListener("change", function () {
      selectedSuitId = this.value;
      renderHistoryTable();
    });

    root.querySelectorAll("[data-sample-ac]").forEach((chip) => {
      chip.addEventListener("click", function () {
        const parts = this.dataset.sampleAc.split("-");
        ac1.value = parts[0] || "";
        ac2.value = parts[1] || "";
        ac3.value = parts[2] || "";
        onLoanAcLookup(this.dataset.sampleAc);
      });
    });

    root.querySelectorAll('input[name="up-param-opt"]').forEach((radio) => {
      radio.addEventListener("change", function () {
        activeOption = this.value;
        renderSubcardForm();
        renderHistoryTable();
      });
    });

    renderSubcardForm();
    renderHistoryTable();
  }

  /* ==================== 8. SUIT LAWYER UPDATE ==================== */
  function renderLawyerUpdate(root) {
    const store = S();
    const state = store.getState();
    const seed = window.PBL_SEED;
    let activeTab = "Insert"; // Insert | Release | Delete
    let selectedSuitId = "";
    let workingOfficerIds = new Set();
    let workingLawyerIds = new Set();

    const sampleChips = state.loanAccounts
      .slice(0, 4)
      .map((a) => `<button type="button" class="sample-ac-chip" data-sample-ac="${esc(a.acNo)}">${esc(a.acNo)}</button>`)
      .join("");

    root.innerHTML = `
      <div class="surface-card">
        <div class="btn-group mb-3" role="group" aria-label="Lawyer Update Mode">
          <button type="button" class="btn btn-sm px-3 btn-danger" data-lu-tab="Insert">Insert</button>
          <button type="button" class="btn btn-sm px-3 btn-primary" data-lu-tab="Release">Release</button>
          <button type="button" class="btn btn-sm px-3 btn-primary" data-lu-tab="Delete">Delete</button>
        </div>

        <h3 class="mb-3" id="lu-mode-heading" style="font-size:1.15rem;font-weight:700;color:#1f2937;">Add more Law officer/Panel Lawyer</h3>

        <div class="row g-3 mb-3">
          <div class="col-md-6">
            <label class="pbl-form-label">Loan A/C</label>
            <div class="loan-ac-group">
              <input type="text" id="lu-ac-1" maxlength="6" class="form-control form-control-sm-pbl loan-part" placeholder="3555">
              <span class="loan-ac-dash">-</span>
              <input type="text" id="lu-ac-2" maxlength="4" class="form-control form-control-sm-pbl loan-part" placeholder="101">
              <span class="loan-ac-dash">-</span>
              <input type="text" id="lu-ac-3" maxlength="8" class="form-control form-control-sm-pbl loan-part" placeholder="182719">
            </div>
            <div class="sample-ac-chips">
              <span class="text-muted" style="font-size:0.7rem;">Quick select:</span>
              ${sampleChips}
            </div>
          </div>

          <div class="col-md-6">
            <label class="pbl-form-label" for="lu-suit-select">Suit/Case Name <span class="req-star">*</span></label>
            <select id="lu-suit-select" class="form-select form-select-sm-pbl">
              <option value="">--Please Enter a Loan A/C first--</option>
            </select>
          </div>
        </div>

        <!-- Law Officer Information -->
        <div class="inner-subcard">
          <h4 class="section-heading-center">Law Officer Information:</h4>
          <div class="row g-3">
            <div class="col-md-6">
              <div class="dual-list-panel">
                <div class="d-flex justify-content-between align-items-center mb-2 gap-2 flex-wrap">
                  <span class="dual-list-title mb-0">Zone/Corp. Law Officer List</span>
                  <label class="dt-search-wrap mb-0">
                    <span>Search:</span>
                    <input type="search" id="lu-lo-avail-search" class="dt-search-input" style="width:130px;">
                  </label>
                </div>
                <div class="dual-list-scroll">
                  <table class="dual-list-table">
                    <thead><tr><th>Name (EMP ID)</th><th class="text-center" style="width:70px;">Action</th></tr></thead>
                    <tbody id="lu-lo-avail-body"></tbody>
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
                    <input type="search" id="lu-lo-inv-search" class="dt-search-input" style="width:130px;">
                  </label>
                </div>
                <div class="dual-list-scroll">
                  <table class="dual-list-table">
                    <thead><tr><th>Name (EMP ID)</th><th class="text-center" style="width:70px;">Action</th></tr></thead>
                    <tbody id="lu-lo-inv-body"></tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Panel Lawyer Information -->
        <div class="inner-subcard">
          <h4 class="section-heading-center">Panel Lawyer Information:</h4>
          <div class="row mb-3">
            <div class="col-md-6">
              <label class="pbl-form-label" for="lu-district">District</label>
              <select id="lu-district" class="form-select form-select-sm-pbl">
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
                    <input type="search" id="lu-pl-avail-search" class="dt-search-input" style="width:130px;">
                  </label>
                </div>
                <div class="dual-list-scroll">
                  <table class="dual-list-table">
                    <thead><tr><th>Name (MEM. ID)</th><th>District</th><th class="text-center" style="width:70px;">Action</th></tr></thead>
                    <tbody id="lu-pl-avail-body"></tbody>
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
                    <input type="search" id="lu-pl-inv-search" class="dt-search-input" style="width:130px;">
                  </label>
                </div>
                <div class="dual-list-scroll">
                  <table class="dual-list-table">
                    <thead><tr><th>Name (MEM. ID)</th><th>District</th><th class="text-center" style="width:70px;">Action</th></tr></thead>
                    <tbody id="lu-pl-inv-body"></tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <div class="form-check mt-3">
            <input class="form-check-input" type="checkbox" id="lu-add-panel-check">
            <label class="form-check-label fw-semibold" style="font-size:0.8rem;" for="lu-add-panel-check">
              Additional Panel Lawyer (if applicable)
            </label>
          </div>
        </div>

        <div class="d-flex justify-content-end gap-2 mt-3">
          <button type="button" id="lu-cancel-btn" class="btn btn-danger btn-sm px-5">Cancel</button>
          <button type="button" id="lu-update-btn" class="btn btn-pbl-green btn-sm px-5">Update</button>
        </div>
      </div>
    `;

    const ac1 = root.querySelector("#lu-ac-1");
    const ac2 = root.querySelector("#lu-ac-2");
    const ac3 = root.querySelector("#lu-ac-3");
    const suitSelect = root.querySelector("#lu-suit-select");
    const loAvailSearch = root.querySelector("#lu-lo-avail-search");
    const loInvSearch = root.querySelector("#lu-lo-inv-search");
    const plDistrict = root.querySelector("#lu-district");
    const plAvailSearch = root.querySelector("#lu-pl-avail-search");
    const plInvSearch = root.querySelector("#lu-pl-inv-search");

    function renderDualLists() {
      const qLoA = loAvailSearch.value.trim().toLowerCase();
      const qLoI = loInvSearch.value.trim().toLowerCase();
      const availLo = state.lawOfficers.filter((o) => !workingOfficerIds.has(o.empId) && (`${o.name} ${o.empId}`).toLowerCase().includes(qLoA));
      const invLo = state.lawOfficers.filter((o) => workingOfficerIds.has(o.empId) && (`${o.name} ${o.empId}`).toLowerCase().includes(qLoI));

      const loAvailBody = root.querySelector("#lu-lo-avail-body");
      loAvailBody.innerHTML = availLo.length
        ? availLo.map((o) => `
            <tr>
              <td><div>${esc(o.name)}</div><div class="text-muted">(${esc(o.empId)})</div></td>
              <td class="text-center">
                ${activeTab === "Insert" ? `<button type="button" class="transfer-arrow-btn" data-lu-add-lo="${esc(o.empId)}" aria-label="Add ${esc(o.name)}">&rarr;</button>` : `<span class="text-muted">—</span>`}
              </td>
            </tr>
          `).join("")
        : `<tr><td colspan="2" class="text-center text-muted">No data available in table</td></tr>`;

      const loInvBody = root.querySelector("#lu-lo-inv-body");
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

      // Panel Lawyers
      const dist = plDistrict.value;
      const qPlA = plAvailSearch.value.trim().toLowerCase();
      const qPlI = plInvSearch.value.trim().toLowerCase();
      const availPl = dist
        ? state.panelLawyers.filter((l) => !workingLawyerIds.has(l.memId) && l.district === dist && (`${l.name} ${l.memId}`).toLowerCase().includes(qPlA))
        : [];
      const invPl = state.panelLawyers.filter((l) => workingLawyerIds.has(l.memId) && (`${l.name} ${l.memId} ${l.district}`).toLowerCase().includes(qPlI));

      const plAvailBody = root.querySelector("#lu-pl-avail-body");
      plAvailBody.innerHTML = availPl.length
        ? availPl.map((l) => `
            <tr>
              <td><div>${esc(l.name)}</div><div class="text-muted">(${esc(l.memId)})</div></td>
              <td>${esc(l.district)}</td>
              <td class="text-center">
                ${activeTab === "Insert" ? `<button type="button" class="transfer-arrow-btn" data-lu-add-pl="${esc(l.memId)}" aria-label="Add ${esc(l.name)}">&rarr;</button>` : `<span class="text-muted">—</span>`}
              </td>
            </tr>
          `).join("")
        : `<tr><td colspan="3" class="text-center text-muted">No data available in table</td></tr>`;

      const plInvBody = root.querySelector("#lu-pl-inv-body");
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

    root.querySelectorAll("[data-lu-tab]").forEach((btn) => {
      btn.addEventListener("click", function () {
        activeTab = this.dataset.luTab;
        root.querySelectorAll("[data-lu-tab]").forEach((b) => {
          b.classList.toggle("btn-danger", b.dataset.luTab === activeTab);
          b.classList.toggle("btn-primary", b.dataset.luTab !== activeTab);
        });
        const headings = {
          Insert: "Add more Law officer/Panel Lawyer",
          Release: "Release Involved Law officer/Panel Lawyer",
          Delete: "Delete Law officer/Panel Lawyer Assignment"
        };
        root.querySelector("#lu-mode-heading").textContent = headings[activeTab];
        renderDualLists();
      });
    });

    store.wireLoanAcInputs(ac1, ac2, ac3, onLoanAcLookup);
    suitSelect.addEventListener("change", function () {
      loadSuitSelection(this.value);
    });

    root.querySelectorAll("[data-sample-ac]").forEach((chip) => {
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

    root.querySelector("#lu-cancel-btn").addEventListener("click", () => {
      loadSuitSelection(selectedSuitId);
      window.PBL_APP.showToast("Changes discarded.", "info");
    });

    root.querySelector("#lu-update-btn").addEventListener("click", () => {
      const suit = state.suits.find((s) => s.id === selectedSuitId);
      if (!suit) {
        window.PBL_APP.showToast("Please select a Loan A/C and Suit/Case Name first.", "warning");
        return;
      }
      suit.lawOfficerIds = Array.from(workingOfficerIds);
      suit.panelLawyerIds = Array.from(workingLawyerIds);
      store.saveState();
      window.PBL_APP.showToast(`Lawyers updated (${activeTab} mode) for ${suit.caseNo}.`, "success");
    });

    renderDualLists();
  }

  return {
    renderCirculars,
    renderLawOfficers,
    renderPanelLawyers,
    renderOpinions,
    renderUpdateSuit,
    renderLawyerUpdate
  };
})();
