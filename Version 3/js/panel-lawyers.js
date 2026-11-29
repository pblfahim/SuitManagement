(function () {
  document.addEventListener("DOMContentLoaded", function () {
    const store = window.PBL_STORE;
    const esc = store.escapeHtml;
    const state = store.getState();
    const seed = window.PBL_SEED;

    let editingId = null;

    const nameEl = document.getElementById("pl-name");
    const dateEl = document.getElementById("pl-date");
    const distEl = document.getElementById("pl-district");
    const contactEl = document.getElementById("pl-contact");
    const addrEl = document.getElementById("pl-address");
    const saveBtn = document.getElementById("pl-save-btn");
    const formTitleEl = document.getElementById("pl-form-title");
    const editingBadgeEl = document.getElementById("pl-editing-badge");

    distEl.innerHTML = `<option value="">--Choose District--</option>` +
      seed.districts.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join("");

    [nameEl, distEl, contactEl, addrEl].forEach((el) => {
      el.addEventListener("input", () => el.classList.remove("is-invalid"));
      el.addEventListener("change", () => el.classList.remove("is-invalid"));
    });

    function resetForm() {
      editingId = null;
      document.getElementById("pl-form").reset();
      [nameEl, distEl, contactEl, addrEl].forEach((el) => el.classList.remove("is-invalid"));
      saveBtn.textContent = "Save Lawyer";
      formTitleEl.textContent = "Enlist Panel Lawyer";
      editingBadgeEl.classList.add("d-none");
    }

    function renderGrid() {
      const columns = [
        { key: "__index", label: "#" },
        {
          key: "memId",
          label: "Lawyer ID",
          renderHtml: (r) => `<span class="badge bg-white text-dark border font-mono-num">${esc(r.memId)}</span>`
        },
        {
          key: "name",
          label: "Lawyer Name",
          renderHtml: (r) => `
            <div class="fw-semibold text-dark">${esc(r.name)}</div>
            <div class="small text-muted">${esc(r.address || "")}</div>
          `,
          exportText: (r) => r.name
        },
        {
          key: "contact",
          label: "Contact No",
          renderHtml: (r) => `<span class="font-mono-num small text-nowrap">${esc(r.contact || "—")}</span>`
        },
        {
          key: "engagedDate",
          label: "Engaged Date",
          renderHtml: (r) => `<span class="font-mono-num small text-nowrap">${esc(r.engagedDate || "—")}</span>`
        },
        {
          key: "district",
          label: "District",
          renderHtml: (r) => `<span class="badge bg-white text-dark border">${esc(r.district)}</span>`
        },
        {
          key: "dealingCaseCount",
          label: "Cases",
          renderHtml: (r) => `<div class="text-end"><span class="lawyer-metric-pill ${r.dealingCaseCount > 0 ? "is-active" : ""}">${esc(r.dealingCaseCount)}</span></div>`
        },
        {
          key: "opinionCount",
          label: "Opinions",
          renderHtml: (r) => `<div class="text-end"><span class="lawyer-metric-pill ${r.opinionCount > 0 ? "is-active" : ""}">${esc(r.opinionCount)}</span></div>`
        },
        {
          key: "action",
          label: "Action",
          exportable: false,
          renderHtml: (r) => `
            <div class="text-nowrap">
              <button type="button" class="icon-action-btn" data-action="edit-pl" data-id="${esc(r.id)}" title="Edit" aria-label="Edit ${esc(r.name)}">${window.PBL_SVG.actionIcons.pencil}</button>
              <button type="button" class="icon-action-btn" data-action="del-pl" data-id="${esc(r.id)}" title="Delete" aria-label="Delete ${esc(r.name)}">${window.PBL_SVG.actionIcons.trash}</button>
            </div>`
        }
      ];

      window.PBL_EXPORT.mountTable({
        container: document.getElementById("pl-grid-mount"),
        bannerTitle: "Panel Lawyers Grid View",
        tableClass: "pbl-table-accent",
        columns,
        rows: state.panelLawyers,
        pageSize: 10,
        exportFilename: "pubali_panel_lawyers",
        searchPlaceholder: "Search lawyer, ID, district...",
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
            saveBtn.textContent = "Update Lawyer";
            formTitleEl.textContent = `Edit Panel Lawyer: ${item.name}`;
            editingBadgeEl.classList.remove("d-none");
            window.scrollTo({ top: 0, behavior: "smooth" });
          } else if (action === "del-pl") {
            window.PBL_SHELL.openConfirmModal(`Delete Panel Lawyer "${item.name}"?`, () => {
              state.panelLawyers = state.panelLawyers.filter((l) => l.id !== id);
              store.saveState();
              if (editingId === id) resetForm();
              renderGrid();
              window.PBL_SHELL.showToast("Panel Lawyer removed.", "success");
            });
          }
        }
      });
    }

    document.getElementById("pl-cancel-btn").addEventListener("click", resetForm);

    document.getElementById("pl-form").addEventListener("submit", function (e) {
      e.preventDefault();
      nameEl.classList.toggle("is-invalid", !nameEl.value.trim());
      distEl.classList.toggle("is-invalid", !distEl.value);
      contactEl.classList.toggle("is-invalid", !contactEl.value.trim());
      addrEl.classList.toggle("is-invalid", !addrEl.value.trim());

      if (!nameEl.value.trim() || !distEl.value || !contactEl.value.trim() || !addrEl.value.trim()) {
        window.PBL_SHELL.showToast("Please fill in all required (*) Panel Lawyer fields.", "danger");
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
        window.PBL_SHELL.showToast("Panel Lawyer updated.", "success");
      } else {
        state.panelLawyers.unshift(payload);
        window.PBL_SHELL.showToast("Panel Lawyer enlisted.", "success");
      }

      store.saveState();
      resetForm();
      renderGrid();
    });

    renderGrid();
  });
})();
