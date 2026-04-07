import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown } from 'lucide-react'
import {
  searchCountries,
  DEFAULT_COUNTRY,
  ALL_COUNTRIES,
} from '../data/countries.js'

export default function CountryField({
  value,
  onChange,
  onBlur,
  className = '',
  inputClassName = '',
  hasError = false,
  placeholder = 'Type letter or name to search…',
}) {
  const id = useId()
  const inputWrapRef = useRef(null)
  const rootRef = useRef(null)
  const itemRefs = useRef([])
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState(() => value || '')
  const [highlight, setHighlight] = useState(0)
  const [menuPos, setMenuPos] = useState(null)

  const { section, items, hint } = searchCountries(query)
  const listItems = items

  useLayoutEffect(() => {
    if (!open) return
    function place() {
      const el = inputWrapRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      setMenuPos({
        top: r.bottom + 4,
        left: r.left,
        width: r.width,
      })
    }
    place()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [open, query])

  useEffect(() => {
    itemRefs.current[highlight]?.scrollIntoView({ block: 'nearest' })
  }, [highlight])

  useEffect(() => {
    function onDocMouseDown(e) {
      if (!rootRef.current?.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDocMouseDown)
    return () => document.removeEventListener('mousedown', onDocMouseDown)
  }, [])

  function pick(country) {
    onChange(country)
    setQuery(country)
    setOpen(false)
  }

  function handleInputChange(e) {
    const v = e.target.value
    setHighlight(0)
    setQuery(v)
    setOpen(true)
    const exact = ALL_COUNTRIES.find(
      (c) => c.toLowerCase() === v.trim().toLowerCase(),
    )
    if (exact && v.trim() === exact) {
      onChange(exact)
    }
  }

  function handleInputBlur() {
    window.setTimeout(() => {
      setOpen(false)
      const trimmed = query.trim()
      const exact = ALL_COUNTRIES.find(
        (c) => c.toLowerCase() === trimmed.toLowerCase(),
      )
      if (exact) {
        setQuery(exact)
        onChange(exact)
      } else if (!trimmed) {
        const fallback = value || DEFAULT_COUNTRY
        setQuery(fallback)
        onChange(fallback)
      } else {
        const fallback = value || DEFAULT_COUNTRY
        setQuery(fallback)
        onChange(fallback)
      }
      onBlur?.()
    }, 160)
  }

  function handleKeyDown(e) {
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setOpen(true)
      return
    }
    if (!open) return

    if (e.key === 'Escape') {
      e.preventDefault()
      setOpen(false)
      setQuery(value || '')
      return
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlight((h) => Math.min(h + 1, Math.max(0, listItems.length - 1)))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlight((h) => Math.max(h - 1, 0))
    } else if (e.key === 'Enter' && listItems.length > 0) {
      e.preventDefault()
      const c = listItems[highlight] ?? listItems[0]
      if (c) pick(c)
    }
  }

  const borderClass = hasError
    ? 'border border-red-400/70'
    : 'border border-white/15 focus:border-fuchsia-300/80'

  const dropdown =
    open &&
    menuPos &&
    createPortal(
      <div
        style={{
          position: 'fixed',
          top: menuPos.top,
          left: menuPos.left,
          width: menuPos.width,
          zIndex: 9999,
        }}
        className="max-h-[min(240px,42vh)] overflow-y-auto rounded-xl border border-white/15 bg-slate-950/98 py-1 shadow-2xl backdrop-blur-sm"
        role="listbox"
      >
        {section === 'recommended' && (
          <p className="px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-fuchsia-300/90">
            Recommended
          </p>
        )}
        {section === 'matches' && listItems.length > 0 && (
          <p className="px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-fuchsia-300/90">
            {query.trim().length === 1
              ? `Starts with “${query.trim().toUpperCase()}”`
              : 'Matches'}
          </p>
        )}
        {listItems.length === 0 && (
          <p className="px-3 py-3 text-[11px] text-fuchsia-100/70">
            No matches — try another letter or spelling
          </p>
        )}
        <ul className="pb-1">
          {listItems.map((c, i) => (
            <li key={c} role="option" aria-selected={value === c}>
              <button
                ref={(el) => {
                  itemRefs.current[i] = el
                }}
                type="button"
                className={`flex w-full px-3 py-2 text-left text-[11px] transition ${
                  i === highlight
                    ? 'bg-fuchsia-500/25 text-white'
                    : 'text-fuchsia-50 hover:bg-white/10'
                }`}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setHighlight(i)}
                onClick={() => pick(c)}
              >
                {c}
              </button>
            </li>
          ))}
        </ul>
        {hint && listItems.length > 0 && (
          <p className="border-t border-white/10 px-3 py-2 text-[9px] leading-snug text-fuchsia-100/55">
            {hint}
          </p>
        )}
      </div>,
      document.body,
    )

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        Country
      </label>
      <div ref={inputWrapRef} className="relative">
        <input
          id={id}
          type="text"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          value={query}
          onChange={handleInputChange}
          onFocus={() => {
            setOpen(true)
            setHighlight(0)
          }}
          onBlur={handleInputBlur}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`w-full rounded-xl bg-slate-950/90 px-3 py-2 pr-9 text-[12px] text-fuchsia-50 placeholder:text-fuchsia-100/40 outline-none focus:ring-2 focus:ring-fuchsia-400/70 ${borderClass} ${inputClassName}`}
        />
        <ChevronDown
          className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-fuchsia-200/60"
          aria-hidden
        />
      </div>
      {dropdown}
    </div>
  )
}
