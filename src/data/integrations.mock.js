// Temporary mock data - replaced by API calls when backend is ready.
const ago = (min) => new Date(Date.now() - min * 60000).toISOString()

export const INTEGRATION_GROUPS = ["Compliance", "Money movement", "Cards & payments", "Messaging", "Services", "Market data"]

/** fields: config shown in the modal. secret = masked. */
export const INTEGRATIONS = [
  { id: "sumsub", name: "Sumsub", group: "Compliance", purpose: "KYC identity checks", status: "Operational", env: "Live", latency: 420, errorRate: 0.3, calls24h: 3120, lastEvent: ago(2),
    fields: [["App token", "sbx:Kp2…", true], ["Secret key", "••••", true], ["Level", "basic-kyc-level"]] },
  { id: "comply", name: "ComplyAdvantage", group: "Compliance", purpose: "Sanctions & PEP screening", status: "Operational", env: "Live", latency: 310, errorRate: 0.1, calls24h: 5840, lastEvent: ago(1),
    fields: [["API key", "••••", true], ["Fuzziness", "0.6"]] },
  { id: "fireblocks", name: "Fireblocks", group: "Money movement", purpose: "Crypto custody (USDT)", status: "Operational", env: "Live", latency: 680, errorRate: 0.4, calls24h: 2210, lastEvent: ago(3),
    fields: [["API user", "tizopay-ops"], ["Private key", "••••", true], ["Vault", "Hot · TRC20 / ERC20"]] },
  { id: "wise", name: "Wise Platform", group: "Money movement", purpose: "Bank payouts & FX rates", status: "Degraded", env: "Live", latency: 2400, errorRate: 6.2, calls24h: 4100, lastEvent: ago(1), note: "Payout API slow since 08:40 (Wise status page)",
    fields: [["Profile ID", "18447230"], ["API token", "••••", true]] },
  { id: "enbd", name: "Emirates NBD", group: "Money movement", purpose: "AED bank account & statements", status: "Operational", env: "Live", latency: 900, errorRate: 0.0, calls24h: 260, lastEvent: ago(14),
    fields: [["Client ID", "TZP-ENBD-01"], ["mTLS certificate", "Expires 14 Mar 2027", false]] },
  { id: "nium", name: "Nium", group: "Cards & payments", purpose: "Virtual & physical card issuing", status: "Operational", env: "Live", latency: 380, errorRate: 0.2, calls24h: 8700, lastEvent: ago(0.5),
    fields: [["Client ID", "c2d9…41"], ["API key", "••••", true], ["Card program", "TZP-VISA-PREPAID"]] },
  { id: "checkout", name: "Checkout.com", group: "Cards & payments", purpose: "Card deposits", status: "Operational", env: "Live", latency: 290, errorRate: 1.1, calls24h: 1900, lastEvent: ago(4),
    fields: [["Public key", "pk_live_8f…"], ["Secret key", "••••", true], ["3-D Secure", "Always"]] },
  { id: "twilio", name: "Twilio", group: "Messaging", purpose: "SMS & OTP", status: "Operational", env: "Live", latency: 210, errorRate: 0.6, calls24h: 12400, lastEvent: ago(0.2),
    fields: [["Account SID", "AC4f…9b"], ["Auth token", "••••", true], ["Sender", "TIZOPAY"]] },
  { id: "sendgrid", name: "SendGrid", group: "Messaging", purpose: "Emails", status: "Operational", env: "Live", latency: 180, errorRate: 0.2, calls24h: 9600, lastEvent: ago(1),
    fields: [["API key", "••••", true], ["From", "hello@tizopay.com"]] },
  { id: "firebase", name: "Firebase Cloud Messaging", group: "Messaging", purpose: "Push notifications", status: "Operational", env: "Live", latency: 140, errorRate: 0.4, calls24h: 30100, lastEvent: ago(0.1),
    fields: [["Project", "tizopay-prod"], ["Service account", "••••", true]] },
  { id: "razorpay", name: "Razorpay BBPS", group: "Services", purpose: "Recharge & bills (India)", status: "Operational", env: "Live", latency: 1200, errorRate: 3.8, calls24h: 4400, lastEvent: ago(1),
    fields: [["Key ID", "rzp_live_…"], ["Key secret", "••••", true]] },
  { id: "amadeus", name: "Amadeus", group: "Services", purpose: "Flight search & ticketing", status: "Down", env: "Live", latency: 0, errorRate: 100, calls24h: 820, lastEvent: ago(26), note: "Auth failing: certificate expired",
    fields: [["Office ID", "DXBTZ28AA"], ["API key", "••••", true]] },
  { id: "hotelbeds", name: "Hotelbeds", group: "Services", purpose: "Hotel inventory", status: "Operational", env: "Live", latency: 760, errorRate: 1.9, calls24h: 2100, lastEvent: ago(5),
    fields: [["API key", "••••", true], ["Signature secret", "••••", true]] },
  { id: "binance", name: "Binance", group: "Market data", purpose: "Crypto prices", status: "Operational", env: "Live", latency: 90, errorRate: 0.0, calls24h: 17280, lastEvent: ago(0.1), fields: [["Endpoint", "api.binance.com"]] },
  { id: "tango", name: "Tango Card", group: "Services", purpose: "Gift vouchers", status: "Not connected", env: "Sandbox", latency: 0, errorRate: 0, calls24h: 0, lastEvent: null,
    fields: [["Platform name", ""], ["API key", "", true]] },
]

export const WEBHOOKS = [
  { id: "wh-1", source: "Sumsub", url: "https://api.tizopay.com/hooks/sumsub", events: ["applicantReviewed", "applicantPending"], success: 99.8, delivered24h: 1840, failed: 0, lastAt: ago(2) },
  { id: "wh-2", source: "Fireblocks", url: "https://api.tizopay.com/hooks/fireblocks", events: ["TRANSACTION_STATUS_UPDATED"], success: 100, delivered24h: 2210, failed: 0, lastAt: ago(3) },
  { id: "wh-3", source: "Nium", url: "https://api.tizopay.com/hooks/nium", events: ["card.authorization", "card.status"], success: 99.4, delivered24h: 8650, failed: 3, lastAt: ago(0.5) },
  { id: "wh-4", source: "Wise", url: "https://api.tizopay.com/hooks/wise", events: ["transfers#state-change"], success: 91.2, delivered24h: 640, failed: 57, lastAt: ago(1) },
  { id: "wh-5", source: "Checkout.com", url: "https://api.tizopay.com/hooks/checkout", events: ["payment_captured", "payment_declined"], success: 99.9, delivered24h: 1900, failed: 0, lastAt: ago(4) },
]

export const API_KEYS = [
  { id: "key-1", name: "Mobile app (iOS / Android)", prefix: "tzp_live_7Hq2", scopes: ["app"], createdAt: ago(60 * 24 * 210), lastUsed: ago(0.1), createdBy: "Rahul Verma", status: "Active" },
  { id: "key-2", name: "Web app", prefix: "tzp_live_Lm9x", scopes: ["app"], createdAt: ago(60 * 24 * 180), lastUsed: ago(0.2), createdBy: "Rahul Verma", status: "Active" },
  { id: "key-3", name: "Data warehouse (read only)", prefix: "tzp_live_R4cd", scopes: ["read:transactions", "read:users"], createdAt: ago(60 * 24 * 90), lastUsed: ago(60 * 3), createdBy: "Amit Kulkarni", status: "Active" },
  { id: "key-4", name: "Old partner test", prefix: "tzp_test_0pz1", scopes: ["read:transactions"], createdAt: ago(60 * 24 * 400), lastUsed: ago(60 * 24 * 160), createdBy: "Ananya Iyer", status: "Revoked" },
]
export const KEY_SCOPES = ["app", "read:transactions", "read:users", "write:payouts", "read:reports"]
