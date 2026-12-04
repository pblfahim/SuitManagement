window.PBL_STORE = (function () {
  const STORAGE_KEY = "pbl_suit_mgmt_v3";
  const AUTH_KEY = "pbl_auth_v3";

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function readStandaloneAuth() {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return null;
      return {
        loggedIn: Boolean(parsed.loggedIn),
        userId: parsed.activeUserId || parsed.userId || "MUSFIGURE",
        fullName: parsed.fullName || "MUSFIGURE RAHAMAN",
        branchLabel: parsed.branchLabel || "OTHER: ATI BAZAR BRANCH, DHAKA SOUTH ZONE"
      };
    } catch (_) {
      return null;
    }
  }

  function createDefaultState() {
    const savedAuth = readStandaloneAuth();
    return {
      auth: savedAuth || {
        loggedIn: false,
        userId: "MUSFIGURE",
        fullName: "MUSFIGURE RAHAMAN",
        branchLabel: "OTHER: ATI BAZAR BRANCH, DHAKA SOUTH ZONE"
      },
      suits: deepClone(window.PBL_SEED.suits),
      lawOfficers: deepClone(window.PBL_SEED.lawOfficers),
      panelLawyers: deepClone(window.PBL_SEED.panelLawyers),
      opinions: deepClone(window.PBL_SEED.opinions),
      loanAccounts: deepClone(window.PBL_SEED.loanAccounts),
      circulars: deepClone(window.PBL_SEED.circulars),
      lawsPdf: deepClone(window.PBL_SEED.lawsPdf),
      necessaryLaws: deepClone(window.PBL_SEED.necessaryLaws)
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.suits)) return createDefaultState();
      return parsed;
    } catch (_) {
      return createDefaultState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota issues in restricted browsers
    }
  }

  function resetDemoData() {
    const wasLoggedIn = state.auth && state.auth.loggedIn;
    const authCopy = deepClone(state.auth);
    state = createDefaultState();
    if (wasLoggedIn) {
      state.auth = authCopy;
    }
    saveState();
  }

  function getState() {
    return state;
  }

  function escapeHtml(val) {
    if (val === null || val === undefined) return "";
    return String(val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatMoney(num) {
    const n = Number(num);
    if (!Number.isFinite(n)) return "0.00";
    try {
      return new Intl.NumberFormat("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(n);
    } catch (_) {
      return n.toFixed(2);
    }
  }

  function parseDmy(str) {
    if (!str) return null;
    const cleaned = String(str).trim().replace(/-/g, "/");
    const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(cleaned);
    if (!m) {
      const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str).trim());
      if (iso) return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
      return null;
    }
    return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  }

  function isoToDmy(isoStr, sep) {
    const s = sep || "/";
    if (!isoStr) return "";
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoStr);
    if (!m) return isoStr;
    return `${m[3]}${s}${m[2]}${s}${m[1]}`;
  }

  function dmyToIso(dmyStr) {
    if (!dmyStr) return "";
    const cleaned = String(dmyStr).trim().replace(/-/g, "/");
    const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(cleaned);
    if (!m) return "";
    return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  }

  function normalizeLoanAc(p1, p2, p3) {
    const parts = [p1, p2, p3].map((p) => String(p || "").trim()).filter(Boolean);
    return parts.join("-");
  }

  function compactLoanAc(ac) {
    return String(ac || "").replace(/[^a-zA-Z0-9]/g, "");
  }

  function findLoanAccount(acNo) {
    const clean = compactLoanAc(acNo);
    if (!clean) return null;
    const stateMatch = (state.loanAccounts || []).find((a) => compactLoanAc(a.acNo) === clean) || null;
    const seedMatch = (window.PBL_SEED.loanAccounts || []).find((a) => compactLoanAc(a.acNo) === clean) || null;
    if (stateMatch && seedMatch) return { ...seedMatch, ...stateMatch };
    if (stateMatch || seedMatch) return stateMatch || seedMatch;

    const suitMatch = (state.suits || []).find((s) => compactLoanAc(s.loanAcNo) === clean);
    if (!suitMatch) return null;
    return {
      acNo: suitMatch.loanAcNo,
      title: suitMatch.partyName || suitMatch.defendant || "Borrowing Account Holder",
      outstanding: Number(suitMatch.outstandingAmount) || Number(suitMatch.suitValue) || 0,
      clStatus: suitMatch.classificationStatus || "BL (Bad/Loss)",
      acStatus: suitMatch.presentPosition || "Linked Suit",
      accountNature: suitMatch.partyType || "",
      position: suitMatch.partyPosition || "",
      contact: suitMatch.partyContact || "",
      otherCustomerInvolved: suitMatch.otherCustomerInvolved || "No",
      address: suitMatch.partyAddress || "",
      remarks: suitMatch.partyRemarks || ""
    };
  }

  function findSuitsByLoanAc(acNo) {
    const clean = compactLoanAc(acNo);
    if (!clean) return [];
    return state.suits.filter((s) => compactLoanAc(s.loanAcNo) === clean);
  }

  function getLawOfficerByEmpId(empId) {
    return state.lawOfficers.find((o) => o.empId === empId) || null;
  }

  function getPanelLawyerByMemId(memId) {
    return state.panelLawyers.find((l) => l.memId === memId) || null;
  }

  function getSuitCounts() {
    const counts = {
      all: state.suits.length,
      approved: 0,
      new: 0,
      editAllowed: 0,
      rejected: 0,
      needApproval: 0
    };
    for (const s of state.suits) {
      if (s.status === "approved") counts.approved++;
      else if (s.status === "new") counts.new++;
      else if (s.status === "edit_allowed") counts.editAllowed++;
      else if (s.status === "rejected") counts.rejected++;
      else if (s.status === "need_approval") counts.needApproval++;
    }
    return counts;
  }

  function getSuitPanelLawyerDisplay(suit) {
    const names = (suit.panelLawyerIds || []).map((id) => {
      const l = getPanelLawyerByMemId(id);
      if (!l) return id;
      return l.contact ? `${l.name} (${l.contact})` : l.name;
    });
    return names.length ? names : ["—"];
  }

  function getSuitSecurityDisplay(suit) {
    if (!suit.securityNature && !suit.securityValue) return "";
    const ac = suit.loanAcNo || "---";
    const sec = suit.securityNature || "Security Nature";
    const val = suit.securityValue ? formatMoney(suit.securityValue) : "";
    return `[Ac No.: ${ac}, Sec Type: ${sec}, Val: ${val}]`;
  }

  function wireLoanAcInputs(p1El, p2El, p3El, onLookup) {
    const inputs = [p1El, p2El, p3El].filter(Boolean);
    if (inputs.length !== 3) return;

    function trigger() {
      const full = normalizeLoanAc(p1El.value, p2El.value, p3El.value);
      if (typeof onLookup === "function") onLookup(full);
    }

    p1El.addEventListener("paste", function (e) {
      const text = (e.clipboardData || window.clipboardData).getData("text");
      if (text && text.includes("-")) {
        e.preventDefault();
        const segs = text.trim().split("-").map((s) => s.trim());
        p1El.value = segs[0] || "";
        p2El.value = segs[1] || "";
        p3El.value = segs[2] || "";
        trigger();
      }
    });

    inputs.forEach((el, idx) => {
      el.addEventListener("input", function () {
        if (idx === 0 && el.value.length >= 4 && p2El) p2El.focus();
        if (idx === 1 && el.value.length >= 3 && p3El) p3El.focus();
      });
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          trigger();
        }
      });
      el.addEventListener("change", trigger);
    });
  }

  function getQueryParam(name) {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get(name);
    } catch (_) {
      return null;
    }
  }

  const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function isoLocal(dt) {
    return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
  }

  function isoTodayLocal() {
    return isoLocal(new Date());
  }

  function parseDateToIso(raw) {
    if (!raw) return "";
    const dt = parseDmy(raw);
    if (!dt || Number.isNaN(dt.getTime())) return "";
    return isoLocal(dt);
  }

  function isoToUtcMs(isoStr) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoStr || ""));
    if (!m) return NaN;
    return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }

  function diffCalendarDays(isoA, isoB) {
    const a = isoToUtcMs(isoA);
    const b = isoToUtcMs(isoB);
    if (Number.isNaN(a) || Number.isNaN(b)) return NaN;
    return Math.round((a - b) / 86400000);
  }

  function formatPrettyDate(raw) {
    const iso = parseDateToIso(raw);
    if (!iso) return raw ? String(raw) : "—";
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    return `${m[3]}-${SHORT_MONTHS[Number(m[2]) - 1]}-${m[1]}`;
  }

  function relativeDaysLabel(nextIso, refIso) {
    const baseIso = refIso || isoTodayLocal();
    const d = diffCalendarDays(nextIso, baseIso);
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
    return formatMoney(n);
  }

  function getSuitClaim(suit) {
    return Number(suit && suit.suitValue) || 0;
  }

  function getSuitSecurity(suit) {
    return Number(suit && suit.securityValue) || 0;
  }

  function getSuitRecovered(suit) {
    return ((suit && suit.recoveries) || []).reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
  }

  function getSuitLegalCost(suit) {
    return ((suit && suit.costs) || []).reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
  }

  function isSuitDisposed(suit) {
    return Boolean(suit && ((Array.isArray(suit.disposals) && suit.disposals.length > 0) || suit.status === "disposed"));
  }

  function getNextHearingMeta(suit, refIso) {
    const baseIso = refIso || isoTodayLocal();
    if (isSuitDisposed(suit)) return null;
    const nextIso = parseDateToIso(suit && suit.nextDate);
    if (!nextIso) {
      return { text: "No next date", cls: "chip-amber", days: NaN, nextIso: "" };
    }
    const d = diffCalendarDays(nextIso, baseIso);
    const cls = d < 0 ? "chip-red" : d <= 7 ? "chip-amber" : "chip-teal";
    return {
      text: `Next: ${formatPrettyDate(nextIso)} · ${relativeDaysLabel(nextIso, baseIso)}`,
      cls,
      days: d,
      nextIso
    };
  }

  function computePortfolioInsights() {
    const suits = Array.isArray(state.suits) ? state.suits : [];
    const refIso = isoTodayLocal();
    const open = suits.filter((s) => !isSuitDisposed(s));
    const disposed = suits.filter((s) => isSuitDisposed(s));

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
        const d = diffCalendarDays(nx, refIso);
        if (d < 0) overdue.push(s);
        else {
          if (d <= 7) week.push(s);
          if (d > 7 && d <= 30) eightToThirty.push(s);
          if (d <= 30) month.push(s);
        }
      }

      const fl = parseDateToIso(s.filingDate);
      if (fl) {
        const years = diffCalendarDays(refIso, fl) / 365.25;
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
      urgentCount: overdue.length + week.length,
      totalClaim,
      totalSecurity,
      totalRecovered,
      totalCosts,
      recoveryRate
    };
  }

  return {
    getState,
    saveState,
    resetDemoData,
    escapeHtml,
    formatMoney,
    parseDmy,
    isoToDmy,
    dmyToIso,
    isoTodayLocal,
    parseDateToIso,
    isoToUtcMs,
    diffCalendarDays,
    formatPrettyDate,
    relativeDaysLabel,
    formatCompactBdt,
    getSuitClaim,
    getSuitSecurity,
    getSuitRecovered,
    getSuitLegalCost,
    isSuitDisposed,
    getNextHearingMeta,
    computePortfolioInsights,
    normalizeLoanAc,
    compactLoanAc,
    findLoanAccount,
    findSuitsByLoanAc,
    getLawOfficerByEmpId,
    getPanelLawyerByMemId,
    getSuitCounts,
    getSuitPanelLawyerDisplay,
    getSuitSecurityDisplay,
    wireLoanAcInputs,
    getQueryParam
  };
})();
