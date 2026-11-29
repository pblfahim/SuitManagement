(function () {
  document.addEventListener("DOMContentLoaded", function () {
    const store = window.PBL_STORE;
    const esc = store.escapeHtml;
    const state = store.getState();

    window.PBL_EXPORT.mountTable({
      container: document.getElementById("cir-left-mount"),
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
          if (cir) window.PBL_SHELL.openCircularModal(cir);
        }
      }
    });

    window.PBL_EXPORT.mountTable({
      container: document.getElementById("cir-mid-mount"),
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
      container: document.getElementById("cir-right-mount"),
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
          if (item) window.PBL_SHELL.openNecessaryLawsModal(item);
        }
      }
    });
  });
})();
