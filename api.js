/*  
 *  Sakani API Helper (Modified for your Laravel backend)
 */

const BASE_URL = "http://127.0.0.1:8000/api";

const API = {

    /* -------------------------
       Basic Helpers
    ------------------------- */
    _headers(auth = true) {
        const h = {
            "Content-Type": "application/json",
            "Accept": "application/json"
        };

        if (auth) {
            const token = localStorage.getItem("sakani_token");
            if (token) h["Authorization"] = `Bearer ${token}`;
        }

        return h;
    },

    async _req(method, path, body = null, auth = true) {
        const opts = { method, headers: this._headers(auth) };

        if (body) opts.body = JSON.stringify(body);

        try {
            const res = await fetch(BASE_URL + path, opts);
            const data = await res.json();
            if (!res.ok) throw data;
            return { ok: true, data };
        } catch (err) {
            return { ok: false, error: err };
        }
    },

    /* -------------------------
       Auth
    ------------------------- */
    async register(name, email, password, phone, role) {
        return this._req("POST", "/auth/register", {
            name, email, password, phone, role
        }, false);
    },

    async login(email, password) {
        return this._req("POST", "/auth/login", { email, password }, false);
    },

    async logout() {
        const r = await this._req("POST", "/logout");
        localStorage.removeItem("sakani_token");
        localStorage.removeItem("sakani_user");
        return r;
    },

    async getUser() {
        return this._req("GET", "/user");
    },

    /* -------------------------
       Real Estates (Your Backend)
    ------------------------- */

    // GET /real-estates
    async getProperties(params = {}) {
        const q = new URLSearchParams(params).toString();
        return this._req("GET", "/real-estates" + (q ? "?" + q : ""));
    },

    // GET /real-estates/{id}
    async getProperty(id) {
        return this._req("GET", "/real-estates/" + id);
    },

    // POST /real-estates (multipart/form-data)
    async addProperty(formData) {
        const token = localStorage.getItem("sakani_token");

        try {
            const res = await fetch(BASE_URL + "/real-estates", {
                method: "POST",
                headers: {
                    "Accept": "application/json",
                    ...(token ? { "Authorization": `Bearer ${token}` } : {})
                },
                body: formData
            });

            const data = await res.json();
            if (!res.ok) throw data;

            return { ok: true, data };
        } catch (err) {
            return { ok: false, error: err };
        }
    },

    // PUT /real-estates/{id}
    async updateProperty(id, formData) {
        formData.append("_method", "PUT");

        const token = localStorage.getItem("sakani_token");

        try {
            const res = await fetch(BASE_URL + "/real-estates/" + id, {
                method: "POST",
                headers: {
                    "Accept": "application/json",
                    ...(token ? { "Authorization": `Bearer ${token}` } : {})
                },
                body: formData
            });

            const data = await res.json();
            if (!res.ok) throw data;

            return { ok: true, data };
        } catch (err) {
            return { ok: false, error: err };
        }
    },

    // DELETE /real-estates/{id}
    async deleteProperty(id) {
        return this._req("DELETE", "/real-estates/" + id);
    },

    /* -------------------------
       Subscriptions
    ------------------------- */

    // GET /packages
    async getPackages() {
        return this._req("GET", "/packages", null, false);
    },

    // GET /subscriptions/current
    async getCurrentSubscription() {
        return this._req("GET", "/subscriptions/current");
    },

    // POST /subscriptions/subscribe
    async subscribe(packageId) {
        return this._req("POST", "/subscriptions/subscribe", { package_id: packageId });
    },

    /* -------------------------
       Session Helpers
    ------------------------- */
    saveSession(token, user) {
        localStorage.setItem("sakani_token", token);
        localStorage.setItem("sakani_user", JSON.stringify(user));
    },

    getSession() {
        return {
            token: localStorage.getItem("sakani_token"),
            user: JSON.parse(localStorage.getItem("sakani_user") || "null")
        };
    },

    isLoggedIn() {
        return !!localStorage.getItem("sakani_token");
    },

    requireAuth(redirectTo = "login.html") {
        if (!this.isLoggedIn()) window.location.href = redirectTo;
    }
};
