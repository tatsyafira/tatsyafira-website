/* =========================================================
   TATSYAFIRA · HC-TRACK
   One small file that every learning page loads.
   - Watches the progress each page already saves on this device
   - Keeps a history of scores (mock bands, practice scores, tests)
   - Counts active study minutes
   - When the student is logged in: saves everything to their
     account and brings it back on any other phone or laptop
   Add to a page, just before </body>:
     <script src="hc-track.js" data-page="learn-conditional"></script>
========================================================= */
(function () {
    "use strict";
    if (window.HCT) return;

    var SB_URL = "https://gtaljywggqalmfqizjhj.supabase.co";
    var SB_KEY = "sb_publishable_Lvgk-7rPMaxhO7TAOdGp6Q_MWACHYtR";
    var SDK = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/dist/umd/supabase.min.js";
    var AUTH_KEY = "sb-gtaljywggqalmfqizjhj-auth-token";

    var me = document.currentScript;
    var PAGE = (me && me.dataset.page) || (location.pathname.split("/").pop() || "index").replace(/\.html$/, "") || "index";

    /* ---------- which saved data belongs to a student's progress ---------- */
    var ALLOW = [
        /^tatsyafira_(ielts|toefl)_(reading|listening|speaking|writing)_progress_v1$/,
        /^tatsyafira_(ielts|toefl)_writing_draft_v1_[A-Za-z0-9_-]+$/,
        /^tatsyafira_mock_(ielts|toefl)_v1$/,
        /^tatsyafira_conditionals_mastery_v1$/,
        /^tatsyafira_12_tenses_mastery_v2$/,
        /^tatsyafira_sva_mastery_v3$/,
        /^tatsyafira_passive_mastery_v1$/,
        /^tatsyafira_verbforms_mastery_v1$/,
        /^tatsyafira_dictation_(v1|scores_v1)$/,
        /^tatsyafira_inversion_mastery_v1$/,
        /^tatsyafira_modals_mastery_v1$/,
        /^tatsyafira_participles_mastery_v1$/,
        /^tatsyafira_comparison_mastery_v1$/,
        /^tatsyafira_nounclause_mastery_v1$/,
        /^tatsyafira_relative_mastery_v1$/,
        /^tatsyafira_conjunctions_mastery_v1$/,
        /^tatsyafira_gerund_mastery_v1$/,
        /^tatsyafira_quantifiers_mastery_v1$/,
        /^tatsyafira_articles_mastery_v1$/,
        /^tatsyafira_wordforms_mastery_v1$/,
        /^tatsyafiraLearnedVocabulary$/,
        /^tatsyafira_level_v1$/,
        /^tatsyafira_petamimpi_v1$/,
        // Bahasa Jerman (never the unlock key or the voice choice)
        /^tatsyafira_pre_a1_progress_v2$/,
        /^tatsyafira_german_(a1|a2|b1|b2)_(modules|final)_v1$/,
        /^tatsyafira_german_test_(a1|a2|b1|b2)_v1$/,
        /^tatsyafira_german_write_(a1|a2|b1|b2)_\d{1,2}$/,
        /^tatsyafira_german_level_v1$/,
        /^hc_(time|prep|gp|tests|speak|profile|last)_v1$/
    ];
    // whole value is replaced by the newest copy instead of being combined
    var REPLACE = /^(hc_profile_v1|hc_last_v1|tatsyafira_petamimpi_v1|tatsyafira_level_v1|tatsyafira_german_level_v1|tatsyafira_german_write_.*|tatsyafira_(ielts|toefl)_writing_draft_v1_.*)$/;
    // pushed at most every 5 minutes
    var SLOW = { hc_time_v1: 300000 };

    var META = "hc_meta_v1", EVENTS = "hc_events_v1", DEV = "hc_dev_v1", TIME = "hc_time_v1";

    var LS = window.localStorage;
    var rawSet = Storage.prototype.setItem;
    var rawRemove = Storage.prototype.removeItem;
    function get(k) { try { return LS.getItem(k); } catch (e) { return null; } }
    function put(k, v) { try { rawSet.call(LS, k, v); } catch (e) {} }
    function jget(k, d) { try { var v = JSON.parse(get(k)); return v == null ? d : v; } catch (e) { return d; } }
    function jput(k, v) { put(k, JSON.stringify(v)); }
    function parse(s) { try { return JSON.parse(s); } catch (e) { return s; } }
    function tracked(k) { return typeof k === "string" && ALLOW.some(function (r) { return r.test(k); }); }
    function day(d) { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
    function hash(s) { var h = 5381; s = String(s); for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h) + ":" + s.length; }

    var meta = jget(META, {});            // { key: { t: changedAtMs, s: hashLastSynced } }
    function saveMeta() { jput(META, meta); }
    var dev = get(DEV);
    if (!dev) { dev = Math.random().toString(36).slice(2, 10); put(DEV, dev); }

    /* ---------- history (events) ---------- */
    var listeners = [];
    function addEvent(e) {
        if (!e || !e.id || !e.kind) return;
        var list = jget(EVENTS, []);
        var ev = { id: String(e.id).slice(0, 120), kind: e.kind, page: e.page || PAGE, item: e.item == null ? null : String(e.item),
            score: e.score == null ? null : +e.score, max: e.max == null ? null : +e.max, detail: e.detail || null,
            at: e.at || new Date().toISOString(), up: 0 };
        var i = list.findIndex(function (x) { return x.id === ev.id; });
        if (i >= 0) list[i] = ev; else list.push(ev);
        if (list.length > 900) list = list.slice(list.length - 900);
        jput(EVENTS, list);
        schedule(1500);
    }

    // turn a change in saved progress into history rows
    function sectionName(k) { var m = k.match(/^tatsyafira_(ielts|toefl)_(reading|listening|speaking|writing)_progress_v1$/); return m ? m[1] + "-" + m[2] : null; }
    var LESSON_KEYS = {
        tatsyafira_conditionals_mastery_v1: "learn-conditional",
        tatsyafira_12_tenses_mastery_v2: "learn-12-tenses",
        tatsyafira_sva_mastery_v3: "learn-subject-verb",
        tatsyafira_passive_mastery_v1: "learn-active-passive",
        tatsyafira_wordforms_mastery_v1: "learn-parts-of-speech",
        tatsyafira_articles_mastery_v1: "learn-articles",
        tatsyafira_quantifiers_mastery_v1: "learn-countable-quantifiers",
        tatsyafira_gerund_mastery_v1: "learn-gerund-infinitive",
        tatsyafira_conjunctions_mastery_v1: "learn-conjunctions-parallel",
        tatsyafira_relative_mastery_v1: "learn-relative-clauses",
        tatsyafira_nounclause_mastery_v1: "learn-noun-clauses",
        tatsyafira_comparison_mastery_v1: "learn-comparison",
        tatsyafira_participles_mastery_v1: "learn-participles",
        tatsyafira_modals_mastery_v1: "learn-modals",
        tatsyafira_inversion_mastery_v1: "learn-inversion",
        tatsyafira_verbforms_mastery_v1: "learn-v1-v2-v3",
        tatsyafira_dictation_v1: "listening-dikte"
    };
    function countDone(v) { return Array.isArray(v) ? v.filter(Boolean).length : typeof v === "number" ? v : +v || 0; }
    function diff(k, oldRaw, newRaw) {
        var a = parse(oldRaw), b = parse(newRaw), today = day();
        var sec = sectionName(k);
        if (sec) {
            a = a && typeof a === "object" ? a : {};
            Object.keys(b || {}).forEach(function (id) {
                var x = a[id], y = b[id];
                if (JSON.stringify(x) === JSON.stringify(y)) return;
                if (typeof y === "number") {            // reading / listening: best % for that practice
                    if (typeof x === "number" && y <= x) return;
                    addEvent({ id: sec + ":" + id + ":" + Date.now(), kind: "practice", page: sec, item: id, score: Math.round(y * 100), max: 100 });
                } else if (y && typeof y === "object") {
                    var score = typeof y.best === "number" ? Math.round(y.best * 100) : null;
                    var done = !!(y.done || y.seen || (score != null && score >= 60) || Object.keys(y).some(function (t) { return y[t] === true; }));
                    addEvent({ id: sec + ":" + id + ":" + today, kind: /writing/.test(sec) ? "writing" : /speaking/.test(sec) ? "speaking" : "practice",
                        page: sec, item: id, score: score, max: score == null ? null : 100, detail: { done: done, words: y.words || null } });
                }
            });
            return;
        }
        var mock = k.match(/^tatsyafira_mock_(ielts|toefl)_v1$/);
        if (mock) {
            a = a && typeof a === "object" ? a : {};
            Object.keys(b || {}).forEach(function (mid) {
                var A = a[mid] || {}, B = b[mid] || {};
                Object.keys(B).forEach(function (s) {
                    if (JSON.stringify(A[s]) === JSON.stringify(B[s]) || !B[s]) return;
                    var r = B[s];
                    addEvent({ id: "mock:" + mock[1] + ":" + mid + ":" + s + ":" + Date.now(), kind: "mock", page: mock[1] + "-mock-test", item: s,
                        score: typeof r.band === "number" ? r.band : null, max: mock[1] === "ielts" ? 9 : 6,
                        detail: { mock: mid, date: r.date || null, raw: r.raw == null ? null : r.raw, rawMax: r.max == null ? null : r.max } });
                });
            });
            return;
        }
        if (LESSON_KEYS[k]) {
            var n = countDone(b), o = countDone(a);
            if (n > o) addEvent({ id: "lesson:" + LESSON_KEYS[k] + ":" + today, kind: "lesson", page: LESSON_KEYS[k], score: n, max: Array.isArray(b) ? b.length : null });
            return;
        }
        if (k === "tatsyafiraLearnedVocabulary") {
            if (Array.isArray(b) && b.length > (Array.isArray(a) ? a.length : 0)) addEvent({ id: "vocab:" + today, kind: "vocab", page: "learn-vocab", score: b.length });
            return;
        }
        var de = k.match(/^tatsyafira_(?:pre_a1_progress_v2|german_(a1|a2|b1|b2)_(modules|final)_v1|german_test_(a1|a2|b1|b2)_v1|german_level_v1)$/);
        if (de) {
            if (k === "tatsyafira_pre_a1_progress_v2" || de[2] === "modules") {
                var lv = de[1] || "pre-a1", MAX = { "pre-a1": 7, a1: 29, a2: 16, b1: 16, b2: 16 };
                var cnt = function (v) { return !Array.isArray(v) ? 0 : lv === "pre-a1" ? v.length : v.filter(function (x) { return x === true || typeof x === "number"; }).length; };
                if (cnt(b) > cnt(a)) addEvent({ id: "lesson:learn-" + lv + ":" + today, kind: "lesson", page: "learn-" + lv, score: Math.min(cnt(b), MAX[lv]), max: MAX[lv] });
            } else if (de[2] === "final") {
                if (b && typeof b.last === "number" && (!a || a.date !== b.date))
                    addEvent({ id: "defin:" + de[1] + ":" + (b.date || today), kind: "test", page: "learn-" + de[1], item: "final", score: b.last, max: 100, at: b.date || undefined });
            } else if (de[3]) {
                a = a && typeof a === "object" ? a : {};
                Object.keys(b || {}).forEach(function (pane) {
                    var y = b[pane];
                    if (!y || typeof y.p !== "number" || JSON.stringify(a[pane]) === JSON.stringify(y)) return;
                    addEvent({ id: "detest:" + de[3] + ":" + pane + ":" + (y.date || today), kind: "test", page: "test-" + de[3], item: pane.replace(/^p-/, ""), score: y.p, max: 100, at: y.date || undefined });
                });
            } else if (b && b.date && b.level) {
                addEvent({ id: "delevel:" + b.date, kind: "level", page: "diagnosis-jerman", item: b.level, detail: { level: b.level, scores: b.scores || null, lang: "de" }, at: b.date });
            }
            return;
        }
        if (k === "tatsyafira_level_v1" && b && b.date) {
            addEvent({ id: "level:" + b.date, kind: "level", page: "tes-level", item: b.name, score: b.score, max: b.total, detail: { level: b.level, topics: b.topics || null }, at: b.date });
        }
    }

    /* ---------- watch every save the pages make ---------- */
    var restored = {};   // keys the account changed while this page was open
    Storage.prototype.setItem = function (k, v) {
        if (this !== LS || !tracked(k)) return rawSet.apply(this, arguments);
        var old = get(k);
        v = String(v);
        if (restored[k] && !REPLACE.test(k)) {     // page still holds an older copy in memory: keep what the account added
            v = JSON.stringify(merge(k, parse(v), parse(restored[k]), false));
        }
        rawSet.call(this, k, v);
        if (old === v) return;
        meta[k] = { t: Date.now(), s: (meta[k] || {}).s || null }; saveMeta();
        try { diff(k, old, v); } catch (e) {}
        changed(k);
    };
    Storage.prototype.removeItem = function (k) {
        rawRemove.apply(this, arguments);
        if (this === LS && tracked(k)) { meta[k] = { t: Date.now(), s: (meta[k] || {}).s || null }; saveMeta(); }
    };

    /* ---------- combining two copies of the same progress ---------- */
    function isObj(x) { return x && typeof x === "object" && !Array.isArray(x); }
    function merge(k, local, remote, remoteNewer) {
        if (REPLACE.test(k)) return remoteNewer ? remote : local;
        return deep(local, remote, remoteNewer);
    }
    function deep(a, b, bNewer) {
        if (a === undefined || a === null) return b;
        if (b === undefined || b === null) return a;
        if (typeof a === "number" && typeof b === "number") return Math.max(a, b);
        if (typeof a === "boolean" && typeof b === "boolean") return a || b;
        if (Array.isArray(a) && Array.isArray(b)) {
            if (a.length === b.length && a.every(function (x) { return typeof x === "boolean"; }) && b.every(function (x) { return typeof x === "boolean"; }))
                return a.map(function (x, i) { return x || b[i]; });
            if (a.concat(b).every(function (x) { return typeof x !== "object"; })) {
                var out = a.slice(); b.forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); }); return out;
            }
            return bNewer ? b : a;
        }
        if (isObj(a) && isObj(b)) {
            if (typeof a.date === "string" && typeof b.date === "string") return a.date === b.date ? (bNewer ? b : a) : (b.date > a.date ? b : a);
            var o = {};
            Object.keys(a).concat(Object.keys(b)).forEach(function (key) { if (!(key in o)) o[key] = deep(a[key], b[key], bNewer); });
            return o;
        }
        return bNewer ? b : a;
    }

    /* ---------- active study time ---------- */
    var lastAct = Date.now(), unsaved = 0;
    ["pointerdown", "keydown", "scroll", "input", "touchstart"].forEach(function (t) {
        window.addEventListener(t, function () { lastAct = Date.now(); }, { passive: true, capture: true });
    });
    function playing() { return Array.prototype.some.call(document.querySelectorAll("audio,video"), function (m) { return !m.paused; }); }
    setInterval(function () {
        if (document.hidden) return;
        if (Date.now() - lastAct > 90000 && !playing()) return;
        unsaved += 15;
        if (unsaved >= 60) flushTime();
    }, 15000);
    function flushTime() {
        if (!unsaved) return;
        var t = jget(TIME, {}), d = day();
        t[dev] = t[dev] || {}; t[dev][d] = t[dev][d] || {};
        t[dev][d][PAGE] = (t[dev][d][PAGE] || 0) + unsaved;
        unsaved = 0;
        var cut = day(new Date(Date.now() - 400 * 864e5));       // keep a bit over a year
        Object.keys(t).forEach(function (dv) { Object.keys(t[dv]).forEach(function (x) { if (x < cut) delete t[dv][x]; }); });
        LS.setItem(TIME, JSON.stringify(t));
    }
    window.addEventListener("pagehide", flushTime);
    document.addEventListener("visibilitychange", function () { if (document.hidden) flushTime(); });

    /* ---------- account (Supabase) ---------- */
    var sbPromise = null;
    function hasSession() { return !!get(AUTH_KEY); }
    function client() {
        if (window.__HC_FAKE_SB) return Promise.resolve(window.__HC_FAKE_SB);
        if (sbPromise) return sbPromise;
        sbPromise = new Promise(function (ok, fail) {
            function make() { ok(window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } })); }
            if (window.supabase && window.supabase.createClient) return make();
            var s = document.createElement("script"); s.src = SDK; s.async = true;
            s.onload = make; s.onerror = function () { sbPromise = null; fail(new Error("offline")); };
            document.head.appendChild(s);
        });
        return sbPromise;
    }
    function user() {
        if (!hasSession() && !window.__HC_FAKE_SB) return Promise.resolve(null);
        return client().then(function (sb) { return sb.auth.getSession(); }).then(function (r) { return r.data && r.data.session ? r.data.session.user : null; }).catch(function () { return null; });
    }

    var timer = null, busy = false, again = false, lastPush = {};
    function schedule(ms) { clearTimeout(timer); timer = setTimeout(sync, ms == null ? 4000 : ms); }
    function changed(k) { if (!/^hc_(last|profile|time)_v1$/.test(k)) notifySaved(); schedule(SLOW[k] ? Math.max(4000, SLOW[k] - (Date.now() - (lastPush[k] || 0))) : 4000); }

    function sync() {
        if (busy) { again = true; return Promise.resolve(); }
        busy = true;
        return user().then(function (u) {
            if (!u) return false;
            return client().then(function (sb) { return pull(sb, u, false).then(function () { return push(sb, u); }).then(function () { return pushCircle(sb, u).catch(function () {}); }); }).then(function () { return true; });
        }).catch(function () { return false; }).then(function (r) {
            busy = false;
            if (again) { again = false; schedule(2000); }
            emit();
            return r;
        });
    }

    var PULL = "hc_pulled_v1";
    function pull(sb, u, full) {
        var since = full ? null : get(PULL);
        var q = sb.from("hc_progress").select("key,value,updated_at");
        if (since) q = q.gt("updated_at", since);
        return q.then(function (r) {
            if (r.error) throw r.error;
            var max = since, touched = [];
            (r.data || []).forEach(function (row) {
                if (!max || row.updated_at > max) max = row.updated_at;
                if (!tracked(row.key) || typeof row.value !== "string") return;
                var local = get(row.key), remote = row.value;
                if (local === remote) { meta[row.key] = { t: (meta[row.key] || {}).t || 0, s: hash(remote) }; return; }
                var remoteNewer = Date.parse(row.updated_at) > ((meta[row.key] || {}).t || 0);
                var next = local == null ? remote
                    : REPLACE.test(row.key) ? (remoteNewer ? remote : local)
                    : JSON.stringify(merge(row.key, parse(local), parse(remote), remoteNewer));
                if (next !== local) {
                    rawSet.call(LS, row.key, next);
                    restored[row.key] = next;
                    touched.push(row.key);
                }
                meta[row.key] = { t: next === remote ? Date.parse(row.updated_at) : Date.now(), s: hash(remote) };
            });
            if (max) put(PULL, new Date(Date.parse(max) - 5000).toISOString());
            saveMeta();
            if (touched.length && !window.__HC_NO_RELOAD_HINT) reloadHint();
            return pullEvents(sb, full);
        });
    }
    function pullEvents(sb, full) {
        var K = "hc_events_pulled_v1", since = full ? null : get(K);
        var q = sb.from("hc_events").select("id,kind,page,item,score,max_score,detail,created_at").order("created_at", { ascending: false }).limit(900);
        if (since) q = q.gt("created_at", since);
        return q.then(function (r) {
            if (r.error) throw r.error;
            if (!r.data || !r.data.length) return;
            var list = jget(EVENTS, []), ids = {};
            list.forEach(function (x, i) { ids[x.id] = i; });
            r.data.forEach(function (x) {
                var ev = { id: x.id, kind: x.kind, page: x.page, item: x.item, score: x.score == null ? null : +x.score, max: x.max_score == null ? null : +x.max_score, detail: x.detail, at: x.created_at, up: 1 };
                if (ids[x.id] == null) list.push(ev); else if (list[ids[x.id]].up) list[ids[x.id]] = ev;
            });
            list.sort(function (a, b) { return a.at < b.at ? -1 : 1; });
            if (list.length > 900) list = list.slice(list.length - 900);
            jput(EVENTS, list);
            put(K, new Date(Date.parse(r.data[0].created_at) - 60000).toISOString());
        });
    }
    function push(sb, u) {
        var rows = [];
        for (var i = 0; i < LS.length; i++) {
            var k = LS.key(i);
            if (!tracked(k)) continue;
            var v = get(k), h = hash(v);
            if ((meta[k] || {}).s === h) continue;
            if (SLOW[k] && Date.now() - (lastPush[k] || 0) < SLOW[k] && (meta[k] || {}).s) continue;
            rows.push({ user_id: u.id, key: k, value: v, _h: h });
        }
        var evs = jget(EVENTS, []).filter(function (e) { return !e.up; }).slice(0, 200);
        var jobs = [];
        if (rows.length) {
            jobs.push(sb.from("hc_progress").upsert(rows.map(function (r) { return { user_id: r.user_id, key: r.key, value: r.value }; }), { onConflict: "user_id,key" }).then(function (r) {
                if (r.error) throw r.error;
                rows.forEach(function (x) { meta[x.key] = { t: (meta[x.key] || {}).t || Date.now(), s: x._h }; lastPush[x.key] = Date.now(); });
                saveMeta();
            }));
        }
        if (evs.length) {
            jobs.push(sb.from("hc_events").upsert(evs.map(function (e) {
                return { user_id: u.id, id: e.id, kind: e.kind, page: e.page, item: e.item, score: e.score, max_score: e.max, detail: e.detail, created_at: e.at };
            }), { onConflict: "user_id,id" }).then(function (r) {
                if (r.error) throw r.error;
                var done = {}; evs.forEach(function (e) { done[e.id] = 1; });
                var list = jget(EVENTS, []); list.forEach(function (e) { if (done[e.id]) e.up = 1; }); jput(EVENTS, list);
            }));
        }
        return Promise.all(jobs);
    }

    /* ---------- Circle of Hope: weekly public summary (only after the student opts in) ---------- */
    var CSENT = "hc_circle_sent_v1";
    function circleRow() {
        var prof = jget("hc_profile_v1", {});
        if (!prof.circle || !prof.name) return null;
        var plan = jget("tatsyafira_petamimpi_v1", null), o = plan && plan.done && plan.out ? plan.out : {};
        var ws = weekStart(), from = new Date(ws); from.setDate(from.getDate() - 70);
        var secs = window.HCT.studySeconds(day(from), null), act = {};
        Object.keys(secs).forEach(function (d) { if (secs[d] >= 60) act[d] = 1; });
        jget(EVENTS, []).forEach(function (e) { act[day(new Date(e.at))] = 1; });
        var mins = 0, days = 0;
        for (var i = 0; i < 7; i++) { var d = new Date(ws); d.setDate(d.getDate() + i); var k = day(d); mins += secs[k] || 0; if (act[k]) days++; }
        var c = new Date(), streak = 0;
        if (!act[day(c)]) c.setDate(c.getDate() - 1);
        while (act[day(c)] && streak < 3650) { streak++; c.setDate(c.getDate() - 1); }
        var phase = "", now = new Date();
        (o.phases || []).forEach(function (x) { if (!phase && x.from && x.to && now >= new Date(x.from + "T00:00:00") && now <= new Date(x.to + "T23:59:59")) phase = x.name; });
        return { name: String(prof.name).slice(0, 24), goal: /^(study|exchange|english|work)$/.test(o.goal || plan && plan.goal) ? (o.goal || plan.goal) : null,
            dream: o.dream ? String(o.dream).replace(/Exchange semester:\s*IISMA[^·]*/i, "Exchange semester").replace(/\bIISMA\b/gi, "Exchange").slice(0, 90) : null, phase: phase ? String(phase).slice(0, 60) : null,
            week_start: day(ws), minutes: Math.min(10080, Math.round(mins / 60)), days: days, streak: streak };
    }
    function pushCircle(sb, u) {
        var row = circleRow(), sent = get(CSENT);
        if (!row) {
            if (!sent || jget("hc_profile_v1", {}).circle) return Promise.resolve();
            return sb.from("hc_circle").delete().eq("user_id", u.id).then(function (r) { if (r.error) throw r.error; LS.removeItem(CSENT); });
        }
        var h = hash(JSON.stringify(row)) + u.id;
        if (sent === h) return Promise.resolve();
        row.user_id = u.id;
        return sb.from("hc_circle").upsert([row], { onConflict: "user_id" }).then(function (r) { if (r.error) throw r.error; put(CSENT, h); });
    }
    var circle = {
        joined: function () { return !!jget("hc_profile_v1", {}).circle; },
        preview: circleRow,
        join: function (on) {
            var p = jget("hc_profile_v1", {});
            p.circle = !!on; p.at = new Date().toISOString();
            LS.setItem("hc_profile_v1", JSON.stringify(p));
            return user().then(function (u) {
                if (!u) throw new Error("Masuk dulu ya.");
                return client().then(function (sb) { return pushCircle(sb, u); });
            }).then(function () { emit(); });
        },
        list: function () {
            return client().then(function (sb) {
                return sb.from("hc_circle").select("name,goal,dream,phase,minutes,days,streak").eq("week_start", day(weekStart())).order("minutes", { ascending: false }).limit(100);
            }).then(function (r) { if (r.error) throw r.error; return r.data || []; });
        }
    };

    /* ---------- login with a 6-digit code ---------- */
    function friendly(err) {
        var m = String((err && (err.message || err.msg)) || err || ""), s = err && err.status;
        if (/offline|fetch|network/i.test(m)) return "Koneksi internet terputus. Coba lagi sebentar lagi.";
        if (s === 429 || /rate limit|too many|security purposes|seconds/i.test(m)) return "Kodenya baru saja dikirim. Tunggu 1 menit, lalu coba lagi.";
        if (/invalid email|email address/i.test(m) && !/sending/i.test(m)) return "Alamat emailnya sepertinya belum benar. Cek lagi ya.";
        if (/expired|invalid|token/i.test(m)) return "Kodenya salah atau sudah kedaluwarsa. Cek lagi, atau minta kode baru.";
        if (/sending|smtp|mail/i.test(m) || s >= 500) return "Kode belum bisa dikirim hari ini. Coba lagi besok. Progresmu tetap aman di HP ini.";
        return "Ada kendala: " + m;
    }
    var QUICK_UNTIL = Date.parse("2027-01-08T23:59:59+07:00");   // setelah ini login kembali memakai kode email
    function quickOn() { return Date.now() < QUICK_UNTIL; }
    function quickPw(e) { return "hc2027-" + e; }
    function afterLogin(u) {
        // first login on this device: bring everything from the account, then upload what is here
        put(PULL, ""); put("hc_events_pulled_v1", "");
        return client().then(function (sb) { return pull(sb, u, true).then(function () { return push(sb, u); }); }).then(function () { emit(); return u; });
    }
    var auth = {
        quickOn: quickOn,
        sendCode: function (email) {
            return client().then(function (sb) { return sb.auth.signInWithOtp({ email: String(email).trim(), options: { shouldCreateUser: true } }); })
                .then(function (r) { if (r.error) throw r.error; }).catch(function (e) { throw new Error(friendly(e)); });
        },
        verify: function (email, code) {
            return client().then(function (sb) { return sb.auth.verifyOtp({ email: String(email).trim(), token: String(code).replace(/\D/g, ""), type: "email" }); })
                .then(function (r) { if (r.error) throw r.error; return r.data.user; })
                .catch(function (e) { throw new Error(friendly(e)); })
                .then(afterLogin);
        },
        // akun yang dilindungi passcode (admin): masuk dengan email + passcode sendiri
        quickPass: function (email, pass) {
            var e = String(email).trim().toLowerCase();
            return client().then(function (sb) { return sb.auth.signInWithPassword({ email: e, password: String(pass).trim() }); })
                .then(function (r) {
                    if (r.error) {
                        if (r.error.status === 429) throw new Error("Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.");
                        if (/network|fetch|offline/i.test(String(r.error.message))) throw new Error("Koneksi internet terputus. Coba lagi sebentar lagi.");
                        throw new Error("Passcode salah. Cek lagi ya.");
                    }
                    return r.data.user;
                }).then(afterLogin);
        },
        // SEMENTARA (sampai QUICK_UNTIL): masuk cukup dengan email, tanpa kode. Kode email sedang tidak bisa dikirim.
        quick: function (email) {
            var e = String(email).trim().toLowerCase(), pw = quickPw(e);
            return client().then(function (sb) {
                return sb.auth.signInWithPassword({ email: e, password: pw }).then(function (r) {
                    if (!r.error) return r.data.user;
                    if (/network|fetch|offline/i.test(String(r.error.message))) throw r.error;
                    if (r.error.status === 429) throw r.error;
                    return sb.auth.signUp({ email: e, password: pw }).then(function (r2) {
                        if (r2.error) {
                            if (/already|registered/i.test(String(r2.error.message))) { var np = new Error("NEEDPASS"); np.needPass = true; throw np; }
                            throw r2.error;
                        }
                        if (!r2.data.session) throw new Error("Login belum aktif. Coba lagi nanti ya.");
                        return r2.data.user;
                    });
                });
            }).catch(function (e) {
                if (e && e.needPass) throw e;
                var m = String((e && e.message) || e);
                if (/offline|fetch|network/i.test(m)) throw new Error("Koneksi internet terputus. Coba lagi sebentar lagi.");
                if (e && e.status === 429) throw new Error("Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.");
                throw new Error(m);
            }).then(afterLogin);
        },
        signOut: function () {
            return client().then(function (sb) { return sb.auth.signOut(); }).then(function () { emit(); });
        },
        user: user
    };

    /* ---------- small notices on learning pages ---------- */
    var css = false;
    function style() {
        if (css) return; css = true;
        var s = document.createElement("style");
        s.textContent = ".hct-toast{position:fixed;left:50%;bottom:18px;z-index:9999;transform:translate(-50%,20px);max-width:min(440px,calc(100vw - 32px));display:flex;align-items:center;gap:12px;padding:12px 16px;border:2.5px solid #171717;border-radius:16px;background:#fffdfa;color:#171717;box-shadow:4px 4px 0 #171717;font:600 14px/1.45 'DM Sans',system-ui,sans-serif;opacity:0;visibility:hidden;transition:opacity .25s,transform .25s,visibility 0s .25s}" +
            ".hct-toast.on{opacity:1;visibility:visible;transform:translate(-50%,0);transition:opacity .25s,transform .25s}" +
            ".hct-toast a,.hct-toast button{flex:none;min-height:40px;padding:0 12px;border:2px solid #171717;border-radius:11px;background:#dcecff;color:#171717;font:700 13px 'DM Sans',system-ui,sans-serif;text-decoration:none;display:inline-flex;align-items:center;cursor:pointer}" +
            ".hct-toast .x{background:transparent;border:0;min-width:40px;justify-content:center;font-size:18px;padding:0}" +
            ".hct-toast a:focus-visible,.hct-toast button:focus-visible{outline:3px solid #2f6fc4;outline-offset:2px}";
        document.head.appendChild(s);
    }
    var toastEl = null, toastTimer = null;
    function toast(html, ms) {
        style();
        if (!toastEl) {
            toastEl = document.createElement("div"); toastEl.className = "hct-toast"; toastEl.setAttribute("role", "status");
            document.body.appendChild(toastEl);
        }
        toastEl.innerHTML = '<span style="flex:1">' + html + '</span><button type="button" class="x" aria-label="Tutup">×</button>';
        toastEl.querySelector(".x").onclick = function () { toastEl.classList.remove("on"); };
        requestAnimationFrame(function () { toastEl.classList.add("on"); });
        clearTimeout(toastTimer);
        if (ms) toastTimer = setTimeout(function () { toastEl.classList.remove("on"); }, ms);
    }
    var told = false;
    function notifySaved() {
        if (told || PAGE === "trackerku" || PAGE === "ruangku" || PAGE === "circleofhope" || window.__HC_QUIET) return;
        told = true;
        if (hasSession()) return toast("☁ Progres tersimpan ke akunmu.", 3500);
        var k = "hc_hint_" + day();
        if (get(k)) return;
        put(k, "1");
        toast('Progres tersimpan di HP ini. Masuk supaya aman & bisa dibuka di HP lain.<a href="#masuk" data-hc-login>Masuk</a>', 9000);
    }
    function reloadHint() {
        if (PAGE === "trackerku" || PAGE === "ruangku" || PAGE === "circleofhope") { emit(); return; }
        toast('Progres dari akunmu sudah dimuat.<button type="button" id="hctReload">Muat ulang</button>', 0);
        var b = document.getElementById("hctReload"); if (b) b.onclick = function () { location.reload(); };
    }

    function emit() { listeners.forEach(function (f) { try { f(); } catch (e) {} }); }

    /* ---------- page adapters (pages that never saved progress before) ---------- */
    function adapters() {
        // Learn Preposition: 54 quick checks + final typed practice
        if (document.querySelector(".section-practice[data-question]")) {
            var P = "hc_prep_v1", restoring = false;
            var st = jget(P, { done: {}, typed: null });
            st.done = st.done || {};
            document.addEventListener("click", function (e) {
                var opt = e.target.closest && e.target.closest(".section-practice .practice-option");
                if (opt && !restoring) {
                    var box = opt.closest(".section-practice"), q = box.dataset.question;
                    setTimeout(function () {
                        var fb = box.querySelector(".practice-feedback");
                        var ok = fb && /\bcorrect\b/.test(fb.className);
                        var cur = jget(P, { done: {} }); cur.done = cur.done || {};
                        if (cur.done[q] !== 1) { cur.done[q] = ok ? 1 : 0; cur.total = document.querySelectorAll(".section-practice[data-question]").length; LS.setItem(P, JSON.stringify(cur)); }
                        var n = Object.keys(cur.done).filter(function (x) { return cur.done[x] === 1; }).length;
                        if (ok) addEvent({ id: "lesson:learn-preposition:" + day(), kind: "lesson", page: "learn-preposition", score: n, max: cur.total });
                    }, 0);
                }
                if (e.target.closest && e.target.closest("#typedCheckButton")) {
                    setTimeout(function () {
                        var t = (document.getElementById("typedScore") || {}).textContent || "", m = t.match(/(\d+)\D+(\d+)/);
                        if (!m) return;
                        var cur = jget(P, { done: {} }), sc = +m[1], mx = +m[2];
                        if (!cur.typed || sc >= cur.typed.best) cur.typed = { best: sc, max: mx, date: day() };
                        LS.setItem(P, JSON.stringify(cur));
                        addEvent({ id: "prep-final:" + Date.now(), kind: "test", page: "learn-preposition", item: "final", score: sc, max: mx });
                    }, 0);
                }
            }, false);
            // show answers that were already right
            restoring = true;
            Object.keys(st.done).forEach(function (q) {
                if (st.done[q] !== 1) return;
                var box = document.querySelector('.section-practice[data-question="' + q + '"]');
                var b = box && box.querySelector('.practice-option[data-answer="' + box.dataset.correct + '"]');
                if (b && box.dataset.answered !== "true") b.click();
            });
            restoring = false;
        }

        // Grammar Practice (40-question test)
        if (typeof window.showResults === "function" && PAGE === "grammar-practice") {
            var orig = window.showResults;
            window.showResults = function () {
                var r = orig.apply(this, arguments);
                try {
                    /* global questions, userAnswers, isCorrect */
                    var cats = {}, ok = 0;
                    questions.forEach(function (q, i) {
                        var c = q.category || "Lainnya", good = isCorrect(q, userAnswers[i]);
                        cats[c] = cats[c] || [0, 0]; cats[c][1]++; if (good) { cats[c][0]++; ok++; }
                    });
                    var G = "hc_gp_v1", g = jget(G, {});
                    g.last = { score: ok, max: questions.length, date: day(), cats: cats };
                    g.best = Math.max(g.best || 0, ok); g.attempts = (g.attempts || 0) + 1;
                    LS.setItem(G, JSON.stringify(g));
                    addEvent({ id: "gp:" + Date.now(), kind: "test", page: "grammar-practice", score: ok, max: questions.length, detail: { cats: cats } });
                } catch (e) {}
                return r;
            };
        }

        // Grammar Test, Vocabulary Practice, Vocabulary Test: record each finished attempt
        var TESTS = {
            "grammar-test": { box: "resultSection", byValue: true },
            "vocabulary-practice": { box: "resultArea" },
            "vocabulary-test": { box: "results" }
        };
        var T = TESTS[PAGE];
        if (T && typeof window.showResults === "function") {
            var origT = window.showResults;
            window.showResults = function () {
                var r = origT.apply(this, arguments);
                try {
                    /* global questions, userAnswers, isCorrect */
                    var box = document.getElementById(T.box);
                    if (!box || box.classList.contains("hidden") || getComputedStyle(box).display === "none") return r; // not submitted (unanswered questions)
                    var cats = {}, ok = 0, missed = [];
                    questions.forEach(function (q, i) {
                        var c = q.category || "Lainnya", good = T.byValue ? isCorrect(q, userAnswers[i]) : isCorrect(q, i);
                        cats[c] = cats[c] || [0, 0]; cats[c][1]++;
                        if (good) { cats[c][0]++; ok++; } else if (q.targetWord && missed.length < 25) { missed.push(String(q.targetWord)); (cats[c][2] = cats[c][2] || []).push(String(q.targetWord)); }
                    });
                    var all = jget("hc_tests_v1", {}), g = all[PAGE] || {};
                    g.last = { score: ok, max: questions.length, date: day(), cats: cats, missed: missed };
                    g.best = Math.max(g.best || 0, ok); g.attempts = (g.attempts || 0) + 1;
                    all[PAGE] = g;
                    LS.setItem("hc_tests_v1", JSON.stringify(all));
                    addEvent({ id: PAGE + ":" + Date.now(), kind: "test", page: PAGE, score: ok, max: questions.length, detail: { cats: cats } });
                } catch (e) {}
                return r;
            };
        }

        // Improv Speaking: a prompt counts once the timer runs out on it
        var stage = PAGE === "improv-speaking" && document.getElementById("timerStage");
        if (stage) {
            var wasDone = stage.classList.contains("finished");
            new MutationObserver(function () {
                var now = stage.classList.contains("finished");
                if (now && !wasDone) {
                    var m = ((document.getElementById("promptNumber") || {}).textContent || "").match(/(\d+)\D+(\d+)/);
                    var q = m ? m[1] : "free", sp = jget("hc_speak_v1", {});
                    sp.done = sp.done || {}; sp.done[q] = 1;
                    if (m) sp.total = +m[2];
                    sp.last = day();
                    LS.setItem("hc_speak_v1", JSON.stringify(sp));
                    addEvent({ id: "improv:" + day() + ":" + q, kind: "speaking", page: "improv-speaking", item: q,
                        score: Object.keys(sp.done).length, max: sp.total || null });
                }
                wasDone = now;
            }).observe(stage, { attributes: true, attributeFilter: ["class"] });
        }
    }

    /* ---------- public helpers (Trackerku, Peta Mimpi, Weekly Challenges) ---------- */
    window.HCT = {
        page: PAGE,
        event: addEvent,
        events: function () { return jget(EVENTS, []); },
        read: function (k, d) { return jget(k, d); },
        sync: sync,
        auth: auth,
        hasSession: hasSession,
        onChange: function (f) { listeners.push(f); },
        toast: toast,
        day: day,
        studySeconds: function (fromDay, toDay) {       // { day: seconds } across all devices
            var t = jget(TIME, {}), out = {};
            Object.keys(t).forEach(function (dv) { Object.keys(t[dv] || {}).forEach(function (d) {
                if ((fromDay && d < fromDay) || (toDay && d > toDay)) return;
                var s = 0; Object.keys(t[dv][d]).forEach(function (p) { s += t[dv][d][p]; });
                out[d] = (out[d] || 0) + s;
            }); });
            if (unsaved) { var td = day(); out[td] = (out[td] || 0) + unsaved; }
            return out;
        },
        weekStart: weekStart,
        missionAuto: missionAuto,
        circle: circle,
        client: client,
        _merge: merge
    };

    /* ---------- missions that tick themselves ---------- */
    function weekStart(d) { var x = new Date(d || Date.now()); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
    // returns { done: bool, have: n, need: n } or null when it can't be checked automatically
    function missionAuto(m, from) {
        if (!m || !m.link || !m.auto) return null;
        var t0 = +(from || weekStart()), evs = jget(EVENTS, []).filter(function (e) { return Date.parse(e.at) >= t0; });
        var need = +((m.t.match(/(\d+)\s*(set|bab|mock|pertanyaan)/i) || [])[1] || 1);
        var link = m.link, have = 0;
        var ch = link.match(/^tantangan\.html#(\w+)/);
        if (ch) have = evs.filter(function (e) { return e.kind === "challenge" && e.item === ch[1]; }).length;
        else if (/test-prep/.test(link)) {
            var by = {};
            evs.filter(function (e) { return e.kind === "mock"; }).forEach(function (e) { var k = e.page + (e.detail && e.detail.mock); by[k] = by[k] || {}; by[k][e.item] = 1; });
            have = Object.keys(by).filter(function (k) { return Object.keys(by[k]).length >= 4; }).length;
        } else {
            var page = link.replace(/\.html.*$/, "");
            var days = {};
            evs.filter(function (e) { return e.page === page; }).forEach(function (e) { days[e.kind === "test" || e.kind === "speaking" ? e.id : e.at.slice(0, 10)] = 1; });
            have = Object.keys(days).length;
        }
        return { done: have >= need, have: Math.min(have, need), need: need };
    }

    function start() {
        try { adapters(); } catch (e) {}
        // existing progress from before tracking existed: give it a timestamp so it uploads after login
        if (hasSession() || window.__HC_FAKE_SB) schedule(800);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
/* =========================================================
   TATSYAFIRA · HC-SHELL
   The same header, menu and login on every page.
   - Top bar: logo, menu, "Masuk" button (or your initial once logged in)
   - Phones: tab bar at the bottom, like an app
   - Login window opens right where you are (email → 6-digit code → name)
   Built into hc-track.js, so pages need no extra tag.
========================================================= */
(function () {
    "use strict";
    var T = window.HCT;
    if (!T || window.__HC_SHELL || window.__HC_NO_SHELL) return;
    window.__HC_SHELL = 1;

    var PAGE = T.page;
    var AUTH_KEY = "sb-gtaljywggqalmfqizjhj-auth-token";
    var PROFILE = "hc_profile_v1", LAST = "hc_last_v1";

    function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
    function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function lsJ(k) { try { return JSON.parse(lsGet(k)); } catch (e) { return null; } }
    function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

    /* ---------- who is here ---------- */
    function sessionEmail() {
        var s = lsJ(AUTH_KEY);
        return s && s.user && s.user.email ? s.user.email : null;
    }
    function profile() { return lsJ(PROFILE) || {}; }
    function displayName() {
        var p = profile(), em = sessionEmail();
        return p.name || (em ? em.split("@")[0] : "");
    }
    function initial() { var n = displayName(); return n ? n.trim().charAt(0).toUpperCase() : "?"; }

    /* ---------- where this page belongs in the menu ---------- */
    var GROUP = {
        circle: /^(circleofhope|ruangku|ruang|trackerku|peta-mimpi|peluang)$/,
        belajar: /^(belajar|learn-|grammar-|vocabulary-|tes-level|improv-|belajar-jerman|test-prep|ielts-|toefl-|diagnosis-|test-)/,
        tantangan: /^tantangan$/,
        catatan: /^(catatan|artikel)/
    };
    var here = "";
    Object.keys(GROUP).some(function (g) { if (GROUP[g].test(PAGE)) { here = g; return true; } return false; });

    // remember the last learning page for "Lanjutkan" on Circle of Hope
    if (here === "belajar" && !/^(belajar|belajar-inggris|belajar-jerman|test-prep)$/.test(PAGE)) {
        var title = (document.title || PAGE).split(/\s+[|—–]\s+|\s+-\s+/)[0].trim();
        var prev = lsJ(LAST) || {};
        if (prev.page !== PAGE || Date.now() - Date.parse(prev.at || 0) > 36e5) {
            lsSet(LAST, JSON.stringify({ page: PAGE, title: title.slice(0, 80), url: PAGE + ".html", at: new Date().toISOString() }));
        }
    }

    /* ---------- icons ---------- */
    var I = {
        home: '<path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
        book: '<path d="M5 4.5h5.5A2.5 2.5 0 0 1 13 7v13a2 2 0 0 0-2-2H5z"/><path d="M19 4.5h-3.5A2.5 2.5 0 0 0 13 7v13a2 2 0 0 1 2-2h4z"/>',
        trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5v1.5A3 3 0 0 0 8 10.5M16 6h3v1.5a3 3 0 0 1-3 3M12 13v4M8.5 20h7M10 17h4"/>',
        note: '<path d="M6 3.5h9l3.5 3.5v13.5H6z"/><path d="M14.5 3.5V7.5H18.5M9 12h6M9 15.5h6"/>',
        more: '<circle cx="5.5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18.5" cy="12" r="1.4"/>',
        user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>',
        close: '<path d="M6 6l12 12M18 6 6 18"/>',
        down: '<path d="m7 10 5 5 5-5"/>'
    };
    function ico(n, cls) { return '<svg class="' + (cls || "hcs-i") + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + I[n] + "</svg>"; }

    var MAIN = [
        { id: "circle", t: "Circle of Hope", s: "Circle", href: "circleofhope.html", i: "home", img: "images/coh-icon.svg" },
        { id: "belajar", t: "Belajar", href: "belajar.html", i: "book" },
        { id: "tantangan", t: "Challenge", href: "tantangan.html", i: "trophy" },
        { id: "catatan", t: "Catatan", href: "catatan.html", i: "note" }
    ];
    var MORE = [
        { t: "Strategy", d: "Target tahunan sampai harian", href: "peta-mimpi.html" },
        { t: "Tracker", d: "Skor, checklist, dan topik yang masih lemah", href: "trackerku.html" },
        { t: "Ruang", d: "Ngobrol & belajar bareng teman seperjuangan", href: "ruang.html" },
        { t: "Opportunities", d: "Beasiswa dan program yang lagi buka", href: "peluang.html" },
        { t: "Toko", d: "Full Access dan materi lainnya", href: "index.html#toko" },
        { t: "Tentang Tatsyafira", d: "Siapa di balik website ini", href: "index.html#about" }
    ];

    /* ---------- styles ---------- */
    var CSS = [
        ":root{--hcs-ink:#171717;--hcs-ivory:#fffdfa;--hcs-muted:#6b665f;--hcs-blue:#dcecff;--hcs-blue-ink:#2f6fc4;--hcs-yellow:#f7e8ad;--hcs-pink:#f4dce6;--hcs-h:64px}",
        ".site-header,[data-hcs-hide]{display:none!important}",
        "body.hcs-pad{padding-top:var(--hcs-h)!important}",
        ".hcs-top{position:fixed;inset:0 0 auto 0;z-index:900;height:var(--hcs-h);background:rgba(255,253,250,.96);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-bottom:2.5px solid var(--hcs-ink);transition:transform .25s ease;font-family:'DM Sans',system-ui,sans-serif}",
        ".hcs-top.hide{transform:translateY(-100%)}",
        ".hcs-in{height:100%;max-width:1180px;margin:0 auto;padding:0 20px;display:flex;align-items:center;gap:18px}",
        ".hcs-logo{display:flex;align-items:center;flex:none;min-height:44px}",
        ".hcs-logo img{display:block;height:34px;width:auto;max-width:150px}",
        ".hcs-nav{display:flex;align-items:center;gap:4px;margin:0 auto 0 12px;padding:0;list-style:none}",
        ".hcs-nav a,.hcs-nav button{display:inline-flex;align-items:center;gap:7px;min-height:42px;padding:0 14px;border:2px solid transparent;border-radius:999px;background:none;color:var(--hcs-ink)!important;font:700 15px 'DM Sans',system-ui,sans-serif;text-decoration:none!important;cursor:pointer;white-space:nowrap}",
        ".hcs-nav a:hover,.hcs-nav button:hover{background:#f2efe9}",
        ".hcs-nav a[aria-current=page]{background:var(--hcs-yellow);border-color:var(--hcs-ink)}",
        ".hcs-nav .hcs-i{width:20px;height:20px}",
        ".hcs-coh{width:auto;height:13px;flex:none;display:block}",
        ".hcs-i{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}",
        ".hcs-more .hcs-i{fill:currentColor;stroke:none}",
        ".hcs-right{display:flex;align-items:center;gap:10px;margin-left:auto}",
        ".hcs-nav+.hcs-right{margin-left:0}",
        ".hcs-login{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 20px;border:2.5px solid var(--hcs-ink);border-radius:999px;background:var(--hcs-ink);color:#fff!important;font:700 15px 'DM Sans',system-ui,sans-serif;cursor:pointer;box-shadow:3px 3px 0 var(--hcs-blue-ink);transition:transform .15s,box-shadow .15s}",
        ".hcs-login:hover{transform:translate(-1px,-1px);box-shadow:4px 4px 0 var(--hcs-blue-ink)}",
        ".hcs-av{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 10px 0 4px;border:2.5px solid var(--hcs-ink);border-radius:999px;background:#fff;color:var(--hcs-ink);font:700 15px 'DM Sans',system-ui,sans-serif;cursor:pointer;box-shadow:3px 3px 0 var(--hcs-ink)}",
        ".hcs-av b,.hcs-sheet-head b.av{display:grid;place-items:center;width:34px;height:34px;border:2px solid var(--hcs-ink);border-radius:50%;background:var(--hcs-blue);font:700 16px 'DM Sans',system-ui,sans-serif}",
        ".hcs-av span{max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
        ".hcs-av .hcs-i{width:18px;height:18px}",
        ".hcs-top :focus-visible,.hcs-tabs :focus-visible,.hcs-dlg :focus-visible,.hcs-pop :focus-visible{outline:3px solid var(--hcs-blue-ink);outline-offset:2px}",
        /* dropdown */
        ".hcs-pop{position:fixed;z-index:950;top:calc(var(--hcs-h) + 8px);right:max(20px,calc((100vw - 1180px)/2 + 20px));width:min(330px,calc(100vw - 32px));padding:10px;border:2.5px solid var(--hcs-ink);border-radius:20px;background:#fff;box-shadow:5px 5px 0 var(--hcs-ink);font-family:'DM Sans',system-ui,sans-serif;color:var(--hcs-ink)}",
        ".hcs-pop[hidden]{display:none}",
        ".hcs-pop a,.hcs-pop button.it{display:flex;flex-direction:column;align-items:flex-start;width:100%;min-height:48px;padding:10px 12px;border:0;border-radius:12px;background:none;color:var(--hcs-ink)!important;font:700 15px 'DM Sans',system-ui,sans-serif;text-align:left;text-decoration:none!important;cursor:pointer}",
        ".hcs-pop a small,.hcs-pop button.it small{color:var(--hcs-muted);font-weight:500;font-size:13px;line-height:1.35}",
        ".hcs-pop a:hover,.hcs-pop button.it:hover{background:#f4f1ec}",
        ".hcs-pop hr{margin:6px 4px;border:0;border-top:1.5px dashed #d9d3ca}",
        ".hcs-sheet-head{display:flex;align-items:center;gap:12px;padding:8px 10px 12px}",
        ".hcs-sheet-head b.av{width:44px;height:44px;font-size:19px}",
        ".hcs-sheet-head div{min-width:0}",
        ".hcs-sheet-head strong{display:block;font-size:16px}",
        ".hcs-sheet-head small{display:block;color:var(--hcs-muted);font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
        ".hcs-sync{margin:0 10px 6px;font-size:13px;color:#2f6b45;font-weight:700}",
        /* bottom tabs (phones) */
        ".hcs-tabs{display:none}",
        /* login dialog */
        ".hcs-dlg{width:min(440px,calc(100vw - 24px));max-height:calc(100dvh - 24px);margin:auto;padding:0;border:2.5px solid var(--hcs-ink);border-radius:26px;background:var(--hcs-ivory);color:var(--hcs-ink);box-shadow:7px 7px 0 var(--hcs-ink);font-family:'DM Sans',system-ui,sans-serif;overflow:auto}",
        ".hcs-dlg::backdrop{background:rgba(23,23,23,.45)}",
        ".hcs-dlg-top{position:relative;padding:26px 26px 18px;background:radial-gradient(circle at 92% 0,var(--hcs-blue) 0 90px,transparent 91px),radial-gradient(circle at 0 100%,var(--hcs-yellow) 0 54px,transparent 55px);border-bottom:2px dashed #d9d3ca}",
        ".hcs-dlg-top .k{margin:0 0 6px;font:400 24px/1 'Caveat','Segoe Print',cursive;color:var(--hcs-blue-ink)}",
        ".hcs-dlg h2{margin:0;font:500 30px/1.08 'Playfair Display',Georgia,serif;letter-spacing:-.5px}",
        ".hcs-dlg h2 em{color:#4d8fe0;font-weight:400}",
        ".hcs-dlg-top p.l{margin:10px 0 0;color:#5f5b56;font-size:15px;line-height:1.55}",
        ".hcs-x{position:absolute;top:12px;right:12px;display:grid;place-items:center;width:44px;height:44px;border:2px solid var(--hcs-ink);border-radius:50%;background:#fff;color:var(--hcs-ink);cursor:pointer}",
        ".hcs-x .hcs-i{width:20px;height:20px}",
        ".hcs-dlg form{display:grid;gap:10px;padding:20px 26px 6px}",
        ".hcs-dlg label{font-weight:700;font-size:15px}",
        ".hcs-dlg input{width:100%;min-height:54px;padding:0 16px;border:2.5px solid var(--hcs-ink);border-radius:14px;background:#fff;color:var(--hcs-ink);font:500 17px 'DM Sans',system-ui,sans-serif}",
        ".hcs-dlg input.code{font:700 26px 'DM Sans',system-ui,sans-serif;letter-spacing:8px;text-align:center}",
        ".hcs-dlg input:focus{outline:3px solid var(--hcs-blue-ink);outline-offset:2px}",
        ".hcs-go{min-height:54px;border:2.5px solid var(--hcs-ink);border-radius:999px;background:var(--hcs-ink);color:#fff;font:700 16px 'DM Sans',system-ui,sans-serif;cursor:pointer;box-shadow:4px 4px 0 var(--hcs-blue-ink)}",
        ".hcs-go[disabled]{opacity:.55;cursor:wait}",
        ".hcs-link{min-height:44px;padding:0 4px;border:0;background:none;color:var(--hcs-ink);font:700 14px 'DM Sans',system-ui,sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer}",
        ".hcs-link[disabled]{color:var(--hcs-muted);text-decoration:none;cursor:default}",
        ".hcs-msg{min-height:22px;margin:0;font-size:14px;font-weight:700;line-height:1.45}",
        ".hcs-msg.bad{color:#b3415b}.hcs-msg.ok{color:#2f6b45}",
        ".hcs-why{display:grid;gap:8px;margin:6px 26px 24px;padding:14px 16px;border:2px solid var(--hcs-ink);border-radius:16px;background:#fff;list-style:none;font-size:14px;line-height:1.45}",
        ".hcs-why li{display:flex;gap:10px}.hcs-why li::before{content:'✓';flex:none;display:grid;place-items:center;width:22px;height:22px;border:2px solid var(--hcs-ink);border-radius:50%;background:#e2eee5;font-size:12px;font-weight:700}",
        ".hcs-foot{margin:0;padding:0 26px 22px;color:var(--hcs-muted);font-size:13px;line-height:1.5}",
        "@media (max-width:860px){",
        "  :root{--hcs-h:58px}",
        "  .hcs-in{padding:0 14px;gap:10px}",
        "  .hcs-logo img{height:28px}",
        "  .hcs-nav{display:none}",
        "  .hcs-av span,.hcs-av .hcs-i{display:none}.hcs-av{padding:0 4px}",
        "  .hcs-login{min-height:42px;padding:0 16px;font-size:14px}",
        "  body.hcs-tabbed{padding-bottom:calc(74px + env(safe-area-inset-bottom))!important}",
        "  .hcs-tabs{position:fixed;inset:auto 0 0 0;z-index:900;display:grid;grid-template-columns:repeat(5,1fr);padding:6px 6px calc(6px + env(safe-area-inset-bottom));background:var(--hcs-ivory);border-top:2.5px solid var(--hcs-ink);font-family:'DM Sans',system-ui,sans-serif}",
        "  .hcs-tabs a,.hcs-tabs button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:54px;border:0;border-radius:14px;background:none;color:var(--hcs-ink)!important;font:700 11.5px 'DM Sans',system-ui,sans-serif;text-decoration:none!important;cursor:pointer}",
        "  .hcs-tabs [aria-current=page]{background:var(--hcs-yellow)}",
        "  .hcs-tabs .hcs-more .hcs-i{fill:currentColor;stroke:none}",
        "  body .hct-toast,body .hc-toast{bottom:calc(84px + env(safe-area-inset-bottom))}",
        "  .hcs-pop{top:auto;bottom:calc(76px + env(safe-area-inset-bottom));right:12px;left:12px;width:auto;max-height:calc(100dvh - var(--hcs-h) - 100px);overflow:auto}",
        "  .hcs-dlg{margin:auto auto 0;width:100%;max-width:100%;border-radius:26px 26px 0 0;box-shadow:none;border-bottom:0;max-height:94dvh}",
        "  .hcs-dlg-top,.hcs-dlg form,.hcs-foot{padding-left:20px;padding-right:20px}.hcs-why{margin-left:20px;margin-right:20px}",
        "}",
        "@media (prefers-reduced-motion:reduce){.hcs-top,.hcs-login{transition:none}}",
        "@media print{.hcs-top,.hcs-tabs,.hcs-pop{display:none!important}body.hcs-pad,body.hcs-tabbed{padding:0!important}}"
    ].join("\n");

    function addFonts() {
        if (document.querySelector('link[href*="fonts.googleapis.com"][href*="DM+Sans"]')) {
            if (!document.querySelector('link[href*="Caveat"]')) link("https://fonts.googleapis.com/css2?family=Caveat:wght@600&display=swap");
            return;
        }
        link("https://fonts.googleapis.com/css2?family=Caveat:wght@600&family=DM+Sans:wght@400;500;700&family=Playfair+Display:ital,wght@0,500;1,400&display=swap");
    }
    function link(href) { var l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; document.head.appendChild(l); }

    /* ---------- build ---------- */
    var top, tabs, pop, dlg;
    function navLinks() {
        return MAIN.map(function (m) {
            return '<li><a href="' + m.href + '"' + (here === m.id ? ' aria-current="page"' : "") + ">" + (m.img ? '<img class="hcs-coh" src="' + m.img + '" alt="" width="44" height="14">' : ico(m.i)) + esc(m.t) + "</a></li>";
        }).join("") + '<li><button type="button" class="hcs-more" data-hcs="more" aria-haspopup="true" aria-expanded="false">Lainnya ' + ico("down") + "</button></li>";
    }
    function rightSide() {
        var tools = '<button type="button" class="hcs-s" data-hcs="cari" title="Cari (Ctrl K)" aria-label="Cari materi, catatan, dan lainnya">🔍</button><button type="button" class="hcs-ta" data-hcs="ukuran"><span class="hcs-ta-l">A+</span></button>';
        if (sessionEmail()) {
            return tools + '<button type="button" class="hcs-av" data-hcs="me" aria-haspopup="true" aria-expanded="false" aria-label="Akunmu: ' + esc(displayName()) + '"><b>' + esc(initial()) + "</b><span>" + esc(displayName()) + "</span>" + ico("down") + "</button>";
        }
        return tools + '<button type="button" class="hcs-login" data-hc-login>Masuk</button>';
    }
    function build() {
        var st = document.createElement("style"); st.id = "hcs-css"; st.textContent = CSS; document.head.appendChild(st);
        addFonts();

        // old headers: the shared one replaces them
        document.querySelectorAll(".back-link").forEach(function (a) {
            var box = a.closest(".topbar, header"); if (box && !box.classList.contains("hcs-top")) box.setAttribute("data-hcs-hide", "");
        });
        document.querySelectorAll(".hc-subnav").forEach(function (n) { n.setAttribute("data-hcs-hide", ""); });
        var overlay = !!document.querySelector(".site-header-overlay");
        if (!overlay) document.body.classList.add("hcs-pad");
        document.body.classList.add("hcs-tabbed");

        top = document.createElement("header");
        top.className = "hcs-top";
        top.innerHTML = '<div class="hcs-in"><a class="hcs-logo" href="index.html"><img src="images/tatsyafira-logo.png" alt="Tatsyafira · ke halaman utama"></a>' +
            '<nav aria-label="Menu utama"><ul class="hcs-nav">' + navLinks() + '</ul></nav><div class="hcs-right">' + rightSide() + "</div></div>";
        document.body.insertBefore(top, document.body.firstChild);

        tabs = document.createElement("nav");
        tabs.className = "hcs-tabs"; tabs.setAttribute("aria-label", "Menu utama");
        tabs.innerHTML = MAIN.map(function (m) {
            return '<a href="' + m.href + '"' + (here === m.id ? ' aria-current="page"' : "") + ">" + (m.img ? '<img class="hcs-coh" src="' + m.img + '" alt="" width="44" height="14">' : ico(m.i)) + esc(m.s || m.t) + "</a>";
        }).join("") + '<button type="button" class="hcs-more" data-hcs="more" aria-haspopup="true" aria-expanded="false">' + ico("more") + "Lainnya</button>";
        document.body.appendChild(tabs);

        pop = document.createElement("div");
        pop.className = "hcs-pop"; pop.hidden = true; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", "Menu");
        document.body.appendChild(pop);

        // skip link target for keyboard users
        var main = document.querySelector("main");
        if (main && !document.querySelector(".hcs-skip")) {
            if (!main.id) main.id = "main";
            var sk = document.createElement("a"); sk.className = "hcs-skip sr-only"; sk.href = "#" + main.id; sk.textContent = "Langsung ke isi halaman";
            sk.addEventListener("focus", function () { sk.classList.remove("sr-only"); sk.style.cssText = "position:fixed;z-index:1000;top:8px;left:8px;padding:10px 14px;background:#fff;border:2px solid #171717;border-radius:10px;font:700 14px 'DM Sans',sans-serif"; });
            sk.addEventListener("blur", function () { sk.classList.add("sr-only"); sk.style.cssText = ""; });
            document.body.insertBefore(sk, document.body.firstChild);
        }
        if (!document.querySelector("style#hcs-sr")) { var sr = document.createElement("style"); sr.id = "hcs-sr"; sr.textContent = ".sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}"; document.head.appendChild(sr); }

        // hide the top bar while reading down, bring it back when scrolling up
        var lastY = window.scrollY;
        window.addEventListener("scroll", function () {
            var y = window.scrollY;
            if (pop.hidden) top.classList.toggle("hide", y > 140 && y > lastY + 4);
            if (Math.abs(y - lastY) > 4) lastY = y;
        }, { passive: true });

        document.addEventListener("click", onClick);
        document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pop.hidden) closePop(true); });
        T.onChange(refresh);
    }
    function refresh() {
        var r = top && top.querySelector(".hcs-right");
        if (r) r.innerHTML = rightSide();
        applySize();
        if (pop && !pop.hidden && pop.dataset.kind === "me") openPop("me", popOpener);
    }

    /* ---------- menus ---------- */
    var popOpener = null;
    function openPop(kind, opener) {
        popOpener = opener;
        pop.dataset.kind = kind;
        if (kind === "me") {
            var em = sessionEmail();
            pop.innerHTML = '<div class="hcs-sheet-head"><b class="av">' + esc(initial()) + "</b><div><strong>" + esc(displayName()) + "</strong><small>" + esc(em) + "</small></div></div>" +
                '<p class="hcs-sync" aria-live="polite">☁ Progres tersimpan di akunmu</p>' +
                '<a href="circleofhope.html">Circle of Hope<small>Strategi, target minggu ini, leaderboard</small></a>' +
                '<a href="trackerku.html">Tracker<small>Skor, checklist, topik yang masih lemah</small></a>' +
                '<a href="ruang.html">Ruang<small>Ngobrol & belajar bareng</small></a>' +
                '<a href="peta-mimpi.html">Strategy<small>Ubah tujuan dan targetmu</small></a><hr>' +
                '<button type="button" class="it" data-hcs="name">Ubah nama panggilan</button>' +
                '<button type="button" class="it" data-hcs="sync">Sinkronkan sekarang<small>Kalau baru belajar di HP lain</small></button>' +
                '<button type="button" class="it" data-hcs="out">Keluar</button>';
        } else {
            pop.innerHTML = MORE.map(function (m) { return '<a href="' + m.href + '">' + esc(m.t) + "<small>" + esc(m.d) + "</small></a>"; }).join("") +
                '<hr><button type="button" class="it" data-hcs="ukuran">Ukuran tulisan<small>Ketuk untuk memperbesar, sekali lagi untuk kembali</small></button>' + (sessionEmail() ? "" : '<button type="button" class="it" data-hc-login>Masuk / Daftar<small>Simpan progresmu supaya aman</small></button>');
        }
        pop.hidden = false;
        top.classList.remove("hide");
        document.querySelectorAll("[data-hcs=more],[data-hcs=me]").forEach(function (b) { b.setAttribute("aria-expanded", String(b === opener)); });
        var first = pop.querySelector("a,button"); if (first) first.focus();
    }
    function closePop(back) {
        pop.hidden = true;
        document.querySelectorAll("[aria-expanded=true]").forEach(function (b) { if (b.closest(".hcs-top,.hcs-tabs")) b.setAttribute("aria-expanded", "false"); });
        if (back && popOpener) popOpener.focus();
    }
    function onClick(e) {
        var t = e.target.closest ? e.target : e.target.parentNode;
        var login = t.closest("[data-hc-login], a[href='#masuk']");
        if (login) { e.preventDefault(); closePop(); openLogin(); return; }
        var b = t.closest("[data-hcs]");
        if (b) {
            var k = b.getAttribute("data-hcs");
            if (k === "cari") { e.preventDefault(); closePop(); csOpen(b); return; }
            if (k === "ukuran") { e.preventDefault(); cycleSize(); return; }
            if (k === "more" || k === "me") { e.preventDefault(); if (!pop.hidden && pop.dataset.kind === k && popOpener === b) closePop(); else openPop(k, b); return; }
            if (k === "out") {
                if (!confirm("Keluar dari akun? Progres di perangkat ini tetap ada.")) return;
                closePop(); T.auth.signOut().then(function () { T.toast("Kamu sudah keluar.", 3000); refresh(); });
                return;
            }
            if (k === "sync") {
                var s = pop.querySelector(".hcs-sync"); if (s) s.textContent = "Menyinkronkan…";
                T.sync().then(function (ok) { var s2 = pop.querySelector(".hcs-sync"); if (s2) { s2.textContent = ok ? "Sudah sinkron ✓" : "Belum bisa sinkron. Cek koneksimu."; s2.style.color = ok ? "" : "#b3415b"; } });
                return;
            }
            if (k === "name") { closePop(); openLogin("name"); return; }
        }
        if (!pop.hidden && !t.closest(".hcs-pop")) closePop();
    }

    /* ---------- login window ---------- */
    var L = { step: "email", email: lsGet("hc_login_email") || "", busy: false, msg: "", bad: false, cool: 0, timer: null };
    function openLogin(step) {
        if (!dlg) {
            dlg = document.createElement("dialog");
            dlg.className = "hcs-dlg";
            dlg.setAttribute("aria-labelledby", "hcsTitle");
            document.body.appendChild(dlg);
            dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
            dlg.addEventListener("close", function () { L.msg = ""; });
        }
        L.step = step || (sessionEmail() ? "name" : L.step === "code" ? "code" : "email");
        draw();
        if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", ""); }
        focusField();
    }
    T.login = openLogin;
    function focusField() { var f = dlg.querySelector("input"); if (f) setTimeout(function () { f.focus(); }, 30); }
    function msg() { return '<p class="hcs-msg ' + (L.bad ? "bad" : "ok") + '" role="' + (L.bad ? "alert" : "status") + '">' + esc(L.msg) + "</p>"; }
    function draw() {
        var h = '<div class="hcs-dlg-top"><button type="button" class="hcs-x" data-close aria-label="Tutup">' + ico("close") + "</button>";
        if (L.step === "email") {
            var Q = T.auth.quickOn();
            h += '<p class="k">satu akun untuk semuanya</p><h2 id="hcsTitle">Masuk ke <em>Circle of Hope</em></h2>' +
                '<p class="l">' + (Q ? "Sampai 8 Januari, cukup tulis emailmu dan langsung masuk. Kode lewat email dijeda dulu. Belum punya akun? Caranya sama, akun langsung dibuat." : "Tanpa password. Tulis emailmu, kami kirim kode 6 angka. Belum punya akun? Caranya sama, akun langsung dibuat.") + '</p></div>' +
                '<form data-f="email" novalidate><label for="hcsEmail">Email</label><input id="hcsEmail" type="email" inputmode="email" autocomplete="email" required placeholder="nama@gmail.com" value="' + esc(L.email) + '">' +
                '<button class="hcs-go" type="submit"' + (L.busy ? " disabled" : "") + ">" + (L.busy ? (Q ? "Memeriksa…" : "Mengirim kode…") : (Q ? "Masuk" : "Kirim kode")) + "</button>" + msg() + "</form>" +
                '<ul class="hcs-why"><li>Progres, skor, dan strategimu tersimpan di akunmu</li><li>Buka dari HP atau laptop mana pun, semuanya tetap ada</li><li>Ikut Weekly Challenge dan masuk leaderboard</li></ul>';
        } else if (L.step === "pass") {
            h += '<p class="k">akun dilindungi</p><h2 id="hcsTitle">Tulis <em>passcode</em></h2>' +
                '<p class="l">Akun <b>' + esc(L.email) + '</b> dilindungi passcode. Tulis passcode akun ini untuk masuk.</p></div>' +
                '<form data-f="pass" novalidate><label for="hcsPass">Passcode</label><input id="hcsPass" type="password" autocomplete="current-password" required placeholder="Passcode">' +
                '<button class="hcs-go" type="submit"' + (L.busy ? " disabled" : "") + ">" + (L.busy ? "Memeriksa…" : "Masuk") + "</button>" + msg() + "</form>" +
                '<p class="hcs-foot"><button type="button" class="hcs-link" data-change>Ganti email</button></p>';
        } else if (L.step === "code") {
            h += '<p class="k">hampir selesai</p><h2 id="hcsTitle">Cek <em>emailmu</em></h2>' +
                '<p class="l">Kode sudah dikirim ke <b>' + esc(L.email) + "</b>. Berlaku 1 jam.</p></div>" +
                '<form data-f="code" novalidate><label for="hcsCode">Kode 6 angka</label><input id="hcsCode" class="code" inputmode="numeric" autocomplete="one-time-code" maxlength="8" required placeholder="••••••">' +
                '<button class="hcs-go" type="submit"' + (L.busy ? " disabled" : "") + ">" + (L.busy ? "Memeriksa…" : "Masuk") + "</button>" + msg() + "</form>" +
                '<p class="hcs-foot">Kode biasanya sampai dalam 1 menit. <b>Cek folder Spam atau Promosi dulu</b> sebelum kirim ulang.<br><button type="button" class="hcs-link" data-resend' + (L.cool > 0 ? " disabled" : "") + ">" + (L.cool > 0 ? "Kirim ulang (" + L.cool + " dtk)" : "Kirim ulang kode") + '</button> · <button type="button" class="hcs-link" data-change>Ganti email</button></p>';
        } else {
            var p = profile();
            h += '<p class="k">' + (p.name ? "nama panggilan" : "berhasil masuk ✓") + '</p><h2 id="hcsTitle">' + (p.name ? "Ubah <em>namamu</em>" : "Mau dipanggil <em>apa?</em>") + "</h2>" +
                '<p class="l">Nama ini muncul di Circle of Hope' + (p.name ? "." : ". Kamu bisa menggantinya kapan saja.") + "</p></div>" +
                '<form data-f="name" novalidate><label for="hcsName">Nama panggilan</label><input id="hcsName" autocomplete="nickname" maxlength="30" required placeholder="misalnya Rara" value="' + esc(p.name || "") + '">' +
                '<button class="hcs-go" type="submit">Simpan</button>' + msg() + "</form>" +
                (p.name ? "" : '<p class="hcs-foot"><button type="button" class="hcs-link" data-close>Lewati dulu</button></p>');
        }
        dlg.innerHTML = h;
        dlg.querySelectorAll("[data-close]").forEach(function (b) { b.onclick = function () { dlg.close(); }; });
        var f = dlg.querySelector("form");
        f.onsubmit = function (e) { e.preventDefault(); submit(f.getAttribute("data-f")); };
        var rs = dlg.querySelector("[data-resend]"); if (rs) rs.onclick = function () { send(); };
        var ch = dlg.querySelector("[data-change]"); if (ch) ch.onclick = function () { L.step = "email"; L.msg = ""; draw(); focusField(); };
    }
    function submit(kind) {
        if (kind === "email") {
            var v = dlg.querySelector("#hcsEmail").value.trim();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { L.msg = "Tulis alamat email yang lengkap, misalnya nama@gmail.com."; L.bad = true; draw(); focusField(); return; }
            var fixed = fixTypo(v);
            if (fixed !== v) { dlg.querySelector("#hcsEmail").value = fixed; L.email = fixed; L.msg = "Sepertinya ada salah ketik, kami betulkan jadi " + fixed + ". Kalau sudah benar, klik Kirim kode."; L.bad = false; draw(); focusField(); return; }
            L.email = v; lsSet("hc_login_email", v);
            if (T.auth.quickOn()) {
                L.busy = true; L.msg = ""; draw();
                T.auth.quick(v).then(function () {
                    L.busy = false; L.msg = ""; L.bad = false; L.step = "email";
                    refresh();
                    if (!profile().name) { L.step = "name"; draw(); focusField(); }
                    else { dlg.close(); T.toast("Halo, " + esc(displayName()) + "! Progresmu tersimpan di akun ✓", 4000); }
                }).catch(function (err) {
                    L.busy = false;
                    if (err && err.needPass) { L.step = "pass"; L.msg = ""; L.bad = false; draw(); focusField(); return; }
                    L.msg = err.message; L.bad = true; draw(); focusField();
                });
                return;
            }
            // kode untuk email ini baru saja dikirim: jangan kirim lagi, langsung ke kotak kode
            var last = +lsGet("hc_code_sent_at") || 0;
            if (lsGet("hc_code_sent_to") === v.toLowerCase() && Date.now() - last < 120000) { L.step = "code"; L.msg = "Kode yang tadi masih berlaku. Cek emailmu (juga folder Spam)."; L.bad = false; draw(); focusField(); return; }
            send();
        } else if (kind === "pass") {
            var pw = dlg.querySelector("#hcsPass").value;
            if (!pw.trim()) { L.msg = "Tulis passcodenya dulu."; L.bad = true; draw(); focusField(); return; }
            L.busy = true; L.msg = ""; draw();
            T.auth.quickPass(L.email, pw).then(function () {
                L.busy = false; L.msg = ""; L.bad = false; L.step = "email";
                refresh();
                if (!profile().name) { L.step = "name"; draw(); focusField(); }
                else { dlg.close(); T.toast("Halo, " + esc(displayName()) + "! Progresmu tersimpan di akun ✓", 4000); }
            }).catch(function (err) { L.busy = false; L.msg = err.message; L.bad = true; draw(); focusField(); });
        } else if (kind === "code") {
            var c = dlg.querySelector("#hcsCode").value.replace(/\D/g, "");
            if (c.length < 6) { L.msg = "Kodenya 6 angka. Cek lagi emailmu."; L.bad = true; draw(); focusField(); return; }
            L.busy = true; L.msg = ""; draw();
            T.auth.verify(L.email, c).then(function () {
                L.busy = false; L.msg = ""; L.bad = false; L.step = "email";
                refresh();
                if (!profile().name) { L.step = "name"; draw(); focusField(); }
                else { dlg.close(); T.toast("Halo, " + esc(displayName()) + "! Progresmu tersimpan di akun ✓", 4000); }
            }).catch(function (err) {
                L.busy = false; L.msg = err.message; L.bad = true; draw();
                var i = dlg.querySelector("#hcsCode"); if (i) { i.value = c; i.focus(); }
            });
        } else {
            var n = dlg.querySelector("#hcsName").value.replace(/\s+/g, " ").trim();
            if (!n) { L.msg = "Tulis nama panggilanmu dulu."; L.bad = true; draw(); focusField(); return; }
            var p = profile(); p.name = n.slice(0, 30); p.at = new Date().toISOString();
            lsSet(PROFILE, JSON.stringify(p));
            L.msg = ""; L.bad = false;
            dlg.close(); refresh();
            T.toast("Halo, " + esc(p.name) + "! ✦", 3500);
        }
    }
    var TYPO = { "gmail.con": "gmail.com", "gmail.co": "gmail.com", "gmail.cm": "gmail.com", "gmail.comm": "gmail.com", "gmail.om": "gmail.com", "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gmaill.com": "gmail.com", "gmil.com": "gmail.com", "gamil.com": "gmail.com", "gnail.com": "gmail.com", "gmail.vom": "gmail.com", "gmail.xom": "gmail.com", "yahoo.con": "yahoo.com", "yaho.com": "yahoo.com", "hotmail.con": "hotmail.com", "outlok.com": "outlook.com", "icloud.con": "icloud.com" };
    function fixTypo(v) { var i = v.lastIndexOf("@"), d = v.slice(i + 1).toLowerCase(); return TYPO[d] ? v.slice(0, i + 1) + TYPO[d] : v; }
    function send() {
        L.busy = true; L.msg = ""; draw();
        T.auth.sendCode(L.email).then(function () {
            lsSet("hc_code_sent_to", String(L.email).toLowerCase()); lsSet("hc_code_sent_at", String(Date.now()));
            L.busy = false; L.step = "code"; L.bad = false; L.msg = ""; L.cool = 90;
            draw(); focusField();
            clearInterval(L.timer);
            L.timer = setInterval(function () {
                L.cool--;
                var b = dlg && dlg.querySelector("[data-resend]");
                if (b) { b.disabled = L.cool > 0; b.textContent = L.cool > 0 ? "Kirim ulang (" + L.cool + " dtk)" : "Kirim ulang kode"; }
                if (L.cool <= 0) clearInterval(L.timer);
            }, 1000);
        }).catch(function (err) { L.busy = false; L.msg = err.message; L.bad = true; draw(); focusField(); });
    }


    /* =========================================================
       PENCARIAN + UKURAN TULISAN (ada di setiap halaman)
    ========================================================= */
    var SZ_KEY = "hc_size_v1", SZ = [1, 1.15, 1.3], SZ_LABEL = ["A+", "A++", "A"], SZ_TXT = ["normal", "besar", "paling besar"];
    function sizeLevel() { var n = +lsGet(SZ_KEY) || 0; return n >= 0 && n < SZ.length ? n : 0; }
    function applySize() {
        var n = sizeLevel();
        try { document.documentElement.style.zoom = n ? String(SZ[n]) : ""; } catch (e) {}
        var b = document.querySelectorAll("[data-hcs=ukuran]");
        b.forEach(function (x) {
            var l = x.querySelector(".hcs-ta-l"); if (l) l.textContent = SZ_LABEL[n];
            x.setAttribute("aria-label", "Ukuran tulisan: " + SZ_TXT[n] + ". Tekan untuk " + (n < 2 ? "memperbesar" : "mengembalikan ke normal"));
        });
    }
    function cycleSize() {
        var n = (sizeLevel() + 1) % SZ.length;
        lsSet(SZ_KEY, String(n)); applySize();
        T.toast("Ukuran tulisan: " + SZ_TXT[n] + (n === 2 ? ". Tekan sekali lagi untuk kembali normal." : ""), 2500);
    }

    var IDX = [
        // [judul, keterangan, tujuan, grup, kata kunci]
        ["Tes level gratis", "Cek level bahasa Inggrismu, ±20 menit", "tes-level.html", "Mulai di sini", "level cek diagnosis awal mulai"],
        ["Belajar bahasa Inggris", "Semua materi, latihan, dan kelas", "belajar-inggris.html", "Belajar", "inggris english materi grammar"],
        ["Belajar bahasa Jerman", "Pre-A1 sampai B2", "belajar-jerman.html", "Belajar", "jerman german deutsch goethe"],
        ["12 Tenses", "Present, past, future, semua bentuknya", "learn-12-tenses.html", "Belajar", "tenses tense waktu present past future perfect continuous"],
        ["Conditionals", "If-clause: zero sampai mixed", "learn-conditional.html", "Belajar", "conditional kondisional if pengandaian"],
        ["Active & Passive Voice", "Kalimat aktif dan pasif", "learn-active-passive.html", "Belajar", "passive pasif aktif voice"],
        ["Articles: a, an, the", "Kapan pakai a, an, the", "learn-articles.html", "Belajar", "article artikel a an the"],
        ["Comparison", "Perbandingan: lebih, paling, sama", "learn-comparison.html", "Belajar", "comparison perbandingan comparative superlative"],
        ["Conjunctions & Parallel Structure", "Kata sambung dan struktur paralel", "learn-conjunctions-parallel.html", "Belajar", "conjunction kata sambung paralel parallel"],
        ["Countable, Uncountable & Quantifiers", "Bisa dihitung atau tidak, much/many", "learn-countable-quantifiers.html", "Belajar", "countable uncountable quantifier much many few little"],
        ["Gerund & Infinitive", "-ing atau to + verb", "learn-gerund-infinitive.html", "Belajar", "gerund infinitive ing to verb"],
        ["Inversion", "Susunan kalimat terbalik", "learn-inversion.html", "Belajar", "inversion inversi"],
        ["Modal Verbs", "Can, should, must, dan kawan-kawan", "learn-modals.html", "Belajar", "modal can could should must may might"],
        ["Noun Clauses & Reported Speech", "Kalimat tak langsung", "learn-noun-clauses.html", "Belajar", "noun clause reported speech tidak langsung"],
        ["Participles", "Participle sebagai kata sifat dan klausa", "learn-participles.html", "Belajar", "participle"],
        ["Parts of Speech & Word Forms", "Jenis kata dan perubahan bentuk", "learn-parts-of-speech.html", "Belajar", "parts of speech noun verb adjective adverb word form jenis kata"],
        ["Prepositions", "In, on, at, dan lainnya", "learn-preposition.html", "Belajar", "preposition in on at kata depan"],
        ["Relative Clauses", "Who, which, that, whose", "learn-relative-clauses.html", "Belajar", "relative clause who which that whose"],
        ["Subject–Verb Agreement", "Subjek dan kata kerja harus cocok", "learn-subject-verb.html", "Belajar", "subject verb agreement sva"],
        ["V1, V2, V3", "Bentuk kata kerja tak beraturan", "learn-v1-v2-v3.html", "Belajar", "v1 v2 v3 irregular verb kata kerja"],
        ["Learn Vocabulary", "Kosakata yang sering muncul di tes", "learn-vocab.html", "Belajar", "vocab vocabulary kosakata kata"],
        ["Latihan listening dikte", "Gratis, untuk pemula", "listening-dikte.html", "Belajar", "listening dikte dictation mendengar"],
        ["Bahasa Jerman Pre-A1", "Mulai dari nol", "learn-pre-a1.html", "Belajar", "jerman pre-a1 pemula"],
        ["Bahasa Jerman A1", "Materi A1", "learn-a1.html", "Belajar", "jerman a1"],
        ["Bahasa Jerman A2", "Materi A2", "learn-a2.html", "Belajar", "jerman a2"],
        ["Bahasa Jerman B1", "Materi B1", "learn-b1.html", "Belajar", "jerman b1"],
        ["Bahasa Jerman B2", "Materi B2", "learn-b2.html", "Belajar", "jerman b2"],
        ["English Diagnostic Test", "Tes diagnosis grammar", "english-test.html", "Latihan & tes", "diagnostic diagnosis tes grammar"],
        ["Grammar Practice", "Latihan grammar", "grammar-practice.html", "Latihan & tes", "grammar latihan practice"],
        ["Vocabulary Practice", "Latihan kosakata", "vocabulary-practice.html", "Latihan & tes", "vocabulary vocab latihan kosakata"],
        ["Speaking Practice", "Latihan bicara", "improv-speaking.html", "Latihan & tes", "speaking bicara improv"],
        ["TOEFL & IELTS Preparation", "Semua materi persiapan tes", "test-prep.html", "Latihan & tes", "toefl ielts persiapan prep tes skor"],
        ["IELTS Mock Test", "Mock test 1–10", "ielts-mock-test.html", "Latihan & tes", "ielts mock test simulasi"],
        ["IELTS Reading", "Latihan reading", "ielts-reading.html", "Latihan & tes", "ielts reading membaca"],
        ["IELTS Listening", "Latihan listening", "ielts-listening.html", "Latihan & tes", "ielts listening"],
        ["IELTS Speaking", "Latihan speaking", "ielts-speaking.html", "Latihan & tes", "ielts speaking"],
        ["IELTS Writing", "Latihan writing", "ielts-writing.html", "Latihan & tes", "ielts writing menulis essay"],
        ["TOEFL iBT Mock Test", "Mock test 1–10", "toefl-mock-test.html", "Latihan & tes", "toefl mock test simulasi ibt"],
        ["TOEFL Reading", "Latihan reading", "toefl-reading.html", "Latihan & tes", "toefl reading"],
        ["TOEFL Listening", "Latihan listening", "toefl-listening.html", "Latihan & tes", "toefl listening"],
        ["TOEFL Speaking", "Latihan speaking", "toefl-speaking.html", "Latihan & tes", "toefl speaking"],
        ["TOEFL Writing", "Latihan writing", "toefl-writing.html", "Latihan & tes", "toefl writing menulis"],
        ["Tes diagnosis bahasa Jerman", "Cek levelmu", "diagnosis-jerman.html", "Latihan & tes", "jerman diagnosis level tes"],
        ["Latihan ujian Jerman A1", "Simulasi ujian", "test-a1.html", "Latihan & tes", "jerman ujian a1 goethe"],
        ["Latihan ujian Jerman A2", "Simulasi ujian", "test-a2.html", "Latihan & tes", "jerman ujian a2 goethe"],
        ["Latihan ujian Jerman B1", "Simulasi ujian", "test-b1.html", "Latihan & tes", "jerman ujian b1 goethe"],
        ["Latihan ujian Jerman B2", "Simulasi ujian", "test-b2.html", "Latihan & tes", "jerman ujian b2 goethe"],
        ["Weekly Challenge", "Senin grammar, Rabu vocab, Jumat writing, 18.00 WIB", "tantangan.html", "Challenge & kelas", "challenge tantangan weekly leaderboard"],
        ["Kelas Grammar Intensive", "Kelas grammar bareng Tatsyafira", "kelas-grammar-intensive.html", "Challenge & kelas", "kelas grammar intensive daftar jadwal"],
        ["Kelas Improv-Speaking", "Kelas speaking", "kelas-improv-speaking.html", "Challenge & kelas", "kelas speaking improv daftar"],
        ["Circle of Hope", "Strategi, target minggu ini, leaderboard", "circleofhope.html", "Circle of Hope", "circle hope coh komunitas"],
        ["Strategy (Peta Mimpi)", "Susun target tahunan sampai harian", "peta-mimpi.html", "Circle of Hope", "strategy strategi peta mimpi target rencana"],
        ["Opportunities", "Beasiswa dan program yang lagi buka", "peluang.html", "Circle of Hope", "beasiswa scholarship peluang program erasmus exchange magang lpdp chevening"],
        ["Tracker", "Skor, checklist, topik yang masih lemah", "trackerku.html", "Circle of Hope", "tracker progres skor"],
        ["Ruang", "Ngobrol dan belajar bareng", "ruang.html", "Circle of Hope", "ruang forum komunitas tanya"],
        ["Catatan", "Semua tulisan Tatsyafira", "catatan.html", "Catatan", "catatan tulisan artikel cerita"],
        ["Toko", "Buku Lima Tanya dan Full Access", "index.html#toko", "Lainnya", "toko buku lima tanya full access beli"],
        ["Tentang Tatsyafira", "Siapa di balik website ini", "index.html#about", "Lainnya", "tentang about syafira"]
    ].map(function (r) { return { t: r[0], d: r[1], h: r[2], g: r[3], k: r[4], i: r[3] }; });
    var GICON = { "Mulai di sini": "🎯", "Belajar": "📖", "Latihan & tes": "📝", "Challenge & kelas": "⚡", "Circle of Hope": "🧭", "Catatan": "✍️", "Lainnya": "•" };
    var SUGGEST = ["tenses", "beasiswa", "IELTS writing", "kelas grammar", "bahasa Jerman"];
    var cs = { dlg: null, sel: 0, rows: [], arts: null, loading: false, opener: null };

    function norm(s) { return String(s || "").toLowerCase().replace(/&amp;/g, "&"); }
    function mark(text, q) {
        var t = esc(text); if (!q) return t;
        q.split(/\s+/).filter(Boolean).forEach(function (w) {
            var re = new RegExp("(" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig");
            t = t.replace(re, function (m) { return "<mark>" + m + "</mark>"; });
        });
        return t;
    }
    function loadArticles() {
        if (cs.arts || cs.loading) return;
        cs.loading = true;
        T.client().then(function (sb) { return sb.from("articles").select("*").order("date", { ascending: false }).limit(80); }).then(function (r) {
            cs.arts = (r.data || []).filter(function (x) { return x && x.title; }).map(function (x) {
                return { t: x.title, d: x.category || "Catatan", h: x.article_url || x.url || (x.slug ? "artikel-" + x.slug + ".html" : "catatan.html"), g: "Catatan", k: norm(x.excerpt || ""), img: x.image_url || x.image || "" };
            });
            if (cs.dlg && cs.dlg.open) csDraw();
        }).catch(function () { cs.arts = []; });
    }
    function csFind(q) {
        q = norm(q).trim();
        var pool = IDX.concat(cs.arts || []);
        if (!q) return IDX.filter(function (x) { return /^(Tes level gratis|Belajar bahasa Inggris|Belajar bahasa Jerman|Weekly Challenge|Opportunities|Strategy)/.test(x.t); });
        var words = q.split(/\s+/).filter(Boolean);
        return pool.map(function (x) {
            var t = norm(x.t), k = norm(x.k + " " + x.d), s = 0, ok = true;
            words.forEach(function (w) {
                if (t.indexOf(w) === 0) s += 6; else if (t.indexOf(" " + w) >= 0) s += 5; else if (t.indexOf(w) >= 0) s += 4;
                else if (k.indexOf(w) >= 0) s += 2; else ok = false;
            });
            return ok ? { x: x, s: s } : null;
        }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 9).map(function (o) { return o.x; });
    }
    function csDraw() {
        var q = cs.dlg.querySelector("input").value, rows = csFind(q), list = cs.dlg.querySelector(".hcs-cs-list"), h = "", lastG = "", n = 0;
        cs.rows = rows; if (cs.sel >= rows.length) cs.sel = 0;
        if (!q.trim()) h += '<p class="hcs-cs-g">Mulai dari sini</p>';
        rows.forEach(function (x, i) {
            if (q.trim() && x.g !== lastG) { h += '<p class="hcs-cs-g">' + esc(x.g === "Belajar" ? "Materi belajar" : x.g) + "</p>"; lastG = x.g; }
            h += '<a class="hcs-cs-r' + (i === cs.sel ? " on" : "") + '" role="option" href="' + esc(x.h) + '" data-i="' + i + '"><span class="ic" aria-hidden="true">' + (GICON[x.g] || "•") + '</span><span class="tx"><b>' + mark(x.t, q) + "</b><small>" + esc(x.g) + " · " + mark(x.d, q) + "</small></span>" + (x.img ? '<img src="' + esc(x.img) + '" alt="" loading="lazy">' : "") + "</a>";
            n++;
        });
        if (!n) h += '<p class="hcs-cs-none">Belum ketemu untuk “' + esc(q) + "”. Coba kata lain, atau lihat <a href=\"belajar.html\">semua materi</a> dan <a href=\"catatan.html\">catatan</a>.</p>";
        h += '<p class="hcs-cs-g">Coba juga</p><div class="hcs-cs-chips">' + SUGGEST.map(function (s) { return '<button type="button" data-q="' + esc(s) + '">' + esc(s) + "</button>"; }).join("") + "</div>";
        list.innerHTML = h;
        var on = list.querySelector(".on"); if (on && on.scrollIntoView) on.scrollIntoView({ block: "nearest" });
    }
    function csOpen(opener) {
        if (!cs.dlg) {
            var d = cs.dlg = document.createElement("dialog");
            d.className = "hcs-cs"; d.setAttribute("aria-label", "Cari di Tatsyafira");
            d.innerHTML = '<div class="hcs-cs-top"><span aria-hidden="true">🔍</span><input type="search" autocomplete="off" spellcheck="false" placeholder="Cari materi, catatan, beasiswa…" aria-label="Kata yang dicari"><button type="button" class="hcs-cs-x">Esc</button></div><div class="hcs-cs-list" role="listbox"></div><p class="hcs-cs-foot"><span>↑↓ pilih</span><span>Enter buka</span><span>Esc tutup</span></p>';
            document.body.appendChild(d);
            var inp = d.querySelector("input");
            inp.addEventListener("input", function () { cs.sel = 0; csDraw(); });
            d.addEventListener("keydown", function (e) {
                if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (cs.rows.length) { cs.sel = (cs.sel + (e.key === "ArrowDown" ? 1 : -1) + cs.rows.length) % cs.rows.length; csDraw(); } }
                else if (e.key === "Escape") { e.preventDefault(); d.close(); }
                else if (e.key === "Enter") { var r = cs.rows[cs.sel]; if (r && document.activeElement === inp) { e.preventDefault(); location.href = r.h; } }
            });
            d.addEventListener("click", function (e) {
                if (e.target === d || e.target.closest(".hcs-cs-x")) { d.close(); return; }
                var c = e.target.closest("[data-q]"); if (c) { inp.value = c.getAttribute("data-q"); cs.sel = 0; csDraw(); inp.focus(); }
                var a = e.target.closest("a.hcs-cs-r"); if (a) d.close();
            });
            d.addEventListener("close", function () { if (cs.opener && cs.opener.focus) try { cs.opener.focus(); } catch (e) {} });
        }
        cs.opener = opener || document.activeElement; cs.sel = 0;
        var inp2 = cs.dlg.querySelector("input"); inp2.value = "";
        csDraw(); loadArticles();
        if (!cs.dlg.open) { if (cs.dlg.showModal) cs.dlg.showModal(); else cs.dlg.setAttribute("open", ""); }
        setTimeout(function () { inp2.focus(); }, 20);
    }
    T.cari = csOpen;
    document.addEventListener("keydown", function (e) {
        var tag = (e.target && e.target.tagName) || "";
        if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); csOpen(); }
        else if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(tag) && !(e.target && e.target.isContentEditable)) { e.preventDefault(); csOpen(); }
    });
    (function () {
        var st = document.createElement("style");
        st.textContent = [
            ".hcs-s{display:inline-flex;align-items:center;justify-content:center;flex:none;width:42px;height:42px;padding:0;font-size:16px;border:2.5px solid var(--hcs-ink);border-radius:999px;background:#fff;color:#4c4842;font:500 14px 'DM Sans',system-ui,sans-serif;cursor:pointer}",
            ".hcs-s:hover{background:var(--hcs-yellow)}",
            ".hcs-s kbd{padding:1px 6px;border:1.5px solid #cfc9bf;border-radius:6px;font:600 11px 'DM Sans',sans-serif;color:#6b665f}",
            ".hcs-ta{flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:42px;height:42px;padding:0 8px;border:2.5px solid var(--hcs-ink);border-radius:999px;background:#fff;color:var(--hcs-ink);font:800 14px 'DM Sans',system-ui,sans-serif;cursor:pointer}",
            ".hcs-ta:hover{background:var(--hcs-yellow)}",
            ".hcs-right{gap:8px}",
            "@media (max-width:1240px){.hcs-ta{display:none}}","@media (max-width:1100px){.hcs-nav .hcs-i{display:none}.hcs-nav{gap:4px}}",
            "@media (max-width:860px){.hcs-ta{display:none}}",
            ".hcs-cs{width:min(680px,calc(100% - 24px));max-height:min(78vh,640px);margin:8vh auto auto;padding:0;border:2.5px solid #171717;border-radius:22px;background:#fffdfa;color:#171717;box-shadow:7px 7px 0 #171717;overflow:hidden;font-family:'DM Sans',system-ui,sans-serif}",
            ".hcs-cs[open]{display:flex;flex-direction:column}",
            ".hcs-cs::backdrop{background:rgba(21,35,59,.55)}",
            ".hcs-cs-top{display:flex;align-items:center;gap:12px;padding:14px 18px;border-bottom:2.5px solid #171717;font-size:20px}",
            ".hcs-cs-top input{flex:1;min-width:0;border:0;outline:0;background:none;font:500 20px 'Playfair Display',Georgia,serif;color:#171717}",
            ".hcs-cs-top input::-webkit-search-cancel-button{display:none}",
            ".hcs-cs-x{padding:4px 10px;border:1.5px solid #cfc9bf;border-radius:8px;background:#fff;font:700 12px 'DM Sans',sans-serif;color:#6b665f;cursor:pointer}",
            ".hcs-cs-list{overflow:auto;padding:4px 0 12px;-webkit-overflow-scrolling:touch}",
            ".hcs-cs-g{margin:14px 20px 6px;font:800 11.5px 'DM Sans',sans-serif;letter-spacing:1.6px;text-transform:uppercase;color:#6b665f}",
            ".hcs-cs-r{display:flex;align-items:center;gap:14px;padding:10px 20px;color:#171717;text-decoration:none}",
            ".hcs-cs-r.on,.hcs-cs-r:hover{background:#f7e8ad}",
            ".hcs-cs-r .ic{display:grid;place-items:center;flex:none;width:40px;height:40px;border:2px solid #171717;border-radius:11px;background:#fff;font-size:18px}",
            ".hcs-cs-r .tx{display:flex;flex-direction:column;min-width:0;flex:1}",
            ".hcs-cs-r b{font-size:16px;line-height:1.3}",
            ".hcs-cs-r small{color:#6b665f;font-size:13.5px;line-height:1.4}",
            ".hcs-cs-r img{flex:none;width:54px;height:40px;border:2px solid #171717;border-radius:7px;object-fit:cover}",
            ".hcs-cs mark{background:#f7e8ad;color:inherit;padding:0 2px;border-radius:3px}.hcs-cs-r.on mark{background:#fff}",
            ".hcs-cs-none{margin:16px 20px;color:#4c4842;line-height:1.6}.hcs-cs-none a{text-decoration:underline}",
            ".hcs-cs-chips{display:flex;flex-wrap:wrap;gap:8px;padding:0 20px}",
            ".hcs-cs-chips button{padding:8px 14px;border:2px solid #171717;border-radius:999px;background:#fff;font:700 14px 'DM Sans',sans-serif;cursor:pointer}.hcs-cs-chips button:hover{background:#f7e8ad}",
            ".hcs-cs-foot{display:flex;gap:18px;margin:0;padding:10px 20px;border-top:1.5px dashed #d8d2c7;font-size:12.5px;color:#6b665f}",
            "@media (max-width:640px){.hcs-cs{margin-top:10px;max-height:calc(100% - 20px)}.hcs-cs-foot{display:none}.hcs-cs-top input{font-size:18px}}"
        ].join("\n");
        document.head.appendChild(st);
    })();

    // a page can ask for the login window with circleofhope.html#masuk
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
    function start() {
        build();
        applySize();
        if (location.hash === "#masuk" && !sessionEmail()) openLogin();
    }
})();
