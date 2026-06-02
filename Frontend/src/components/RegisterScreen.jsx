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
  return /^(A|B|AB|O)[+-]$/.test(s.trim().toUpperCase())
}
function isValidOtp(v) {
  return /^\d{6}$/.test((v || '').trim())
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
  const [submitSuccess, setSubmitSuccess] = useState('')
  const [identifier, setIdentifier] = useState('')
  const [verification, setVerification] = useState({
    emailRequired: true,
    phoneRequired: true,
    emailVerified: false,
    phoneVerified: false,
  })
  const [emailOtp, setEmailOtp] = useState('')
  const [phoneOtp, setPhoneOtp] = useState('')
  const [emailOtpSent, setEmailOtpSent] = useState(false)
  const [phoneOtpSent, setPhoneOtpSent] = useState(false)
  const [emailOtpStatus, setEmailOtpStatus] = useState('')
  const [phoneOtpStatus, setPhoneOtpStatus] = useState('')
  const [loadingEmail, setLoadingEmail] = useState(false)
  const [loadingPhone, setLoadingPhone] = useState(false)
  const [verifyingEmail, setVerifyingEmail] = useState(false)
  const [verifyingPhone, setVerifyingPhone] = useState(false)
  const [creating, setCreating] = useState(false)

  const errors = useMemo(() => {
    const e = {}
    if (!form.name.trim()) e.name = 'Name is required'
    const p = normalizePhone(form.phone)
    if (!p) e.phone = 'Phone number is required'
    else if (!isLikelyPhone(p)) e.phone = 'Enter a valid phone number'
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Enter a valid email'
    if (!form.country?.trim()) e.country = 'Country is required'
    else if (!isKnownCountry(form.country)) e.country = 'Choose a country from the list'
    if (!form.city.trim()) e.city = 'City / state is required'
    if (!form.bloodGroup.trim()) e.bloodGroup = 'Blood group is required'
    else if (!isLikelyBloodGroup(form.bloodGroup)) e.bloodGroup = 'Use format like A+, B-, O+'
    if (!form.emergencyNote.trim()) e.emergencyNote = 'Emergency note is required'
    if (!form.password) e.password = 'Password is required'
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters'
    if (!form.confirmPassword) e.confirmPassword = 'Confirm your password'
    else if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match'
    return e
  }, [form])
  const canSubmit = Object.keys(errors).length === 0

  function setField(k, v) {
    setForm((p) => ({ ...p, [k]: v }))
  }
  function onBlur(k) {
    setTouched((p) => ({ ...p, [k]: true }))
  }
  function showError(k) {
    return touched[k] && errors[k]
  }
  function requestBody() {
    return {
      name: form.name.trim(),
      phone: normalizePhone(form.phone),
      email: form.email.trim().toLowerCase(),
      password: form.password,
    }
  }

  async function requestOtp(channel) {
    setSubmitError('')
    setSubmitSuccess('')
    setEmailOtpStatus((s) => (channel === 'EMAIL' ? '' : s))
    setPhoneOtpStatus((s) => (channel === 'PHONE' ? '' : s))
    if (channel === 'EMAIL') {
      if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
        setTouched((p) => ({ ...p, email: true }))
        setSubmitError('Enter valid email first.')
        return
      }
    }
    if (channel === 'PHONE') {
      const p = normalizePhone(form.phone)
      if (!p || !isLikelyPhone(p)) {
        setTouched((prev) => ({ ...prev, phone: true }))
        setSubmitError('Enter valid phone first.')
        return
      }
    }
    const setLoading = channel === 'EMAIL' ? setLoadingEmail : setLoadingPhone
    setLoading(true)
    try {
      const result = await apiRequest(`/api/auth/request-contact-otp?channel=${channel}`, {
        method: 'POST',
        body: JSON.stringify({
          email: form.email.trim() ? form.email.trim().toLowerCase() : null,
          phone: normalizePhone(form.phone),
        }),
      })
      setIdentifier(result?.identifier || normalizePhone(form.phone) || requestBody().email)
      if (result?.verification) setVerification(result.verification)
      if (channel === 'EMAIL') {
        setEmailOtpSent(true)
        setEmailOtpStatus('OTP sent')
      } else {
        setPhoneOtpSent(true)
        setPhoneOtpStatus('OTP sent')
      }
      setSubmitSuccess(channel === 'EMAIL' ? 'Email OTP sent.' : 'Phone OTP sent.')
    } catch (err) {
      const msg = err?.message || 'Could not send OTP.'
      if (
        channel === 'PHONE' &&
        /not enabled|not configured|credentials/i.test(msg)
      ) {
        setSubmitError(
          'Phone OTP service configured nahi hai. Twilio SMS setup karo, tab OTP phone par jayega.',
        )
      } else {
        setSubmitError(msg)
      }
    } finally {
      setLoading(false)
    }
  }

  async function verifyOtp(channel) {
    setSubmitError('')
    setSubmitSuccess('')
    const otp = channel === 'EMAIL' ? emailOtp : phoneOtp
    if (!isValidOtp(otp)) {
      setSubmitError(channel === 'EMAIL' ? 'Invalid email OTP' : 'Invalid phone OTP')
      return
    }
    const setLoading = channel === 'EMAIL' ? setVerifyingEmail : setVerifyingPhone
    setLoading(true)
    try {
      const result = await apiRequest('/api/auth/verify-single-otp', {
        method: 'POST',
        body: JSON.stringify({ identifier, channel, otp: otp.trim() }),
      })
      if (result?.verification) setVerification(result.verification)
      setSubmitSuccess(channel === 'EMAIL' ? 'Email verified.' : 'Phone verified.')
    } catch (err) {
      setSubmitError(err?.message || 'OTP verification failed.')
    } finally {
      setLoading(false)
    }
  }

  async function createAccount() {
    setSubmitError('')
    setSubmitSuccess('')
    if (!identifier) {
      setSubmitError('Verify email/phone first.')
      return
    }
    const needEmail = verification?.emailRequired !== false
    const needPhone = verification?.phoneRequired !== false
    if ((needEmail && !verification?.emailVerified) || (needPhone && !verification?.phoneVerified)) {
      setSubmitError('Please verify all required OTPs first.')
      return
    }
    if (!canSubmit) {
      setTouched({
        name: true, phone: true, email: true, country: true, city: true,
        bloodGroup: true, emergencyNote: true, password: true, confirmPassword: true,
      })
      setSubmitError('Please complete all required fields.')
      return
    }
    setCreating(true)
    try {
      const result = await apiRequest('/api/auth/complete-signup', {
        method: 'POST',
        body: JSON.stringify({
          identifier,
          name: form.name.trim(),
          phone: normalizePhone(form.phone),
          email: form.email.trim().toLowerCase(),
          password: form.password,
        }),
      })
      const userData = {
        id: result?.user?.id,
        name: result?.user?.name || form.name.trim(),
        phone: result?.user?.phone || normalizePhone(form.phone),
        email: result?.user?.email || form.email.trim().toLowerCase(),
        role: 'USER',
        country: form.country.trim(),
        city: form.city.trim(),
        bloodGroup: form.bloodGroup.trim().toUpperCase(),
        emergencyNote: form.emergencyNote.trim(),
      }
      localStorage.setItem('abhayantraUser', JSON.stringify(userData))
      localStorage.setItem('abhayantraSavedProfile', JSON.stringify(userData))
      localStorage.removeItem('isLoggedIn')
      localStorage.removeItem('abhayantraToken')
      setSubmitSuccess('Account created. Please login.')
      setTimeout(() => navigate('/login'), 700)
    } catch (err) {
      setSubmitError(err?.message || 'Could not create account.')
    } finally {
      setCreating(false)
    }
  }

  const inputBase =
    'w-full rounded-xl bg-white/5 border px-3 py-2 text-[12px] text-fuchsia-50 placeholder:text-fuchsia-100/40 outline-none focus:ring-2 focus:ring-fuchsia-400/70'
  const fieldBorder = (k) =>
    showError(k) ? 'border-red-400/70' : 'border-white/15 focus:border-fuchsia-300/80'

  return (
    <section className="flex-1 rounded-3xl bg-gradient-to-b from-slate-900/90 via-slate-950/90 to-slate-950/95 border border-white/10 px-5 py-6 flex flex-col gap-4 shadow-inner overflow-y-auto">
      <div>
        <h2 className="text-sm font-semibold tracking-[0.16em] text-fuchsia-200">SIGN UP</h2>
        <p className="text-[11px] text-fuchsia-100/70 mt-1 leading-snug">
          Verify email and phone first, then create account.
        </p>
      </div>

      <div className="space-y-3 mt-1">
        <div className="space-y-1.5">
          <label className="text-[11px] font-medium text-fuchsia-100/80">Full name</label>
          <input type="text" placeholder="Your name" value={form.name} onChange={(e) => setField('name', e.target.value)} onBlur={() => onBlur('name')} className={`${inputBase} ${fieldBorder('name')}`} />
          {showError('name') && <p className="text-[10px] text-red-300">{errors.name}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-fuchsia-100/80">Email</label>
            <div className="flex gap-2">
              <input type="email" placeholder="you@example.com" value={form.email} onChange={(e) => setField('email', e.target.value)} onBlur={() => onBlur('email')} className={`${inputBase} ${fieldBorder('email')}`} />
              <button type="button" onClick={() => requestOtp('EMAIL')} disabled={loadingEmail} className="rounded-xl px-3 text-[11px] font-semibold bg-fuchsia-500/90 text-white disabled:opacity-60">
                {verification?.emailVerified ? 'Verified' : loadingEmail ? '...' : 'Verify'}
              </button>
            </div>
            {emailOtpStatus && (
              <p className="text-[10px] text-emerald-300">{emailOtpStatus}</p>
            )}
            {emailOtpSent && !verification?.emailVerified && (
              <div className="flex gap-2">
                <input type="text" inputMode="numeric" placeholder="Email OTP" value={emailOtp} onChange={(e) => setEmailOtp(e.target.value)} className={`${inputBase} ${emailOtp && !isValidOtp(emailOtp) ? 'border-red-400/70' : 'border-white/15'}`} />
                <button type="button" onClick={() => verifyOtp('EMAIL')} disabled={verifyingEmail} className="rounded-xl px-3 text-[11px] font-semibold bg-emerald-500 text-white disabled:opacity-60">
                  {verifyingEmail ? '...' : 'Submit'}
                </button>
              </div>
            )}
            {showError('email') && <p className="text-[10px] text-red-300">{errors.email}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-fuchsia-100/80">Phone</label>
            <div className="flex gap-2">
              <input type="tel" inputMode="tel" placeholder="+91 98xxxxxxxx" value={form.phone} onChange={(e) => setField('phone', e.target.value)} onBlur={() => onBlur('phone')} className={`${inputBase} ${fieldBorder('phone')}`} />
              <button type="button" onClick={() => requestOtp('PHONE')} disabled={loadingPhone || verification?.phoneRequired === false} className="rounded-xl px-3 text-[11px] font-semibold bg-fuchsia-500/90 text-white disabled:opacity-60">
                {verification?.phoneRequired === false ? 'Off' : verification?.phoneVerified ? 'Verified' : loadingPhone ? '...' : 'Verify'}
              </button>
            </div>
            {phoneOtpStatus && (
              <p className="text-[10px] text-emerald-300">{phoneOtpStatus}</p>
            )}
            {phoneOtpSent && verification?.phoneRequired !== false && !verification?.phoneVerified && (
              <div className="flex gap-2">
                <input type="text" inputMode="numeric" placeholder="Phone OTP" value={phoneOtp} onChange={(e) => setPhoneOtp(e.target.value)} className={`${inputBase} ${phoneOtp && !isValidOtp(phoneOtp) ? 'border-red-400/70' : 'border-white/15'}`} />
                <button type="button" onClick={() => verifyOtp('PHONE')} disabled={verifyingPhone} className="rounded-xl px-3 text-[11px] font-semibold bg-emerald-500 text-white disabled:opacity-60">
                  {verifyingPhone ? '...' : 'Submit'}
                </button>
              </div>
            )}
            {showError('phone') && <p className="text-[10px] text-red-300">{errors.phone}</p>}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-medium text-fuchsia-100/80">Country</label>
          <CountryField key={form.country} value={form.country} onChange={(c) => setField('country', c)} onBlur={() => onBlur('country')} hasError={!!showError('country')} />
          {showError('country') && <p className="text-[10px] text-red-300">{errors.country}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-fuchsia-100/80">City / state</label>
            <input type="text" placeholder="e.g. Shahdol, MP" value={form.city} onChange={(e) => setField('city', e.target.value)} onBlur={() => onBlur('city')} className={`${inputBase} ${fieldBorder('city')}`} />
            {showError('city') && <p className="text-[10px] text-red-300">{errors.city}</p>}
          </div>
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-fuchsia-100/80">Blood group</label>
            <input type="text" placeholder="A+, B-, O+" value={form.bloodGroup} onChange={(e) => setField('bloodGroup', e.target.value)} onBlur={() => onBlur('bloodGroup')} className={`${inputBase} ${fieldBorder('bloodGroup')}`} />
            {showError('bloodGroup') && <p className="text-[10px] text-red-300">{errors.bloodGroup}</p>}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-medium text-fuchsia-100/80">Emergency note</label>
          <textarea rows={3} placeholder="If unreachable, contact Mom first" value={form.emergencyNote} onChange={(e) => setField('emergencyNote', e.target.value)} onBlur={() => onBlur('emergencyNote')} className={`${inputBase} resize-none ${fieldBorder('emergencyNote')}`} />
          {showError('emergencyNote') && <p className="text-[10px] text-red-300">{errors.emergencyNote}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-fuchsia-100/80">Password</label>
            <input type="password" placeholder="••••••••" value={form.password} onChange={(e) => setField('password', e.target.value)} onBlur={() => onBlur('password')} className={`${inputBase} ${fieldBorder('password')}`} />
            {showError('password') && <p className="text-[10px] text-red-300">{errors.password}</p>}
          </div>
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-fuchsia-100/80">Confirm</label>
            <input type="password" placeholder="••••••••" value={form.confirmPassword} onChange={(e) => setField('confirmPassword', e.target.value)} onBlur={() => onBlur('confirmPassword')} className={`${inputBase} ${fieldBorder('confirmPassword')}`} />
            {showError('confirmPassword') && <p className="text-[10px] text-red-300">{errors.confirmPassword}</p>}
          </div>
        </div>

        <button type="button" onClick={createAccount} disabled={creating} className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 text-[12px] font-semibold text-white py-2 shadow-[0_12px_30px_rgba(236,72,153,0.7)] hover:brightness-110 transition disabled:opacity-60">
          {creating ? 'Creating...' : 'Create Account'}
        </button>
      </div>

      {submitSuccess && <p className="text-[10px] text-emerald-300 text-center">{submitSuccess}</p>}
      {submitError && <p className="text-[10px] text-red-300 text-center">{submitError}</p>}

      <button type="button" onClick={() => navigate('/login')} className="w-full rounded-xl border border-fuchsia-400/70 text-[12px] font-semibold text-fuchsia-100 py-2 bg-transparent hover:bg-fuchsia-500/10 transition">
        Already have an account? Login
      </button>
    </section>
  )
}
