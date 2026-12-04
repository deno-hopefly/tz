// Temporary mock data - replaced by API calls when backend is ready.
const ago = (min) => new Date(Date.now() - min * 60000).toISOString()

export const CHANNELS = [
  { key: "push", label: "Push" },
  { key: "inapp", label: "In-app" },
  { key: "email", label: "Email" },
  { key: "sms", label: "SMS" },
]

/** Audience segments with a mock size. */
export const AUDIENCES = [
  { value: "all", label: "All users", size: 48210 },
  { value: "kyc-approved", label: "KYC approved", size: 31480 },
  { value: "kyc-pending", label: "KYC not finished", size: 9620 },
  { value: "card-holders", label: "Card holders", size: 12950 },
  { value: "inactive-30", label: "Inactive for 30 days", size: 7340 },
  { value: "uae", label: "Country · UAE", size: 15120 },
  { value: "india", label: "Country · India", size: 18740 },
]

export const DEEP_LINKS = [
  { value: "home", label: "Home" },
  { value: "kyc", label: "Verify identity (KYC)" },
  { value: "cards", label: "Cards" },
  { value: "swap", label: "Swap" },
  { value: "rewards", label: "Rewards" },
  { value: "bills", label: "Recharge & bills" },
]

const C = [
  ["Get 1% cashback on bills this week", "Pay any bill or mobile recharge before Sunday and get 1% back in your wallet.", ["push", "inapp"], "all", "Sent", 60 * 26, "bills"],
  ["Finish verifying your identity", "It takes 2 minutes. Verified users can send up to $10,000 a day.", ["push", "email"], "kyc-pending", "Sent", 60 * 50, "kyc"],
  ["New: Gold metal-look virtual card", "Order the new Gold card design today. Free for the first 1,000 users.", ["push", "inapp", "email"], "kyc-approved", "Scheduled", -60 * 20, "cards"],
  ["We miss you! Here's $5", "Make one transaction this week and we'll add $5 to your wallet.", ["push", "sms"], "inactive-30", "Draft", null, "home"],
  ["Scheduled maintenance on Sunday", "TizoPay will be unavailable 02:00–03:00 GST. Card payments keep working.", ["inapp", "email"], "all", "Scheduled", -60 * 52, "home"],
  ["Better AED to INR rates", "Send money home with our lowest swap markup yet.", ["push"], "uae", "Sent", 60 * 120, "swap"],
  ["Diwali rewards are live", "Earn double points on every card payment until Friday.", ["push", "inapp"], "india", "Cancelled", 60 * 200, "rewards"],
]

export const CAMPAIGNS = C.map(([title, body, channels, audience, status, at, link], i) => {
  const size = AUDIENCES.find((a) => a.value === audience).size
  const sent = status === "Sent"
  return {
    id: `NTF-${5100 + i}`,
    title, body, channels, audience, status, link,
    recipients: size,
    createdBy: ["Rohit Singh", "Fatima Sheikh", "Rahul Verma"][i % 3],
    scheduledAt: at == null ? null : ago(at),
    stats: sent ? { delivered: Math.round(size * 0.96), opened: Math.round(size * (0.18 + (i % 3) * 0.06)), clicked: Math.round(size * (0.05 + (i % 3) * 0.02)) } : null,
  }
})

/** System messages sent automatically by events. */
export const TEMPLATES = [
  { id: "deposit", event: "Deposit received", title: "Money received", body: "{{amount}} was added to your {{currency}} wallet.", channels: { push: true, inapp: true, email: true, sms: false }, critical: false },
  { id: "withdrawal", event: "Withdrawal approved", title: "Withdrawal on its way", body: "Your withdrawal of {{amount}} to {{destination}} was approved.", channels: { push: true, inapp: true, email: true, sms: false }, critical: false },
  { id: "kyc-ok", event: "KYC approved", title: "You're verified", body: "Your identity is verified. Higher limits are now active.", channels: { push: true, inapp: true, email: true, sms: false }, critical: false },
  { id: "kyc-no", event: "KYC rejected", title: "We couldn't verify you", body: "Reason: {{reason}}. Please upload your document again.", channels: { push: true, inapp: true, email: true, sms: false }, critical: false },
  { id: "card-frozen", event: "Card frozen", title: "Your card is frozen", body: "Your card •••• {{last4}} was frozen. Contact support if this wasn't you.", channels: { push: true, inapp: true, email: true, sms: true }, critical: true },
  { id: "new-device", event: "Login from new device", title: "New login", body: "New login on {{device}} in {{city}}. Not you? Freeze your account now.", channels: { push: true, inapp: false, email: true, sms: true }, critical: true },
  { id: "otp", event: "One-time password", title: "Your code", body: "Your TizoPay code is {{code}}. Never share it with anyone.", channels: { push: false, inapp: false, email: false, sms: true }, critical: true },
]
