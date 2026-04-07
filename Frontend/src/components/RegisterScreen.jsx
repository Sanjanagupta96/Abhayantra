import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import CountryField from './CountryField.jsx'
import { DEFAULT_COUNTRY, isKnownCountry } from '../data/countries.js'
import { apiRequest } from '../lib/api.js'

function normalizePhone(raw) {
  return raw.replace(/[^\d+]/g, '').trim()
}

function isLikelyPhone(phone) {
  const digits = phone.replace(/[^\d]/g, '')
  return digits.length >= 10 && digits.length <= 15
}

function isLikelyBloodGroup(s) {
  const t = s.trim().toUpperCase()
  return /^(A|B|AB|O)[+-]$/.test(t)
}

export default function RegisterScreen() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    country: DEFAULT_COUNTRY,
    city: '',
    bloodGroup: '',
    emergencyNote: '',
    password: '',
    confirmPassword: '',
  })
  const [touched, setTouched] = useState({})
  const [submitError, setSubmitError] = useState('')

  const errors = useMemo(() => {
    const e = {}
    const name = form.name.trim()
    const phone = normalizePhone(form.phone)
    const email = form.email.trim()
    const city = form.city.trim()
    const bloodGroup = form.bloodGroup.trim()
    const emergencyNote = form.emergencyNote.trim()
    const password = form.password
    const confirmPassword = form.confirmPassword

    if (!name) e.name = 'Name is required'
    if (!phone) e.phone = 'Phone number is required'
    else if (!isLikelyPhone(phone)) e.phone = 'Enter a valid phone number'
    if (!email) e.email = 'Email is required'
    else if (!/^\S+@\S+\.\S+$/.test(email)) e.email = 'Enter a valid email'
    if (!form.country?.trim()) e.country = 'Country is required'
    else if (!isKnownCountry(form.country))
      e.country = 'Choose a country from the list'
    if (!city) e.city = 'City / state is required'
    if (!bloodGroup) e.bloodGroup = 'Blood group is required'
    else if (!isLikelyBloodGroup(bloodGroup)) e.bloodGroup = 'Use format like A+, B-, O+'
    if (!emergencyNote) e.emergencyNote = 'Emergency note is required'
    else if (emergencyNote.length < 3) e.emergencyNote = 'Add a short note (min 3 characters)'
    if (!password) e.password = 'Password is required'
    else if (password.length < 6) e.password = 'Password must be at least 6 characters'
    if (!confirmPassword) e.confirmPassword = 'Confirm your password'
    else if (password !== confirmPassword) e.confirmPassword = 'Passwords do not match'

    return e
  }, [form])

  const canSubmit = Object.keys(errors).length === 0

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function onBlur(key) {
    setTouched((prev) => ({ ...prev, [key]: true }))
  }

  function showError(key) {
    return touched[key] && errors[key]
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitError('')
    setTouched({
      name: true,
      phone: true,
      email: true,
      country: true,
      city: true,
      bloodGroup: true,
      emergencyNote: true,
      password: true,
      confirmPassword: true,
    })

    if (!canSubmit) return

    try {
      const normalizedPhone = normalizePhone(form.phone)
      const normalizedEmail = form.email.trim().toLowerCase()

      const result = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: form.name.trim(),
          phone: normalizedPhone,
          email: normalizedEmail,
          password: form.password,
        }),
      })

      const userData = {
        id: result?.user?.id,
        name: result?.user?.name || form.name.trim(),
        phone: result?.user?.phone || normalizedPhone,
        email: result?.user?.email || normalizedEmail,
        role: 'USER',
        country: form.country.trim(),
        city: form.city.trim(),
        bloodGroup: form.bloodGroup.trim().toUpperCase(),
        emergencyNote: form.emergencyNote.trim(),
      }
      localStorage.setItem('abhayantraUser', JSON.stringify(userData))
      localStorage.setItem(
        'abhayantraSavedProfile',
        JSON.stringify(userData),
      )
      localStorage.removeItem('isLoggedIn')
      localStorage.removeItem('abhayantraToken')
      localStorage.removeItem('abhayantra_user')
      navigate('/login')
    } catch (err) {
      setSubmitError(err?.message || 'Could not create account. Please try again.')
    }
  }

  const fieldBorder = (key) =>
    showError(key) ? 'border-red-400/70' : 'border-white/15 focus:border-fuchsia-300/80'

  const inputBase =
    'w-full rounded-xl bg-white/5 border px-3 py-2 text-[12px] text-fuchsia-50 placeholder:text-fuchsia-100/40 outline-none focus:ring-2 focus:ring-fuchsia-400/70'

  return (
    <section className="flex-1 rounded-3xl bg-gradient-to-b from-slate-900/90 via-slate-950/90 to-slate-950/95 border border-white/10 px-5 py-6 flex flex-col gap-4 shadow-inner overflow-y-auto">
      <div>
        <h2 className="text-sm font-semibold tracking-[0.16em] text-fuchsia-200">
          SIGN UP
        </h2>
        <p className="text-[11px] text-fuchsia-100/70 mt-1 leading-snug">
          Same details as your profile — we use them only to help in an
          emergency.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3 mt-1">
        <div className="space-y-1.5">
          <label className="text-[11px] font-medium text-fuchsia-100/80">
            Full name
          </label>
          <input
            type="text"
            placeholder="Your name"
            value={form.name}
            onChange={(e) => setField('name', e.target.value)}
            onBlur={() => onBlur('name')}
            className={`${inputBase} ${fieldBorder('name')}`}
          />
          {showError('name') && (
            <p className="text-[10px] text-red-300">{errors.name}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-fuchsia-100/80">
              Email
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setField('email', e.target.value)}
              onBlur={() => onBlur('email')}
              className={`${inputBase} ${fieldBorder('email')}`}
            />
            {showError('email') && (
              <p className="text-[10px] text-red-300">{errors.email}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-fuchsia-100/80">
              Phone
            </label>
            <input
              type="tel"
              inputMode="tel"
              placeholder="+91 98xxxxxxxx"
              value={form.phone}
              onChange={(e) => setField('phone', e.target.value)}
              onBlur={() => onBlur('phone')}
              className={`${inputBase} ${fieldBorder('phone')}`}
            />
            {showError('phone') && (
              <p className="text-[10px] text-red-300">{errors.phone}</p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-medium text-fuchsia-100/80">
            Country
          </label>
          <CountryField
            key={form.country}
            value={form.country}
            onChange={(c) => setField('country', c)}
            onBlur={() => onBlur('country')}
            hasError={!!showError('country')}
          />
          {showError('country') && (
            <p className="text-[10px] text-red-300">{errors.country}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-fuchsia-100/80">
              City / state
            </label>
            <input
              type="text"
              placeholder="e.g. Shahdol, MP"
              value={form.city}
              onChange={(e) => setField('city', e.target.value)}
              onBlur={() => onBlur('city')}
              className={`${inputBase} ${fieldBorder('city')}`}
            />
            {showError('city') && (
              <p className="text-[10px] text-red-300">{errors.city}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-fuchsia-100/80">
              Blood group
            </label>
            <input
              type="text"
              placeholder="A+, B-, O+"
              value={form.bloodGroup}
              onChange={(e) => setField('bloodGroup', e.target.value)}
              onBlur={() => onBlur('bloodGroup')}
              className={`${inputBase} ${fieldBorder('bloodGroup')}`}
            />
            {showError('bloodGroup') && (
              <p className="text-[10px] text-red-300">{errors.bloodGroup}</p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-medium text-fuchsia-100/80">
            Emergency note
          </label>
          <textarea
            rows={3}
            placeholder="e.g. If unreachable, contact Mom first; allergy notes"
            value={form.emergencyNote}
            onChange={(e) => setField('emergencyNote', e.target.value)}
            onBlur={() => onBlur('emergencyNote')}
            className={`${inputBase} resize-none ${fieldBorder('emergencyNote')}`}
          />
          {showError('emergencyNote') && (
            <p className="text-[10px] text-red-300">{errors.emergencyNote}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-fuchsia-100/80">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setField('password', e.target.value)}
              onBlur={() => onBlur('password')}
              className={`${inputBase} ${fieldBorder('password')}`}
            />
            {showError('password') && (
              <p className="text-[10px] text-red-300">{errors.password}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-fuchsia-100/80">
              Confirm
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={form.confirmPassword}
              onChange={(e) => setField('confirmPassword', e.target.value)}
              onBlur={() => onBlur('confirmPassword')}
              className={`${inputBase} ${fieldBorder('confirmPassword')}`}
            />
            {showError('confirmPassword') && (
              <p className="text-[10px] text-red-300">
                {errors.confirmPassword}
              </p>
            )}
          </div>
        </div>

        <button
          type="submit"
          className={`mt-1 w-full rounded-xl text-[12px] font-semibold text-white py-2 shadow-[0_12px_30px_rgba(236,72,153,0.7)] transition ${
            canSubmit
              ? 'bg-gradient-to-r from-fuchsia-500 to-pink-500 hover:brightness-110'
              : 'bg-white/10 text-white/60'
          }`}
        >
          Create Account
        </button>
      </form>

      {submitError && (
        <p className="text-[10px] text-red-300 text-center">{submitError}</p>
      )}

      <button
        type="button"
        onClick={() => navigate('/login')}
        className="w-full rounded-xl border border-fuchsia-400/70 text-[12px] font-semibold text-fuchsia-100 py-2 bg-transparent hover:bg-fuchsia-500/10 transition"
      >
        Already have an account? Login
      </button>

      <p className="mt-auto text-[10px] text-fuchsia-100/50 leading-snug">
        Password is stored only in this demo UI; add a backend for real signup.
      </p>
    </section>
  )
}
