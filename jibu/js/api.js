// Only place the Apps Script URL is configured.
const API_CONFIG = {
  BASE_URL: "https://script.google.com/macros/s/AKfycbxm-4d6vmcfjHk7-f-M5KTAZ_rgJEO20o7JpX1rWqOqkn2qSzuqiFIo9Kfgxz95xZ_Z/exec"
};

const API = {
  token: () => sessionStorage.getItem("ebms_token"),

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
      sessionStorage.removeItem("ebms_token");
      location.reload();
    }

    if (!json.ok) {
      const err = new Error(json.error || "Server error");
      if (json.code === "PAUSED") err.code = "PAUSED";
      throw err;
    }

    return json.data;
  },

  status: () => API.call("status"),
  login: (u, p) => API.call("login", { username: u, password: p }),
  dashboard: (f) => API.call("dashboard", f)
};
