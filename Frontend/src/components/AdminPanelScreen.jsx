import React, { useEffect, useState } from 'react'
import { apiRequest } from '../lib/api.js'

export default function AdminPanelScreen() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadUsers() {
      setLoading(true)
      setError('')
      try {
        const token = localStorage.getItem('abhayantraToken')
        const result = await apiRequest('/api/admin/users', {
          headers: {
            Authorization: token ? `Bearer ${token}` : '',
          },
        })
        setUsers(result?.users || [])
      } catch (err) {
        setError(err?.message || 'Could not load admin data')
      } finally {
        setLoading(false)
      }
    }

    loadUsers()
  }, [])

  return (
    <section className="flex-1 rounded-3xl bg-gradient-to-b from-slate-900/95 via-slate-950 to-slate-950 border border-white/10 px-4 py-4 flex flex-col gap-3 shadow-inner overflow-hidden">
      <header>
        <p className="text-[10px] tracking-[0.22em] text-fuchsia-100/75">ADMIN PANEL</p>
        <h2 className="mt-1 text-sm font-semibold text-white">Registered users</h2>
      </header>

      {loading && <p className="text-[11px] text-fuchsia-100/80">Loading users...</p>}
      {error && <p className="text-[11px] text-red-300">{error}</p>}

      {!loading && !error && (
        <div className="flex-1 overflow-y-auto pr-1 space-y-2">
          {users.map((u) => (
            <div key={u.id} className="rounded-2xl bg-white/5 border border-white/10 px-3 py-2">
              <p className="text-[11px] font-semibold text-fuchsia-50">{u.name}</p>
              <p className="text-[10px] text-fuchsia-100/75">{u.email || 'no-email'}</p>
              <p className="text-[10px] text-fuchsia-100/75">{u.phone}</p>
              <p className="text-[10px] text-fuchsia-200 mt-1">Role: {u.role}</p>
            </div>
          ))}
          {users.length === 0 && (
            <p className="text-[11px] text-fuchsia-100/70">No users found.</p>
          )}
        </div>
      )}
    </section>
  )
}

