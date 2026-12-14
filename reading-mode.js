/* Mode baca: Terang / Navy (latar biru Circle of Hope, materi tetap di kartu putih).
   Pilihan tersimpan di perangkat dan berlaku di semua halaman materi. */
(function () {
    var KEY = "tatsyafira_read_v1", MODES = [
        { id: "terang", t: "Terang", h: "Seperti biasa" },
        { id: "navy", t: "Fokus", h: "Latar gelap, materi di kartu putih" }
    ];
    var root = document.documentElement;
    // halaman bahasa Jerman pakai maroon, sisanya navy Circle of Hope
    var PG = (location.pathname.split("/").pop() || "").replace(/\.html$/, "");
    var DE = /^(learn-(pre-a1|a1|a2|b1|b2)|test-(a1|a2|b1|b2)|diagnosis-jerman|belajar-jerman)$/.test(PG);
    var NAVY = DE ? "#4a1420" : "#15233b", SHADOW = DE ? "#24070d" : "#0a1424";
    function norm(m) { return m === "navy" || m === "malam" ? "navy" : "terang"; }
    function get() { try { return norm(localStorage.getItem(KEY)); } catch (e) { return "terang"; } }
    function set(m) { try { localStorage.setItem(KEY, m); } catch (e) {} apply(m); }
    function apply(m) {
        if (m === "navy") root.setAttribute("data-read", "navy"); else root.removeAttribute("data-read");
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute("content", m === "navy" ? NAVY : "#fffdf8");
        var btns = document.querySelectorAll("[data-rm]");
        for (var i = 0; i < btns.length; i++) btns[i].setAttribute("aria-pressed", btns[i].getAttribute("data-rm") === m ? "true" : "false");
    }
    apply(get()); // secepat mungkin, supaya latar tidak berkedip

    var DOTS = "radial-gradient(rgba(255,255,255,.055) 1px, transparent 1.2px)";
    var css =
        'html[data-read="navy"],html[data-read="navy"] body{background:' + NAVY + ' ' + DOTS + ' !important;background-size:24px 24px !important}' +
        'html[data-read="navy"] .rm-sheet{position:relative;width:min(1240px,calc(100% - 40px));margin:22px auto 30px !important;background-color:#fffdfa;border:2.5px solid #171717;border-radius:28px;box-shadow:6px 6px 0 ' + SHADOW + ';overflow:clip}' +
        'html[data-read="navy"] .rm-sheet.rm-first{margin-top:84px !important}' +
        'html[data-read="navy"] .rm-sheet.rm-own-top{margin-top:22px !important}' +
        'html[data-read="navy"] footer.rm-foot{border-top:2.5px solid #171717}' +
        '.rm{position:fixed;left:16px;bottom:16px;z-index:2147483000;font:600 14px "DM Sans",system-ui,sans-serif;color:#171717}' +
        '.rm-open{display:inline-flex;align-items:center;gap:8px;height:46px;padding:0 16px 0 12px;border:2.5px solid #171717;border-radius:999px;background:#fff;box-shadow:3px 3px 0 #171717;font:inherit;color:inherit;cursor:pointer}' +
        'html[data-read="navy"] .rm-open{box-shadow:3px 3px 0 ' + SHADOW + '}' +
        '.rm-open b{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#dcecff;font:600 15px "Playfair Display",Georgia,serif}' +
        '.rm-panel{position:absolute;left:0;bottom:58px;width:260px;padding:10px;border:2.5px solid #171717;border-radius:20px;background:#fff;box-shadow:5px 5px 0 #171717}' +
        '.rm-panel[hidden]{display:none}' +
        '.rm-panel p{margin:4px 8px 8px;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#6b665f}' +
        '.rm-panel button{display:grid;grid-template-columns:34px 1fr;align-items:center;gap:10px;width:100%;margin:0 0 6px;padding:8px 10px;border:2px solid transparent;border-radius:14px;background:none;font:inherit;color:inherit;text-align:left;cursor:pointer}' +
        '.rm-panel button:last-child{margin:0}' +
        '.rm-panel button:hover{background:#eef6ff}' +
        '.rm-panel button[aria-pressed="true"]{border-color:#171717;background:#dcecff}' +
        '.rm-panel small{display:block;font-weight:500;font-size:12px;line-height:1.35;color:#6b665f}' +
        '.rm-sw{position:relative;width:34px;height:34px;border:2px solid #171717;border-radius:50%;overflow:hidden}' +
        '.rm-sw.terang{background:#fffdfa}.rm-sw.navy{background:' + NAVY + '}' +
        '.rm-sw.navy::after{content:"";position:absolute;inset:9px 7px;border-radius:3px;background:#fff}' +
        '.rm :focus-visible{outline:3px solid #4d8fe0;outline-offset:2px}' +
        '@media (max-width:600px){html[data-read="navy"] .rm-sheet{width:calc(100% - 20px);margin:14px auto 20px !important;border-radius:22px;box-shadow:4px 4px 0 ' + SHADOW + '}html[data-read="navy"] .rm-sheet.rm-first{margin-top:74px !important}.rm{left:12px;bottom:12px}.rm-open{height:42px;padding:0 8px}.rm-open span{display:none}}' +
        '@media print{.rm{display:none}}';

    // isi halaman (bukan header/menu/footer/tombol melayang) jadi kartu putih
    function markSheets() {
        var kids = document.body.children, first = true;
        var top = document.querySelector("body > header.hcs-top, body > header.site-header");
        for (var i = 0; i < kids.length; i++) {
            var el = kids[i], tag = el.tagName;
            if (/^(SCRIPT|STYLE|LINK|TEMPLATE|NOSCRIPT|DIALOG|HEADER)$/.test(tag) || el.classList.contains("rm") || el.classList.contains("hcs-skip")) continue;
            var cs = getComputedStyle(el);
            if (cs.display === "none" || cs.position === "fixed" || cs.position === "absolute") continue;
            if (tag === "FOOTER") { el.classList.add("rm-foot"); continue; }
            if (el.getBoundingClientRect().height < 60) continue;
            el.classList.add("rm-sheet");
            if (first) { el.classList.add(top ? "rm-first" : "rm-own-top"); first = false; }
        }
    }

    function build() {
        if (document.getElementById("rmStyle")) return;
        var st = document.createElement("style"); st.id = "rmStyle"; st.textContent = css; document.head.appendChild(st);
        markSheets();
        var w = document.createElement("div"); w.className = "rm";
        w.innerHTML = '<div class="rm-panel" id="rmPanel" role="group" aria-label="Mode baca" hidden><p>Mode baca</p>' +
            MODES.map(function (m) { return '<button type="button" data-rm="' + m.id + '"><i class="rm-sw ' + m.id + '" aria-hidden="true"></i><span><b>' + m.t + "</b><small>" + m.h + "</small></span></button>"; }).join("") +
            '</div><button type="button" class="rm-open" aria-expanded="false" aria-controls="rmPanel"><b aria-hidden="true">Aa</b><span>Mode baca</span></button>';
        document.body.appendChild(w);
        var open = w.querySelector(".rm-open"), panel = w.querySelector(".rm-panel");
        function toggle(v) { panel.hidden = !v; open.setAttribute("aria-expanded", v ? "true" : "false"); }
        open.addEventListener("click", function () { toggle(panel.hidden); });
        panel.addEventListener("click", function (e) { var b = e.target.closest("[data-rm]"); if (b) { set(b.getAttribute("data-rm")); toggle(false); open.focus(); } });
        document.addEventListener("click", function (e) { if (!w.contains(e.target)) toggle(false); });
        document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) { toggle(false); open.focus(); } });
        apply(get());
        // jangan menutupi menu bawah (di HP)
        function lift() {
            if (!document.body || !document.body.contains(w)) return; // halaman sudah diganti (setelah buka passcode)
            var H = window.innerHeight, top = 0, els = document.body.querySelectorAll("nav, header, footer, div, ul");
            for (var i = 0; i < els.length; i++) {
                var el = els[i]; if (w.contains(el)) continue;
                var cs = getComputedStyle(el); if (cs.position !== "fixed" || cs.display === "none" || cs.visibility === "hidden") continue;
                var r = el.getBoundingClientRect(); if (r.height > 0 && r.height < 160 && r.bottom >= H - 4 && r.left < 80) top = Math.max(top, H - r.top);
            }
            w.style.bottom = (top ? top + 10 : (innerWidth <= 600 ? 12 : 16)) + "px";
        }
        lift(); [300, 800, 1600, 3000].forEach(function (t) { setTimeout(lift, t); }); window.addEventListener("resize", lift);
        // menu bawah dibuat oleh script lain, kadang sesudah tombol ini: ikuti setiap kali muncul
        if (window.MutationObserver) { var mo = new MutationObserver(function () { lift(); }); mo.observe(document.body, { childList: true }); setTimeout(function () { mo.disconnect(); }, 8000); }
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
    window.addEventListener("storage", function (e) { if (e.key === KEY) apply(get()); });
})();
