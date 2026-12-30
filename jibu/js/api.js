// Only place the Apps Script URL is configured.
const API_CONFIG = {
  BASE_URL: "https://script.google.com/macros/s/AKfycbxm-4d6vmcfjHk7-f-M5KTAZ_rgJEO20o7JpX1rWqOqkn2qSzuqiFIo9Kfgxz95xZ_Z/exec",
  TOKEN_KEY: "ebms_token"
};

const storage = {
  get(key) {
    try {
      return localStorage.getItem(key) ?? sessionStorage.getItem(key);
    } catch (_) {
      return sessionStorage.getItem(key);
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (_) {
      // Fallback if localStorage is blocked (e.g., strict privacy mode)
    }
    try {
      sessionStorage.setItem(key, value);
    } catch (_) {}
  },
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch (_) {}
    try {
      sessionStorage.removeItem(key);
    } catch (_) {}
  }
};

const API = {
  token: () => storage.get(API_CONFIG.TOKEN_KEY),
  setToken: (token) => {
    if (token) storage.set(API_CONFIG.TOKEN_KEY, token);
    else storage.remove(API_CONFIG.TOKEN_KEY);
  },
  clearToken: () => storage.remove(API_CONFIG.TOKEN_KEY),

  async call(action, data = {}) {
    if (!API_CONFIG.BASE_URL || API_CONFIG.BASE_URL.startsWith("INSERT")) {
      throw new Error("NOT_CONFIGURED");
    }

    let res;
    try {
      // text/plain avoids CORS preflight, which Apps Script cannot answer
      res = await fetch(API_CONFIG.BASE_URL, {
        method: "POST",
        redirect: "follow",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify({
          action,
          data,
          token: this.token()
        })
      });
    } catch (e) {
      throw new Error("Network error. Check your connection.");
    }

    const txt = await res.text();
    let json;
    try {
      json = JSON.parse(txt);
    } catch (e) {
      const hint = /<html|<!doctype/i.test(txt)
        ? "Apps Script returned a web page, not data. Redeploy as Web app: Execute as Me, Access = Anyone, and use the URL ending in /exec."
        : "Invalid server response: " + txt.slice(0, 120);
      throw new Error(hint + " (HTTP " + res.status + ")");
    }

    if (json.code === "AUTH_EXPIRED") {
      this.clearToken();
      location.reload();
    }

    if (!json.ok) {
      const err = new Error(json.error || "Server error");
      if (json.code === "PAUSED") err.code = "PAUSED";
      throw err;
    }

    if (json.data && json.data.token) {
      this.setToken(json.data.token);
    }

    return json.data;
  },

  status: () => API.call("status"),
  login: async (u, p) => {
    const data = await API.call("login", { username: u, password: p });
    if (data && data.token) API.setToken(data.token);
    return data;
  },
  logout: () => {
    API.clearToken();
  },
  dashboard: (f) => API.call("dashboard", f)
};
