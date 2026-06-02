import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DEFAULT_COUNTRY } from '../data/countries.js'
import { apiRequest } from '../lib/api.js'

export default function LoginScreen() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })
  const [loginAs, setLoginAs] = useState('USER')
  const [loginError, setLoginError] = useState('')

  const handleChange = (e) => {
    setLoginError('')
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleLogin = async () => {
    setLoginError('')
      if (!formData.email || !formData.password) {
        setLoginError('Please enter email/phone and password.')
      return
    }

    try {
      const identifier = formData.email.trim()
      const result = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          identifier,
          password: formData.password,
          loginAs,
        }),
      })

      const existingRaw = localStorage.getItem('abhayantraSavedProfile')
      let existing = null
      try {
        existing = existingRaw ? JSON.parse(existingRaw) : null
      } catch {
        existing = null
      }

      const userData = {
        id: result?.user?.id,
        name: result?.user?.name || existing?.name || 'Abhayantra User',
        email: result?.user?.email || identifier,
        phone: result?.user?.phone || existing?.phone || '+91 9876543210',
        country: existing?.country || DEFAULT_COUNTRY,
        city: existing?.city || '—',
        bloodGroup: existing?.bloodGroup || '—',
        emergencyNote: existing?.emergencyNote || '—',
        role: result?.user?.role || loginAs,
      }

      localStorage.setItem('abhayantraUser', JSON.stringify(userData))
      localStorage.setItem('abhayantraSavedProfile', JSON.stringify(userData))
      localStorage.setItem('isLoggedIn', 'true')
      localStorage.setItem('abhayantraRole', userData.role || 'USER')
      if (result?.token) {
        localStorage.setItem('abhayantraToken', result.token)
      }
      navigate((userData.role || 'USER') === 'ADMIN' ? '/admin' : '/home')
    } catch (err) {
      if (err?.code === 'ACCOUNT_NOT_VERIFIED') {
        navigate('/verify', {
          state: {
            identifier: err?.data?.identifier || formData.email.trim(),
            verification: err?.data?.verification || null,
          },
        })
        return
      }
      setLoginError(err?.message || 'Invalid email or password.')
    }
  }

  return (
    <section className="flex-1 rounded-3xl bg-gradient-to-b from-slate-900/90 via-slate-950/90 to-slate-950/95 border border-white/10 px-5 py-6 flex flex-col gap-4 shadow-inner">
      <div>
        <h2 className="text-sm font-semibold tracking-[0.16em] text-fuchsia-200">
          WELCOME
        </h2>
        <p className="text-[11px] text-fuchsia-100/70 mt-1 leading-snug">
          Login to stay connected with your trusted circle and emergency
          services.
        </p>
      </div>

      <div className="space-y-3 mt-1">
        <div className="space-y-1.5">
          <label className="text-[11px] font-medium text-fuchsia-100/80">
            Email or Phone
          </label>
          <input
            type="email"
            name="email"
            placeholder="you@example.com or +91xxxxxxxxxx"
            value={formData.email}
            onChange={handleChange}
            className="w-full rounded-xl bg-white/5 border border-white/15 px-3 py-2 text-[12px] text-fuchsia-50 placeholder:text-fuchsia-100/40 outline-none focus:ring-2 focus:ring-fuchsia-400/70 focus:border-fuchsia-300/80"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-medium text-fuchsia-100/80">
            Login as
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setLoginAs('USER')}
              className={`rounded-xl border px-3 py-2 text-[11px] font-semibold transition ${
                loginAs === 'USER'
                  ? 'border-fuchsia-400 bg-fuchsia-500/20 text-white'
                  : 'border-white/15 bg-white/5 text-fuchsia-100/80'
              }`}
            >
              User
            </button>
            <button
              type="button"
              onClick={() => setLoginAs('ADMIN')}
              className={`rounded-xl border px-3 py-2 text-[11px] font-semibold transition ${
                loginAs === 'ADMIN'
                  ? 'border-fuchsia-400 bg-fuchsia-500/20 text-white'
                  : 'border-white/15 bg-white/5 text-fuchsia-100/80'
              }`}
            >
              Admin
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-medium text-fuchsia-100/80">
            Password
          </label>
          <input
            type="password"
            name="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={handleChange}
            className="w-full rounded-xl bg-white/5 border border-white/15 px-3 py-2 text-[12px] text-fuchsia-50 placeholder:text-fuchsia-100/40 outline-none focus:ring-2 focus:ring-fuchsia-400/70 focus:border-fuchsia-300/80"
          />
        </div>
      </div>

      {loginError && (
        <p className="text-[10px] text-red-300/95 leading-snug text-center px-1">
          {loginError}
        </p>
      )}

      <button
        type="button"
        onClick={handleLogin}
        className="mt-1 w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 text-[12px] font-semibold text-white py-2 shadow-[0_12px_30px_rgba(236,72,153,0.7)] hover:brightness-110 transition"
      >
        Login
      </button>

      <button
        type="button"
        onClick={() => navigate('/register')}
        className="w-full rounded-xl border border-fuchsia-400/70 text-[12px] font-semibold text-fuchsia-100 py-2 bg-transparent hover:bg-fuchsia-500/10 transition"
      >
        Sign Up
      </button>

      <p className="mt-auto text-[10px] text-fuchsia-100/50 leading-snug">
        By continuing you agree to share your live location with your trusted
        contacts during emergencies.
      </p>
    </section>
  )
}