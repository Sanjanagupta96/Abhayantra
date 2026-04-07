import React, { useState } from 'react'
import { ChevronDown } from 'lucide-react'

const faqs = [
  {
    q: 'What is Abhayantra?',
    a: 'Abhayantra is a women’s safety companion app. It helps you read safety guidance, manage emergency contacts, use an SOS flow, and keep a safety profile—after you sign in.',
  },
  {
    q: 'Do I need an account to use the app?',
    a: 'You can read the welcome content, full About information, and safety tips without signing in. Sign in is required to use SOS, contacts, and your personal profile.',
  },
  {
    q: 'Is my live location shared all the time?',
    a: 'No. Location is only part of the experience when you use features that describe sharing location during an alert. This demo app does not replace real emergency services.',
  },
  {
    q: 'Is this app a replacement for calling the police or helplines?',
    a: 'No. Always use your local emergency numbers (for example 112 or 100 in India) in a real emergency. Abhayantra is an additional awareness and planning tool.',
  },
  {
    q: 'How do I add emergency contacts?',
    a: 'After you sign in, open Contacts from the home screen to add or edit trusted numbers. You can also call them directly from the list where supported.',
  },
  {
    q: 'What does the SOS button do in this demo?',
    a: 'The SOS screen simulates sending an alert and shows status text. Connecting to real SMS, calls, or a backend would be the next step for production.',
  },
  {
    q: 'Is my data stored safely?',
    a: 'This version stores profile and login state locally on your device for demonstration. A real app should use secure servers, encryption, and a clear privacy policy.',
  },
  {
    q: 'How can I change my profile details?',
    a: 'After sign in, go to Profile and use Edit profile to update your information. Changes are saved on this device in the demo.',
  },
]

export default function AboutScreen() {
  const [openIndex, setOpenIndex] = useState(null)

  function toggle(i) {
    setOpenIndex((prev) => (prev === i ? null : i))
  }

  return (
    <section className="flex-1 rounded-3xl bg-gradient-to-b from-slate-900/95 via-slate-950 to-slate-950 border border-white/10 px-4 py-4 flex flex-col gap-3 shadow-inner overflow-hidden">
      <header className="shrink-0">
        <p className="text-[10px] tracking-[0.22em] text-fuchsia-100/75">
          ABOUT
        </p>
        <h1 className="mt-1 text-base font-semibold text-white leading-snug">
          Welcome to Abhayantra
        </h1>
        <p className="mt-2 text-[11px] text-fuchsia-100/80 leading-relaxed">
          Thank you for opening the app. Below you will find who we are, what
          you can do here, and answers to common questions.
        </p>
      </header>

      <div className="flex-1 overflow-y-auto pr-1 space-y-4 min-h-0">
        <div>
          <h2 className="text-[12px] font-semibold text-fuchsia-200 tracking-wide">
            What is Abhayantra?
          </h2>
          <p className="mt-1.5 text-[11px] text-fuchsia-50/90 leading-relaxed">
            <span className="font-semibold text-fuchsia-100">Abhayantra</span>{' '}
            is designed as a women’s safety companion. It brings together a
            clear home experience, practical safety tips, and—after you create an
            account—tools such as SOS, trusted contacts, and a personal safety
            profile. The goal is to help you stay informed, plan ahead, and know
            where to tap when you need help quickly.
          </p>
        </div>

        <div>
          <h2 className="text-[12px] font-semibold text-fuchsia-200 tracking-wide">
            What you can do here
          </h2>
          <ul className="mt-1.5 space-y-1.5 text-[11px] text-fuchsia-50/88 leading-relaxed list-disc pl-4">
            <li>
              Read general safety guidance and build habits that fit your daily
              routine.
            </li>
            <li>
              Learn about the app on this About page before you sign in.
            </li>
            <li>
              After sign in: use SOS (demo), manage emergency contacts, and keep
              your profile updated with medical or contact notes for emergencies.
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-[12px] font-semibold text-fuchsia-200 tracking-wide">
            Before you sign in
          </h2>
          <p className="mt-1.5 text-[11px] text-fuchsia-50/90 leading-relaxed">
            Without an account you still get the welcome experience, this About
            page, and safety tips. Signing in unlocks profile, contacts, and SOS
            so your details can travel with those features in a full product.
          </p>
        </div>

        <div>
          <h2 className="text-[12px] font-semibold text-fuchsia-200 tracking-wide">
            Important notice
          </h2>
          <p className="mt-1.5 text-[11px] text-fuchsia-50/90 leading-relaxed">
            This build is for demonstration. It does not replace police, medical
            services, or official helplines. In any dangerous situation, contact
            local emergency services first.
          </p>
        </div>

        <div>
          <h2 className="text-[12px] font-semibold text-fuchsia-200 tracking-wide mb-2">
            Frequently asked questions
          </h2>
          <div className="space-y-2">
            {faqs.map((item, i) => {
              const open = openIndex === i
              return (
                <div
                  key={i}
                  className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggle(i)}
                    className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left"
                  >
                    <span className="text-[11px] font-semibold text-fuchsia-50 pr-2">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-fuchsia-200/80 transition-transform ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {open && (
                    <p className="px-3 pb-3 text-[10px] text-fuchsia-100/80 leading-relaxed border-t border-white/5 pt-2">
                      {item.a}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
