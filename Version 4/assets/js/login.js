(function () {
  const AUTH_KEY = "pbl_auth_v3";
  const STORE_KEY = "pbl_suit_mgmt_v3";
  const DEFAULT_BRANCH = "OTHER: ATI BAZAR BRANCH, DHAKA SOUTH ZONE";

  function getSavedAuth() {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function persistAuthSession(authPayload, rememberId) {
    try {
      localStorage.setItem(
        AUTH_KEY,
        JSON.stringify({
          loggedIn: authPayload.loggedIn,
          userId: rememberId ? authPayload.userId : "",
          activeUserId: authPayload.userId,
          fullName: authPayload.fullName,
          branchLabel: authPayload.branchLabel
        })
      );

      // Keep main Version 3 store synced if already initialized in browser
      const rawStore = localStorage.getItem(STORE_KEY);
      if (rawStore) {
        const parsed = JSON.parse(rawStore);
        if (parsed && Array.isArray(parsed.suits)) {
          parsed.auth = authPayload;
          localStorage.setItem(STORE_KEY, JSON.stringify(parsed));
        }
      }
    } catch (_) {
      // Ignore storage quota or private-mode restriction errors
    }
  }

  function showForgotModal() {
    const el = document.getElementById("forgotModal");
    if (!el) return;
    if (window.bootstrap && window.bootstrap.Modal) {
      window.bootstrap.Modal.getOrCreateInstance(el).show();
    } else {
      el.classList.add("show");
      el.style.display = "block";
    }
  }

  function hideModalFallback(el) {
    if (!el) return;
    el.classList.remove("show");
    el.style.display = "none";
  }

  document.addEventListener("DOMContentLoaded", function () {
    const userEl = document.getElementById("login-user-id");
    const pwdEl = document.getElementById("login-password");
    const rememberEl = document.getElementById("remember-user-check");
    const helperEl = document.getElementById("login-helper-msg");
    const toggleBtn = document.getElementById("toggle-password-btn");
    const fillBtn = document.getElementById("fill-demo-btn");
    const forgotBtn = document.getElementById("forgot-password-link");
    const submitBtn = document.getElementById("login-submit-btn");
    const formEl = document.getElementById("login-form");

    const saved = getSavedAuth();
    if (saved && saved.userId === "") {
      userEl.value = "";
      rememberEl.checked = false;
    } else if (saved && saved.userId) {
      userEl.value = saved.userId;
      rememberEl.checked = true;
    }

    function clearErrorState() {
      userEl.classList.remove("is-invalid");
      pwdEl.classList.remove("is-invalid");
      helperEl.textContent = "Please enter a valid PIBS User ID and Password";
      helperEl.classList.remove("text-danger", "fw-bold");
    }

    userEl.addEventListener("input", clearErrorState);
    pwdEl.addEventListener("input", clearErrorState);

    toggleBtn.addEventListener("click", function () {
      const showing = pwdEl.type === "text";
      pwdEl.type = showing ? "password" : "text";
      toggleBtn.setAttribute("aria-pressed", String(!showing));
      toggleBtn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
      document.getElementById("eye-icon-open").classList.toggle("d-none", !showing);
      document.getElementById("eye-icon-closed").classList.toggle("d-none", showing);
    });

    if (fillBtn) {
      fillBtn.addEventListener("click", function () {
        userEl.value = "MUSFIGURE";
        pwdEl.value = "pubali@2026";
        rememberEl.checked = true;
        clearErrorState();
        userEl.focus();
      });
    }

    forgotBtn.addEventListener("click", showForgotModal);

    // Offline fallback if Bootstrap JS is unavailable
    document.addEventListener("click", function (e) {
      if (window.bootstrap && window.bootstrap.Modal) return;
      const dismissBtn = e.target.closest('[data-bs-dismiss="modal"]');
      if (dismissBtn) {
        hideModalFallback(dismissBtn.closest(".modal"));
      }
    });

    formEl.addEventListener("submit", function (e) {
      e.preventDefault();
      const userId = userEl.value.trim().toUpperCase();
      const pwd = pwdEl.value;

      if (!userId || !pwd) {
        helperEl.textContent = "Please enter a valid PIBS User ID and Password";
        helperEl.classList.add("text-danger", "fw-bold");
        userEl.classList.toggle("is-invalid", !userId);
        pwdEl.classList.toggle("is-invalid", !pwd);
        (userId ? pwdEl : userEl).focus();
        return;
      }

      clearErrorState();
      submitBtn.disabled = true;
      submitBtn.textContent = "Signing in...";

      const authPayload = {
        loggedIn: true,
        userId: userId,
        fullName: userId === "MUSFIGURE" ? "MUSFIGURE RAHAMAN" : userId,
        branchLabel: DEFAULT_BRANCH
      };

      persistAuthSession(authPayload, rememberEl.checked);
      window.location.href = "suit-list.html";
    });
  });
})();
