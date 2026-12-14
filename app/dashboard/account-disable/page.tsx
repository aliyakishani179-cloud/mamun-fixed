'use client'
import { createPortal } from 'react-dom'
import { useState, useEffect, useCallback } from 'react'

function Portal({ children }: { children: React.ReactNode }) {
  const [m, setM] = useState(false)
  useEffect(() => { setM(true) }, [])
  if (!m) return null
  return createPortal(children, document.body)
}

interface DisableEntry {
  email: string
  addedAt: string
}

export default function AccountDisablePage() {
  const [emailInput, setEmailInput]     = useState('')
  const [entries, setEntries]           = useState<DisableEntry[]>([])
  const [toast, setToast]               = useState({ msg: '', type: '' })
  const [saving, setSaving]             = useState(false)
  const [hasAccess, setHasAccess]       = useState<boolean | null>(null) // null = loading
  const [userSlug, setUserSlug]         = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; index: number }>({ show: false, index: -1 })
  const [origin, setOrigin]             = useState('')
  const [copiedIndex, setCopiedIndex]   = useState<number | null>(null)

  const toast$ = (msg: string, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast({ msg: '', type: '' }), 2500)
  }

  // Load data: check permission + get user slug + load saved entries
  const load = useCallback(async () => {
    try {
      const [meRes, linksRes] = await Promise.all([
        fetch('/api/auth/me', { credentials: 'include' }),
        fetch('/api/links'),
      ])
      const meData    = await meRes.json()
      const linksData = await linksRes.json()

      // Check accountdisable permission
      const perms = linksData.permissions || {}
      const allowed = perms['accountdisable'] === true
      setHasAccess(allowed)

      if (meData.user?.slug) setUserSlug(meData.user.slug)

      // Load saved email entries from localStorage (per user)
      const slug = meData.user?.slug || ''
      if (slug) {
        const raw = localStorage.getItem(`acct-disable-emails:${slug}`)
        if (raw) {
          try { setEntries(JSON.parse(raw)) } catch {}
        }
      }
    } catch {
      setHasAccess(false)
    }
  }, [])

  useEffect(() => {
    setOrigin(window.location.origin)
    load()
    // Poll permissions every 10s
    const t = setInterval(async () => {
      try {
        const d = await fetch('/api/links').then(r => r.json())
        const perms = d.permissions || {}
        setHasAccess(perms['accountdisable'] === true)
      } catch {}
    }, 10000)
    return () => clearInterval(t)
  }, [load])

  // Save entries to localStorage
  const saveEntries = (newEntries: DisableEntry[], slug: string) => {
    localStorage.setItem(`acct-disable-emails:${slug}`, JSON.stringify(newEntries))
    setEntries(newEntries)
  }

  const addEmail = () => {
    const val = emailInput.trim().toLowerCase()
    if (!val) { toast$('Email cannot be empty', 'error'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) { toast$('Please enter a valid email', 'error'); return }
    if (entries.find(e => e.email === val)) { toast$('Email already exists', 'error'); return }

    setSaving(true)
    const newEntries: DisableEntry[] = [
      { email: val, addedAt: new Date().toISOString() },
      ...entries,
    ]
    saveEntries(newEntries, userSlug)
    setEmailInput('')
    setSaving(false)
    toast$(`Email added successfully!`)
  }

  const removeEntry = (index: number) => {
    const newEntries = entries.filter((_, i) => i !== index)
    saveEntries(newEntries, userSlug)
    setDeleteConfirm({ show: false, index: -1 })
    toast$('Email removed')
  }

  const getDisableUrl = (email: string) => {
    const domain = 'goagle.com'
    // Use the accountdisable page with email param + userSlug
    return `${origin}/pages/account-disable.html?u=${encodeURIComponent(userSlug)}&email=${encodeURIComponent(email)}`
  }

  const copyUrl = (email: string, index: number) => {
    navigator.clipboard.writeText(getDisableUrl(email)).then(() => {
      setCopiedIndex(index)
      setTimeout(() => setCopiedIndex(null), 1800)
    })
  }

  const copyAll = () => {
    const all = entries.map(e => `${e.email}: ${getDisableUrl(e.email)}`).join('\n')
    navigator.clipboard.writeText(all).then(() => toast$('All links copied!'))
  }

  // ── Loading ────────────────────────────────────────────────────────────────
  if (hasAccess === null) {
    return (
      <div className="fade-up" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px', color: 'var(--text2)', flexDirection: 'column', gap: '12px' }}>
        <div style={{ width: '28px', height: '28px', border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin .8s linear infinite' }} />
        <span style={{ fontSize: '13px' }}>Loading...</span>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    )
  }

  // ── No permission ──────────────────────────────────────────────────────────
  if (!hasAccess) {
    return (
      <div className="fade-up">
        <h1 style={{ fontSize: '21px', fontWeight: '700', color: 'var(--text)', marginBottom: '3px' }}>Account Disable</h1>
        <p style={{ fontSize: '13px', color: 'var(--text2)', marginBottom: '22px' }}>Manage account disable page emails</p>
        <div className="card" style={{ padding: '60px 40px', textAlign: 'center' }}>
          <div style={{ width: '64px', height: '64px', background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.2)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '28px' }}>
            🔒
          </div>
          <h2 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text)', marginBottom: '8px' }}>Access Disabled</h2>
          <p style={{ fontSize: '13px', color: 'var(--text2)', maxWidth: '360px', margin: '0 auto', lineHeight: '1.7' }}>
            Your admin has disabled the Account Disable page for your account.<br />
            Please contact your admin to enable it.
          </p>
          <div style={{ marginTop: '20px', display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.2)', borderRadius: '8px', padding: '8px 16px', fontSize: '12px', color: '#f87171', fontWeight: '600' }}>
            <LockIcon /> Access Revoked by Admin
          </div>
        </div>
      </div>
    )
  }

  // ── Main page ──────────────────────────────────────────────────────────────
  return (
    <div className="fade-up">
      <h1 style={{ fontSize: '21px', fontWeight: '700', color: 'var(--text)', marginBottom: '3px' }}>Account Disable</h1>
      <p style={{ fontSize: '13px', color: 'var(--text2)', marginBottom: '22px' }}>
        Add emails to show on the account-disable page · {entries.length} saved
      </p>

      {/* Add Email Card */}
      <div className="card" style={{ marginBottom: '18px' }}>
        <div style={{ padding: '16px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '36px', height: '36px', background: 'rgba(217,48,37,.1)', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#d93025' }}>
            <BanIcon />
          </div>
          <div>
            <h2 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text)' }}>Add Email to Disable Page</h2>
            <p style={{ fontSize: '12px', color: 'var(--text2)' }}>Email will appear on the account-disable.html page</p>
          </div>
        </div>

        <div style={{ padding: '18px' }}>
          {/* Info */}
          <div style={{ background: 'var(--accentBg)', border: '1px solid rgba(99,102,241,.2)', borderRadius: '10px', padding: '12px 14px', marginBottom: '16px', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
            <InfoIcon />
            <p style={{ fontSize: '12px', color: 'var(--text2)', lineHeight: '1.65' }}>
              <strong style={{ color: 'var(--text)' }}>How it works:</strong> Enter an email below → Copy the generated link → Send it to the target. When they open the link, their email will be shown on the account disabled page.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <input
              className="inp"
              type="email"
              placeholder="Enter email address (e.g. user@example.com)"
              value={emailInput}
              onChange={e => setEmailInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addEmail()}
              style={{ flex: 1, minWidth: '240px', fontSize: '14px', padding: '10px 14px' }}
            />
            <button
              className="btn btn-primary"
              onClick={addEmail}
              disabled={saving || !emailInput.trim()}
              style={{ gap: '6px', padding: '10px 18px', flexShrink: 0, opacity: !emailInput.trim() ? .5 : 1 }}
            >
              {saving ? <><SpinnerIcon />Adding...</> : <><PlusIcon />Add Email</>}
            </button>
          </div>
        </div>
      </div>

      {/* Entries Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 18px', borderBottom: '1px solid var(--border)', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', background: 'var(--accentBg)', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
              <ListIcon />
            </div>
            <div>
              <h2 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text)' }}>Saved Emails</h2>
              <p style={{ fontSize: '12px', color: 'var(--text2)' }}>{entries.length} email{entries.length !== 1 ? 's' : ''} saved</p>
            </div>
          </div>
          {entries.length > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={copyAll} style={{ gap: '5px' }}>
              <CopyIcon />Copy All Links
            </button>
          )}
        </div>

        {entries.length === 0 ? (
          <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text2)' }}>
            <div style={{ fontSize: '38px', marginBottom: '10px', opacity: .35 }}>📧</div>
            <p style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text)', marginBottom: '6px' }}>No emails yet</p>
            <p style={{ fontSize: '13px' }}>Add an email above to generate a disable-page link.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="tbl">
              <thead>
                <tr>
                  <th>#</th>
                  <th>EMAIL</th>
                  <th>DISABLE PAGE LINK</th>
                  <th>ADDED</th>
                  <th>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry, i) => (
                  <tr key={i}>
                    <td style={{ color: 'var(--text2)', width: '36px' }}>{i + 1}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '26px', height: '26px', background: 'rgba(217,48,37,.1)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <MailIcon />
                        </div>
                        <span style={{ fontWeight: '600', color: 'var(--text)', fontSize: '13px' }}>{entry.email}</span>
                      </div>
                    </td>
                    <td style={{ maxWidth: '320px' }}>
                      <code style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', background: 'var(--bg2)', borderRadius: '6px', padding: '5px 9px', fontSize: '11px', color: 'var(--accent)', maxWidth: '300px' }} title={getDisableUrl(entry.email)}>
                        {getDisableUrl(entry.email)}
                      </code>
                    </td>
                    <td style={{ fontSize: '11px', color: 'var(--text2)', whiteSpace: 'nowrap' }}>
                      {new Date(entry.addedAt).toLocaleString()}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '5px' }}>
                        <button
                          className={`btn btn-sm ${copiedIndex === i ? 'btn-success' : 'btn-ghost'}`}
                          onClick={() => copyUrl(entry.email, i)}
                          style={{ gap: '4px', minWidth: '72px', justifyContent: 'center' }}
                        >
                          {copiedIndex === i ? <><CheckIcon />Copied!</> : <><CopyIcon />Copy</>}
                        </button>
                        <button
                          className="btn btn-delete btn-sm"
                          onClick={() => setDeleteConfirm({ show: true, index: i })}
                          style={{ gap: '4px' }}
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {entries.length > 0 && (
          <div style={{ padding: '12px 18px', borderTop: '1px solid var(--border)', background: 'var(--bg2)' }}>
            <p style={{ fontSize: '12px', color: 'var(--text2)', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <InfoIcon />
              <span>Links include your user slug. Send the copied link to the target — they will see their email on the disabled page.</span>
            </p>
          </div>
        )}
      </div>

      {/* Delete Confirm Modal */}
      {deleteConfirm.show && (
        <Portal>
          <div className="modal-bg" onClick={() => setDeleteConfirm({ show: false, index: -1 })}>
            <div className="confirm-dialog" onClick={e => e.stopPropagation()}>
              <div className="confirm-icon" style={{ background: 'rgba(239,68,68,.15)' }}><TrashIcon2 /></div>
              <h3 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--text)', marginBottom: '8px' }}>Remove Email?</h3>
              <p style={{ fontSize: '13px', color: 'var(--text2)', marginBottom: '22px' }}>
                {deleteConfirm.index >= 0 && entries[deleteConfirm.index]?.email}
              </p>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button className="btn btn-ghost" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setDeleteConfirm({ show: false, index: -1 })}>Cancel</button>
                <button
                  className="btn btn-delete"
                  style={{ flex: 1, justifyContent: 'center', background: '#ef4444', color: 'white', border: 'none', gap: '5px' }}
                  onClick={() => removeEntry(deleteConfirm.index)}
                >
                  <TrashIcon />Remove
                </button>
              </div>
            </div>
          </div>
        </Portal>
      )}

      {toast.msg && (
        <Portal>
          <div className={`toast ${toast.type === 'error' ? 'toast-error' : 'toast-success'}`}>{toast.msg}</div>
        </Portal>
      )}
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}

function BanIcon()     { return <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg> }
function LockIcon()    { return <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> }
function PlusIcon()    { return <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> }
function CopyIcon()    { return <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> }
function CheckIcon()   { return <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg> }
function TrashIcon()   { return <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg> }
function TrashIcon2()  { return <svg width="28" height="28" fill="none" stroke="#f87171" strokeWidth="1.8" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg> }
function SpinnerIcon() { return <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ animation: 'spin .8s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg> }
function InfoIcon()    { return <svg width="14" height="14" fill="none" stroke="var(--accent)" strokeWidth="2" viewBox="0 0 24 24" style={{ flexShrink: 0, marginTop: '1px' }}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg> }
function MailIcon()    { return <svg width="13" height="13" fill="none" stroke="#d93025" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg> }
function ListIcon()    { return <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg> }
