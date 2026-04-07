import React, { useState } from 'react'
import { AlertTriangle, MapPin, ShieldCheck } from 'lucide-react'

export default function DashboardScreen() {
  const [alertActive, setAlertActive] = useState(false)

  return (
    <section className="flex-1 flex flex-col gap-3">
      {/* Status + location card */}
      <div className="rounded-3xl bg-gradient-to-r from-purple-900/90 via-purple-800/95 to-fuchsia-700/90 border border-white/15 px-4 py-3.5 flex items-center justify-between shadow-lg">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-2 py-0.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
            <span className="text-[10px] font-semibold tracking-[0.15em] text-emerald-100">
              SAFE MODE ON
            </span>
          </div>
          <p className="text-[11px] text-fuchsia-50 mt-0.5">
            Tap SOS to instantly notify your guardians and nearby help centres.
          </p>
          <div className="flex items-center gap-1.5 text-[10px] text-fuchsia-100/75 mt-1.5">
            <MapPin className="h-3.5 w-3.5 text-fuchsia-200" />
            <span>Live tracking enabled • Battery 92%</span>
          </div>
        </div>
      </div>

      {/* SOS button block */}
      <div className="flex-1 rounded-3xl bg-gradient-to-b from-slate-900/95 via-slate-950 to-slate-950 border border-white/10 flex flex-col items-center justify-center gap-4 shadow-[0_18px_45px_rgba(0,0,0,0.7)]">
        <div className="text-center space-y-1">
          <p className="text-[11px] tracking-[0.22em] text-fuchsia-100/70">
            EMERGENCY
          </p>
          <h2 className="text-xs font-semibold text-fuchsia-50">
            Press and hold to send alert
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setAlertActive(true)}
          className="relative inline-flex items-center justify-center rounded-full bg-gradient-to-b from-red-500 via-rose-500 to-red-700 h-40 w-40 shadow-[0_28px_70px_rgba(248,113,113,0.9)] border-4 border-red-200/70 active:scale-95 transition-transform"
        >
          <div className="absolute inset-3 rounded-full border border-white/40 border-dashed" />
          <span className="relative z-10 text-2xl font-extrabold tracking-[0.35em] text-white">
            SOS
          </span>
        </button>

        <p className="text-[10px] text-fuchsia-100/60 text-center max-w-[220px]">
          Your primary guardians will receive your live location and last 30
          seconds of audio.
        </p>
      </div>

      {/* Alert status card */}
      <div
        className={`rounded-3xl px-4 py-3.5 flex items-start gap-3 border shadow-lg transition-all ${
          alertActive
            ? 'bg-gradient-to-r from-red-700 via-rose-600 to-orange-500 border-red-200/70'
            : 'bg-gradient-to-r from-slate-900 via-slate-950 to-slate-950 border-white/15'
        }`}
      >
        <div className="mt-0.5">
          <AlertTriangle
            className={`h-5 w-5 ${
              alertActive ? 'text-yellow-200' : 'text-fuchsia-200/70'
            }`}
          />
        </div>
        <div className="flex-1 space-y-1.5">
          <p className="text-[11px] font-semibold text-white tracking-[0.12em]">
            {alertActive ? 'SENDING ALERT…' : 'SOS ALERT READY'}
          </p>
          <p className="text-[10px] text-fuchsia-50/80 leading-snug">
            {alertActive
              ? 'Your guardians are being notified with your live location and emergency details.'
              : 'Hold the SOS button when you feel unsafe. We will contact your guardians instantly.'}
          </p>
          <div className="flex items-center justify-between text-[10px] text-fuchsia-50/80">
            <span>Primary: Mom, College Security, 112</span>
            <span className="text-fuchsia-100/60">ETA &lt; 2 mins</span>
          </div>
          {alertActive && (
            <button
              type="button"
              onClick={() => setAlertActive(false)}
              className="mt-1 inline-flex items-center justify-center rounded-xl bg-black/20 border border-white/40 text-[10px] font-medium text-white px-3 py-1 hover:bg-black/30 transition"
            >
              Cancel Alert
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

