/**
 * OneFarm Authentication Adapter (js/auth-config.js)
 * --------------------------------------------------------------------------
 * This single file connects the OneFarm website to the same login and
 * password-reset backend used by your mobile app.
 *
 * HOW TO CONNECT YOUR APP BACKEND LATER:
 * 1. Change `PROVIDER` below from 'demo' to 'rest' (for your own API),
 *    or plug in your Firebase / Supabase SDK calls inside the methods below.
 * 2. Set `API_BASE_URL` to your backend URL (e.g., 'https://api.one-farm.net').
 * 3. Configure your password-reset emails to link to:
 *      https://one-farm.net/reset-password?token=YOUR_RESET_TOKEN
 *    (Also works with Firebase `?oobCode=...` and Supabase `#access_token=...`)
 */

(function () {
  const AUTH_CONFIG = {
    // Options: 'demo' | 'rest'
    // Keep 'demo' while testing locally; switch to 'rest' when your API is live.
    PROVIDER: "demo",

    // Your app's authentication API base URL (used when PROVIDER === 'rest')
    API_BASE_URL: "https://api.one-farm.net",

    // REST API endpoints (adjust paths to match your backend)
    ENDPOINTS: {
      login: "/auth/login",
      forgotPassword: "/auth/forgot-password",
      resetPassword: "/auth/reset-password",
      logout: "/auth/logout",
      me: "/auth/me",
    },

    // Optional social sign-in buttons on login.html (set false to hide)
    ENABLE_GOOGLE_SIGNIN: true,
    ENABLE_APPLE_SIGNIN: true,

    // Optional mobile app deep link shown after password reset succeeds
    APP_DEEP_LINK: "onefarm://login",

    // Storage key for web session
    SESSION_STORAGE_KEY: "onefarm_web_session",
  };

  function readStorage(key) {
    try {
      const raw = localStorage.getItem(key) || sessionStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function writeStorage(key, value, remember) {
    try {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
      const target = remember ? localStorage : sessionStorage;
      target.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  function clearStorage(key) {
    try {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    } catch {
      // Ignore
    }
  }

  /**
   * Reads a password-reset token from the URL query string or hash fragment.
   * Supports:
   *  - Custom API:  ?token=...&email=...
   *  - Firebase:    ?oobCode=...&mode=resetPassword
   *  - Supabase:    #access_token=...&type=recovery
   *  - Cognito:     ?code=...&email=...
   */
  function parseResetTokenFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(
      window.location.hash.startsWith("#") ? window.location.hash.slice(1) : ""
    );

    const token =
      params.get("token") ||
      params.get("oobCode") ||
      params.get("code") ||
      hashParams.get("access_token") ||
      hashParams.get("token") ||
      "";

    const email = params.get("email") || hashParams.get("email") || "";
    const mode = params.get("mode") || hashParams.get("type") || "";

    return { token: token.trim(), email: email.trim(), mode: mode.trim() };
  }

  async function apiRequest(path, body, token) {
    const headers = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const response = await fetch(`${AUTH_CONFIG.API_BASE_URL}${path}`, {
      method: body ? "POST" : "GET",
      headers,
      credentials: "include",
      body: body ? JSON.stringify(body) : undefined,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || data.error || "Request failed. Please try again.");
    }
    return data;
  }

  const OneFarmAuth = {
    config: AUTH_CONFIG,
    parseResetTokenFromUrl,

    getSession() {
      return readStorage(AUTH_CONFIG.SESSION_STORAGE_KEY);
    },

    async login({ email, password, remember = true }) {
      if (!email || !password) {
        throw new Error("Please enter both your email and password.");
      }

      if (AUTH_CONFIG.PROVIDER === "demo") {
        await new Promise((r) => setTimeout(r, 350));
        const session = {
          user: {
            email: email.trim().toLowerCase(),
            name: email.split("@")[0].replace(/[._-]+/g, " "),
            farmName: "Demo Family Farm",
            role: "Owner",
          },
          accessToken: "demo-session-token",
          isDemo: true,
          signedInAt: new Date().toISOString(),
        };
        writeStorage(AUTH_CONFIG.SESSION_STORAGE_KEY, session, remember);
        return session;
      }

      const data = await apiRequest(AUTH_CONFIG.ENDPOINTS.login, {
        email: email.trim(),
        password,
      });

      const session = {
        user: data.user || { email: email.trim(), name: email.split("@")[0] },
        accessToken: data.accessToken || data.token || null,
        isDemo: false,
        signedInAt: new Date().toISOString(),
      };
      writeStorage(AUTH_CONFIG.SESSION_STORAGE_KEY, session, remember);
      return session;
    },

    async signInWithProvider(providerName) {
      if (AUTH_CONFIG.PROVIDER === "demo") {
        await new Promise((r) => setTimeout(r, 300));
        const session = {
          user: {
            email: `farmer@${providerName.toLowerCase()}.example`,
            name: `${providerName} User`,
            farmName: "Demo Family Farm",
            role: "Owner",
          },
          accessToken: "demo-oauth-token",
          isDemo: true,
          signedInAt: new Date().toISOString(),
        };
        writeStorage(AUTH_CONFIG.SESSION_STORAGE_KEY, session, true);
        return session;
      }

      // Redirect to your backend's OAuth start URL (e.g. /auth/google or /auth/apple)
      window.location.href = `${AUTH_CONFIG.API_BASE_URL}/auth/${providerName.toLowerCase()}?redirect=${encodeURIComponent(
        window.location.origin + "/dashboard.html"
      )}`;
    },

    async requestPasswordReset(email) {
      if (!email || !email.includes("@")) {
        throw new Error("Please enter a valid email address.");
      }

      if (AUTH_CONFIG.PROVIDER === "demo") {
        await new Promise((r) => setTimeout(r, 400));
        const demoToken = "demo-" + Math.random().toString(36).slice(2, 12);
        return {
          ok: true,
          demoResetUrl: `reset-password.html?token=${encodeURIComponent(
            demoToken
          )}&email=${encodeURIComponent(email.trim())}`,
        };
      }

      await apiRequest(AUTH_CONFIG.ENDPOINTS.forgotPassword, {
        email: email.trim(),
        resetUrl: `${window.location.origin}/reset-password.html`,
      });
      return { ok: true };
    },

    async confirmPasswordReset({ token, email, newPassword }) {
      if (!token) {
        throw new Error("This reset link is missing a valid token. Please request a new one.");
      }
      if (!newPassword || newPassword.length < 8) {
        throw new Error("Password must be at least 8 characters long.");
      }

      if (AUTH_CONFIG.PROVIDER === "demo") {
        await new Promise((r) => setTimeout(r, 450));
        return { ok: true };
      }

      await apiRequest(AUTH_CONFIG.ENDPOINTS.resetPassword, {
        token,
        email: email || undefined,
        newPassword,
      });
      return { ok: true };
    },

    async logout() {
      const session = this.getSession();
      clearStorage(AUTH_CONFIG.SESSION_STORAGE_KEY);
      if (AUTH_CONFIG.PROVIDER !== "demo" && session?.accessToken) {
        try {
          await apiRequest(AUTH_CONFIG.ENDPOINTS.logout, {}, session.accessToken);
        } catch {
          // Session already cleared locally
        }
      }
    },
  };

  window.OneFarmAuth = OneFarmAuth;
})();
