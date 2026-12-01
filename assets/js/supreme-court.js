(function () {
  document.addEventListener("DOMContentLoaded", function () {
    const store = window.PBL_STORE;
    const shell = window.PBL_SHELL;
    const seed = window.PBL_SEED;
    const esc = store.escapeHtml;

    let selectedId = store.getQueryParam("suitId") || "";

    function getSuits() {
      const st = store.getState();
      return Array.isArray(st.suits) ? st.suits : [];
    }

    function renderSelectedSuit() {
      const selEl = document.getElementById("sc-case-select");
      const mountEl = document.getElementById("sc-case-mount");
      const suits = getSuits();

      if (!suits.length) {
        selEl.innerHTML = `<option value="">No suits in ledger</option>`;
        mountEl.innerHTML = `
          <div class="dash-empty-box">
            <h5 class="fw-bold mb-1">No suits available</h5>
            <p class="small text-muted mb-3">Create a suit first before logging Supreme Court verification results.</p>
            <a href="suit-create.html" class="btn btn-pbl-green btn-sm">+ Create New Suit</a>
          </div>
        `;
        return;
      }

      selEl.innerHTML = suits
        .map((s) => `<option value="${esc(s.id)}">${esc(s.caseNo)} &mdash; ${esc(s.partyName || s.defendant || "—")} (${esc(s.court || "—")})</option>`)
        .join("");

      if (!selectedId || !suits.some((s) => s.id === selectedId)) {
        const highCourtSuit = suits.find((s) => String(s.court || "").toLowerCase().includes("high court"));
        selectedId = highCourtSuit ? highCourtSuit.id : suits[0].id;
      }
      selEl.value = selectedId;

      const suit = suits.find((s) => s.id === selectedId);
      if (!suit) return;

      const nextIso = parseNextIso(suit);
      const logs = Array.isArray(suit.scLog) ? suit.scLog : [];
      const refIso = store.isoTodayLocal();
      const nextMeta = store.getNextHearingMeta(suit, refIso);

      mountEl.innerHTML = `
        <div class="inner-subcard">
          <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
            <div>
              <h4 class="h6 fw-bold mb-1">${esc(suit.caseNo)}</h4>
              <div class="small text-muted">${esc(suit.court || "—")} &bull; ${esc(suit.caseCategory || "—")} &bull; ${esc(suit.zone || "")}${suit.branch ? ` / ${esc(suit.branch)}` : ""}</div>
            </div>
            ${nextMeta ? `<span class="dash-chip ${nextMeta.cls}">${esc(nextMeta.text)}</span>` : ""}
          </div>
          <div class="d-flex flex-wrap gap-2 mb-3">
            <span class="dash-chip">Stage: ${esc(suit.presentPosition || "—")}</span>
            ${suit.loanAcNo ? `<span class="dash-chip font-mono-num">A/C: ${esc(suit.loanAcNo)}</span>` : ""}
          </div>
          <div class="d-flex flex-wrap gap-2">
            <button type="button" class="btn btn-pbl-soft btn-sm" id="sc-copy-btn">Copy Case No.</button>
            <a class="btn btn-pbl-green btn-sm" href="https://www.supremecourt.gov.bd" target="_blank" rel="noopener noreferrer">Open supremecourt.gov.bd &nearr;</a>
            <button type="button" class="btn btn-pbl-soft btn-sm" id="sc-dossier-btn">Inspect Dossier</button>
          </div>
        </div>

        <form id="sc-log-form" class="mb-4">
          <h4 class="section-heading-green">Log Court Verification Result</h4>
          <div class="row g-2">
            <div class="col-12">
              <label class="pbl-form-label" for="sc-note">Order, Result, or Remark <span class="req-star">*</span></label>
              <textarea id="sc-note" rows="3" class="form-control form-control-sm-pbl" placeholder="e.g. Cause list checked; rule hearing adjourned for two weeks." required></textarea>
            </div>
            <div class="col-md-6">
              <label class="pbl-form-label" for="sc-next-date">Updated Next Hearing Date (optional)</label>
              <input type="date" id="sc-next-date" class="form-control form-control-sm-pbl" value="${esc(nextIso)}">
            </div>
            <div class="col-md-6">
              <label class="pbl-form-label" for="sc-position">Updated Present Position</label>
              <select id="sc-position" class="form-select form-select-sm-pbl">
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
          <h4 class="section-heading-green">Previous Checks for This Suit (${logs.length})</h4>
          ${
            logs.length
              ? `<div class="sc-timeline">${logs
                  .slice()
                  .reverse()
                  .map(
                    (l) => `
                      <div class="sc-tl-item">
                        <div class="d-flex justify-content-between align-items-center gap-2 mb-1">
                          <span class="small fw-bold font-mono-num">${esc(store.formatPrettyDate(l.date))}</span>
                          ${l.nextDate ? `<span class="dash-chip font-mono-num">Next: ${esc(store.formatPrettyDate(l.nextDate))}</span>` : ""}
                        </div>
                        <div class="small text-secondary">${esc(l.text)}</div>
                      </div>
                    `
                  )
                  .join("")}</div>`
              : `<p class="small text-muted mb-0">No Supreme Court checks recorded for this suit yet.</p>`
          }
        </div>
      `;

      document.getElementById("sc-copy-btn").addEventListener("click", () => {
        shell.copyText(suit.caseNo, "Case number copied to clipboard.");
      });

      document.getElementById("sc-dossier-btn").addEventListener("click", () => {
        shell.openSuitDetailModal(suit.id, renderAll);
      });

      document.getElementById("sc-log-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const note = document.getElementById("sc-note").value.trim();
        const nxIso = document.getElementById("sc-next-date").value;
        const pos = document.getElementById("sc-position").value;

        if (!note) {
          shell.showToast("Please enter the court result or order remark first.", "warning");
          return;
        }

        const flIso = store.parseDateToIso(suit.filingDate);
        if (nxIso && flIso && nxIso < flIso) {
          shell.showToast("Next hearing date cannot be earlier than filing date.", "danger");
          return;
        }

        if (!Array.isArray(suit.scLog)) suit.scLog = [];
        const nxDmy = nxIso ? store.isoToDmy(nxIso, "/") : "";
        suit.scLog.push({
          date: store.isoToDmy(store.isoTodayLocal(), "/"),
          text: note,
          nextDate: nxDmy
        });

        if (nxDmy) suit.nextDate = nxDmy;
        if (pos) suit.presentPosition = pos;

        if (!Array.isArray(suit.history)) suit.history = [];
        suit.history.push({
          date: nxDmy || store.isoToDmy(store.isoTodayLocal(), "/"),
          forStage: pos || suit.presentPosition || "Supreme Court Check",
          remarks: `[SC Check] ${note}`
        });

        store.saveState();
        renderAll();
        shell.showToast("Supreme Court check saved to live suit record.", "success");
      });
    }

    function parseNextIso(suit) {
      return store.parseDateToIso(suit && suit.nextDate);
    }

    function renderRecentAllLogs() {
      const suits = getSuits();
      const mount = document.getElementById("sc-recent-all-mount");
      const chip = document.getElementById("sc-total-logs-chip");
      const meta = document.getElementById("sc-live-meta");

      const allLogs = [];
      suits.forEach((s) => {
        (s.scLog || []).forEach((l) => {
          allLogs.push({
            suitId: s.id,
            caseNo: s.caseNo,
            date: l.date,
            iso: store.parseDateToIso(l.date) || "",
            text: l.text
          });
        });
      });

      allLogs.sort((a, b) => b.iso.localeCompare(a.iso));
      chip.textContent = String(allLogs.length);
      meta.textContent = `${allLogs.length} Logged Court Check${allLogs.length === 1 ? "" : "s"}`;

      if (!allLogs.length) {
        mount.innerHTML = `<p class="small text-muted mb-0">No Supreme Court verification entries logged across suits yet.</p>`;
        return;
      }

      mount.innerHTML = `<div class="dash-alert-list">${allLogs
        .slice(0, 8)
        .map(
          (l) => `
            <button type="button" class="sc-recent-item" data-sc-select-id="${esc(l.suitId)}">
              <div class="d-flex justify-content-between align-items-center gap-2 mb-1">
                <strong class="small text-dark">${esc(l.caseNo)}</strong>
                <span class="small font-mono-num text-muted">${esc(store.formatPrettyDate(l.date))}</span>
              </div>
              <div class="small text-secondary">${esc(l.text)}</div>
            </button>
          `
        )
        .join("")}</div>`;
    }

    function renderAll() {
      renderSelectedSuit();
      renderRecentAllLogs();
      shell.updateAlertBadges();
    }

    document.getElementById("sc-case-select").addEventListener("change", (e) => {
      selectedId = e.target.value;
      renderSelectedSuit();
    });

    document.addEventListener("click", (e) => {
      const pick = e.target.closest("[data-sc-select-id]");
      if (pick) {
        selectedId = pick.dataset.scSelectId;
        renderSelectedSuit();
      }
    });

    renderAll();
  });
})();
