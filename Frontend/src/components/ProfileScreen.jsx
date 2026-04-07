import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  Globe,
  Droplets,
  ShieldCheck,
  LogOut,
  Pencil,
  X,
} from 'lucide-react'
import CountryField from './CountryField.jsx'
import { ALL_COUNTRIES, DEFAULT_COUNTRY } from '../data/countries.js'

const DEFAULT_USER = {
  name: '—',
  email: '—',
  phone: '—',
  country: '—',
  city: '—',
  bloodGroup: '—',
  emergencyNote: '—',
}

function readStoredUser() {
  try {
    const raw = localStorage.getItem('abhayantraUser')
    if (raw) {
      const parsed = JSON.parse(raw)
      return { ...DEFAULT_USER, ...parsed }
    }
  } catch {
    /* ignore */
  }
  return null
}

const emptyForm = () => ({
  name: '',
  email: '',
  phone: '',
  country: '',
  city: '',
  bloodGroup: '',
  emergencyNote: '',
})

export default function ProfileScreen() {
  const navigate = useNavigate()

  const [user, setUser] = useState(() => readStoredUser() ?? DEFAULT_USER)
  const [editOpen, setEditOpen] = useState(false)
  const [editForm, setEditForm] = useState(emptyForm)

  function openEdit() {
    const u = readStoredUser() ?? user
    setEditForm({
      name: u.name === '—' ? '' : u.name,
      email: u.email === '—' ? '' : u.email,
      phone: u.phone === '—' ? '' : u.phone,
      country:
        !u.country || u.country === '—'
          ? DEFAULT_COUNTRY
          : ALL_COUNTRIES.includes(u.country)
            ? u.country
            : DEFAULT_COUNTRY,
      city: u.city === '—' ? '' : u.city,
      bloodGroup: u.bloodGroup === '—' ? '' : u.bloodGroup,
      emergencyNote: u.emergencyNote === '—' ? '' : u.emergencyNote,
    })
    setEditOpen(true)
  }

  function setField(key, value) {
    setEditForm((prev) => ({ ...prev, [key]: value }))
  }

  function handleSaveEdit(e) {
    e.preventDefault()
    const next = {
      name: editForm.name.trim() || '—',
      email: editForm.email.trim() || '—',
      phone: editForm.phone.trim() || '—',
      country: editForm.country.trim() || '—',
      city: editForm.city.trim() || '—',
      bloodGroup: editForm.bloodGroup.trim() || '—',
      emergencyNote: editForm.emergencyNote.trim() || '—',
    }
    try {
      localStorage.setItem('abhayantraUser', JSON.stringify(next))
      localStorage.setItem('abhayantraSavedProfile', JSON.stringify(next))
      try {
        const loginRaw = localStorage.getItem('abhayantraLogin')
        if (loginRaw) {
          const L = JSON.parse(loginRaw)
          L.email = next.email.trim().toLowerCase()
          localStorage.setItem('abhayantraLogin', JSON.stringify(L))
        }
      } catch {
        /* ignore */
      }
      setUser(next)
      setEditOpen(false)
    } catch {
      alert('Could not save. Please try again.')
    }
  }

  function handleLogout() {
    localStorage.removeItem('abhayantraUser')
    localStorage.removeItem('abhayantraSavedProfile')
    localStorage.removeItem('abhayantraToken')
    localStorage.removeItem('abhayantraRole')
    localStorage.removeItem('isLoggedIn')
    localStorage.removeItem('abhayantra_user')
    navigate('/login', { replace: true })
  }

  const inputClass =
    'w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-[12px] text-fuchsia-50 placeholder:text-fuchsia-100/40 outline-none focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500/50'

  return (
    <section className="relative flex-1 rounded-3xl bg-gradient-to-b from-slate-900/95 via-slate-950 to-slate-950 border border-white/10 px-4 py-4 flex flex-col gap-4 shadow-inner">
      {/* Header */}
      <div className="flex flex-col items-center justify-center pt-2">
        <div className="h-20 w-20 rounded-full bg-gradient-to-br from-fuchsia-500 to-purple-600 flex items-center justify-center text-white shadow-[0_8px_25px_rgba(236,72,153,0.45)]">
          <UserRound className="h-9 w-9" />
        </div>
        <h2 className="mt-3 text-base font-semibold text-fuchsia-50">
          My Profile
        </h2>
        <p className="text-[11px] text-fuchsia-100/60">
          Your personal safety information
        </p>
      </div>

      {/* Profile Card */}
      <div className="rounded-3xl bg-white/5 border border-white/10 p-4 space-y-3">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-2xl bg-fuchsia-500/15 flex items-center justify-center">
            <UserRound className="h-4 w-4 text-fuchsia-100" />
          </div>
          <div>
            <p className="text-[10px] text-fuchsia-100/55">Full Name</p>
            <p className="text-[12px] font-semibold text-fuchsia-50">
              {user.name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-2xl bg-fuchsia-500/15 flex items-center justify-center">
            <Mail className="h-4 w-4 text-fuchsia-100" />
          </div>
          <div>
            <p className="text-[10px] text-fuchsia-100/55">Email</p>
            <p className="text-[12px] font-semibold text-fuchsia-50">
              {user.email}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-2xl bg-fuchsia-500/15 flex items-center justify-center">
            <Phone className="h-4 w-4 text-fuchsia-100" />
          </div>
          <div>
            <p className="text-[10px] text-fuchsia-100/55">Phone</p>
            <p className="text-[12px] font-semibold text-fuchsia-50">
              {user.phone}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-2xl bg-fuchsia-500/15 flex items-center justify-center">
            <Globe className="h-4 w-4 text-fuchsia-100" />
          </div>
          <div>
            <p className="text-[10px] text-fuchsia-100/55">Country</p>
            <p className="text-[12px] font-semibold text-fuchsia-50">
              {user.country}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-2xl bg-fuchsia-500/15 flex items-center justify-center">
            <MapPin className="h-4 w-4 text-fuchsia-100" />
          </div>
          <div>
            <p className="text-[10px] text-fuchsia-100/55">City / state</p>
            <p className="text-[12px] font-semibold text-fuchsia-50">
              {user.city}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-2xl bg-fuchsia-500/15 flex items-center justify-center">
            <Droplets className="h-4 w-4 text-fuchsia-100" />
          </div>
          <div>
            <p className="text-[10px] text-fuchsia-100/55">Blood Group</p>
            <p className="text-[12px] font-semibold text-fuchsia-50">
              {user.bloodGroup}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="h-9 w-9 rounded-2xl bg-fuchsia-500/15 flex items-center justify-center mt-0.5">
            <ShieldCheck className="h-4 w-4 text-fuchsia-100" />
          </div>
          <div>
            <p className="text-[10px] text-fuchsia-100/55">Emergency Note</p>
            <p className="text-[12px] font-semibold text-fuchsia-50">
              {user.emergencyNote}
            </p>
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="grid grid-cols-2 gap-3 mt-1">
        <button
          type="button"
          onClick={openEdit}
          className="rounded-2xl bg-fuchsia-500 hover:bg-fuchsia-600 text-white text-xs font-semibold py-3 shadow-lg flex items-center justify-center gap-2 transition"
        >
          <Pencil className="h-4 w-4" />
          Edit Profile
        </button>

        <button
          type="button"
          onClick={handleLogout}
          className="rounded-2xl bg-white/10 hover:bg-white/15 text-fuchsia-100 text-xs font-semibold py-3 border border-white/10 flex items-center justify-center gap-2 transition"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>

      {editOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/65 rounded-3xl p-3">
          <div className="w-full max-w-sm max-h-[min(92%,520px)] overflow-y-auto rounded-3xl border border-white/10 bg-slate-950/98 p-4 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-fuchsia-100">
                Edit profile
              </h3>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="text-fuchsia-200 hover:text-white p-1 rounded-lg hover:bg-white/10"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-2.5">
              <div>
                <label className="text-[10px] font-medium text-fuchsia-100/80">
                  Full name
                </label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setField('name', e.target.value)}
                  className={`mt-1 ${inputClass}`}
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="text-[10px] font-medium text-fuchsia-100/80">
                  Email
                </label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setField('email', e.target.value)}
                  className={`mt-1 ${inputClass}`}
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="text-[10px] font-medium text-fuchsia-100/80">
                  Phone
                </label>
                <input
                  type="tel"
                  inputMode="tel"
                  value={editForm.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                  className={`mt-1 ${inputClass}`}
                  placeholder="+91 …"
                />
              </div>
              <div>
                <label className="text-[10px] font-medium text-fuchsia-100/80">
                  Country
                </label>
                <div className="mt-1">
                  <CountryField
                    key={
                      editForm.country && ALL_COUNTRIES.includes(editForm.country)
                        ? editForm.country
                        : DEFAULT_COUNTRY
                    }
                    value={
                      editForm.country && ALL_COUNTRIES.includes(editForm.country)
                        ? editForm.country
                        : DEFAULT_COUNTRY
                    }
                    onChange={(c) => setField('country', c)}
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-medium text-fuchsia-100/80">
                  City / State
                </label>
                <input
                  type="text"
                  value={editForm.city}
                  onChange={(e) => setField('city', e.target.value)}
                  className={`mt-1 ${inputClass}`}
                  placeholder="City"
                />
              </div>
              <div>
                <label className="text-[10px] font-medium text-fuchsia-100/80">
                  Blood group
                </label>
                <input
                  type="text"
                  value={editForm.bloodGroup}
                  onChange={(e) => setField('bloodGroup', e.target.value)}
                  className={`mt-1 ${inputClass}`}
                  placeholder="e.g. B+"
                />
              </div>
              <div>
                <label className="text-[10px] font-medium text-fuchsia-100/80">
                  Emergency note
                </label>
                <textarea
                  value={editForm.emergencyNote}
                  onChange={(e) => setField('emergencyNote', e.target.value)}
                  rows={3}
                  className={`mt-1 resize-none ${inputClass}`}
                  placeholder="Who to contact first, allergies, etc."
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-fuchsia-500 hover:bg-fuchsia-600 text-white text-xs font-semibold py-2.5 shadow-lg transition"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="flex-1 rounded-xl bg-white/10 hover:bg-white/15 text-fuchsia-100 text-xs font-semibold py-2.5 border border-white/10 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
