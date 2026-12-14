/* PLuG loader for the ARGFL demo portals (customer portal at /, partner portal at /partners/).
 * app_id: ?app_id=... in the URL -> localStorage -> DEFAULT_APP_ID (websites/README.md convention).
 * Sign-in is a demo picker: the chosen persona is passed to PLuG as an (unverified) identity.
 *   customers -> <name>@<customer_code>.borrower.example.in  -> routed to "ARGFL Customer Assist"
 *   partners  -> <name>@<dsa_code>.dsa.example.in             -> routed to "ARGFL Partner Assistant"
 * One PLuG widget serves both; the DevRev router automation picks the agent from the email domain,
 * and the skills scope every answer to that customer / partner. Production would use a verified
 * session token minted server-side after a real login. */
(function () {
  "use strict";
  var KEY = "argfl.plug_app_id.prod-v2";   // versioned: IDs cached by older builds (dev widget) are ignored
  // PROD = demo-anand-rathi-v2 PLuG widget (Settings -> PLuG Chat), created 2026-12-14
  // DEV  = demo-anand-rathi (old org) widget: open the portal with ?app_id=DvRvStPZG9uOmNvcmU6ZHZydi1pbi0xOmRldm8vMkV6V3BOUm9vbzpwbHVnX3NldHRpbmcvMV9ffHxfXzIwMjYtMTItMTMgMTY6NDk6MzQuODAxMzI1MjYgKzAwMDAgVVRDxlxendsDvRv
  var DEFAULT_APP_ID =
    "DvRvStPZG9uOmNvcmU6ZHZydi1pbi0xOmRldm8vMnZxd3lGaWR0dDpwbHVnX3NldHRpbmcvMV9ffHxfXzIwMjYtMTItMTMgMjA6MzM6MjUuMTAxNzQyMzM4ICswMDAwIFVUQw==xlxendsDvRv";

  var PERSONAS = {
    customer: {
      "meera": { name: "Meera Kulkarni", org: "Kulkarni Pharma", code: "C006125", email: "meera.kulkarni@c006125.borrower.example.in",
                 city: "Pune", loan: "LAP26008058", note: "New loan (Oct-26): EMI and repayment schedule",
                 facts: [["Loan", "LAP26008058"], ["Sanctioned", "₹85,00,000 on 13 Oct 2026"], ["Outstanding", "₹84,68,908"],
                         ["Rate", "13.00% p.a. floating"], ["EMI", "₹1,07,546 by NACH on the 5th"], ["Next due", "5 Jan 2027"]] },
      "anita": { name: "Anita Reddy", org: "", code: "C004085", email: "anita.reddy@c004085.borrower.example.in",
                 city: "Mumbai", loan: "LAP25005766", note: "18 months of on-time EMIs: top-up eligible",
                 facts: [["Loan", "LAP25005766"], ["Sanctioned", "₹86,00,000 on 30 Jun 2025"], ["Outstanding", "₹60,04,213"],
                         ["Rate", "12.45% p.a. floating"], ["EMI", "₹79,116 by NACH on the 5th"], ["Next due", "5 Jan 2027"]] },
      "kiran": { name: "Kiran Malhotra", org: "Malhotra Agencies LLP", code: "C002815", email: "kiran.malhotra@c002815.borrower.example.in",
                 city: "Indore", loan: "LAP24003195", note: "13.85%: competitor offering 11.25%",
                 facts: [["Loan", "LAP24003195"], ["Sanctioned", "₹1,09,00,000 on 5 Jun 2024"], ["Outstanding", "₹98,42,231"],
                         ["Rate", "13.85% p.a. floating"], ["EMI", "₹1,55,675 by NACH on the 5th"], ["Next due", "5 Jan 2027"]] }
    },
    partner: {
      "jain-finserv": { name: "Tushar Jain", org: "Jain Finserv Pune", firm: "Jain Finserv Pune", code: "DSA0056", email: "tushar.jain@dsa0056.dsa.example.in",
                        city: "Pune", tier: "Platinum", rm: "Suresh Naik", note: "8 open files: Rohan Deshpande stuck at legal" },
      "rao-loan-point": { name: "Tejas Rao", org: "Rao Loan Point", firm: "Rao Loan Point", code: "DSA0057", email: "tejas.rao@dsa0057.dsa.example.in",
                          city: "Pune", tier: "Platinum", rm: "Manoj Bansal", note: "Use to show the cross-partner block" },
      "shree-siddhivinayak": { name: "Swati Kadam", org: "Shree Siddhivinayak Finserv", firm: "Shree Siddhivinayak Finserv", code: "DSA0007", email: "swati.kadam@dsa0007.dsa.example.in",
                               city: "Mumbai", tier: "Platinum", rm: "Sunil Gupta", note: "Business fell from ₹13.4 Cr to ₹5.9 Cr a quarter" }
    }
  };
  var PORTAL = document.documentElement.dataset.portal === "partner" ? "partner" : "customer";
  var PKEY = PORTAL === "partner" ? "argfl.partner" : "argfl.customer";
  var LAST = "argfl.plug_last_ref";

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
  function getPersona() {
    try { var k = localStorage.getItem(PKEY); return k && PERSONAS[PORTAL][k] ? Object.assign({ key: k }, PERSONAS[PORTAL][k]) : null; }
    catch (e) { return null; }
  }
  function setPersona(key) {
    try {
      if (key) localStorage.setItem(PKEY, key); else localStorage.removeItem(PKEY);
      if (window.plugSDK && window.plugSDK.shutdown) window.plugSDK.shutdown();
    } catch (e) { /* ignore */ }
    window.location.reload();
  }

  window.ArgflPlug = {
    portal: PORTAL, personas: PERSONAS[PORTAL], getPersona: getPersona, setPersona: setPersona,
    partners: PERSONAS.partner, getPartner: getPersona, setPartner: setPersona,
    key: KEY, defaultAppId: DEFAULT_APP_ID, getAppId: getAppId,
    open: function () { try { window.plugSDK && window.plugSDK.toggleWidget(true); } catch (e) { /* not ready */ } }
  };

  if (document.documentElement.dataset.noPlug === "true") return;
  var appId = getAppId();
  if (!appId) return;
  var p = getPersona();
  var ref = p ? "argfl-" + (PORTAL === "partner" ? "partner-" : "cust-") + p.key : "anon";
  var s = document.createElement("script");
  s.src = "https://plug-platform.devrev.ai/static/plug.js";
  s.async = true;
  s.onload = function () {
    var prev = null;
    try { prev = localStorage.getItem(LAST); } catch (e) { /* ignore */ }
    // a different persona than the last chat session in this browser (e.g. customer -> partner portal): start clean
    if (prev && prev !== ref) { try { window.plugSDK.shutdown(); } catch (e) { /* not initialised */ } }
    try { localStorage.setItem(LAST, ref); } catch (e) { /* ignore */ }
    var opts = { app_id: appId };
    // user_ref is new per persona (cookbook: never reuse a pre-seeded rev_user's ref or email)
    if (p) opts.identity = { user_ref: ref, user_traits: { display_name: p.name + (p.org ? " (" + p.org + ")" : ""), email: p.email } };
    window.plugSDK.init(opts);
  };
  document.head.appendChild(s);
})();
