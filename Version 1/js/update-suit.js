(function () {
  document.addEventListener("DOMContentLoaded", function () {
    const store = window.PBL_STORE;
    const esc = store.escapeHtml;
    const state = store.getState();
    const seed = window.PBL_SEED;

    let activeOption = "Present Status";
    let selectedSuitId = "";

    const ac1 = document.getElementById("up-ac-1");
    const ac2 = document.getElementById("up-ac-2");
    const ac3 = document.getElementById("up-ac-3");
    const suitSelect = document.getElementById("up-suit-select");
    const acBody = document.getElementById("up-involved-ac-body");
    const subcard = document.getElementById("up-param-subcard");

    document.getElementById("up-sample-chips").innerHTML =
      `<span class="text-muted" style="font-size:0.7rem;">Quick select:</span>` +
      state.loanAccounts.slice(0, 4).map((a) =>
        `<button type="button" class="sample-ac-chip" data-sample-ac="${esc(a.acNo)}">${esc(a.acNo)}</button>`
      ).join("");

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
      if (activeOption === "Present Status") {
        return (suit.history || []).map((h, i) => ({ idx: i, suitName: suit.caseNo, date: h.date, forText: h.forStage, remarks: h.remarks }));
      }
      if (activeOption === "Legal Cost") {
        return (suit.costs || []).map((c, i) => ({ idx: i, suitName: suit.caseNo, date: c.date, forText: `${c.head} (${store.formatMoney(c.amount)})`, remarks: c.remarks }));
      }
      if (activeOption === "Disposal") {
        return (suit.disposals || []).map((d, i) => ({ idx: i, suitName: suit.caseNo, date: d.date, forText: d.mode, remarks: d.remarks }));
      }
      if (activeOption === "Recovery") {
        return (suit.recoveries || []).map((r, i) => ({ idx: i, suitName: suit.caseNo, date: r.date, forText: `${r.mode} (${store.formatMoney(r.amount)})`, remarks: r.remarks }));
      }
      return (suit.certificates || []).map((c, i) => ({ idx: i, suitName: suit.caseNo, date: c.date, forText: `Cert #${c.certNo}`, remarks: c.remarks }));
    }

    function renderHistoryTable() {
      window.PBL_EXPORT.mountTable({
        container: document.getElementById("up-history-mount"),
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
        rows: getHistoryRows(),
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
          window.PBL_SHELL.showToast("Parameter entry deleted.", "success");
        }
      });
    }

    function handleParamSave(e) {
      e.preventDefault();
      const suit = state.suits.find((s) => s.id === selectedSuitId);
      if (!suit) {
        window.PBL_SHELL.showToast("Please select a Loan A/C and Suit/Case Name first.", "warning");
        return;
      }

      if (activeOption === "Present Status") {
        const dt = store.isoToDmy(document.getElementById("ps-next-date").value);
        const stage = document.getElementById("ps-for").value;
        const remarks = document.getElementById("ps-remarks").value.trim();
        if (!dt || !stage) {
          window.PBL_SHELL.showToast("Next Date and For stage are required.", "danger");
          return;
        }
        suit.nextDate = dt;
        suit.presentPosition = stage;
        suit.history = suit.history || [];
        suit.history.unshift({ date: dt, forStage: stage, remarks });
      } else if (activeOption === "Legal Cost") {
        const dt = store.isoToDmy(document.getElementById("lc-date").value);
        const head = document.getElementById("lc-head").value;
        const amount = Number(document.getElementById("lc-amount").value) || 0;
        const remarks = document.getElementById("lc-remarks").value.trim();
        if (!dt || !head || amount <= 0) {
          window.PBL_SHELL.showToast("Date, Cost Head, and positive Amount are required.", "danger");
          return;
        }
        suit.costs = suit.costs || [];
        suit.costs.unshift({ date: dt, head, amount, remarks });
      } else if (activeOption === "Disposal") {
        const dt = store.isoToDmy(document.getElementById("dp-date").value);
        const mode = document.getElementById("dp-mode").value;
        const remarks = document.getElementById("dp-remarks").value.trim();
        if (!dt || !mode) {
          window.PBL_SHELL.showToast("Disposal Date and Mode are required.", "danger");
          return;
        }
        suit.presentPosition = mode;
        suit.disposals = suit.disposals || [];
        suit.disposals.unshift({ date: dt, mode, remarks });
      } else if (activeOption === "Recovery") {
        const dt = store.isoToDmy(document.getElementById("rc-date").value);
        const mode = document.getElementById("rc-mode").value;
        const amount = Number(document.getElementById("rc-amount").value) || 0;
        const remarks = document.getElementById("rc-remarks").value.trim();
        if (!dt || !mode || amount <= 0) {
          window.PBL_SHELL.showToast("Recovery Date, Mode, and Amount are required.", "danger");
          return;
        }
        suit.recoveries = suit.recoveries || [];
        suit.recoveries.unshift({ date: dt, mode, amount, remarks });
      } else {
        const dt = store.isoToDmy(document.getElementById("ct-date").value);
        const certNo = document.getElementById("ct-no").value.trim();
        const remarks = document.getElementById("ct-remarks").value.trim();
        if (!dt || !certNo) {
          window.PBL_SHELL.showToast("Certificate Date and Certificate No. are required.", "danger");
          return;
        }
        suit.certificates = suit.certificates || [];
        suit.certificates.unshift({ date: dt, certNo, remarks });
      }

      store.saveState();
      renderSubcardForm();
      renderHistoryTable();
      window.PBL_SHELL.showToast(`${activeOption} saved for ${suit.caseNo}.`, "success");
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

    document.querySelectorAll("[data-sample-ac]").forEach((chip) => {
      chip.addEventListener("click", function () {
        const parts = this.dataset.sampleAc.split("-");
        ac1.value = parts[0] || "";
        ac2.value = parts[1] || "";
        ac3.value = parts[2] || "";
        onLoanAcLookup(this.dataset.sampleAc);
      });
    });

    document.querySelectorAll('input[name="up-param-opt"]').forEach((radio) => {
      radio.addEventListener("change", function () {
        activeOption = this.value;
        renderSubcardForm();
        renderHistoryTable();
      });
    });

    renderSubcardForm();
    renderHistoryTable();
  });
})();
