import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function LoginScreen() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleLogin = () => {
    if (!formData.email || !formData.password) {
      alert('Please enter email and password')
      return
    }

    // Dummy user data save in localStorage
    const userData = {
      name: 'Abhayantra User',
      email: formData.email,
      phone: '+91 9876543210',
      city: 'Madhya Pradesh',
      bloodGroup: 'B+',
      emergencyNote: 'If unreachable, contact Mom first.',
    }

    localStorage.setItem('abhayantraUser', JSON.stringify(userData))
    localStorage.setItem('isLoggedIn', 'true')

    navigate('/profile')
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
            Email
          </label>
          <input
            type="email"
            name="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleChange}
            className="w-full rounded-xl bg-white/5 border border-white/15 px-3 py-2 text-[12px] text-fuchsia-50 placeholder:text-fuchsia-100/40 outline-none focus:ring-2 focus:ring-fuchsia-400/70 focus:border-fuchsia-300/80"
          />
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