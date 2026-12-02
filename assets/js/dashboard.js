(function () {
  const DONUT_COLORS = ["#0b6b41", "#2563eb", "#d97706", "#0d9488", "#dc2626", "#64748b"];

  document.addEventListener("DOMContentLoaded", function () {
    const store = window.PBL_STORE;
    const shell = window.PBL_SHELL;
    const exporter = window.PBL_EXPORT;
    const esc = store.escapeHtml;

    let bannerDismissed = false;

    function tallyBy(items, fn) {
      const counts = {};
      items.forEach((item) => {
        const key = fn(item);
        if (key === "" || key === null || key === undefined) return;
        counts[key] = (counts[key] || 0) + 1;
      });
      return Object.keys(counts)
        .map((k) => [k, counts[k]])
        .sort((a, b) => b[1] - a[1]);
    }

    function renderBars(entries) {
      if (!entries.length) {
        return `<p class="small text-muted mb-0">No recorded data yet.</p>`;
      }
      const maxVal = Math.max(...entries.map((e) => e[1]), 1);
      return `<div class="dash-bars">${entries
        .map(([label, val]) => {
          const pct = Math.max(4, Math.round((val / maxVal) * 100));
          return `
            <div class="dash-bar-row">
              <div class="dash-bar-label" title="${esc(label)}">${esc(label)}</div>
              <div class="dash-bar-track" aria-hidden="true"><i style="width:${pct}%"></i></div>
              <div class="dash-bar-val">${val}</div>
            </div>
          `;
        })
        .join("")}</div>`;
    }

    function renderDonut(entries) {
      const total = entries.reduce((sum, e) => sum + e[1], 0);
      if (!total) {
        return `<p class="small text-muted mb-0">No suit records yet.</p>`;
      }
      let acc = 0;
      const circles = entries
        .map((e, i) => {
          const pct = (e[1] / total) * 100;
          const color = DONUT_COLORS[i % DONUT_COLORS.length];
          const circle = `<circle r="15.9155" cx="21" cy="21" fill="none" stroke="${color}" stroke-width="5.6" stroke-dasharray="${pct.toFixed(2)} ${(100 - pct).toFixed(2)}" stroke-dashoffset="${(25 - acc).toFixed(2)}"/>`;
          acc += pct;
          return circle;
        })
        .join("");

      const legend = entries
        .map((e, i) => {
          const color = DONUT_COLORS[i % DONUT_COLORS.length];
          return `
            <div class="dash-legend-item">
              <span class="dash-legend-label"><i class="dash-legend-swatch" style="background:${color}"></i>${esc(e[0])}</span>
              <span class="fw-bold font-mono-num">${e[1]}</span>
            </div>
          `;
        })
        .join("");

      return `
        <div class="dash-donut-wrap">
          <svg class="dash-donut-svg" viewBox="0 0 42 42" role="img" aria-label="Suits distribution donut chart">
            <circle r="15.9155" cx="21" cy="21" fill="none" stroke="rgba(148,163,184,0.18)" stroke-width="5.6"/>
            ${circles}
            <text x="21" y="22.4" text-anchor="middle" font-size="6.8" font-weight="800" fill="currentColor">${total}</text>
          </svg>
          <div class="dash-legend">${legend}</div>
        </div>
      `;
    }

    function buildAutoFindings(info) {
      const suits = info.suits;
      if (!suits.length) return [];
      const lines = [];
      const total = suits.length;
      lines.push(`<strong>${info.open.length} of ${total}</strong> suit files (${Math.round((info.open.length / total) * 100)}%) remain active; <strong>${info.disposed.length}</strong> marked disposed.`);

      if (info.totalClaim > 0) {
        lines.push(`Aggregate suit claim exposure is <strong>BDT ${esc(store.formatMoney(info.totalClaim))}</strong> against <strong>BDT ${esc(store.formatMoney(info.totalSecurity))}</strong> recorded collateral security.`);
      }
      if (info.totalRecovered > 0) {
        const outstanding = Math.max(0, info.totalClaim - info.totalRecovered);
        lines.push(`Recorded recovery stands at <strong>BDT ${esc(store.formatMoney(info.totalRecovered))}</strong> (${info.recoveryRate.toFixed(1)}%), leaving net exposure of <strong>BDT ${esc(store.formatMoney(outstanding))}</strong>.`);
      } else if (info.totalClaim > 0) {
        lines.push(`No monetary recoveries logged in Update Suit yet &mdash; record realizations from <strong>Update Suit/Case &rarr; Recovery</strong> to track recovery rate.`);
      }

      if (info.overdue.length) {
        lines.push(`<strong>${info.overdue.length}</strong> active suit${info.overdue.length === 1 ? " has" : "s have"} a next hearing date that already passed and require confirmation.`);
      }
      if (info.week.length) {
        lines.push(`<strong>${info.week.length}</strong> court hearing${info.week.length === 1 ? "" : "s"} fall within the next 7 days.`);
      }
      if (info.noNext.length) {
        lines.push(`<strong>${info.noNext.length}</strong> active suit${info.noNext.length === 1 ? "" : "s"} have no upcoming next date entered.`);
      }
      if (info.old5.length) {
        lines.push(`<strong>${info.old5.length}</strong> pending suit${info.old5.length === 1 ? " is" : "s are"} over 5 years old from filing date.`);
      }

      const topCourt = tallyBy(suits, (s) => s.court || "Unspecified")[0];
      if (topCourt) {
        lines.push(`Highest case concentration is in <strong>${esc(topCourt[0])}</strong> (${topCourt[1]} files).`);
      }

      const topZone = tallyBy(suits, (s) => s.zone || "Unspecified")[0];
      if (topZone) {
        lines.push(`<strong>${esc(topZone[0])}</strong> accounts for the largest regional volume (${topZone[1]} files).`);
      }

      const topSuit = suits.slice().sort((a, b) => store.getSuitClaim(b) - store.getSuitClaim(a))[0];
      if (topSuit && store.getSuitClaim(topSuit) > 0) {
        lines.push(`Highest single claim exposure: <strong>${esc(topSuit.caseNo)}</strong> at <strong>BDT ${esc(store.formatMoney(store.getSuitClaim(topSuit)))}</strong>.`);
      }
      return lines;
    }

    function renderBanner(info) {
      const mount = document.getElementById("dash-banner-mount");
      const summaryPill = document.getElementById("dash-live-summary-pill");
      if (summaryPill) {
        summaryPill.textContent = `${info.suits.length} Suit File${info.suits.length === 1 ? "" : "s"} Synced`;
      }
      if (!mount) return;
      if (bannerDismissed) {
        mount.innerHTML = "";
        return;
      }
      mount.innerHTML = `
        <div class="dash-banner" role="region" aria-label="Ledger status notice">
          <span>Metrics, alerts, and logs sync live across <a href="suit-list.html" class="fw-bold text-decoration-underline">Suit List</a>, <a href="alerts.html" class="fw-bold text-decoration-underline">Alerts</a>, and <a href="supreme-court.html" class="fw-bold text-decoration-underline">Supreme Court</a>.</span>
          <button type="button" id="dash-dismiss-banner" class="btn-close btn-sm" aria-label="Dismiss banner"></button>
        </div>
      `;
      const dismissBtn = document.getElementById("dash-dismiss-banner");
      if (dismissBtn) {
        dismissBtn.addEventListener("click", () => {
          bannerDismissed = true;
          renderBanner(info);
        });
      }
    }

    function renderInsights(info) {
      const kpiMount = document.getElementById("dash-kpi-grid");
      const bodyMount = document.getElementById("dash-insights-mount");
      const printDateEl = document.getElementById("dash-print-date");
      if (printDateEl) {
        printDateEl.textContent = `Generated on ${store.formatPrettyDate(info.refIso)} • Law Division Portfolio`;
      }

      const rateTone = info.overdue.length > 0 ? "kpi-danger" : "kpi-emerald";
      const rateSub = info.overdue.length > 0
        ? `${info.overdue.length} overdue hearing${info.overdue.length === 1 ? "" : "s"}`
        : "No overdue next dates";

      kpiMount.innerHTML = `
        <a class="dash-kpi-card" href="suit-list.html">
          <div class="dash-kpi-head">
            <span class="dash-kpi-label">Total Cases</span>
            <span class="dash-kpi-badge" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></span>
          </div>
          <div class="dash-kpi-value">${info.suits.length}</div>
          <div class="dash-kpi-sub">Browse all suits &rarr;</div>
        </a>

        <a class="dash-kpi-card kpi-teal" href="suit-list.html?filter=approved">
          <div class="dash-kpi-head">
            <span class="dash-kpi-label">Active Open</span>
            <span class="dash-kpi-badge" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></span>
          </div>
          <div class="dash-kpi-value">${info.open.length}</div>
          <div class="dash-kpi-sub">Active litigation pipeline</div>
        </a>

        <a class="dash-kpi-card kpi-emerald" href="suit-list.html">
          <div class="dash-kpi-head">
            <span class="dash-kpi-label">Disposed</span>
            <span class="dash-kpi-badge" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></span>
          </div>
          <div class="dash-kpi-value">${info.disposed.length}</div>
          <div class="dash-kpi-sub">Decreed or settled</div>
        </a>

        <div class="dash-kpi-card kpi-amber">
          <div class="dash-kpi-head">
            <span class="dash-kpi-label">Total Claim</span>
            <span class="dash-kpi-badge" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></span>
          </div>
          <div class="dash-kpi-value font-mono-num">${esc(store.formatCompactBdt(info.totalClaim))}</div>
          <div class="dash-kpi-sub">BDT ${esc(store.formatMoney(info.totalClaim))}</div>
        </div>

        <div class="dash-kpi-card kpi-emerald">
          <div class="dash-kpi-head">
            <span class="dash-kpi-label">Recovered</span>
            <span class="dash-kpi-badge" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg></span>
          </div>
          <div class="dash-kpi-value font-mono-num">${esc(store.formatCompactBdt(info.totalRecovered))}</div>
          <div class="dash-kpi-sub">Security: ${esc(store.formatCompactBdt(info.totalSecurity))}</div>
        </div>

        <a class="dash-kpi-card ${rateTone}" href="alerts.html">
          <div class="dash-kpi-head">
            <span class="dash-kpi-label">Recovery Rate</span>
            <span class="dash-kpi-badge" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></span>
          </div>
          <div class="dash-kpi-value font-mono-num">${info.recoveryRate.toFixed(1)}%</div>
          <div class="dash-kpi-sub">${esc(rateSub)} &rarr;</div>
        </a>
      `;

      if (!info.suits.length) {
        bodyMount.innerHTML = `
          <div class="surface-card">
            <div class="dash-empty-box">
              <h4 class="fw-bold mb-2">Insights will appear here</h4>
              <p class="text-muted small mb-3">Create suit records or restore sample data from Data &amp; Backup to generate analytics, charts, and alerts.</p>
              <a href="suit-create.html" class="btn btn-pbl-green btn-sm">+ Create New Suit</a>
              <button type="button" class="btn btn-pbl-soft btn-sm ms-2" data-dash-act="reset-demo">Restore Sample Data</button>
            </div>
          </div>
        `;
        return;
      }

      const findings = buildAutoFindings(info);
      const statusOrder = [
        { key: "approved", label: "Approved" },
        { key: "new", label: "New File" },
        { key: "edit_allowed", label: "Edit Allowed" },
        { key: "need_approval", label: "Need Approval" },
        { key: "rejected", label: "Rejected" }
      ];
      const byStatus = statusOrder
        .map((st) => [st.label, info.suits.filter((s) => s.status === st.key).length])
        .filter((e) => e[1] > 0);
      if (info.disposed.length > 0) {
        byStatus.push(["Disposed", info.disposed.length]);
      }

      const byCourt = tallyBy(info.suits, (s) => s.court || "Other");
      const byCategory = tallyBy(info.suits, (s) => s.caseCategory || s.suitCategory || "Other");
      const byZone = tallyBy(info.suits, (s) => (s.zone ? `${s.zone} (${s.branch || "Main"})` : s.branch || "Unspecified")).slice(0, 8);
      const byYear = tallyBy(info.suits, (s) => {
        const fl = store.parseDateToIso(s.filingDate);
        return fl ? fl.slice(0, 4) : (s.year || "");
      }).sort((a, b) => a[0].localeCompare(b[0]));

      const ageBuckets = [
        ["Under 1 year", 0],
        ["1–3 years", 0],
        ["3–5 years", 0],
        ["Over 5 years", 0]
      ];
      let unknownAge = 0;
      info.open.forEach((s) => {
        const fl = store.parseDateToIso(s.filingDate);
        if (!fl) {
          unknownAge++;
          return;
        }
        const y = store.diffCalendarDays(info.refIso, fl) / 365.25;
        if (y < 1) ageBuckets[0][1]++;
        else if (y < 3) ageBuckets[1][1]++;
        else if (y < 5) ageBuckets[2][1]++;
        else ageBuckets[3][1]++;
      });
      if (unknownAge > 0) ageBuckets.push(["Filing Date N/A", unknownAge]);

      const top5 = info.suits
        .slice()
        .filter((s) => store.getSuitClaim(s) > 0)
        .sort((a, b) => store.getSuitClaim(b) - store.getSuitClaim(a))
        .slice(0, 5);

      const stState = store.getState();
      const opinionCounts = {};
      (stState.opinions || []).forEach((op) => {
        if (op.panelLawyerId) opinionCounts[op.panelLawyerId] = (opinionCounts[op.panelLawyerId] || 0) + 1;
      });

      const lawyerStats = {};
      info.suits.forEach((s) => {
        (s.panelLawyerIds || []).forEach((memId) => {
          const pl = store.getPanelLawyerByMemId(memId);
          const name = pl ? pl.name : `Member #${memId}`;
          if (!lawyerStats[memId]) {
            lawyerStats[memId] = {
              name,
              district: pl ? pl.district : "—",
              assigned: 0,
              totalCount: pl ? Math.max(pl.dealingCaseCount || 0, 0) : 0,
              opinions: Math.max(pl ? pl.opinionCount || 0 : 0, opinionCounts[memId] || 0),
              costs: 0
            };
          }
          lawyerStats[memId].assigned++;
          lawyerStats[memId].costs += store.getSuitLegalCost(s);
        });
      });

      const lawyerRows = Object.values(lawyerStats).sort((a, b) => b.assigned - a.assigned || b.totalCount - a.totalCount);

      bodyMount.innerHTML = `
        <div class="surface-card">
          <div class="section-header-bar">
            <span class="section-badge-num">01</span>
            <h3 class="section-heading">Key Portfolio Findings</h3>
          </div>
          <ul class="dash-findings-list">
            ${findings.map((line) => `<li>${line}</li>`).join("")}
          </ul>
        </div>

        <div class="dash-analytics-grid">
          <div class="surface-card">
            <div class="section-header-bar">
              <span class="section-badge-num">02</span>
              <h3 class="section-heading">Suits by Workflow Status</h3>
            </div>
            ${renderDonut(byStatus)}
          </div>

          <div class="surface-card">
            <div class="section-header-bar">
              <span class="section-badge-num">03</span>
              <h3 class="section-heading">Active Suits by Filing Age</h3>
            </div>
            ${renderBars(ageBuckets)}
          </div>

          <div class="surface-card">
            <div class="section-header-bar">
              <span class="section-badge-num">04</span>
              <h3 class="section-heading">Distribution by Court</h3>
            </div>
            ${renderBars(byCourt)}
          </div>

          <div class="surface-card">
            <div class="section-header-bar">
              <span class="section-badge-num">05</span>
              <h3 class="section-heading">Distribution by Case Category</h3>
            </div>
            ${renderBars(byCategory)}
          </div>

          <div class="surface-card">
            <div class="section-header-bar">
              <span class="section-badge-num">06</span>
              <h3 class="section-heading">By Zone &amp; Branch (Top 8)</h3>
            </div>
            ${renderBars(byZone)}
          </div>

          <div class="surface-card">
            <div class="section-header-bar">
              <span class="section-badge-num">07</span>
              <h3 class="section-heading">By Filing / Registration Year</h3>
            </div>
            ${renderBars(byYear)}
          </div>

          <div class="surface-card">
            <div class="section-header-bar justify-content-between">
              <div class="d-flex align-items-center gap-2">
                <span class="section-badge-num">08</span>
                <h3 class="section-heading">Hearings in Next 30 Days</h3>
              </div>
              <a href="alerts.html" class="small fw-semibold text-success text-decoration-none">All Alerts &rarr;</a>
            </div>
            ${
              info.month.length
                ? `<div class="dash-alert-list">${info.month
                    .map(
                      (s) => `
                        <button type="button" class="dash-alert-item" data-dash-view="${esc(s.id)}">
                          <div class="dash-alert-main">
                            <div class="dash-alert-title">${esc(s.caseNo)}</div>
                            <div class="dash-alert-sub">${esc(s.partyName || s.defendant || "—")} &bull; ${esc(s.court || "—")}</div>
                          </div>
                          <div class="dash-alert-meta">
                            <div class="fw-bold small font-mono-num">${esc(store.formatPrettyDate(s.nextDate))}</div>
                            <div class="text-muted" style="font-size:0.72rem">${esc(store.relativeDaysLabel(store.parseDateToIso(s.nextDate), info.refIso))}</div>
                          </div>
                        </button>
                      `
                    )
                    .join("")}</div>`
                : `<p class="small text-muted mb-0">No upcoming hearings scheduled within the next 30 days.</p>`
            }
          </div>

          <div class="surface-card">
            <div class="section-header-bar justify-content-between">
              <div class="d-flex align-items-center gap-2">
                <span class="section-badge-num">09</span>
                <h3 class="section-heading">Top 5 Suits by Claim Exposure</h3>
              </div>
              <a href="suit-list.html" class="small fw-semibold text-success text-decoration-none">All Suits &rarr;</a>
            </div>
            ${
              top5.length
                ? `<div class="pbl-table-responsive">
                    <table class="pbl-table">
                      <thead><tr><th>Case / Party</th><th class="text-end">Claim Value</th></tr></thead>
                      <tbody>
                        ${top5
                          .map(
                            (s) => `
                              <tr>
                                <td>
                                  <button type="button" class="btn btn-link p-0 text-start fw-bold text-decoration-none text-success" data-dash-view="${esc(s.id)}">${esc(s.caseNo)}</button>
                                  <div class="small text-muted">${esc(s.partyName || s.defendant || "—")}</div>
                                </td>
                                <td class="text-end font-mono-num fw-semibold text-nowrap">BDT ${esc(store.formatMoney(store.getSuitClaim(s)))}</td>
                              </tr>
                            `
                          )
                          .join("")}
                      </tbody>
                    </table>
                  </div>`
                : `<p class="small text-muted mb-0">No suit claim amounts entered.</p>`
            }
          </div>

          <div class="surface-card dash-full-span">
            <div class="section-header-bar">
              <span class="section-badge-num">10</span>
              <h3 class="section-heading">Panel Lawyer Workload, Opinions &amp; Logged Legal Costs</h3>
            </div>
            ${
              lawyerRows.length
                ? `<div class="pbl-table-responsive">
                    <table class="pbl-table pbl-table-accent">
                      <thead>
                        <tr>
                          <th>Panel Lawyer</th>
                          <th>District</th>
                          <th class="text-end">Current Suit Files</th>
                          <th class="text-end">Total Roster Cases</th>
                          <th class="text-end">Opinions</th>
                          <th class="text-end">Logged Costs (BDT)</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${lawyerRows
                          .map(
                            (r) => `
                              <tr>
                                <td class="fw-semibold">${esc(r.name)}</td>
                                <td><span class="badge bg-white text-secondary border">${esc(r.district)}</span></td>
                                <td class="text-end font-mono-num fw-bold text-success">${r.assigned}</td>
                                <td class="text-end font-mono-num">${r.totalCount || r.assigned}</td>
                                <td class="text-end font-mono-num">${r.opinions}</td>
                                <td class="text-end font-mono-num">${esc(store.formatMoney(r.costs))}</td>
                              </tr>
                            `
                          )
                          .join("")}
                      </tbody>
                    </table>
                  </div>`
                : `<p class="small text-muted mb-0">No panel lawyer assignments found.</p>`
            }
          </div>
        </div>
      `;
    }

    function exportSuitsTable(type) {
      const suits = store.getState().suits || [];
      const headers = [
        "SL",
        "Zone",
        "Branch",
        "Case No.",
        "Court",
        "Case Category",
        "Party Name",
        "Loan A/C",
        "Claim (BDT)",
        "Recovered (BDT)",
        "Costs (BDT)",
        "Filing Date",
        "Next Date",
        "Present Position",
        "Workflow Status"
      ];
      const rows = suits.map((s, idx) => [
        idx + 1,
        s.zone || "",
        s.branch || "",
        s.caseNo || "",
        s.court || "",
        s.caseCategory || "",
        s.partyName || s.defendant || "",
        s.loanAcNo || "",
        store.formatMoney(store.getSuitClaim(s)),
        store.formatMoney(store.getSuitRecovered(s)),
        store.formatMoney(store.getSuitLegalCost(s)),
        s.filingDate || "",
        s.nextDate || "",
        s.presentPosition || "",
        s.status || ""
      ]);
      if (type === "csv") exporter.exportCsv(headers, rows, "pubali_dashboard_suits");
      else if (type === "xls") exporter.exportExcel(headers, rows, "pubali_dashboard_suits", "Executive Suit Dashboard Export");
    }

    function openIoModal(mode) {
      shell.hideModal("dataBackupModal");
      const titleEl = document.getElementById("ioBackupModalLabel");
      const helpEl = document.getElementById("ioBackupHelp");
      const textEl = document.getElementById("ioBackupText");
      const fileRowEl = document.getElementById("ioBackupFileRow");
      const fileInputEl = document.getElementById("ioBackupFile");
      const footerEl = document.getElementById("ioBackupFooter");
      const suits = store.getState().suits || [];

      if (mode === "json") {
        titleEl.textContent = "Export Suit Backup (JSON)";
        helpEl.textContent = "Copy or download the JSON snapshot of your current suit records.";
        textEl.value = JSON.stringify(suits, null, 2);
        textEl.readOnly = true;
        fileRowEl.classList.add("d-none");
        footerEl.innerHTML = `
          <button type="button" class="btn btn-pbl-soft btn-sm" id="io-copy-btn">Copy JSON</button>
          <button type="button" class="btn btn-pbl-green btn-sm" id="io-download-btn">Download .json</button>
          <button type="button" class="btn btn-pbl-soft btn-sm" data-bs-dismiss="modal">Close</button>
        `;
        document.getElementById("io-copy-btn").addEventListener("click", () => {
          shell.copyText(textEl.value, "JSON backup copied to clipboard.");
        });
        document.getElementById("io-download-btn").addEventListener("click", () => {
          const blob = new Blob([textEl.value], { type: "application/json;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `pubali_suits_backup_${store.isoTodayLocal()}.json`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          shell.showToast("Backup JSON downloaded.", "success");
        });
      } else {
        titleEl.textContent = "Import / Restore Suit JSON Backup";
        helpEl.textContent = "Paste a JSON array of suit objects (or { suits: [...] }), or select a .json file below.";
        textEl.value = "";
        textEl.readOnly = false;
        fileInputEl.value = "";
        fileRowEl.classList.remove("d-none");
        footerEl.innerHTML = `
          <button type="button" class="btn btn-pbl-green btn-sm" id="io-merge-btn">Merge with Current Suits</button>
          <button type="button" class="btn btn-danger btn-sm" id="io-replace-btn">Replace All Suits</button>
          <button type="button" class="btn btn-pbl-soft btn-sm" data-bs-dismiss="modal">Cancel</button>
        `;

        const parseInput = () => {
          let parsed;
          try {
            parsed = JSON.parse(textEl.value);
          } catch (_) {
            shell.showToast("Invalid JSON syntax.", "danger");
            return null;
          }
          const arr = Array.isArray(parsed) ? parsed : parsed && Array.isArray(parsed.suits) ? parsed.suits : null;
          if (!arr || !arr.length) {
            shell.showToast("No suit objects found in JSON.", "warning");
            return null;
          }
          const valid = arr.filter((x) => x && typeof x === "object" && x.caseNo);
          if (!valid.length) {
            shell.showToast("Imported objects must include a caseNo property.", "danger");
            return null;
          }
          return valid.map((x, idx) => ({
            ...x,
            id: String(x.id || `imp-${Date.now()}-${idx}`),
            history: Array.isArray(x.history) ? x.history : [],
            costs: Array.isArray(x.costs) ? x.costs : [],
            disposals: Array.isArray(x.disposals) ? x.disposals : [],
            recoveries: Array.isArray(x.recoveries) ? x.recoveries : [],
            certificates: Array.isArray(x.certificates) ? x.certificates : [],
            scLog: Array.isArray(x.scLog) ? x.scLog : []
          }));
        };

        document.getElementById("io-merge-btn").addEventListener("click", () => {
          const imported = parseInput();
          if (!imported) return;
          const st = store.getState();
          imported.forEach((item) => {
            const idx = st.suits.findIndex((s) => s.id === item.id);
            if (idx >= 0) st.suits[idx] = item;
            else st.suits.push(item);
          });
          store.saveState();
          shell.hideModal("ioBackupModal");
          renderAll();
          shell.showToast(`Merged ${imported.length} suit record${imported.length === 1 ? "" : "s"}.`, "success");
        });

        document.getElementById("io-replace-btn").addEventListener("click", () => {
          const imported = parseInput();
          if (!imported) return;
          const st = store.getState();
          st.suits = imported;
          store.saveState();
          shell.hideModal("ioBackupModal");
          renderAll();
          shell.showToast(`Restored ${imported.length} suit record${imported.length === 1 ? "" : "s"}.`, "success");
        });
      }

      shell.showModal("ioBackupModal");
    }

    function renderAll() {
      const info = store.computePortfolioInsights();
      renderBanner(info);
      renderInsights(info);
      shell.updateAlertBadges();
    }

    document.addEventListener("click", (e) => {
      const viewBtn = e.target.closest("[data-dash-view]");
      if (viewBtn) {
        shell.openSuitDetailModal(viewBtn.dataset.dashView, renderAll);
        return;
      }

      const actBtn = e.target.closest("[data-dash-act]");
      if (!actBtn) return;
      const act = actBtn.dataset.dashAct;
      if (act === "exp-json") openIoModal("json");
      else if (act === "imp") openIoModal("import");
      else if (act === "exp-csv") {
        shell.hideModal("dataBackupModal");
        exportSuitsTable("csv");
      } else if (act === "exp-xls") {
        shell.hideModal("dataBackupModal");
        exportSuitsTable("xls");
      } else if (act === "reset-demo") {
        shell.hideModal("dataBackupModal");
        shell.openConfirmModal("Restore all suits, officers, lawyers, and opinions back to default demo data?", () => {
          store.resetDemoData();
          renderAll();
          shell.showToast("Original sample data restored.", "success");
        });
      } else if (act === "clear-suits") {
        shell.hideModal("dataBackupModal");
        const count = (store.getState().suits || []).length;
        shell.openConfirmModal(`Delete all ${count} suit records from local storage? Export a JSON backup first if needed.`, () => {
          store.getState().suits = [];
          store.saveState();
          renderAll();
          shell.showToast("All suit records cleared.", "warning");
        });
      }
    });

    document.getElementById("dash-data-btn").addEventListener("click", () => shell.showModal("dataBackupModal"));
    document.getElementById("dash-print-btn").addEventListener("click", () => window.print());

    document.getElementById("ioBackupFile").addEventListener("change", (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        document.getElementById("ioBackupText").value = String(reader.result || "");
      };
      reader.onerror = () => shell.showToast("Could not read selected file.", "danger");
      reader.readAsText(f);
    });

    renderAll();
  });
})();
