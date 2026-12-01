(function () {
  document.addEventListener("DOMContentLoaded", function () {
    const store = window.PBL_STORE;
    const shell = window.PBL_SHELL;
    const exporter = window.PBL_EXPORT;
    const esc = store.escapeHtml;

    let selectedQueue = store.getQueryParam("queue") || "all";

    function renderFilterStrip(info) {
      const strip = document.getElementById("alerts-filter-grid");
      const agedList = info.old5.concat(info.old3);
      const totalAlerts =
        info.overdue.length +
        info.week.length +
        info.eightToThirty.length +
        info.noNext.length +
        agedList.length;

      document.getElementById("alerts-live-meta").textContent = `${info.urgentCount} Urgent Alert${info.urgentCount === 1 ? "" : "s"}`;

      const cards = [
        { key: "all", label: "All Queues", val: totalAlerts, sub: "Combined action items", tone: "" },
        { key: "overdue", label: "Overdue Dates", val: info.overdue.length, sub: "Next hearing passed", tone: "tone-danger" },
        { key: "week", label: "Next 7 Days", val: info.week.length, sub: "Immediate schedule", tone: "tone-amber" },
        { key: "no_next", label: "Missing Next Date", val: info.noNext.length, sub: "Needs calendar date", tone: "tone-amber" },
        { key: "aged", label: "Pending 3+ Years", val: agedList.length, sub: "Long-running suits", tone: "" }
      ];

      strip.innerHTML = cards
        .map(
          (c) => `
            <button type="button" class="alerts-filter-card ${c.tone} ${selectedQueue === c.key ? "is-active" : ""}" data-alerts-filter="${esc(c.key)}">
              <div class="alerts-filter-label">${esc(c.label)}</div>
              <div class="alerts-filter-val">${c.val}</div>
              <div class="alerts-filter-sub">${esc(c.sub)}</div>
            </button>
          `
        )
        .join("");
    }

    function renderQueueRow(suit, rightTop, rightBottom) {
      return `
        <div class="alerts-row">
          <button type="button" class="dash-alert-item" data-alert-view="${esc(suit.id)}">
            <div class="dash-alert-main">
              <div class="dash-alert-title">${esc(suit.caseNo)}</div>
              <div class="dash-alert-sub">${esc(suit.partyName || suit.defendant || "—")} &bull; ${esc(suit.court || "—")} &bull; ${esc(suit.branch || suit.zone || "—")}</div>
            </div>
            <div class="dash-alert-meta">
              <div class="fw-bold small font-mono-num">${esc(rightTop)}</div>
              <div class="text-muted" style="font-size:0.72rem">${esc(rightBottom)}</div>
            </div>
          </button>
          <a href="update-suit.html?suitId=${encodeURIComponent(suit.id)}" class="btn btn-pbl-soft btn-sm alerts-update-link">Update Date</a>
        </div>
      `;
    }

    function renderQueues(info) {
      const mount = document.getElementById("alerts-queues-mount");
      const agedList = info.old5.concat(info.old3);

      const queues = [
        {
          key: "overdue",
          title: "Next Hearing Date Has Passed (Overdue)",
          tone: "chip-red",
          items: info.overdue,
          row: (s) => renderQueueRow(s, store.formatPrettyDate(s.nextDate), store.relativeDaysLabel(store.parseDateToIso(s.nextDate), info.refIso))
        },
        {
          key: "week",
          title: "Hearings in the Next 7 Days",
          tone: "chip-amber",
          items: info.week,
          row: (s) => renderQueueRow(s, store.formatPrettyDate(s.nextDate), store.relativeDaysLabel(store.parseDateToIso(s.nextDate), info.refIso))
        },
        {
          key: "month",
          title: "Hearings in 8–30 Days",
          tone: "chip-teal",
          items: info.eightToThirty,
          row: (s) => renderQueueRow(s, store.formatPrettyDate(s.nextDate), store.relativeDaysLabel(store.parseDateToIso(s.nextDate), info.refIso))
        },
        {
          key: "no_next",
          title: "Active Suits Without a Next Hearing Date",
          tone: "chip-amber",
          items: info.noNext,
          row: (s) => renderQueueRow(s, s.presentPosition || "Stage pending", "Assign next court date")
        },
        {
          key: "aged",
          title: "Suits Pending 3+ Years from Filing Date",
          tone: "chip-amber",
          items: agedList,
          row: (s) => {
            const fl = store.parseDateToIso(s.filingDate);
            const yrs = fl ? (store.diffCalendarDays(info.refIso, fl) / 365.25).toFixed(1) : "—";
            return renderQueueRow(s, `Filed ${store.formatPrettyDate(s.filingDate)}`, `${yrs} years elapsed`);
          }
        }
      ];

      const visible = selectedQueue === "all" ? queues : queues.filter((q) => q.key === selectedQueue);
      mount.innerHTML = visible
        .map(
          (q) => `
            <section class="surface-card mb-0">
              <div class="section-header-bar justify-content-between">
                <h3 class="section-heading">${esc(q.title)}</h3>
                <span class="dash-chip ${q.items.length ? q.tone : ""}">${q.items.length}</span>
              </div>
              ${
                q.items.length
                  ? `<div class="dash-alert-list">${q.items.map(q.row).join("")}</div>`
                  : `<p class="small text-muted mb-0">No suits currently flagged in this queue.</p>`
              }
            </section>
          `
        )
        .join("");
    }

    function renderAll() {
      const info = store.computePortfolioInsights();
      renderFilterStrip(info);
      renderQueues(info);
      shell.updateAlertBadges();
    }

    function exportAlertsCsv() {
      const info = store.computePortfolioInsights();
      const rows = [];
      const pushRows = (category, items, noteFn) => {
        items.forEach((s) => {
          rows.push([
            category,
            s.caseNo || "",
            s.partyName || s.defendant || "",
            s.court || "",
            s.zone || "",
            s.branch || "",
            s.nextDate || "Not set",
            s.presentPosition || "",
            noteFn(s)
          ]);
        });
      };

      pushRows("Overdue Next Hearing", info.overdue, (s) => store.relativeDaysLabel(store.parseDateToIso(s.nextDate), info.refIso));
      pushRows("Next 7 Days", info.week, (s) => store.relativeDaysLabel(store.parseDateToIso(s.nextDate), info.refIso));
      pushRows("Next 8-30 Days", info.eightToThirty, (s) => store.relativeDaysLabel(store.parseDateToIso(s.nextDate), info.refIso));
      pushRows("Missing Next Date", info.noNext, () => "No next date scheduled");
      pushRows("Aged 3+ Years", info.old5.concat(info.old3), (s) => `Filed ${s.filingDate || "N/A"}`);

      exporter.exportCsv(
        ["Queue", "Case No.", "Party Name", "Court", "Zone", "Branch", "Next Date", "Present Position", "Alert Note"],
        rows,
        "pubali_hearing_alerts"
      );
    }

    document.addEventListener("click", (e) => {
      const filterCard = e.target.closest("[data-alerts-filter]");
      if (filterCard) {
        selectedQueue = filterCard.dataset.alertsFilter;
        renderAll();
        return;
      }

      const viewBtn = e.target.closest("[data-alert-view]");
      if (viewBtn) {
        shell.openSuitDetailModal(viewBtn.dataset.alertView, () => {
          renderAll();
        });
      }
    });

    document.getElementById("alerts-export-csv-btn").addEventListener("click", exportAlertsCsv);
    document.getElementById("alerts-print-btn").addEventListener("click", () => window.print());

    renderAll();
  });
})();
