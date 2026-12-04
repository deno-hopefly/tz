import LegalLayout, { LegalDoc } from "./LegalLayout"

// Placeholder text - to be replaced by the copy approved by TizoPay legal.
const SECTIONS = [
  {
    id: "scope", title: "Scope",
    body: [
      "This policy explains how TizoPay handles personal data in the TizoPay Admin Control Center (the \"Admin Panel\"). It applies to TizoPay employees and authorised contractors who sign in to the Admin Panel, and to customer data they can see while doing their work.",
    ],
  },
  {
    id: "data-we-collect", title: "Data we collect",
    body: [
      "About admins using the Admin Panel:",
      ["Name, work email, phone number and role", "Sign-in details: IP address, device, browser, time and result of each attempt", "2-step verification settings (we never store your authenticator codes)", "Every action you take, recorded in the audit log"],
      "About customers, as shown in the Admin Panel: identity and KYC documents, wallet balances, transactions, cards and support conversations.",
    ],
  },
  {
    id: "how-we-use", title: "How we use data",
    body: [
      ["To give each admin access that matches their role", "To protect accounts and detect suspicious sign-ins", "To keep a complete audit trail as required by financial regulators", "To investigate fraud, disputes and support requests"],
      "We do not use admin or customer data for advertising.",
    ],
  },
  {
    id: "access", title: "Who can access data",
    body: [
      "Access is role-based. Admins only see the modules and records their role allows. Sensitive actions such as large withdrawals need a second approval. Super Admins can review the audit log of every admin.",
    ],
  },
  {
    id: "retention", title: "How long we keep data",
    body: [
      "Audit logs and transaction records are kept for at least 5 years, or longer where the law requires. Sign-in history is kept for 12 months. Admin accounts are deactivated when access is no longer needed.",
    ],
  },
  {
    id: "security", title: "Security",
    body: [
      "Data is encrypted in transit and at rest. The Admin Panel supports 2-step verification, IP allowlists, session timeouts and automatic lock after repeated failed sign-ins.",
    ],
  },
  {
    id: "your-rights", title: "Your rights",
    body: [
      "You can view and update your profile from My account. To request a copy of your data or ask a question about this policy, contact privacy@tizopay.com.",
    ],
  },
]

export default function PrivacyPage() {
  return (
    <LegalLayout
      title="Privacy policy"
      subtitle="How TizoPay collects, uses and protects data in the Admin Control Center."
      updated="1 December 2026"
      toc={SECTIONS}
    >
      <LegalDoc sections={SECTIONS} />
    </LegalLayout>
  )
}
