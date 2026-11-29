(function () {
  document.addEventListener("DOMContentLoaded", function () {
    const store = window.PBL_STORE;
    const esc = store.escapeHtml;
    const state = store.getState();
    const seed = window.PBL_SEED;

    let editingId = null;

    const empIdEl = document.getElementById("lo-emp-id");
    const nameEl = document.getElementById("lo-name");
    const desEl = document.getElementById("lo-designation");
    const contactEl = document.getElementById("lo-contact");
    const typeEl = document.getElementById("lo-posting-type");
    const placeEl = document.getElementById("lo-posting-place");
    const ipEl = document.getElementById("lo-ip");
    const saveBtn = document.getElementById("lo-save-btn");
    const formTitleEl = document.getElementById("lo-form-title");
    const editingBadgeEl = document.getElementById("lo-editing-badge");

    desEl.innerHTML = `<option value="">--Choose a Designation--</option>` +
      seed.designations.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join("");
    typeEl.innerHTML = `<option value="">--Choose Type of Posting Place--</option>` +
      seed.postingTypes.map((p) => `<option value="${esc(p)}">${esc(p)}</option>`).join("");
    placeEl.innerHTML = `<option value="">--Choose Posting Place--</option>` +
      seed.postingPlaces.map((p) => `<option value="${esc(p)}">${esc(p)}</option>`).join("");

    [empIdEl, nameEl, desEl, contactEl, typeEl, placeEl].forEach((el) => {
      el.addEventListener("input", () => el.classList.remove("is-invalid"));
      el.addEventListener("change", () => el.classList.remove("is-invalid"));
    });

    function resetForm() {
      editingId = null;
      document.getElementById("lo-form").reset();
      [empIdEl, nameEl, desEl, contactEl, typeEl, placeEl].forEach((el) => el.classList.remove("is-invalid"));
      saveBtn.textContent = "Save Officer";
      formTitleEl.textContent = "Add Law Officer";
      editingBadgeEl.classList.add("d-none");
    }

    function renderGrid() {
      const columns = [
        { key: "__index", label: "#" },
        {
          key: "empId",
          label: "Employee ID",
          renderHtml: (r) => `<span class="badge bg-white text-dark border font-mono-num">${esc(r.empId)}</span>`
        },
        {
          key: "name",
          label: "Employee Name",
          renderHtml: (r) => `<span class="fw-semibold text-dark">${esc(r.name)}</span>`
        },
        {
          key: "contact",
          label: "Contact No",
          renderHtml: (r) => `<span class="font-mono-num small text-nowrap">${esc(r.contact)}</span>`
        },
        { key: "designation", label: "Designation" },
        { key: "postingPlace", label: "Posting Place" },
        {
          key: "dealingCaseCount",
          label: "Cases",
          renderHtml: (r) => `<div class="text-end"><span class="officer-count-pill ${r.dealingCaseCount > 0 ? "has-cases" : ""}">${esc(r.dealingCaseCount)}</span></div>`
        },
        {
          key: "ipNo",
          label: "IP No",
          renderHtml: (r) => `<span class="font-mono-num small">${esc(r.ipNo || "—")}</span>`
        },
        {
          key: "action",
          label: "Action",
          exportable: false,
          renderHtml: (r) => `
            <div class="text-nowrap">
              <button type="button" class="icon-action-btn" data-action="edit-lo" data-id="${esc(r.id)}" title="Edit" aria-label="Edit ${esc(r.name)}">${window.PBL_SVG.actionIcons.pencil}</button>
              <button type="button" class="icon-action-btn" data-action="del-lo" data-id="${esc(r.id)}" title="Delete" aria-label="Delete ${esc(r.name)}">${window.PBL_SVG.actionIcons.trash}</button>
            </div>`
        }
      ];

      window.PBL_EXPORT.mountTable({
        container: document.getElementById("lo-grid-mount"),
        bannerTitle: "Law Officers Grid View",
        tableClass: "pbl-table-accent",
        columns,
        rows: state.lawOfficers,
        pageSize: 10,
        exportFilename: "pubali_law_officers",
        searchPlaceholder: "Search officer, ID, place...",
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
            saveBtn.textContent = "Update Officer";
            formTitleEl.textContent = `Edit Law Officer: ${item.name}`;
            editingBadgeEl.classList.remove("d-none");
            window.scrollTo({ top: 0, behavior: "smooth" });
          } else if (action === "del-lo") {
            window.PBL_SHELL.openConfirmModal(`Delete Law Officer "${item.name}"?`, () => {
              state.lawOfficers = state.lawOfficers.filter((o) => o.id !== id);
              store.saveState();
              if (editingId === id) resetForm();
              renderGrid();
              window.PBL_SHELL.showToast("Law Officer removed.", "success");
            });
          }
        }
      });
    }

    document.getElementById("lo-cancel-btn").addEventListener("click", resetForm);

    document.getElementById("lo-form").addEventListener("submit", function (e) {
      e.preventDefault();
      empIdEl.classList.toggle("is-invalid", !empIdEl.value.trim());
      nameEl.classList.toggle("is-invalid", !nameEl.value.trim());
      desEl.classList.toggle("is-invalid", !desEl.value);
      contactEl.classList.toggle("is-invalid", !contactEl.value.trim());
      typeEl.classList.toggle("is-invalid", !typeEl.value);
      placeEl.classList.toggle("is-invalid", !placeEl.value);

      if (!empIdEl.value.trim() || !nameEl.value.trim() || !desEl.value || !contactEl.value.trim() || !typeEl.value || !placeEl.value) {
        window.PBL_SHELL.showToast("Please fill in all required (*) Law Officer fields.", "danger");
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
        window.PBL_SHELL.showToast("Law Officer updated.", "success");
      } else {
        state.lawOfficers.unshift(payload);
        window.PBL_SHELL.showToast("Law Officer added.", "success");
      }

      store.saveState();
      resetForm();
      renderGrid();
    });

    renderGrid();
  });
})();
