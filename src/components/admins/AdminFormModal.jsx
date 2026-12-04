import { useState } from "react"
import { Mail, UserCog, UserPlus } from "lucide-react"
import Modal from "@/components/ui/Modal"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import Select from "@/components/ui/Select"
import { useAdminsStore } from "@/store/admins.store"
import { useAuthStore } from "@/store/auth.store"
import { toast } from "@/store/toast.store"
import { RoleSummary } from "./adminUi"

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Invite a new admin (admin = null) or change an admin's role. */
export default function AdminFormModal({ admin, onClose }) {
  const roles = useAdminsStore((s) => s.roles)
  const admins = useAdminsStore((s) => s.admins)
  const addAdmin = useAdminsStore((s) => s.addAdmin)
  const updateAdmin = useAdminsStore((s) => s.updateAdmin)
  const me = useAuthStore((s) => s.user?.name)
  const edit = !!admin
  const [name, setName] = useState(admin?.name || "")
  const [email, setEmail] = useState(admin?.email || "")
  const [role, setRole] = useState(admin?.role || "support")
  const [touched, setTouched] = useState(false)
  const [saving, setSaving] = useState(false)

  const errors = {}
  if (!edit) {
    if (name.trim().length < 2) errors.name = "Enter the full name"
    if (!EMAIL.test(email)) errors.email = "Enter a valid email"
    else if (!email.toLowerCase().endsWith("@tizopay.com")) errors.email = "Only @tizopay.com emails can be admins"
    else if (admins.some((a) => a.email.toLowerCase() === email.toLowerCase())) errors.email = "This email is already an admin"
  }
  const invalid = Object.keys(errors).length > 0
  const roleObj = roles.find((r) => r.id === role)

  const save = async () => {
    setTouched(true)
    if (invalid) return
    setSaving(true)
    await new Promise((r) => setTimeout(r, 500)) // TODO: API
    if (edit) {
      updateAdmin(admin.id, { role })
      toast.success("Role updated", `${admin.name} is now ${roleObj.name}`)
    } else {
      addAdmin({
        id: `ADM-${Math.floor(Math.random() * 900) + 200}`, name: name.trim(), email: email.trim().toLowerCase(), role,
        status: "Invited", twoFA: false, lastActive: null, lastIp: null, createdAt: new Date().toISOString(), invitedBy: me,
      })
      toast.success("Invite sent", `${email} gets a link to set a password and 2FA`)
    }
    onClose()
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="md"
      icon={edit ? UserCog : UserPlus}
      title={edit ? "Change role" : "Invite admin"}
      subtitle={edit ? `${admin.name} · ${admin.email}` : "They get an email to set a password and turn on 2FA."}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button icon={edit ? undefined : Mail} loading={saving} disabled={edit && role === admin.role} onClick={save}>
            {edit ? "Save role" : "Send invite"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-stack">
        {!edit && (
          <div className="grid gap-stack sm:grid-cols-2">
            <Input label="Full name" placeholder="e.g. Kabir Anand" value={name} onChange={(e) => setName(e.target.value)} error={touched && errors.name} />
            <Input label="Work email" placeholder="name@tizopay.com" value={email} onChange={(e) => setEmail(e.target.value)} error={touched && errors.email} />
          </div>
        )}
        <Select label="Role" className="w-full" value={role} onChange={setRole} options={roles.map((r) => ({ value: r.id, label: r.name }))} />
        {roleObj && <RoleSummary role={roleObj} />}
      </div>
    </Modal>
  )
}
