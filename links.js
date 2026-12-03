/* =========================================================
   TATSYAFIRA — LINK SETTINGS
   ---------------------------------------------------------
   Ganti link di sini SETIAP BULAN (batch kelas baru).
   Semua tombol di index.html, belajar.html, dan tes-level.html
   otomatis memakai link dari file ini.
   ========================================================= */

window.TATSYAFIRA_LINKS = {

    // Grammar Intensive — batch Januari 2027
    grammarClass: "https://forms.gle/kieMXUS1mC7cqm8B6",

    // Improv-Speaking — batch Januari 2027
    speakingClass: "https://forms.gle/gDQ6zHSFSPEvU6Z49",

    // Checkout Full Access (Lynk)
    fullAccess: "https://lynk.id/tatsyafira/pq22gdgwq7yv/checkout"

};


/* Jangan diubah: memasang link di atas ke semua tombol [data-link] */
(function () {
    function apply() {
        var links = window.TATSYAFIRA_LINKS || {};
        document.querySelectorAll("[data-link]").forEach(function (el) {
            var url = links[el.getAttribute("data-link")];
            if (url) el.setAttribute("href", url);
        });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply);
    else apply();
    window.tatsyafiraApplyLinks = apply;
})();
