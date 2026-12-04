import { create } from "zustand"

/** TEMPORARY mock settings (replaced by React Query + API). */
export const DEFAULT_SETTINGS = {
  general: { platformName: "TizoPay", supportEmail: "support@tizopay.com", supportPhone: "+971 4 555 0100", timezone: "Asia/Dubai", baseCurrency: "USD", dateFormat: "DD MMM YYYY" },
  security: { require2FA: true, sessionTimeout: "30", maxLoginAttempts: "5", ipAllowlist: false, allowedIps: "103.21.40.0/24", passwordExpiry: "90" },
  limits: { dualApprovalLimit: "5000", dailyWithdrawal: "10000", minWithdrawal: "10", kycRequiredAbove: "1000", autoApproveBelow: "500", maxCardsPerUser: "5" },
  notifications: { emailNewWithdrawal: true, emailHighRisk: true, emailKycBacklog: false, dailySummary: true, slackAlerts: false, slackWebhook: "", alertEmail: "ops@tizopay.com" },
  maintenance: { enabled: false, message: "TizoPay is getting an upgrade. We'll be back shortly.", allowWithdrawals: false, allowCards: true, minAppVersion: "2.4.0", forceUpdate: false },
}

export const useSettingsStore = create((set) => ({
  settings: DEFAULT_SETTINGS,
  updatedAt: { general: null, security: null, limits: null, notifications: null, maintenance: null },
  saveSection: (key, values, by) =>
    set((s) => ({ settings: { ...s.settings, [key]: values }, updatedAt: { ...s.updatedAt, [key]: { at: new Date().toISOString(), by } } })),
}))
