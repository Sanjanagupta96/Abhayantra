import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  Shield,
  BookOpenCheck,
  Home,
  Info,
  LogIn,
  PhoneCall,
  UserRound,
  Users,
} from 'lucide-react'

const guestNavItems = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/about', label: 'About', icon: Info, kind: 'about' },
  { to: '/tips', label: 'Tips', icon: BookOpenCheck, kind: 'tips' },
  { to: '/login', label: 'Sign in', icon: LogIn, kind: 'login' },
]

const loggedInNavItems = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/dashboard', label: 'SOS', icon: PhoneCall },
  { to: '/contacts', label: 'Contacts', icon: Users },
  { to: '/profile', label: 'Profile', icon: UserRound, kind: 'profile' },
]

const adminNavItems = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/admin', label: 'Admin', icon: Shield, kind: 'admin' },
  { to: '/profile', label: 'Profile', icon: UserRound, kind: 'profile' },
  { to: '/tips', label: 'Tips', icon: BookOpenCheck, kind: 'tips' },
]

function isUserLoggedIn() {
  try {
    return localStorage.getItem('isLoggedIn') === 'true'
  } catch {
    return false
  }
}

function getRole() {
  try {
    return (localStorage.getItem('abhayantraRole') || 'USER').toUpperCase()
  } catch {
    return 'USER'
  }
}

export default function MainLayout({ children }) {
  const location = useLocation()
  const loggedIn = isUserLoggedIn()
  const role = getRole()

  const navItems = loggedIn
    ? role === 'ADMIN'
      ? adminNavItems
      : loggedInNavItems
    : guestNavItems
  const navGridClass = 'grid-cols-4'

  return (
    <div className="relative w-[360px] h-[720px] rounded-[40px] bg-gradient-to-b from-slate-950 via-purple-900 to-slate-950 shadow-[0_25px_60px_rgba(0,0,0,0.7)] border border-white/10 overflow-hidden flex flex-col px-4 py-5 gap-4">
      {/* Top shield / brand */}
      <header className="flex flex-col items-center gap-1.5">
        <div className="inline-flex items-center justify-center gap-3 rounded-full border border-[#F4A261] bg-gradient-to-br from-fuchsia-600 to-purple-700 px-6 py-2.5 shadow-lg shadow-fuchsia-700/50">
          <img
            src="/image/logo.png"
            alt="Abhayantra logo"
            className="h-14 w-14 rounded-full border border-white/40 object-contain bg-slate-900/60"
          />
          <span className="text-sm font-black tracking-[0.20em] text-[#F4A261]">
            ABHAYANTRA
          </span>
        </div>
        <p className="text-[11px] text-fuchsia-100/80 mt-0.5">
          Women safety companion app
        </p>
      </header>

      {/* Main content area */}
      <main className="flex-1 flex flex-col gap-3 overflow-y-auto">
        {children}
      </main>

      {/* Bottom navigation */}
      <nav
        className={`mt-1 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl p-2 grid ${navGridClass} gap-1`}
      >
        {navItems.map((item) => {
          const Icon = item.icon
          let isActive = location.pathname === item.to
          if (item.kind === 'login') {
            isActive =
              location.pathname === '/login' ||
              location.pathname === '/register' ||
              location.pathname === '/verify'
          } else if (item.kind === 'profile') {
            isActive = location.pathname === '/profile'
          } else if (item.kind === 'tips') {
            isActive = location.pathname === '/tips'
          } else if (item.kind === 'about') {
            isActive = location.pathname === '/about'
          } else if (item.kind === 'admin') {
            isActive = location.pathname === '/admin'
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center justify-center rounded-xl py-1.5 text-[11px] transition-all ${
                isActive
                  ? 'bg-fuchsia-500 text-white shadow-[0_10px_25px_rgba(236,72,153,0.65)]'
                  : 'text-fuchsia-100/70 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 mb-0.5" />
              <span className="font-medium">{item.label}</span>
            </NavLink>
          )
        })}
      </nav>
    </div>
  )
}
