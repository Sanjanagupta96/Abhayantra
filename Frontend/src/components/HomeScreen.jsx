import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BookOpenCheck,
  Info,
  LogIn,
  MapPin,
  PhoneCall,
  Shield,
  ShieldCheck,
  UserPlus,
  UserRound,
  Users,
  Video,
} from 'lucide-react'
import {
  getCurrentLocationText,
  getEmergencyContacts,
  getEmergencyShareText,
  normalizePhone,
} from '../lib/emergency.js'

function isLoggedIn() {
  try {
    return localStorage.getItem('isLoggedIn') === 'true'
  } catch {
    return false
  }
}

export default function HomeScreen() {
  const navigate = useNavigate()
  const loggedIn = isLoggedIn()
  const [sosBusy, setSosBusy] = React.useState(false)
  const [sosStatus, setSosStatus] = React.useState('')

  /** Guest — welcome, about, tips, sign in (all English) */
  if (!loggedIn) {
    return (
      <section className="flex-1 flex flex-col gap-4">
        <div className="rounded-3xl border border-white/15 bg-gradient-to-br from-slate-900/95 via-purple-950/90 to-fuchsia-950/80 shadow-[0_20px_50px_rgba(0,0,0,0.35)] relative overflow-hidden">
          <div className="relative aspect-[5/3] w-full min-h-[132px] sm:aspect-[16/9]">
            <img
              src="https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1400&q=80"
              alt="Strong confident woman portrait"
              className="h-full w-full object-cover object-[center_22%]"
              loading="eager"
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-slate-950/15" />
          </div>

          <div className="relative px-4 pb-5 pt-4">
            <div className="pointer-events-none absolute -right-6 top-0 h-24 w-24 rounded-full bg-fuchsia-500/12 blur-2xl" />
            <div className="pointer-events-none absolute -left-4 bottom-0 h-20 w-20 rounded-full bg-purple-600/10 blur-2xl" />

            <div className="relative flex gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#F4A261]/35 bg-gradient-to-br from-fuchsia-600/40 to-purple-900/60 shadow-inner">
                <Shield className="h-6 w-6 text-[#F4A261]" strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1 pt-0.5">
                <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-fuchsia-200/90">
                  Welcome
                </p>
                <h2 className="mt-1.5 text-[15px] font-semibold leading-tight text-white tracking-tight">
                  Your safety, thoughtfully supported
                </h2>
                <p className="mt-2 text-[11px] leading-[1.55] text-fuchsia-100/88">
                  <span className="font-semibold text-fuchsia-50">Abhayantra</span>{' '}
                  is a women’s safety companion. Review{' '}
                  <span className="text-fuchsia-50/95">About</span> for product
                  details and FAQs. Read{' '}
                  <span className="text-fuchsia-50/95">Safety tips</span> at your
                  convenience. Sign in to access SOS, emergency contacts, and your
                  profile.
                </p>
              </div>
            </div>

            <div className="relative mt-4 flex gap-2 border-t border-white/10 pt-3">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 rounded-xl bg-black/20 px-2.5 py-2">
              <span className="text-[9px] font-medium uppercase tracking-wider text-fuchsia-200/70">
                Step 1
              </span>
              <span className="text-[10px] font-medium text-fuchsia-50/95">
                Overview &amp; FAQs
              </span>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 rounded-xl bg-black/20 px-2.5 py-2">
              <span className="text-[9px] font-medium uppercase tracking-wider text-fuchsia-200/70">
                Step 2
              </span>
              <span className="text-[10px] font-medium text-fuchsia-50/95">
                Safety guidance
              </span>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 rounded-xl bg-black/20 px-2.5 py-2">
              <span className="text-[9px] font-medium uppercase tracking-wider text-fuchsia-200/70">
                Step 3
              </span>
              <span className="text-[10px] font-medium text-fuchsia-50/95">
                Sign in / Register
              </span>
            </div>
          </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/about')}
          className="w-full rounded-2xl bg-white/8 border border-white/15 text-fuchsia-50 px-4 py-3.5 flex items-center justify-between hover:bg-white/12 transition"
        >
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-purple-600 flex items-center justify-center shrink-0">
              <Info className="h-5 w-5 text-white" />
            </div>
            <div className="text-left">
              <p className="text-[12px] font-semibold">About</p>
              <p className="text-[10px] text-fuchsia-100/80">
                Full details &amp; frequently asked questions
              </p>
            </div>
          </div>
          <span className="text-[12px] font-semibold text-fuchsia-100/90">
            →
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/tips')}
          className="w-full rounded-2xl bg-fuchsia-500/15 border border-fuchsia-400/45 text-fuchsia-50 px-4 py-3.5 flex items-center justify-between hover:bg-fuchsia-500/20 transition shadow-[0_8px_24px_rgba(168,85,247,0.25)]"
        >
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-amber-400 flex items-center justify-center shrink-0">
              <BookOpenCheck className="h-5 w-5 text-white" />
            </div>
            <div className="text-left">
              <p className="text-[12px] font-semibold">Safety tips</p>
              <p className="text-[10px] text-fuchsia-100/75">
                Simple everyday safety habits
              </p>
            </div>
          </div>
          <span className="text-[12px] font-semibold text-fuchsia-100/90">
            →
          </span>
        </button>

        <div className="mt-auto flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="w-full rounded-2xl bg-gradient-to-r from-fuchsia-500 to-pink-500 text-white text-[12px] font-semibold py-3.5 shadow-[0_14px_36px_rgba(236,72,153,0.55)] hover:brightness-110 transition flex items-center justify-center gap-2"
          >
            <LogIn className="h-4 w-4" />
            Sign in
          </button>
          <button
            type="button"
            onClick={() => navigate('/register')}
            className="w-full rounded-2xl border border-fuchsia-400/55 text-fuchsia-100 text-[12px] font-semibold py-3 flex items-center justify-center gap-2 hover:bg-fuchsia-500/10 transition"
          >
            <UserPlus className="h-4 w-4" />
            Create account
          </button>
        </div>
      </section>
    )
  }

  /* Logged in — poora dashboard-style home */
  async function handleSosNow() {
    setSosBusy(true)
    setSosStatus('Collecting live location...')
    const contacts = getEmergencyContacts()
    const locationText = await getCurrentLocationText()
    const message = getEmergencyShareText(locationText, contacts)

    setSosStatus('Starting emergency camera recording...')
    let recordedBlob = null
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      const recorder = new MediaRecorder(stream)
      const chunks = []
      recorder.ondataavailable = (e) => chunks.push(e.data)
      recorder.start()
      await new Promise((r) => setTimeout(r, 5000))
      recorder.stop()
      await new Promise((r) => {
        recorder.onstop = r
      })
      stream.getTracks().forEach((t) => t.stop())
      recordedBlob = new Blob(chunks, { type: 'video/webm' })
    } catch {
      /* camera may be blocked by permissions */
    }

    setSosStatus('Opening call actions for emergency contacts...')
    contacts.forEach((c, i) => {
      const p = normalizePhone(c.phone)
      if (!p) return
      setTimeout(() => {
        window.open(`tel:${p}`, '_self')
      }, i * 900)
    })

    if (navigator.share) {
      try {
        if (recordedBlob && typeof File !== 'undefined') {
          const file = new File([recordedBlob], 'abhayantra-sos.webm', { type: 'video/webm' })
          await navigator.share({
            title: 'Abhayantra SOS Alert',
            text: message,
            files: [file],
          })
        } else {
          await navigator.share({
            title: 'Abhayantra SOS Alert',
            text: message,
          })
        }
      } catch {
        /* user can cancel share */
      }
    } else {
      try {
        await navigator.clipboard.writeText(message)
      } catch {
        /* ignore */
      }
    }

    setSosStatus('SOS flow initiated. Share/call actions triggered.')
    setSosBusy(false)
  }

  return (
    <section className="flex-1 flex flex-col gap-3">
      <div className="rounded-3xl bg-gradient-to-r from-purple-900/90 via-purple-800/95 to-fuchsia-700/90 border border-white/15 px-4 py-4 shadow-lg">
        <p className="text-[10px] tracking-[0.22em] text-fuchsia-100/75">
          HOME
        </p>
        <h2 className="mt-1 text-sm font-semibold text-white">
          Welcome to Abhayantra
        </h2>
        <p className="mt-1 text-[11px] text-fuchsia-50/80 leading-snug">
          One tap access to SOS, trusted contacts, and live location sharing.
        </p>

        <div className="mt-3 flex items-center gap-2 text-[10px] text-fuchsia-50/80">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-2 py-0.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
            <span className="font-semibold tracking-[0.15em] text-emerald-100">
              SAFE MODE
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-2 py-0.5">
            <MapPin className="h-3.5 w-3.5 text-fuchsia-200" />
            <span>Location ready</span>
          </div>
        </div>
      </div>

      <div className="flex-1 rounded-3xl bg-gradient-to-b from-slate-900/95 via-slate-950 to-slate-950 border border-white/10 px-4 py-4 shadow-inner flex flex-col gap-3">
        <p className="text-[11px] font-semibold tracking-[0.16em] text-fuchsia-100">
          QUICK ACTIONS
        </p>

        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="w-full rounded-2xl bg-gradient-to-r from-fuchsia-600/90 to-purple-700/90 border border-fuchsia-400/40 text-white px-4 py-3 flex items-center justify-between shadow-[0_12px_32px_rgba(168,85,247,0.45)] hover:brightness-110 transition"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-white/15 flex items-center justify-center">
              <UserRound className="h-5 w-5" />
            </div>
            <div className="text-left">
              <p className="text-[12px] font-semibold">My Profile</p>
              <p className="text-[10px] text-fuchsia-100/85">
                View account & safety details
              </p>
            </div>
          </div>
          <span className="text-[12px] font-semibold">→</span>
        </button>

        <button
          type="button"
          onClick={handleSosNow}
          disabled={sosBusy}
          className="w-full rounded-2xl bg-gradient-to-r from-red-500 via-rose-500 to-orange-500 text-white px-4 py-3 flex items-center justify-between shadow-[0_18px_40px_rgba(248,113,113,0.55)] hover:brightness-110 transition"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-white/15 flex items-center justify-center">
              <PhoneCall className="h-5 w-5" />
            </div>
            <div className="text-left">
              <p className="text-[12px] font-semibold">SOS (Instant Emergency)</p>
              <p className="text-[10px] text-white/85">
                Instant SOS: call + location + camera video
              </p>
            </div>
          </div>
          <span className="text-[12px] font-semibold">{sosBusy ? '...' : 'SOS'}</span>
        </button>
        {sosStatus && (
          <div className="rounded-2xl border border-red-300/40 bg-red-500/10 px-3 py-2 text-[10px] text-red-100 flex items-center gap-2">
            <Video className="h-3.5 w-3.5" />
            <span>{sosStatus}</span>
          </div>
        )}

        <div className="rounded-2xl bg-amber-500/10 border border-amber-400/40 px-3 py-2">
          <p className="text-[10px] text-amber-100">
            First time setup: go to <strong>Manage Contacts</strong> and save parents,
            friends, and helpline numbers before using SOS.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/contacts')}
          className="w-full rounded-2xl bg-white/5 border border-white/10 text-fuchsia-50 px-4 py-3 flex items-center justify-between hover:bg-white/8 transition"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-purple-600 flex items-center justify-center">
              <Users className="h-5 w-5 text-white" />
            </div>
            <div className="text-left">
              <p className="text-[12px] font-semibold">Manage Contacts</p>
              <p className="text-[10px] text-fuchsia-100/70">
                Add guardians and helplines
              </p>
            </div>
          </div>
          <span className="text-[12px] font-semibold text-fuchsia-100/80">
            →
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/tips')}
          className="w-full rounded-2xl bg-fuchsia-500/10 border border-fuchsia-400/40 text-fuchsia-50 px-4 py-3 flex items-center justify-between hover:bg-fuchsia-500/15 transition"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-amber-400 flex items-center justify-center">
              <BookOpenCheck className="h-5 w-5 text-white" />
            </div>
            <div className="text-left">
              <p className="text-[12px] font-semibold">Safety tips & niyam</p>
              <p className="text-[10px] text-fuchsia-100/80">
                Roz ke liye simple safety rules
              </p>
            </div>
          </div>
          <span className="text-[12px] font-semibold text-fuchsia-100/80">
            →
          </span>
        </button>

        <div className="mt-auto rounded-2xl bg-fuchsia-500/10 border border-fuchsia-400/20 px-4 py-3">
          <p className="text-[11px] font-semibold text-fuchsia-50">
            Tip of the day
          </p>
          <p className="mt-0.5 text-[10px] text-fuchsia-100/75 leading-snug">
            Share your route with a trusted contact before leaving home, and
            keep SOS ready.
          </p>
          <div className="mt-2">
            <button
              type="button"
              onClick={() => navigate('/profile')}
              className="w-full rounded-xl bg-fuchsia-500/80 hover:bg-fuchsia-500 text-[11px] font-semibold text-white py-2 transition flex items-center justify-center gap-2"
            >
              <UserRound className="h-3.5 w-3.5" />
              Profile
            </button>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleSosNow}
        disabled={sosBusy}
        className="mt-2 w-full rounded-2xl bg-gradient-to-r from-red-600 via-rose-500 to-orange-500 text-white text-[13px] font-extrabold tracking-[0.2em] py-3.5 shadow-[0_18px_40px_rgba(248,113,113,0.6)] disabled:opacity-70"
      >
        {sosBusy ? 'SOS IN PROGRESS...' : 'SOS'}
      </button>
    </section>
  )
}
