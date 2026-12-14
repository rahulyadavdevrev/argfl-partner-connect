/* PLuG loader for ARGFL Partner Connect (demo partner portal).
 * app_id: ?app_id=... in the URL -> localStorage -> DEFAULT_APP_ID (websites/README.md convention).
 * Sign-in is a demo picker: the chosen partner contact is passed to PLuG as an (unverified) identity.
 * The partner skills read the email domain (dsaNNNN.dsa.example.in) to scope data to that firm.
 * Production would use a verified session token minted server-side after real partner login. */
(function () {
  "use strict";
  var KEY = "argfl.plug_app_id.prod-v2";   // versioned: IDs cached by older builds (dev widget) are ignored
  // PROD = demo-anand-rathi-v2 PLuG widget (Settings -> PLuG Chat), created 2026-12-14
  // DEV  = demo-anand-rathi (old org) widget: open the portal with ?app_id=DvRvStPZG9uOmNvcmU6ZHZydi1pbi0xOmRldm8vMkV6V3BOUm9vbzpwbHVnX3NldHRpbmcvMV9ffHxfXzIwMjYtMTItMTMgMTY6NDk6MzQuODAxMzI1MjYgKzAwMDAgVVRDxlxendsDvRv
  var DEFAULT_APP_ID =
    "DvRvStPZG9uOmNvcmU6ZHZydi1pbi0xOmRldm8vMnZxd3lGaWR0dDpwbHVnX3NldHRpbmcvMV9ffHxfXzIwMjYtMTItMTMgMjA6MzM6MjUuMTAxNzQyMzM4ICswMDAwIFVUQw==xlxendsDvRv";

  var PARTNERS = {
    "jain-finserv": { firm: "Jain Finserv Pune", code: "DSA0056", name: "Tushar Jain", email: "tushar.jain@dsa0056.dsa.example.in",
                      city: "Pune", tier: "Platinum", rm: "Suresh Naik", note: "8 open files: Rohan Deshpande stuck at legal" },
    "rao-loan-point": { firm: "Rao Loan Point", code: "DSA0057", name: "Tejas Rao", email: "tejas.rao@dsa0057.dsa.example.in",
                        city: "Pune", tier: "Platinum", rm: "Manoj Bansal", note: "Use to show the cross-partner block" },
    "shree-siddhivinayak": { firm: "Shree Siddhivinayak Finserv", code: "DSA0007", name: "Swati Kadam", email: "swati.kadam@dsa0007.dsa.example.in",
                             city: "Mumbai", tier: "Platinum", rm: "Sunil Gupta", note: "Business fell from ₹13.4 Cr to ₹5.9 Cr a quarter" }
  };
  var PKEY = "argfl.partner";

  function getAppId() {
    try {
      var url = new URL(window.location.href);
      var q = url.searchParams.get("app_id");
      if (q) {
        localStorage.setItem(KEY, q);
        url.searchParams.delete("app_id");
        history.replaceState({}, "", url.pathname + (url.search || "") + url.hash);
        return q;
      }
      return localStorage.getItem(KEY) || DEFAULT_APP_ID;
    } catch (e) { return DEFAULT_APP_ID; }
  }
  function getPartner() {
    try { var k = localStorage.getItem(PKEY); return k && PARTNERS[k] ? Object.assign({ key: k }, PARTNERS[k]) : null; }
    catch (e) { return null; }
  }
  function setPartner(key) {
    try {
      if (key) localStorage.setItem(PKEY, key); else localStorage.removeItem(PKEY);
      if (window.plugSDK && window.plugSDK.shutdown) window.plugSDK.shutdown();
    } catch (e) { /* ignore */ }
    window.location.reload();
  }

  window.ArgflPlug = {
    partners: PARTNERS, getPartner: getPartner, setPartner: setPartner, key: KEY,
    defaultAppId: DEFAULT_APP_ID, getAppId: getAppId,
    open: function () { try { window.plugSDK && window.plugSDK.toggleWidget(true); } catch (e) { /* not ready */ } }
  };

  if (document.documentElement.dataset.noPlug === "true") return;
  var appId = getAppId();
  if (!appId) return;
  var s = document.createElement("script");
  s.src = "https://plug-platform.devrev.ai/static/plug.js";
  s.async = true;
  s.onload = function () {
    var p = getPartner();
    var opts = { app_id: appId };
    // user_ref is new per persona (cookbook: never reuse a pre-seeded rev_user's ref or email)
    if (p) opts.identity = { user_ref: "argfl-partner-" + p.key, user_traits: { display_name: p.name + " (" + p.firm + ")", email: p.email } };
    window.plugSDK.init(opts);
  };
  document.head.appendChild(s);
})();
