(function () {
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const DONUT_COLORS = ["#0b6b41", "#2563eb", "#d97706", "#0d9488", "#dc2626", "#64748b"];

  document.addEventListener("DOMContentLoaded", function () {
    const store = window.PBL_STORE;
    const shell = window.PBL_SHELL;
    const exporter = window.PBL_EXPORT;
    const seed = window.PBL_SEED;
    const esc = store.escapeHtml;

    let activeTab = "insights";
    let scSelectedId = "";
    let bannerDismissed = false;

    const filterState = {
      q: "",
      status: "",
      court: "",
      type: "",
      sort: "next"
    };

    function pad2(n) {
      return String(n).padStart(2, "0");
    }

    function isoLocal(d) {
      return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    }

    function todayIso() {
      return isoLocal(new Date());
    }

    function parseDateToIso(raw) {
      if (!raw) return "";
      const dt = store.parseDmy(raw);
      if (!dt || Number.isNaN(dt.getTime())) return "";
      return isoLocal(dt);
    }

    function isoToUtcMs(isoStr) {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoStr || ""));
      if (!m) return NaN;
      return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    }

    function diffDays(isoA, isoB) {
      const a = isoToUtcMs(isoA);
      const b = isoToUtcMs(isoB);
      if (Number.isNaN(a) || Number.isNaN(b)) return NaN;
      return Math.round((a - b) / 86400000);
    }

    function formatPrettyDate(raw) {
      const iso = parseDateToIso(raw);
      if (!iso) return raw ? String(raw) : "—";
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
      return `${m[3]}-${MONTHS[Number(m[2]) - 1]}-${m[1]}`;
    }

    function relativeDaysLabel(nextIso, refIso) {
      const d = diffDays(nextIso, refIso);
      if (Number.isNaN(d)) return "";
      if (d === 0) return "today";
      if (d > 0) return `in ${d} day${d === 1 ? "" : "s"}`;
      const over = Math.abs(d);
      return `overdue by ${over} day${over === 1 ? "" : "s"}`;
    }

    function formatCompactBdt(val) {
      const n = Number(val) || 0;
      if (n >= 1e7) return `${(n / 1e7).toFixed(2)} Cr`;
      if (n >= 1e5) return `${(n / 1e5).toFixed(2)} Lakh`;
      return store.formatMoney(n);
    }

    function getSuitClaim(suit) {
      return Number(suit.suitValue) || 0;
    }

    function getSuitSecurity(suit) {
      return Number(suit.securityValue) || 0;
    }

    function getSuitRecovered(suit) {
      return (suit.recoveries || []).reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
    }

    function getSuitLegalCost(suit) {
      return (suit.costs || []).reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
    }

    function isSuitDisposed(suit) {
      return (Array.isArray(suit.disposals) && suit.disposals.length > 0) || suit.status === "disposed";
    }

    function isSuitOpen(suit) {
      return !isSuitDisposed(suit);
    }

    function getSuits() {
      const st = store.getState();
      return Array.isArray(st.suits) ? st.suits : [];
    }

    function getNextHearingChip(suit, refIso) {
      if (isSuitDisposed(suit)) return "";
      const nextIso = parseDateToIso(suit.nextDate);
      if (!nextIso) {
        return `<span class="dash-chip chip-amber">No next date</span>`;
      }
      const d = diffDays(nextIso, refIso);
      const cls = d < 0 ? "chip-red" : d <= 7 ? "chip-amber" : "chip-teal";
      return `<span class="dash-chip ${cls}">Next: ${esc(formatPrettyDate(nextIso))} &middot; ${esc(relativeDaysLabel(nextIso, refIso))}</span>`;
    }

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

    function computeInsights() {
      const suits = getSuits();
      const refIso = todayIso();
      const open = suits.filter(isSuitOpen);
      const disposed = suits.filter(isSuitDisposed);

      const overdue = [];
      const week = [];
      const eightToThirty = [];
      const month = [];
      const noNext = [];
      const old3 = [];
      const old5 = [];

      open.forEach((s) => {
        const nx = parseDateToIso(s.nextDate);
        if (!nx) {
          noNext.push(s);
        } else {
          const d = diffDays(nx, refIso);
          if (d < 0) overdue.push(s);
          else {
            if (d <= 7) week.push(s);
            if (d > 7 && d <= 30) eightToThirty.push(s);
            if (d <= 30) month.push(s);
          }
        }

        const fl = parseDateToIso(s.filingDate);
        if (fl) {
          const years = diffDays(refIso, fl) / 365.25;
          if (years > 5) old5.push(s);
          else if (years >= 3) old3.push(s);
        }
      });

      const byNextAsc = (a, b) => (parseDateToIso(a.nextDate) || "9999").localeCompare(parseDateToIso(b.nextDate) || "9999");
      overdue.sort(byNextAsc);
      week.sort(byNextAsc);
      eightToThirty.sort(byNextAsc);
      month.sort(byNextAsc);

      const totalClaim = suits.reduce((sum, s) => sum + getSuitClaim(s), 0);
      const totalSecurity = suits.reduce((sum, s) => sum + getSuitSecurity(s), 0);
      const totalRecovered = suits.reduce((sum, s) => sum + getSuitRecovered(s), 0);
      const totalCosts = suits.reduce((sum, s) => sum + getSuitLegalCost(s), 0);
      const recoveryRate = totalClaim > 0 ? (totalRecovered / totalClaim) * 100 : 0;

      return {
        suits,
        refIso,
        open,
        disposed,
        overdue,
        week,
        eightToThirty,
        month,
        noNext,
        old3,
        old5,
        totalClaim,
        totalSecurity,
        totalRecovered,
        totalCosts,
        recoveryRate
      };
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

      const topSuit = suits.slice().sort((a, b) => getSuitClaim(b) - getSuitClaim(a))[0];
      if (topSuit && getSuitClaim(topSuit) > 0) {
        lines.push(`Highest single claim exposure: <strong>${esc(topSuit.caseNo)}</strong> at <strong>BDT ${esc(store.formatMoney(getSuitClaim(topSuit)))}</strong>.`);
      }
      return lines;
    }

    function openSuitDossier(suitId) {
      shell.openSuitDetailModal(suitId, function () {
        renderAll();
      });
    }

    function renderAlertButton(suit, rightTop, rightBottom) {
      return `
        <button type="button" class="dash-alert-item" data-dash-view="${esc(suit.id)}">
          <div class="dash-alert-main">
            <div class="dash-alert-title">${esc(suit.caseNo)}</div>
            <div class="dash-alert-sub">${esc(suit.partyName || suit.defendant || "—")} &bull; ${esc(suit.court || "—")} &bull; ${esc(suit.branch || suit.zone || "—")}</div>
          </div>
          <div class="dash-alert-meta">
            <div class="fw-bold small font-mono-num">${esc(rightTop)}</div>
            <div class="text-muted" style="font-size:0.72rem">${esc(rightBottom)}</div>
          </div>
        </button>
      `;
    }

    function renderBanner() {
      const mount = document.getElementById("dash-banner-mount");
      if (!mount) return;
      if (bannerDismissed) {
        mount.innerHTML = "";
        return;
      }
      const suits = getSuits();
      const summaryPill = document.getElementById("dash-live-summary-pill");
      if (summaryPill) {
        summaryPill.textContent = `${suits.length} Suit File${suits.length === 1 ? "" : "s"} Synced`;
      }
      mount.innerHTML = `
        <div class="dash-banner" role="region" aria-label="Ledger status notice">
          <span>Dashboard metrics, charts, alerts, and Supreme Court check logs stay live-synced with <strong>Suit List</strong> &amp; <strong>Update Suit</strong> via <code>localStorage</code>.</span>
          <button type="button" id="dash-dismiss-banner" class="btn-close btn-sm" aria-label="Dismiss banner"></button>
        </div>
      `;
      const dismissBtn = document.getElementById("dash-dismiss-banner");
      if (dismissBtn) {
        dismissBtn.addEventListener("click", () => {
          bannerDismissed = true;
          renderBanner();
        });
      }
    }

    function renderInsights(info) {
      const kpiMount = document.getElementById("dash-kpi-grid");
      const bodyMount = document.getElementById("dash-insights-mount");
      const printDateEl = document.getElementById("dash-print-date");
      if (printDateEl) printDateEl.textContent = `Generated on ${formatPrettyDate(info.refIso)} • Law Division Portfolio`;

      const rateTone = info.overdue.length > 0 ? "kpi-danger" : "kpi-emerald";
      const rateSub = info.overdue.length > 0
        ? `${info.overdue.length} overdue hearing${info.overdue.length === 1 ? "" : "s"}`
        : "No overdue next dates";

      kpiMount.innerHTML = `
        <button type="button" class="dash-kpi-card" data-dash-jump-tab="cases">
          <div class="dash-kpi-head">
            <span class="dash-kpi-label">Total Cases</span>
            <span class="dash-kpi-badge" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></span>
          </div>
          <div class="dash-kpi-value">${info.suits.length}</div>
          <div class="dash-kpi-sub">Across all zones &amp; courts</div>
        </button>

        <button type="button" class="dash-kpi-card kpi-teal" data-dash-jump-tab="cases">
          <div class="dash-kpi-head">
            <span class="dash-kpi-label">Active Open</span>
            <span class="dash-kpi-badge" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></span>
          </div>
          <div class="dash-kpi-value">${info.open.length}</div>
          <div class="dash-kpi-sub">Active litigation pipeline</div>
        </button>

        <div class="dash-kpi-card kpi-emerald">
          <div class="dash-kpi-head">
            <span class="dash-kpi-label">Disposed</span>
            <span class="dash-kpi-badge" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></span>
          </div>
          <div class="dash-kpi-value">${info.disposed.length}</div>
          <div class="dash-kpi-sub">Decreed or settled</div>
        </div>

        <div class="dash-kpi-card kpi-amber">
          <div class="dash-kpi-head">
            <span class="dash-kpi-label">Total Claim</span>
            <span class="dash-kpi-badge" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></span>
          </div>
          <div class="dash-kpi-value font-mono-num">${esc(formatCompactBdt(info.totalClaim))}</div>
          <div class="dash-kpi-sub">BDT ${esc(store.formatMoney(info.totalClaim))}</div>
        </div>

        <div class="dash-kpi-card kpi-emerald">
          <div class="dash-kpi-head">
            <span class="dash-kpi-label">Recovered</span>
            <span class="dash-kpi-badge" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg></span>
          </div>
          <div class="dash-kpi-value font-mono-num">${esc(formatCompactBdt(info.totalRecovered))}</div>
          <div class="dash-kpi-sub">Security: ${esc(formatCompactBdt(info.totalSecurity))}</div>
        </div>

        <button type="button" class="dash-kpi-card ${rateTone}" data-dash-jump-tab="alerts">
          <div class="dash-kpi-head">
            <span class="dash-kpi-label">Recovery Rate</span>
            <span class="dash-kpi-badge" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></span>
          </div>
          <div class="dash-kpi-value font-mono-num">${info.recoveryRate.toFixed(1)}%</div>
          <div class="dash-kpi-sub">${esc(rateSub)}</div>
        </button>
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
        const fl = parseDateToIso(s.filingDate);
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
        const fl = parseDateToIso(s.filingDate);
        if (!fl) {
          unknownAge++;
          return;
        }
        const y = diffDays(info.refIso, fl) / 365.25;
        if (y < 1) ageBuckets[0][1]++;
        else if (y < 3) ageBuckets[1][1]++;
        else if (y < 5) ageBuckets[2][1]++;
        else ageBuckets[3][1]++;
      });
      if (unknownAge > 0) ageBuckets.push(["Filing Date N/A", unknownAge]);

      const top5 = info.suits
        .slice()
        .filter((s) => getSuitClaim(s) > 0)
        .sort((a, b) => getSuitClaim(b) - getSuitClaim(a))
        .slice(0, 5);

      const stState = store.getState();
      const opinionCountsByMemId = {};
      (stState.opinions || []).forEach((op) => {
        if (op.panelLawyerId) {
          opinionCountsByMemId[op.panelLawyerId] = (opinionCountsByMemId[op.panelLawyerId] || 0) + 1;
        }
      });

      const lawyerStats = {};
      info.suits.forEach((s) => {
        (s.panelLawyerIds || []).forEach((memId) => {
          const pl = store.getPanelLawyerByMemId(memId);
          const name = pl ? pl.name : `Member #${memId}`;
          if (!lawyerStats[memId]) {
            const liveOps = opinionCountsByMemId[memId] || 0;
            lawyerStats[memId] = {
              name,
              district: pl ? pl.district : "—",
              assigned: 0,
              totalCount: pl ? Math.max(pl.dealingCaseCount || 0, 0) : 0,
              opinions: Math.max(pl ? pl.opinionCount || 0 : 0, liveOps),
              costs: 0
            };
          }
          lawyerStats[memId].assigned++;
          lawyerStats[memId].costs += getSuitLegalCost(s);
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
            <div class="section-header-bar">
              <span class="section-badge-num">08</span>
              <h3 class="section-heading">Hearings in Next 30 Days</h3>
            </div>
            ${
              info.month.length
                ? `<div class="dash-alert-list">${info.month
                    .map((s) => renderAlertButton(s, formatPrettyDate(s.nextDate), relativeDaysLabel(parseDateToIso(s.nextDate), info.refIso)))
                    .join("")}</div>`
                : `<p class="small text-muted mb-0">No upcoming hearings scheduled within the next 30 days.</p>`
            }
          </div>

          <div class="surface-card">
            <div class="section-header-bar">
              <span class="section-badge-num">09</span>
              <h3 class="section-heading">Top 5 Suits by Claim Exposure</h3>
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
                                <td class="text-end font-mono-num fw-semibold text-nowrap">BDT ${esc(store.formatMoney(getSuitClaim(s)))}</td>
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

    function populateCaseFilters() {
      const suits = getSuits();
      const statusSel = document.getElementById("dash-f-status");
      const courtSel = document.getElementById("dash-f-court");
      const typeSel = document.getElementById("dash-f-type");

      const statusOptions = [
        ["", "All statuses"],
        ["approved", "Approved"],
        ["new", "New File"],
        ["edit_allowed", "Edit Allowed"],
        ["need_approval", "Need Approval"],
        ["rejected", "Rejected"],
        ["disposed", "Disposed"]
      ];
      statusSel.innerHTML = statusOptions.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("");
      statusSel.value = filterState.status;

      const courts = Array.from(new Set(seed.courts.concat(suits.map((s) => s.court).filter(Boolean)))).sort();
      courtSel.innerHTML = `<option value="">All courts</option>` + courts.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
      courtSel.value = filterState.court;

      const cats = Array.from(new Set(seed.caseCategories.concat(suits.map((s) => s.caseCategory).filter(Boolean)))).sort();
      typeSel.innerHTML = `<option value="">All categories</option>` + cats.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
      typeSel.value = filterState.type;
    }

    function getFilteredCases() {
      const suits = getSuits();
      const q = filterState.q.trim().toLowerCase();

      const matches = suits.filter((s) => {
        if (filterState.status === "disposed" && !isSuitDisposed(s)) return false;
        if (filterState.status && filterState.status !== "disposed" && s.status !== filterState.status) return false;
        if (filterState.court && s.court !== filterState.court) return false;
        if (filterState.type && s.caseCategory !== filterState.type) return false;
        if (q) {
          const lawyers = store.getSuitPanelLawyerDisplay(s).join(" ");
          const haystack = [
            s.caseNo,
            s.loanAcNo,
            s.partyName,
            s.defendant,
            s.branch,
            s.zone,
            s.court,
            s.caseCategory,
            s.presentPosition,
            lawyers
          ]
            .join(" ")
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      });

      const far = 9e15;
      return matches.sort((a, b) => {
        if (filterState.sort === "claim") return getSuitClaim(b) - getSuitClaim(a);
        if (filterState.sort === "filed") {
          const ma = isoToUtcMs(parseDateToIso(a.filingDate));
          const mb = isoToUtcMs(parseDateToIso(b.filingDate));
          return (Number.isNaN(mb) ? -far : mb) - (Number.isNaN(ma) ? -far : ma);
        }
        if (filterState.sort === "case") return String(a.caseNo || "").localeCompare(String(b.caseNo || ""));
        const na = isSuitOpen(a) ? isoToUtcMs(parseDateToIso(a.nextDate)) || far : far + 1;
        const nb = isSuitOpen(b) ? isoToUtcMs(parseDateToIso(b.nextDate)) || far : far + 1;
        return na - nb;
      });
    }

    function renderCases() {
      const refIso = todayIso();
      const total = getSuits().length;
      const list = getFilteredCases();
      const countEl = document.getElementById("dash-case-count");
      const listEl = document.getElementById("dash-case-list");

      if (countEl) {
        countEl.textContent = `Showing ${list.length} of ${total} suit file${total === 1 ? "" : "s"}`;
      }

      if (!total) {
        listEl.innerHTML = `
          <div class="dash-empty-box">
            <h4 class="fw-bold mb-2">No suits in ledger</h4>
            <p class="small text-muted mb-3">Create your first suit file or restore sample data from Data &amp; Backup.</p>
            <a href="suit-create.html" class="btn btn-pbl-green btn-sm">+ Create New Suit</a>
          </div>
        `;
        return;
      }

      if (!list.length) {
        listEl.innerHTML = `
          <div class="dash-empty-box">
            <h5 class="fw-bold mb-1">No matching cases</h5>
            <p class="small text-muted mb-0">Try clearing the search query or filters above.</p>
          </div>
        `;
        return;
      }

      listEl.innerHTML = list
        .map((s) => {
          const meta = shell.getStatusMeta(s.status);
          const disposedBadge = isSuitDisposed(s) ? `<span class="dash-chip chip-teal">Disposed</span>` : "";
          const lawyers = store.getSuitPanelLawyerDisplay(s).join(", ");
          const claim = getSuitClaim(s);
          return `
            <article class="dash-case-card">
              <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-1">
                <div>
                  <h4 class="h6 fw-bold mb-0">${esc(s.caseNo)}</h4>
                  <div class="small text-muted">${esc(s.plaintiff || "Pubali Bank PLC.")} vs. ${esc(s.defendant || s.partyName || "—")}</div>
                </div>
                <div class="d-flex align-items-center gap-1 flex-wrap">
                  ${disposedBadge}
                  <span class="status-pill ${meta.cls}">${esc(meta.label)}</span>
                </div>
              </div>
              <div class="small text-secondary mb-2">
                ${esc(s.court || "—")} &bull; ${esc(s.caseCategory || "—")} &bull; ${esc(s.zone || "")}${s.branch ? ` / ${esc(s.branch)}` : ""}
              </div>
              <div class="d-flex flex-wrap gap-2 mb-3">
                ${getNextHearingChip(s, refIso)}
                ${s.presentPosition ? `<span class="dash-chip">Stage: ${esc(s.presentPosition)}</span>` : ""}
                ${claim > 0 ? `<span class="dash-chip font-mono-num">Claim: BDT ${esc(store.formatMoney(claim))}</span>` : ""}
                ${s.loanAcNo ? `<span class="dash-chip font-mono-num">A/C: ${esc(s.loanAcNo)}</span>` : ""}
                ${lawyers && lawyers !== "—" ? `<span class="dash-chip">${esc(lawyers)}</span>` : ""}
              </div>
              <div class="d-flex flex-wrap gap-2">
                <button type="button" class="btn btn-pbl-green btn-sm" data-dash-view="${esc(s.id)}">Open Dossier</button>
                <a href="update-suit.html?suitId=${encodeURIComponent(s.id)}" class="btn btn-pbl-soft btn-sm">Update Status</a>
                <a href="suit-create.html?edit=${encodeURIComponent(s.id)}" class="btn btn-pbl-soft btn-sm">Edit</a>
                <button type="button" class="btn btn-pbl-soft btn-sm" data-dash-sc-jump="${esc(s.id)}">Supreme Court Check</button>
              </div>
            </article>
          `;
        })
        .join("");
    }

    function renderAlerts(info) {
      const mount = document.getElementById("dash-alerts-mount");
      const badgeEl = document.getElementById("dash-alert-badge");

      const section = (title, items, toneCls, builder) => `
        <div class="surface-card mb-0">
          <div class="section-header-bar justify-content-between">
            <h3 class="section-heading">${esc(title)}</h3>
            <span class="dash-chip ${items.length ? toneCls : ""}">${items.length}</span>
          </div>
          ${
            items.length
              ? `<div class="dash-alert-list">${items.map(builder).join("")}</div>`
              : `<p class="small text-muted mb-0">No items in this queue.</p>`
          }
        </div>
      `;

      const agedAll = info.old5.concat(info.old3);
      mount.innerHTML =
        section("Overdue Next Hearing Dates", info.overdue, "chip-red", (s) =>
          renderAlertButton(s, formatPrettyDate(s.nextDate), relativeDaysLabel(parseDateToIso(s.nextDate), info.refIso))
        ) +
        section("Hearings in the Next 7 Days", info.week, "chip-amber", (s) =>
          renderAlertButton(s, formatPrettyDate(s.nextDate), relativeDaysLabel(parseDateToIso(s.nextDate), info.refIso))
        ) +
        section("Hearings in 8–30 Days", info.eightToThirty, "chip-teal", (s) =>
          renderAlertButton(s, formatPrettyDate(s.nextDate), relativeDaysLabel(parseDateToIso(s.nextDate), info.refIso))
        ) +
        section("Active Suits Without a Next Hearing Date", info.noNext, "chip-amber", (s) =>
          renderAlertButton(s, s.presentPosition || "No date set", "Set date via Update Suit")
        ) +
        section("Suits Pending 3+ Years from Filing Date", agedAll, "chip-amber", (s) => {
          const fl = parseDateToIso(s.filingDate);
          const yrs = fl ? (diffDays(info.refIso, fl) / 365.25).toFixed(1) : "—";
          return renderAlertButton(s, `Filed ${formatPrettyDate(s.filingDate)}`, `${yrs} years elapsed`);
        });

      const urgentCount = info.overdue.length + info.week.length;
      if (badgeEl) {
        badgeEl.textContent = String(urgentCount);
        badgeEl.classList.toggle("d-none", urgentCount === 0);
      }
    }

    function renderSupremeCourt() {
      const selEl = document.getElementById("dash-sc-case");
      const infoEl = document.getElementById("dash-sc-info");
      const suits = getSuits();

      if (!suits.length) {
        selEl.innerHTML = `<option value="">No suits available</option>`;
        infoEl.innerHTML = `<p class="small text-muted mb-0">Add a suit first to log Supreme Court check results.</p>`;
        return;
      }

      selEl.innerHTML = suits
        .map((s) => `<option value="${esc(s.id)}">${esc(s.caseNo)} &mdash; ${esc(s.partyName || s.defendant || "—")} (${esc(s.court || "—")})</option>`)
        .join("");

      if (!scSelectedId || !suits.some((s) => s.id === scSelectedId)) {
        const hc = suits.find((s) => String(s.court || "").toLowerCase().includes("high court"));
        scSelectedId = hc ? hc.id : suits[0].id;
      }
      selEl.value = scSelectedId;

      const suit = suits.find((s) => s.id === scSelectedId);
      if (!suit) return;

      const nextIso = parseDateToIso(suit.nextDate);
      const logs = Array.isArray(suit.scLog) ? suit.scLog : [];

      infoEl.innerHTML = `
        <div class="inner-subcard">
          <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
            <div>
              <h4 class="h6 fw-bold mb-1">${esc(suit.caseNo)}</h4>
              <div class="small text-muted">${esc(suit.court || "—")} &bull; ${esc(suit.caseCategory || "—")} &bull; Position: <strong>${esc(suit.presentPosition || "—")}</strong></div>
            </div>
            <span class="dash-chip font-mono-num">Next: ${esc(formatPrettyDate(suit.nextDate))}</span>
          </div>
          <div class="d-flex flex-wrap gap-2 mt-2">
            <button type="button" class="btn btn-pbl-soft btn-sm" id="dash-sc-copy-btn">Copy Case No.</button>
            <a class="btn btn-pbl-green btn-sm" href="https://www.supremecourt.gov.bd" target="_blank" rel="noopener noreferrer">Open supremecourt.gov.bd &nearr;</a>
          </div>
        </div>

        <form id="dash-sc-log-form" class="mb-3">
          <h4 class="section-heading-green">Log Verification Result</h4>
          <div class="row g-2">
            <div class="col-12">
              <label class="pbl-form-label" for="dash-sc-note">Order, Result, or Remark <span class="req-star">*</span></label>
              <textarea id="dash-sc-note" rows="2" class="form-control form-control-sm-pbl" placeholder="e.g. Verified on cause list; matter adjourned for hearing." required></textarea>
            </div>
            <div class="col-md-6">
              <label class="pbl-form-label" for="dash-sc-next">Updated Next Date (optional)</label>
              <input type="date" id="dash-sc-next" class="form-control form-control-sm-pbl" value="${esc(nextIso)}">
            </div>
            <div class="col-md-6">
              <label class="pbl-form-label" for="dash-sc-pos">Updated Present Position</label>
              <select id="dash-sc-pos" class="form-select form-select-sm-pbl">
                ${seed.positions
                  .map((p) => `<option value="${esc(p)}" ${p === suit.presentPosition ? "selected" : ""}>${esc(p)}</option>`)
                  .join("")}
              </select>
            </div>
            <div class="col-12 mt-2">
              <button type="submit" class="btn btn-pbl-green btn-sm">Save Verification to Suit Record</button>
            </div>
          </div>
        </form>

        <div>
          <h4 class="section-heading-green">Previous Checks (${logs.length})</h4>
          ${
            logs.length
              ? `<div class="dash-timeline">${logs
                  .slice()
                  .reverse()
                  .map(
                    (l) => `
                      <div class="dash-tl-item">
                        <div class="small fw-bold font-mono-num">${esc(formatPrettyDate(l.date))}</div>
                        <div class="small text-secondary">${esc(l.text)}</div>
                      </div>
                    `
                  )
                  .join("")}</div>`
              : `<p class="small text-muted mb-0">No Supreme Court checks logged for this suit yet.</p>`
          }
        </div>
      `;

      document.getElementById("dash-sc-copy-btn").addEventListener("click", () => {
        copyPlainText(suit.caseNo, "Case number copied to clipboard.");
      });

      document.getElementById("dash-sc-log-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const note = document.getElementById("dash-sc-note").value.trim();
        const nxIso = document.getElementById("dash-sc-next").value;
        const pos = document.getElementById("dash-sc-pos").value;

        if (!note) {
          shell.showToast("Please enter the check result or court order first.", "warning");
          return;
        }

        const flIso = parseDateToIso(suit.filingDate);
        if (nxIso && flIso && nxIso < flIso) {
          shell.showToast("Next hearing date cannot precede filing date.", "danger");
          return;
        }

        if (!Array.isArray(suit.scLog)) suit.scLog = [];
        suit.scLog.push({ date: store.isoToDmy(todayIso(), "/"), text: note });

        const nxDmy = nxIso ? store.isoToDmy(nxIso, "/") : "";
        if (nxDmy) suit.nextDate = nxDmy;
        if (pos) suit.presentPosition = pos;

        if (!Array.isArray(suit.history)) suit.history = [];
        suit.history.push({
          date: nxDmy || store.isoToDmy(todayIso(), "/"),
          forStage: pos || suit.presentPosition || "Supreme Court Check",
          remarks: `[SC Check] ${note}`
        });

        store.saveState();
        renderAll();
        shell.showToast("Supreme Court check saved to live suit record.", "success");
      });
    }

    function copyPlainText(text, successMsg) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          () => shell.showToast(successMsg, "success"),
          () => fallbackCopy(text, successMsg)
        );
      } else {
        fallbackCopy(text, successMsg);
      }
    }

    function fallbackCopy(text, successMsg) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        shell.showToast(successMsg, "success");
      } catch (_) {
        shell.showToast("Copy unavailable; please copy manually.", "warning");
      }
      document.body.removeChild(ta);
    }

    function setTab(tabName) {
      activeTab = tabName;
      ["insights", "cases", "alerts", "court"].forEach((name) => {
        const panel = document.getElementById(`dash-panel-${name}`);
        const btn = document.getElementById(`tab-btn-${name}`);
        const isCurrent = name === tabName;
        if (panel) panel.hidden = !isCurrent;
        if (btn) {
          btn.classList.toggle("is-active", isCurrent);
          btn.setAttribute("aria-selected", String(isCurrent));
        }
      });
    }

    function exportSuitsTable(type) {
      const suits = getSuits();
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
        store.formatMoney(getSuitClaim(s)),
        store.formatMoney(getSuitRecovered(s)),
        store.formatMoney(getSuitLegalCost(s)),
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

      if (mode === "json") {
        titleEl.textContent = "Export Suit Backup (JSON)";
        helpEl.textContent = "Copy or download the JSON snapshot of your current suit records.";
        textEl.value = JSON.stringify(getSuits(), null, 2);
        textEl.readOnly = true;
        fileRowEl.classList.add("d-none");
        footerEl.innerHTML = `
          <button type="button" class="btn btn-pbl-soft btn-sm" id="io-copy-btn">Copy JSON</button>
          <button type="button" class="btn btn-pbl-green btn-sm" id="io-download-btn">Download .json</button>
          <button type="button" class="btn btn-pbl-soft btn-sm" data-bs-dismiss="modal">Close</button>
        `;
        document.getElementById("io-copy-btn").addEventListener("click", () => {
          copyPlainText(textEl.value, "JSON backup copied to clipboard.");
        });
        document.getElementById("io-download-btn").addEventListener("click", () => {
          const blob = new Blob([textEl.value], { type: "application/json;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `pubali_suits_backup_${todayIso()}.json`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          shell.showToast("Backup JSON downloaded.", "success");
        });
      } else {
        titleEl.textContent = "Import / Restore Suit JSON Backup";
        helpEl.textContent = "Paste a JSON array of suit objects (or full store export containing { suits: [...] }), or select a .json file below.";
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
      const info = computeInsights();
      renderBanner();
      renderInsights(info);
      populateCaseFilters();
      renderCases();
      renderAlerts(info);
      renderSupremeCourt();
    }

    // Wire tab switching & keyboard navigation
    const tabButtons = Array.from(document.querySelectorAll("[data-dash-tab]"));
    tabButtons.forEach((btn, idx) => {
      btn.addEventListener("click", () => setTab(btn.dataset.dashTab));
      btn.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const dir = e.key === "ArrowRight" ? 1 : -1;
        const target = tabButtons[(idx + dir + tabButtons.length) % tabButtons.length];
        target.focus();
        setTab(target.dataset.dashTab);
      });
    });

    // Global delegated clicks on dynamic dashboard elements
    document.addEventListener("click", (e) => {
      const viewBtn = e.target.closest("[data-dash-view]");
      if (viewBtn) {
        openSuitDossier(viewBtn.dataset.dashView);
        return;
      }

      const jumpBtn = e.target.closest("[data-dash-jump-tab]");
      if (jumpBtn) {
        setTab(jumpBtn.dataset.dashJumpTab);
        return;
      }

      const scJumpBtn = e.target.closest("[data-dash-sc-jump]");
      if (scJumpBtn) {
        scSelectedId = scJumpBtn.dataset.dashScJump;
        setTab("court");
        renderSupremeCourt();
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
        shell.openConfirmModal(`Delete all ${getSuits().length} suit records from local storage? Export a JSON backup first if needed.`, () => {
          store.getState().suits = [];
          store.saveState();
          renderAll();
          shell.showToast("All suit records cleared.", "warning");
        });
      }
    });

    // Top controls
    document.getElementById("dash-data-btn").addEventListener("click", () => shell.showModal("dataBackupModal"));
    document.getElementById("dash-print-btn").addEventListener("click", () => {
      setTab("insights");
      window.print();
    });

    // Case browser filter events
    document.getElementById("dash-q").addEventListener("input", (e) => {
      filterState.q = e.target.value;
      renderCases();
    });
    document.getElementById("dash-f-status").addEventListener("change", (e) => {
      filterState.status = e.target.value;
      renderCases();
    });
    document.getElementById("dash-f-court").addEventListener("change", (e) => {
      filterState.court = e.target.value;
      renderCases();
    });
    document.getElementById("dash-f-type").addEventListener("change", (e) => {
      filterState.type = e.target.value;
      renderCases();
    });
    document.getElementById("dash-f-sort").addEventListener("change", (e) => {
      filterState.sort = e.target.value;
      renderCases();
    });
    document.getElementById("dash-reset-filters-btn").addEventListener("click", () => {
      filterState.q = "";
      filterState.status = "";
      filterState.court = "";
      filterState.type = "";
      filterState.sort = "next";
      document.getElementById("dash-q").value = "";
      document.getElementById("dash-f-status").value = "";
      document.getElementById("dash-f-court").value = "";
      document.getElementById("dash-f-type").value = "";
      document.getElementById("dash-f-sort").value = "next";
      renderCases();
    });

    document.getElementById("dash-sc-case").addEventListener("change", (e) => {
      scSelectedId = e.target.value;
      renderSupremeCourt();
    });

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
