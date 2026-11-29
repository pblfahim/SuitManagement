(function () {
  document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("login-brand-logo").innerHTML = window.PBL_SVG.brandLogo(false, true);
    document.getElementById("login-illustration").innerHTML = window.PBL_SVG.loginIllustration;

    const userEl = document.getElementById("login-user-id");
    const pwdEl = document.getElementById("login-password");

    document.getElementById("toggle-password-btn").addEventListener("click", function () {
      const showing = pwdEl.type === "text";
      pwdEl.type = showing ? "password" : "text";
      document.getElementById("eye-icon-open").classList.toggle("d-none", !showing);
      document.getElementById("eye-icon-closed").classList.toggle("d-none", showing);
    });

    const fillBtn = document.getElementById("fill-demo-btn");
    if (fillBtn) {
      fillBtn.addEventListener("click", function () {
        userEl.value = "MUSFIGURE";
        pwdEl.value = "pubali@2026";
        userEl.focus();
      });
    }

    document.getElementById("forgot-password-link").addEventListener("click", function () {
      const el = document.getElementById("forgotModal");
      if (window.bootstrap && window.bootstrap.Modal) {
        window.bootstrap.Modal.getOrCreateInstance(el).show();
      } else {
        el.classList.add("show");
        el.style.display = "block";
      }
    });

    document.getElementById("login-form").addEventListener("submit", function (e) {
      e.preventDefault();
      const userId = userEl.value.trim().toUpperCase();
      const pwd = pwdEl.value;
      const helper = document.getElementById("login-helper-msg");

      if (!userId || !pwd) {
        helper.textContent = "Please enter a valid PIBS User ID and Password";
        helper.classList.remove("text-muted");
        helper.classList.add("text-danger", "fw-bold");
        userEl.classList.toggle("is-invalid", !userId);
        pwdEl.classList.toggle("is-invalid", !pwd);
        return;
      }

      userEl.classList.remove("is-invalid");
      pwdEl.classList.remove("is-invalid");

      const store = window.PBL_STORE;
      const auth = store.getState().auth;
      auth.loggedIn = true;
      auth.userId = userId;
      auth.fullName = userId === "MUSFIGURE" ? "MUSFIGURE RAHAMAN" : userId;
      auth.branchLabel = "OTHER: ATI BAZAR BRANCH, DHAKA SOUTH ZONE";
      store.saveState();

      window.location.href = "suit-list.html";
    });
  });
})();
