(function () {
  document.addEventListener("DOMContentLoaded", function () {
    const store = window.PBL_STORE;
    const esc = store.escapeHtml;
    const state = store.getState();

    const actCount = state.necessaryLaws.reduce((sum, g) => sum + ((g.acts || []).length), 0);
    document.getElementById("cir-summary-pills").innerHTML = `
      <span class="cir-stat-pill">${state.circulars.length} Circulars</span>
      <span class="cir-stat-pill">${actCount} Statutory Acts</span>
      <span class="cir-stat-pill">${state.lawsPdf.length} PDF Files</span>
    `;

    window.PBL_EXPORT.mountTable({
      container: document.getElementById("cir-left-mount"),
      bannerTitle: "List of Circulars",
      tableClass: "pbl-table-accent",
      showExports: false,
      pageSize: 6,
      searchPlaceholder: "Search circular title or ref...",
      columns: [
        { key: "sl", label: "SL", width: "56px" },
        {
          key: "title",
          label: "Circular Title & Reference",
          renderHtml: (r) => `
            <div class="fw-semibold text-dark">${esc(r.title)}</div>
            <div class="small text-muted">${esc(r.ref || "")}</div>
          `,
          exportText: (r) => `${r.title} (${r.ref || ""})`
        },
        {
          key: "date",
          label: "Date",
          width: "110px",
          renderHtml: (r) => `<span class="text-nowrap font-mono-num small">${esc(r.date)}</span>`
        },
        {
          key: "action",
          label: "Action",
          width: "90px",
          exportable: false,
          renderHtml: (r) =>
            `<div class="text-center"><button type="button" class="icon-action-btn" data-action="dl-circular" data-id="${esc(r.sl)}" title="View / Download Circular" aria-label="Download ${esc(r.title)}">${window.PBL_SVG.actionIcons.download}</button></div>`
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
      container: document.getElementById("cir-right-mount"),
      bannerTitle: "List of Necessary Laws",
      tableClass: "pbl-table-accent",
      showExports: false,
      pageSize: 5,
      searchPlaceholder: "Filter laws...",
      columns: [
        { key: "sl", label: "SL", width: "56px" },
        {
          key: "title",
          label: "Title of the Law",
          renderHtml: (r) => `<div class="fw-semibold text-dark">${esc(r.title)}</div>`
        },
        {
          key: "action",
          label: "Action",
          width: "110px",
          exportable: false,
          renderHtml: (r) =>
            `<div class="text-center"><button type="button" class="go-badge-btn" data-action="open-laws" data-id="${esc(r.sl)}">View &rarr;</button></div>`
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

    window.PBL_EXPORT.mountTable({
      container: document.getElementById("cir-mid-mount"),
      bannerTitle: "List of Laws (PDF)",
      tableClass: "",
      showExports: false,
      pageSize: 5,
      searchPlaceholder: "Filter PDFs...",
      columns: [
        { key: "sl", label: "SL", width: "56px" },
        { key: "title", label: "Law Title" },
        { key: "action", label: "Action", width: "80px", exportable: false }
      ],
      rows: state.lawsPdf,
      emptyMessage: "No PDF law documents uploaded yet"
    });
  });
})();
