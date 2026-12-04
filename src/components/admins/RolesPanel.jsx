import { Fragment, useEffect, useState } from "react"
import { Lock, Plus, Shield, Trash2 } from "lucide-react"
import Button from "@/components/ui/Button"
import Checkbox from "@/components/ui/Checkbox"
import Input from "@/components/ui/Input"
import Select from "@/components/ui/Select"
import Modal from "@/components/ui/Modal"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { ACTIONS, ALL_MODULES, PERMISSION_GROUPS, canHave } from "@/data/admins.mock"
import { useAdminsStore } from "@/store/admins.store"
import { toast } from "@/store/toast.store"
import { cn } from "@/utils/cn"

/** Turning on manage/approve also turns on view; turning off view turns everything off. */
function toggle(perms, mod, action, on) {
  const cur = new Set(perms[mod] || [])
  if (on) { cur.add(action); cur.add("view") } else if (action === "view") cur.clear(); else cur.delete(action)
  return { ...perms, [mod]: ACTIONS.map((a) => a.key).filter((a) => cur.has(a)) }
}

function NewRoleModal({ onClose, onCreated }) {
  const roles = useAdminsStore((s) => s.roles)
  const saveRole = useAdminsStore((s) => s.saveRole)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [copyFrom, setCopyFrom] = useState("none")
  const taken = roles.some((r) => r.name.toLowerCase() === name.trim().toLowerCase())
  const error = name && (name.trim().length < 3 ? "At least 3 characters" : taken ? "A role with this name exists" : null)

  const create = () => {
    const id = `${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now() % 1000}`
    const src = roles.find((r) => r.id === copyFrom)
    saveRole({ id, name: name.trim(), description: description.trim() || "Custom role", permissions: src ? structuredClone(src.permissions) : {} })
    toast.success("Role created", `Now choose what ${name.trim()} can access`)
    onCreated(id)
  }

  return (
    <Modal open onClose={onClose} size="sm" icon={Shield} title="New role"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!name.trim() || !!error} onClick={create}>Create role</Button></>}>
      <div className="flex flex-col gap-stack">
        <Input label="Role name" placeholder="e.g. Card Operations" value={name} onChange={(e) => setName(e.target.value)} error={error} />
        <Input label="Description" placeholder="What this role is for" value={description} onChange={(e) => setDescription(e.target.value)} />
        <Select label="Start from" className="w-full" value={copyFrom} onChange={setCopyFrom}
          options={[{ value: "none", label: "No permissions" }, ...roles.map((r) => ({ value: r.id, label: `Copy of ${r.name}` }))]} />
      </div>
    </Modal>
  )
}

/** Roles list (left) + permission matrix (right) with save / discard. */
export default function RolesPanel() {
  const roles = useAdminsStore((s) => s.roles)
  const admins = useAdminsStore((s) => s.admins)
  const saveRole = useAdminsStore((s) => s.saveRole)
  const deleteRole = useAdminsStore((s) => s.deleteRole)
  const [selected, setSelected] = useState(roles[0].id)
  const role = roles.find((r) => r.id === selected) || roles[0]
  const [draft, setDraft] = useState(role.permissions)
  const [creating, setCreating] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => { setDraft(role.permissions) }, [role.id, role.permissions])

  const members = (id) => admins.filter((a) => a.role === id).length
  const locked = role.system
  const dirty = JSON.stringify(draft) !== JSON.stringify(role.permissions)
  const has = (mod, a) => (draft[mod] || []).includes(a)

  const setColumn = (mods, action, on) => setDraft((d) => mods.filter((m) => canHave(m.key, action)).reduce((p, m) => toggle(p, m.key, action, on), d))
  const colState = (mods, action) => {
    const list = mods.filter((m) => canHave(m.key, action))
    const n = list.filter((m) => has(m.key, action)).length
    return { checked: list.length > 0 && n === list.length, indeterminate: n > 0 && n < list.length, empty: list.length === 0 }
  }
  const pick = (id) => {
    if (dirty && !window.confirm("Discard unsaved permission changes?")) return
    setSelected(id)
  }
  const save = () => { saveRole({ ...role, permissions: draft }); toast.success("Permissions saved", `${role.name} · applies on next page load for ${members(role.id)} admins`) }

  return (
    <div className="flex flex-col lg:flex-row">
      <div className="flex shrink-0 flex-col border-b border-line lg:w-72 lg:border-r lg:border-b-0">
        {/* mobile: roles as a row of chips (scrolls sideways) */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto p-3 lg:flex-col lg:gap-1 max-lg:px-4">
          {roles.map((r) => (
            <button key={r.id} onClick={() => pick(r.id)}
              className={cn("flex shrink-0 flex-col gap-0.5 rounded-sm px-3 py-2.5 text-left transition-colors max-lg:rounded-pill max-lg:border max-lg:px-3.5 max-lg:py-2", r.id === role.id ? "bg-subtle max-lg:border-ink max-lg:bg-primary max-lg:text-on-primary" : "hover:bg-subtle max-lg:border-line-strong")}>
              <span className="flex items-center gap-2 text-body-strong whitespace-nowrap max-lg:text-body">
                {r.name}
                {r.system && <Lock className="size-3.5 opacity-60" />}
              </span>
              <span className="text-caption text-muted max-lg:hidden">{members(r.id)} admins · {ALL_MODULES.filter((m) => r.permissions[m.key]?.length).length} modules</span>
            </button>
          ))}
        </div>
        <div className="mt-auto border-t border-line p-3 max-lg:border-0 max-lg:px-4 max-lg:pt-0">
          <Button variant="secondary" icon={Plus} className="w-full" onClick={() => setCreating(true)}>New role</Button>
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start gap-3 border-b border-line p-card">
          <div className="min-w-0 flex-1">
            <h3>{role.name}</h3>
            <p className="text-body text-secondary">{role.description}</p>
            <p className="mt-1 text-caption text-muted lg:hidden">{members(role.id)} admins · {ALL_MODULES.filter((m) => role.permissions[m.key]?.length).length} modules</p>
          </div>
          {!locked && (
            <Button variant="danger-soft" size="sm" icon={Trash2} disabled={members(role.id) > 0}
              title={members(role.id) ? "Move its admins to another role first" : undefined} onClick={() => setDeleting(true)}>
              Delete role
            </Button>
          )}
        </div>

        {locked && (
          <div className="flex items-center gap-2 border-b border-line bg-subtle px-card py-2.5 text-caption text-secondary">
            <Lock className="size-3.5" /> System role. It always has full access and can't be edited.
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-body">
            <thead>
              <tr className="h-row-head border-b border-line text-left text-caption text-muted">
                <th className="px-card font-medium max-md:px-4">Module</th>
                {ACTIONS.map((a) => <th key={a.key} className="w-28 px-3 text-center font-medium max-md:w-16 max-md:px-1" title={a.hint}>{a.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {PERMISSION_GROUPS.map((g) => (
                <Fragment key={g.group}>
                  <tr className="border-b border-line bg-subtle">
                    <td className="px-card py-2 text-overline uppercase text-muted max-md:px-4">{g.group}</td>
                    {ACTIONS.map((a) => {
                      const s = colState(g.modules, a.key)
                      return (
                        <td key={a.key} className="px-3 py-2 max-md:px-1">
                          {!s.empty && <span className="flex justify-center"><Checkbox {...s} disabled={locked} label={`${g.group} ${a.label}`} onChange={(on) => setColumn(g.modules, a.key, on)} /></span>}
                        </td>
                      )
                    })}
                  </tr>
                  {g.modules.map((m) => {
                    const Icon = m.icon
                    return (
                      <tr key={m.key} className="h-row border-b border-line last:border-0">
                        <td className="px-card max-md:px-4 max-md:py-2.5">
                          <span className="flex items-center gap-3 max-md:gap-2"><Icon className="size-4 text-muted" strokeWidth={1.75} />{m.label}</span>
                        </td>
                        {ACTIONS.map((a) => (
                          <td key={a.key} className="px-3 max-md:px-1">
                            {canHave(m.key, a.key) ? (
                              <span className="flex justify-center">
                                <Checkbox checked={has(m.key, a.key)} disabled={locked} label={`${m.label} ${a.label}`}
                                  onChange={(on) => setDraft((d) => toggle(d, m.key, a.key, on))} />
                              </span>
                            ) : <span className="block text-center text-muted">—</span>}
                          </td>
                        ))}
                      </tr>
                    )
                  })}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>

        {dirty && (
          <div className="sticky bottom-0 flex flex-wrap items-center gap-3 border-t border-line bg-surface px-card py-3 shadow-float">
            <span className="flex-1 text-body text-secondary">Unsaved changes to <span className="font-medium text-ink">{role.name}</span></span>
            <Button variant="secondary" onClick={() => setDraft(role.permissions)}>Discard</Button>
            <Button onClick={save}>Save permissions</Button>
          </div>
        )}
      </div>

      {creating && <NewRoleModal onClose={() => setCreating(false)} onCreated={(id) => { setCreating(false); setSelected(id) }} />}
      <ConfirmModal
        open={deleting}
        onClose={() => setDeleting(false)}
        icon={Trash2}
        title={`Delete ${role.name}?`}
        description="The role is removed. No admin has this role right now."
        confirmLabel="Delete role"
        onConfirm={async () => { deleteRole(role.id); setSelected(roles[0].id); toast.success("Role deleted", role.name) }}
      />
    </div>
  )
}
