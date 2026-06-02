import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { apiRequest } from '../lib/api.js'

export default function VerifyAccountScreen() {
  const location = useLocation()
  const navigate = useNavigate()
  const initialIdentifier =
    location.state?.identifier || localStorage.getItem('abhayantraVerifyIdentifier') || ''
  const [identifier, setIdentifier] = useState(initialIdentifier)
  const [emailOtp, setEmailOtp] = useState('')
  const [phoneOtp, setPhoneOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [verification, setVerification] = useState(
    location.state?.verification || { emailRequired: true, phoneRequired: true },
  )

  const emailRequired = verification?.emailRequired !== false
  const phoneRequired = verification?.phoneRequired !== false

  useEffect(() => {
    if (identifier) {
      localStorage.setItem('abhayantraVerifyIdentifier', identifier)
    }
  }, [identifier])

  async function handleVerify() {
    setError('')
    setSuccess('')
    if (!identifier || (emailRequired && !emailOtp) || (phoneRequired && !phoneOtp)) {
      setError('Enter required OTP details and try again.')
      return
    }

    setLoading(true)
    try {
      await apiRequest('/api/auth/verify-contact', {
        method: 'POST',
        body: JSON.stringify({
          identifier: identifier.trim(),
          emailOtp: emailOtp.trim() || null,
          phoneOtp: phoneOtp.trim() || null,
        }),
      })
      localStorage.removeItem('abhayantraVerifyIdentifier')
      setSuccess('Verification complete. You can login now.')
      setTimeout(() => navigate('/login'), 700)
    } catch (err) {
      setError(err?.message || 'Verification failed')
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    setError('')
    setSuccess('')
    if (!identifier) {
      setError('Enter email or phone first.')
      return
    }
    setResending(true)
    try {
      const result = await apiRequest('/api/auth/resend-verification', {
        method: 'POST',
        body: JSON.stringify({ identifier: identifier.trim() }),
      })
      if (result?.verification) {
        setVerification(result.verification)
      }
      setSuccess('Verification code sent again.')
    } catch (err) {
      setError(err?.message || 'Could not resend OTP')
    } finally {
      setResending(false)
    }
  }

  return (
    <section className="flex-1 rounded-3xl bg-gradient-to-b from-slate-900/90 via-slate-950/90 to-slate-950/95 border border-white/10 px-5 py-6 flex flex-col gap-4 shadow-inner">
      <div>
        <h2 className="text-sm font-semibold tracking-[0.16em] text-fuchsia-200">
          VERIFY ACCOUNT
        </h2>
        <p className="text-[11px] text-fuchsia-100/70 mt-1 leading-snug">
          Complete OTP verification for enabled channels to continue.
        </p>
      </div>

      <div className="space-y-3">
        <input
          type="text"
          placeholder="Email or phone"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          className="w-full rounded-xl bg-white/5 border border-white/15 px-3 py-2 text-[12px] text-fuchsia-50 placeholder:text-fuchsia-100/40 outline-none focus:ring-2 focus:ring-fuchsia-400/70 focus:border-fuchsia-300/80"
        />
        <div className="grid grid-cols-2 gap-3">
          {emailRequired && (
            <input
              type="text"
              inputMode="numeric"
              placeholder="Email OTP"
              value={emailOtp}
              onChange={(e) => setEmailOtp(e.target.value)}
              className="w-full rounded-xl bg-white/5 border border-white/15 px-3 py-2 text-[12px] text-fuchsia-50 placeholder:text-fuchsia-100/40 outline-none focus:ring-2 focus:ring-fuchsia-400/70 focus:border-fuchsia-300/80"
            />
          )}
          {phoneRequired && (
            <input
              type="text"
              inputMode="numeric"
              placeholder="Phone OTP"
              value={phoneOtp}
              onChange={(e) => setPhoneOtp(e.target.value)}
              className="w-full rounded-xl bg-white/5 border border-white/15 px-3 py-2 text-[12px] text-fuchsia-50 placeholder:text-fuchsia-100/40 outline-none focus:ring-2 focus:ring-fuchsia-400/70 focus:border-fuchsia-300/80"
            />
          )}
        </div>
      </div>

      {error && <p className="text-[11px] text-red-300">{error}</p>}
      {success && <p className="text-[11px] text-emerald-300">{success}</p>}

      <button
        type="button"
        onClick={handleVerify}
        disabled={loading}
        className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 text-[12px] font-semibold text-white py-2 shadow-[0_12px_30px_rgba(236,72,153,0.7)] hover:brightness-110 transition disabled:opacity-70"
      >
        {loading ? 'Verifying...' : 'Verify Now'}
      </button>

      <button
        type="button"
        onClick={handleResend}
        disabled={resending}
        className="w-full rounded-xl border border-fuchsia-400/70 text-[12px] font-semibold text-fuchsia-100 py-2 bg-transparent hover:bg-fuchsia-500/10 transition disabled:opacity-70"
      >
        {resending ? 'Sending...' : 'Resend OTP'}
      </button>

      <button
        type="button"
        onClick={() => navigate('/login')}
        className="w-full rounded-xl border border-white/20 text-[12px] font-semibold text-fuchsia-100 py-2 bg-white/5 hover:bg-white/10 transition"
      >
        Back to Login
      </button>
    </section>
  )
}
