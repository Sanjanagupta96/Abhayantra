import React from 'react'

const tips = [
  'Keep your primary guardians’ numbers updated (family, friends, campus security).',
  'Share your route with someone you trust when travelling at night.',
  'In an unknown cab or auto, photograph the vehicle number and send it to a trusted contact.',
  'Never share personal details, address, or daily routine with strangers online.',
  'If a place feels unsafe, move toward a brighter, more crowded area.',
  'Keep earphone volume low so you can hear what is happening around you.',
  'Below 20% battery, plan for a power bank or charging—especially before going out.',
  'Stay alert in isolated areas such as restrooms, parking, or staircases.',
  'In an emergency, use SOS early—asking for help quickly is better than waiting.',
  'Do not ignore harassment or threats; report them to college, workplace, or authorities.',
]

export default function SafetyTipsScreen() {
  return (
    <section className="flex-1 rounded-3xl bg-gradient-to-b from-slate-900/95 via-slate-950 to-slate-950 border border-white/10 px-4 py-4 flex flex-col gap-3 shadow-inner">
      <header>
        <p className="text-[10px] tracking-[0.22em] text-fuchsia-100/75">
          SAFETY TIPS
        </p>
        <h2 className="mt-1 text-sm font-semibold text-white">
          Everyday safety habits
        </h2>
        <p className="mt-1 text-[11px] text-fuchsia-100/70 leading-snug">
          General guidelines only. In an emergency, trust your judgement and
          follow local laws and emergency services.
        </p>
      </header>

      <div className="flex-1 mt-1 overflow-y-auto pr-1 space-y-2">
        {tips.map((tip, index) => (
          <div
            key={index}
            className="flex gap-2 rounded-2xl bg-white/5 border border-white/10 px-3 py-2.5"
          >
            <div className="mt-0.5 h-5 w-5 rounded-full bg-gradient-to-br from-fuchsia-500 to-purple-600 text-[11px] font-semibold text-white flex items-center justify-center shrink-0">
              {index + 1}
            </div>
            <p className="flex-1 text-[11px] text-fuchsia-50/90 leading-snug">
              {tip}
            </p>
          </div>
        ))}
      </div>

      <p className="text-[10px] text-fuchsia-100/60 leading-snug mt-1">
        Disclaimer: These tips are for general awareness only. In any serious
        situation, contact your local emergency numbers (e.g. 112 / 100 / 1091
        in India) immediately.
      </p>
    </section>
  )
}
