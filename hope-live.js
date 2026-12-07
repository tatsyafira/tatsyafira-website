/* Circle of Hope · update Opportunities yang sudah disetujui Syafira (tabel opp_updates di Supabase).
   Dipasang tepat setelah hope-data.js. Pakai salinan terakhir dulu (cepat), lalu ambil yang terbaru. */
(function () {
    "use strict";
    var HC = window.HC; if (!HC) return;
    var URL = "https://gtaljywggqalmfqizjhj.supabase.co/rest/v1/opp_updates?select=id,action,target,opp,program,reviewed_at&status=eq.approved&order=reviewed_at.asc,id.asc";
    var KEY = "sb_publishable_Lvgk-7rPMaxhO7TAOdGp6Q_MWACHYtR";
    var CACHE = "hc_opp_live_v1";
    var STATUS = { Buka: 1, Segera: 1, Cek: 1, Pantau: 1, Tutup: 1, Jeda: 1 };
    var TYPE = { S1: 1, S2: 1, Exchange: 1, Pendek: 1, Magang: 1, SMA: 1 };
    var GROUP = { study: 1, exchange: 1, short: 1, internship: 1, highschool: 1 };
    var base = { opps: HC.OPPORTUNITIES.slice(), progs: HC.PROGRAMS.slice(), checked: HC.OPP_CHECKED };

    function str(v, n) { return typeof v === "string" ? v.trim().slice(0, n || 160) : ""; }
    function date(a) { return Array.isArray(a) && a.length === 3 && a.every(function (x) { return typeof x === "number" && isFinite(x); }) ? a : null; }
    function url(u) { u = str(u, 400); return /^https:\/\/[^\s"'<>]+$/.test(u) ? u : ""; }
    function clean(o) {
        o = o || {}; var r = {};
        if (str(o.name)) r.name = str(o.name, 90);
        if (STATUS[o.status]) r.status = o.status;
        if (str(o.dest)) r.dest = str(o.dest, 40);
        if (str(o.kind)) r.kind = str(o.kind, 80);
        if (typeof o.type === "string" && o.type.split("/").every(function (t) { return TYPE[t]; })) r.type = o.type;
        if (str(o.fund)) r.fund = str(o.fund, 60);
        if (str(o.when)) r.when = str(o.when, 140);
        if (url(o.url)) r.url = url(o.url);
        if ("sort" in o) r.sort = date(o.sort);
        return r;
    }
    function cleanProg(id, name, p) {
        p = p || {};
        if (!GROUP[p.group] || !str(p.country)) return null;
        var lv = Math.round(+p.targetCefr); if (!(lv >= 1 && lv <= 5)) lv = 4;
        return { id: id, name: name, group: p.group, country: str(p.country, 40),
            degrees: Array.isArray(p.degrees) && p.degrees.length ? p.degrees.map(function (d) { return str(d, 20); }).filter(Boolean) : [p.group === "study" ? "S2" : p.group],
            targetCefr: lv, test: str(p.test, 100) || "Cek situs resmi", deadline: date(p.deadline) || [new Date().getFullYear() + 1, 0, 1], est: p.est !== false,
            url: url(p.url) || "", docs: (Array.isArray(p.docs) ? p.docs : []).map(function (d) { return str(d, 140); }).filter(Boolean).slice(0, 10) };
    }

    function apply(rows) {
        var opps = base.opps.map(function (o) { return Object.assign({}, o); }), progs = base.progs.slice(), last = null;
        (rows || []).forEach(function (r) {
            if (!r || !/^[a-z0-9-]{2,60}$/.test(r.target || "")) return;
            var o = clean(r.opp), i = -1;
            opps.forEach(function (x, k) { if (x.target === r.target) i = k; });
            if (r.action === "close") { if (i >= 0) { opps[i].status = "Tutup"; if (o.when) opps[i].when = o.when; } }
            else if (i >= 0) Object.assign(opps[i], o);
            else if (r.action === "add" && o.name && o.status && o.type && o.url) {
                opps.push(Object.assign({ dest: "", kind: "", fund: "", when: "", sort: null, target: r.target }, o, { target: r.target }));
                if (!progs.some(function (p) { return p.id === r.target; })) {
                    var p = cleanProg(r.target, o.name, Object.assign({ url: o.url }, r.program));
                    if (p) progs.push(p); else opps[opps.length - 1].target = null;
                }
            }
            if (r.reviewed_at) last = r.reviewed_at;
        });
        HC.OPPORTUNITIES = opps; HC.PROGRAMS = progs;
        if (last) {
            var d = new Date(last);
            if (!isNaN(d)) HC.OPP_CHECKED = d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
        }
    }

    var cached = null;
    try { cached = localStorage.getItem(CACHE); if (cached) apply(JSON.parse(cached)); } catch (e) { cached = null; }

    if (!window.fetch) return;
    fetch(URL, { headers: { apikey: KEY, Accept: "application/json" } })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (rows) {
            var s = JSON.stringify(rows);
            if (s === cached) return;
            try { localStorage.setItem(CACHE, s); } catch (e) {}
            apply(rows);
            document.dispatchEvent(new CustomEvent("hc-live"));
        })
        .catch(function () { /* tabel belum dibuat atau offline: pakai data bawaan */ });
})();
