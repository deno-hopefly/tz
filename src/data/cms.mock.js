// Temporary mock data - replaced by API calls when backend is ready.
const ago = (d) => new Date(Date.now() - d * 86400000).toISOString()
const ahead = (d) => new Date(Date.now() + d * 86400000).toISOString()

export const BANNER_PLACES = ["Home carousel", "Cards screen", "Rewards screen"]
export const BANNER_THEMES = { Red: "from-brand to-brand-dark", Gold: "from-cream to-gold", Dark: "from-ink to-sidebar", Blue: "from-info to-ink" }

export const BANNERS = [
  { id: "bn-1", title: "1% cashback on bills", subtitle: "Pay any bill this week", place: "Home carousel", theme: "Red", link: "bills", image: null, startAt: ago(3), endAt: ahead(4), enabled: true, clicks: 4210, views: 61200 },
  { id: "bn-2", title: "New Gold card", subtitle: "Free for the first 1,000 users", place: "Home carousel", theme: "Gold", link: "cards", image: null, startAt: ahead(2), endAt: ahead(30), enabled: true, clicks: 0, views: 0 },
  { id: "bn-3", title: "Send money to India", subtitle: "Our lowest AED → INR rates", place: "Home carousel", theme: "Dark", link: "swap", image: null, startAt: ago(20), endAt: ahead(10), enabled: true, clicks: 9840, views: 142000 },
  { id: "bn-4", title: "Double points weekend", subtitle: "On every card payment", place: "Rewards screen", theme: "Blue", link: "rewards", image: null, startAt: ago(30), endAt: ago(2), enabled: true, clicks: 2210, views: 38800 },
  { id: "bn-5", title: "Freeze your card in one tap", subtitle: "Stay safe while travelling", place: "Cards screen", theme: "Dark", link: "cards", image: null, startAt: ago(10), endAt: null, enabled: false, clicks: 640, views: 12100 },
]

export const PAGES = [
  { id: "terms", title: "Terms of service", slug: "/legal/terms", version: 7, status: "Published", reaccept: true, updatedAt: ago(41), updatedBy: "Ananya Iyer",
    body: "## 1. Who we are\nTizoPay is operated by TizoPay FZ-LLC...\n\n## 2. Your account\nYou must be 18 or older and pass identity checks (KYC)...\n\n## 3. Fees\nFees are shown before you confirm a payment..." },
  { id: "privacy", title: "Privacy policy", slug: "/legal/privacy", version: 5, status: "Published", reaccept: true, updatedAt: ago(90), updatedBy: "Ananya Iyer",
    body: "## What we collect\nIdentity documents, device data and transaction history...\n\n## Why\nTo keep your account safe and meet anti-money-laundering rules..." },
  { id: "card-terms", title: "Card terms", slug: "/legal/card-terms", version: 3, status: "Published", reaccept: true, updatedAt: ago(120), updatedBy: "Rohit Singh", body: "## Card use\nYour TizoPay card is issued by our partner bank..." },
  { id: "fees", title: "Fees & limits", slug: "/help/fees", version: 12, status: "Draft", reaccept: false, updatedAt: ago(1), updatedBy: "Amit Kulkarni", body: "## Withdrawals\nBank: 1% (min $2, max $50)\nCrypto TRC20: $1..." },
  { id: "about", title: "About TizoPay", slug: "/about", version: 2, status: "Published", reaccept: false, updatedAt: ago(200), updatedBy: "Rahul Verma", body: "TizoPay is one app to hold, send, spend and pay bills..." },
]

export const FAQ_CATEGORIES = ["Account & KYC", "Deposits & withdrawals", "Cards", "Security"]
export const FAQS = [
  { id: "f1", category: "Account & KYC", q: "How long does KYC take?", a: "Most checks finish in under 10 minutes. Some need a manual review and can take up to 24 hours.", enabled: true, helpful: 92 },
  { id: "f2", category: "Account & KYC", q: "Which documents can I use?", a: "A valid passport, national ID or driving licence, plus a selfie.", enabled: true, helpful: 88 },
  { id: "f3", category: "Deposits & withdrawals", q: "My deposit hasn't arrived", a: "Crypto deposits need network confirmations. Bank transfers must include your reference. Contact support with your transaction ID if it's been over 2 hours.", enabled: true, helpful: 71 },
  { id: "f4", category: "Deposits & withdrawals", q: "Why is my withdrawal pending?", a: "Large withdrawals are checked by our team, usually within 4 working hours.", enabled: true, helpful: 64 },
  { id: "f5", category: "Cards", q: "How do I freeze my card?", a: "Open Cards, choose the card and tap Freeze. You can unfreeze anytime.", enabled: true, helpful: 95 },
  { id: "f6", category: "Cards", q: "Can I use my card abroad?", a: "Yes. A 0.5% international fee and 1.5% currency conversion fee may apply.", enabled: true, helpful: 81 },
  { id: "f7", category: "Security", q: "I lost my phone", a: "Log in on another device and freeze your account from Settings, or contact support right away.", enabled: true, helpful: 90 },
  { id: "f8", category: "Security", q: "Does TizoPay ever ask for my OTP?", a: "Never. Don't share your one-time code with anyone, even if they say they're from TizoPay.", enabled: false, helpful: null },
]
