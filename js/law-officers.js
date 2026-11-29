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

    desEl.innerHTML = `<option value="">--Choose a Designation--</option>` +
      seed.designations.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join("");
    typeEl.innerHTML = `<option value="">--Choose Type of Posting Place--</option>` +
      seed.postingTypes.map((p) => `<option value="${esc(p)}">${esc(p)}</option>`).join("");
    placeEl.innerHTML = `<option value="">--Choose Posting Place--</option>` +
      seed.postingPlaces.map((p) => `<option value="${esc(p)}">${esc(p)}</option>`).join("");

    function resetForm() {
      editingId = null;
      document.getElementById("lo-form").reset();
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
        container: document.getElementById("lo-grid-mount"),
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
