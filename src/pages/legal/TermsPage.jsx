import LegalLayout, { LegalDoc } from "./LegalLayout"

// Placeholder text - to be replaced by the copy approved by TizoPay legal.
const SECTIONS = [
  {
    id: "acceptance", title: "Acceptance",
    body: [
      "By signing in to the TizoPay Admin Control Center you agree to these terms and to TizoPay's internal security policies. If you do not agree, do not use the Admin Panel.",
    ],
  },
  {
    id: "authorised-use", title: "Authorised use only",
    body: [
      "The Admin Panel is for TizoPay employees and contractors who have been given an account. Use it only for the work your role requires.",
      ["Do not view customer data without a work reason", "Do not export, copy or share customer data outside approved tools", "Do not try to get access beyond your role"],
    ],
  },
  {
    id: "account-security", title: "Your account",
    body: [
      ["Keep your password private and do not reuse it on other sites", "Keep 2-step verification turned on", "Never share your account or sign in for someone else", "Sign out on shared devices and report a lost device right away"],
      "You are responsible for all actions taken with your account.",
    ],
  },
  {
    id: "monitoring", title: "Monitoring and audit",
    body: [
      "All activity in the Admin Panel is logged, including views of sensitive records, approvals and changes. Logs can be reviewed by Super Admins, compliance and auditors at any time.",
    ],
  },
  {
    id: "approvals", title: "Approvals and money movement",
    body: [
      "Actions that move money or change a customer's status must follow the approval rules set in Settings. Do not approve your own requests or bypass a second approval.",
    ],
  },
  {
    id: "suspension", title: "Suspension of access",
    body: [
      "TizoPay may suspend or remove access at any time, for example after a role change, a security incident or a breach of these terms. Misuse may lead to disciplinary or legal action.",
    ],
  },
  {
    id: "changes", title: "Changes to these terms",
    body: [
      "We may update these terms. The date at the top shows the latest version. Continued use of the Admin Panel after a change means you accept it.",
    ],
  },
  {
    id: "contact", title: "Contact",
    body: ["Questions about these terms: compliance@tizopay.com."],
  },
]

export default function TermsPage() {
  return (
    <LegalLayout
      title="Terms of use"
      subtitle="Rules for using the TizoPay Admin Control Center."
      updated="1 December 2026"
      toc={SECTIONS}
    >
      <LegalDoc sections={SECTIONS} />
    </LegalLayout>
  )
}
