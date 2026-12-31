/**
 * Shared navigation helper: mobile menu toggle + auth-aware header button.
 */
(function () {
  document.addEventListener("DOMContentLoaded", function () {
    const header = document.querySelector(".site-header");
    const menuBtn = document.querySelector("[data-menu-toggle]");
    if (header && menuBtn) {
      menuBtn.addEventListener("click", function () {
        const isOpen = header.classList.toggle("menu-open");
        menuBtn.setAttribute("aria-expanded", String(isOpen));
      });
    }

    // Update header login link if the user already has an active session
    const navAuthBtn = document.querySelector("[data-nav-auth]");
    if (navAuthBtn && window.OneFarmAuth && window.OneFarmAuth.getSession()) {
      navAuthBtn.textContent = "My Account";
      navAuthBtn.setAttribute("href", "dashboard.html");
    }
  });
})();
