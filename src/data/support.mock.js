// Temporary mock data - replaced by API calls when backend is ready.
import { USERS } from "./mock"

const ago = (min) => new Date(Date.now() - min * 60000).toISOString()

export const AGENTS = ["Rahul Verma", "Priya Shah", "Karan Joshi", "Neha Gupta"]
export const TEAMS = ["Customer support", "Payments", "Compliance", "Cards"]
export const TICKET_TYPES = ["Question", "Problem", "Incident", "Request"]
export const TICKET_STATUSES = ["Open", "Pending", "Resolved", "Closed"]
export const PRIORITIES = ["Low", "Medium", "High"]
export const CHANNELS = ["In-app chat", "Email"]

export const CANNED_REPLIES = [
  { value: "greet", label: "Greeting", text: "Hi! Thanks for reaching out to TizoPay support. I'm looking into this for you now." },
  { value: "more-info", label: "Ask for details", text: "Could you please share the transaction ID and a screenshot of the error? That will help us check faster." },
  { value: "withdrawal", label: "Withdrawal in progress", text: "Your withdrawal has been approved and is now with the bank / network. It usually arrives within 1–2 business days." },
  { value: "kyc", label: "KYC resubmit", text: "Your KYC needs a clearer document photo. Please open the app > Profile > Verification and upload it again in good light." },
  { value: "closing", label: "Closing", text: "Glad we could help! I'm closing this ticket now. You can reply here anytime if you need anything else." },
]

const TOPICS = [
  { subject: "Withdrawal pending for 2 days", team: "Payments", type: "Problem", tags: ["Withdrawal"], first: "I requested a withdrawal to my bank 2 days ago and it still shows pending. When will I get my money?" },
  { subject: "KYC rejected, need help", team: "Compliance", type: "Question", tags: ["KYC"], first: "My KYC was rejected but I uploaded my passport correctly. What do I need to do?" },
  { subject: "Card declined at merchant", team: "Cards", type: "Problem", tags: ["Card"], first: "My virtual card got declined on an online store even though I have balance on it." },
  { subject: "Deposit not credited", team: "Payments", type: "Incident", tags: ["Deposit"], first: "I sent USDT on TRC20 an hour ago, the transaction is confirmed but my wallet is not updated." },
  { subject: "Lost access to 2FA", team: "Customer support", type: "Request", tags: ["Security", "Login"], first: "I changed my phone and lost my authenticator app. I can't log in anymore." },
  { subject: "Wrong amount on currency swap", team: "Payments", type: "Problem", tags: ["Swap"], first: "I swapped USD to EUR and received less than what was shown on the quote screen." },
  { subject: "How to increase card limit", team: "Cards", type: "Question", tags: ["Card", "Limits"], first: "How can I increase the monthly limit on my card? I need to pay for a trip." },
  { subject: "Account frozen without notice", team: "Compliance", type: "Incident", tags: ["Account"], first: "My account says frozen and I can't send money. I didn't get any email about this." },
]
const STATUS = ["Open", "Open", "Pending", "Open", "Resolved", "Pending", "Open", "Closed"]
const PRIORITY = ["High", "Medium", "Low", "High", "Medium", "Low", "Medium", "Low"]

export const TICKETS = Array.from({ length: 24 }, (_, i) => {
  const user = USERS[(i * 7 + 2) % USERS.length]
  const topic = TOPICS[i % TOPICS.length]
  const status = STATUS[i % STATUS.length]
  const start = 20 + i * 47
  const assignee = status === "Open" && i % 3 === 0 ? null : AGENTS[i % AGENTS.length]
  const msgs = [
    { id: `m${i}-1`, kind: "user", author: user.name, text: topic.first, at: ago(start) },
    { id: `m${i}-2`, kind: "bot", author: "TizoPay Assist", text: "Thanks for contacting TizoPay. I've created a ticket and an agent will reply shortly. Can you confirm this is about your own account?", at: ago(start - 1) },
    { id: `m${i}-3`, kind: "user", author: user.name, text: "Yes, it's my account.", at: ago(start - 3) },
  ]
  if (assignee) {
    msgs.push({ id: `m${i}-4`, kind: "event", text: `${assignee} took over the ticket`, at: ago(start - 6) })
    msgs.push({ id: `m${i}-5`, kind: "agent", author: assignee, text: "Hi, thanks for waiting! I'm checking your account now. I'll update you here in a few minutes.", at: ago(start - 7) })
  }
  if (i % 4 === 1) msgs.push({ id: `m${i}-6`, kind: "note", author: AGENTS[(i + 1) % AGENTS.length], text: "Checked ledger, nothing unusual. Waiting for provider reply.", at: ago(start - 9) })
  if (status === "Resolved" || status === "Closed") {
    msgs.push({ id: `m${i}-7`, kind: "agent", author: assignee, text: "This is now fixed on our side. Please check the app and let us know if anything is still wrong.", at: ago(start - 12) })
    msgs.push({ id: `m${i}-8`, kind: "event", text: `${assignee} marked the ticket as ${status.toLowerCase()}`, at: ago(start - 13) })
  }
  if (status === "Open" && i % 2 === 0) msgs.push({ id: `m${i}-9`, kind: "user", author: user.name, text: "Any update please?", at: ago(start - 15) })

  return {
    id: `TC-${String(1001 + i)}`,
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    kyc: user.kyc,
    country: user.country,
    subject: topic.subject,
    team: topic.team,
    type: topic.type,
    tags: topic.tags,
    status,
    priority: PRIORITY[i % PRIORITY.length],
    assignee,
    channel: CHANNELS[i % 3 === 2 ? 1 : 0],
    language: ["English", "English", "Hindi", "Arabic"][i % 4],
    createdAt: msgs[0].at,
    updatedAt: msgs[msgs.length - 1].at,
    unread: status === "Open" ? (i % 3) : 0,
    starred: i % 5 === 0,
    messages: msgs,
  }
})
