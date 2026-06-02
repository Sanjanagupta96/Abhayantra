import React, { useState } from 'react'
import { PhoneCall, Shield, UserRound, X, Trash2 } from 'lucide-react'
import {
  DEFAULT_EMERGENCY_CONTACTS,
  getEmergencyContacts,
  normalizePhone,
  saveEmergencyContacts,
} from '../lib/emergency.js'

export default function ContactsScreen() {
  const [contacts, setContacts] = useState(() => getEmergencyContacts())

  const [showModal, setShowModal] = useState(false)

  const [newContact, setNewContact] = useState({
    name: '',
    relation: '',
    phone: '',
    badge: '',
  })

  const handleChange = (e) => {
    setNewContact({ ...newContact, [e.target.name]: e.target.value })
  }

  const handleAddContact = () => {
    if (
      !newContact.name.trim() ||
      !newContact.relation.trim() ||
      !newContact.phone.trim() ||
      !newContact.badge.trim()
    ) {
      alert('Please fill all fields')
      return
    }

    setContacts([...contacts, newContact])
    saveEmergencyContacts([...contacts, newContact])

    setNewContact({
      name: '',
      relation: '',
      phone: '',
      badge: '',
    })

    setShowModal(false)
  }

  const handleDelete = (indexToDelete) => {
    const updatedContacts = contacts.filter((_, index) => index !== indexToDelete)
    setContacts(updatedContacts)
    saveEmergencyContacts(updatedContacts)
  }

  const handleResetDefaults = () => {
    setContacts(DEFAULT_EMERGENCY_CONTACTS)
    saveEmergencyContacts(DEFAULT_EMERGENCY_CONTACTS)
  }

  return (
    <section className="relative flex-1 rounded-3xl bg-gradient-to-b from-slate-900/95 via-slate-950 to-slate-950 border border-white/10 px-4 py-4 flex flex-col gap-3 shadow-inner">
      <header className="flex items-center justify-between mb-1">
        <div>
          <h2 className="text-xs font-semibold tracking-[0.16em] text-fuchsia-100">
            EMERGENCY CONTACTS
          </h2>
          <p className="text-[10px] text-fuchsia-100/60 mt-0.5">
            Reach your trusted people in one tap.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="rounded-full bg-fuchsia-500/80 hover:bg-fuchsia-500 text-[10px] font-semibold text-white px-3 py-1 shadow-[0_8px_20px_rgba(236,72,153,0.75)] transition"
        >
          + Add
        </button>
      </header>
      <button
        type="button"
        onClick={handleResetDefaults}
        className="self-start text-[10px] text-fuchsia-200/90 underline underline-offset-2 hover:text-fuchsia-50"
      >
        Reset recommended contacts
      </button>

      {/* CONTACT LIST */}
      <div className="flex-1 space-y-2 overflow-y-auto pr-1">
        {contacts.map((c, index) => (
          <div
            key={index}
            className="rounded-2xl bg-white/5 border border-white/10 px-3 py-2.5 flex items-center gap-3 hover:bg-white/8 transition"
          >
            <div className="h-9 w-9 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-purple-600 flex items-center justify-center text-white shadow-md">
              <UserRound className="h-4 w-4" />
            </div>

            <div className="flex-1">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold text-fuchsia-50">
                  {c.name}
                </p>
                <span className="rounded-full bg-fuchsia-500/15 text-[9px] text-fuchsia-100 px-2 py-0.5 font-medium">
                  {c.badge}
                </span>
              </div>
              <p className="text-[10px] text-fuchsia-100/70">{c.relation}</p>
              <p className="text-[10px] text-fuchsia-100/55 mt-0.5">
                {c.phone}
              </p>
            </div>

            {/* CALL BUTTON */}
            <button
              type="button"
              onClick={() => (window.location.href = `tel:${normalizePhone(c.phone)}`)}
              className="h-8 w-8 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-white shadow-md active:scale-95 transition"
            >
              <PhoneCall className="h-4 w-4" />
            </button>

            {/* DELETE BUTTON */}
            <button
              type="button"
              onClick={() => handleDelete(index)}
              className="h-8 w-8 rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 flex items-center justify-center text-white shadow-md active:scale-95 transition"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {/* AUTO SHARE BOX */}
      <div className="mt-1 flex items-center justify-between bg-gradient-to-r from-purple-900/80 to-fuchsia-700/80 border border-white/10 rounded-2xl px-3 py-2">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-xl bg-black/25 flex items-center justify-center">
            <Shield className="h-4 w-4 text-fuchsia-100" />
          </div>
          <div>
            <p className="text-[10px] font-semibold text-fuchsia-50">
              Auto-share location
            </p>
            <p className="text-[9px] text-fuchsia-100/70">
              Enabled for all emergency calls
            </p>
          </div>
        </div>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 rounded-3xl">
          <div className="w-[90%] max-w-sm rounded-3xl border border-white/10 bg-slate-950/95 p-4 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-fuchsia-100">
                Add New Contact
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-fuchsia-200 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <input
                type="text"
                name="name"
                placeholder="Contact Name"
                value={newContact.name}
                onChange={handleChange}
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs text-white placeholder:text-fuchsia-100/40 outline-none focus:border-fuchsia-500"
              />

              <input
                type="text"
                name="relation"
                placeholder="Relation (e.g. Mother, Friend)"
                value={newContact.relation}
                onChange={handleChange}
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs text-white placeholder:text-fuchsia-100/40 outline-none focus:border-fuchsia-500"
              />

              <input
                type="text"
                name="phone"
                placeholder="Phone Number"
                value={newContact.phone}
                onChange={handleChange}
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs text-white placeholder:text-fuchsia-100/40 outline-none focus:border-fuchsia-500"
              />

              <input
                type="text"
                name="badge"
                placeholder="Badge (Home / Friend / Campus)"
                value={newContact.badge}
                onChange={handleChange}
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs text-white placeholder:text-fuchsia-100/40 outline-none focus:border-fuchsia-500"
              />
            </div>

            <div className="flex gap-2 mt-5">
              <button
                onClick={handleAddContact}
                className="flex-1 rounded-xl bg-fuchsia-500 hover:bg-fuchsia-600 text-white text-xs font-semibold py-2 shadow-lg transition"
              >
                Save Contact
              </button>

              <button
                onClick={() => setShowModal(false)}
                className="flex-1 rounded-xl bg-white/10 hover:bg-white/15 text-fuchsia-100 text-xs font-semibold py-2 border border-white/10 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}