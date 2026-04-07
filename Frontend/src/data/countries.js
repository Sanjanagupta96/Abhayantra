import countriesData from 'world-countries'

/** All unique common names, A–Z */
export const ALL_COUNTRIES = [
  ...new Set(countriesData.map((c) => c.name.common).filter(Boolean)),
].sort((a, b) => a.localeCompare(b))

export const DEFAULT_COUNTRY = 'India'

/** Quick picks when search box is empty */
export const RECOMMENDED_COUNTRIES = [
  'India',
  'Bangladesh',
  'Pakistan',
  'Nepal',
  'Sri Lanka',
  'Bhutan',
  'Maldives',
  'Afghanistan',
  'United States',
  'United Kingdom',
  'United Arab Emirates',
  'Canada',
  'Australia',
  'Singapore',
  'Germany',
  'France',
  'Japan',
  'China',
  'Russia',
  'South Africa',
  'Brazil',
  'Mexico',
  'Indonesia',
  'Thailand',
  'Vietnam',
  'South Korea',
  'New Zealand',
].filter((c) => ALL_COUNTRIES.includes(c))

/** @deprecated use ALL_COUNTRIES */
export const COUNTRIES = ALL_COUNTRIES

const MAX_RESULTS = 180

/**
 * @param {string} query
 * @returns {{ section: 'recommended' | 'matches', items: string[], hint: string | null }}
 */
export function searchCountries(query) {
  const q = query.trim().toLowerCase()
  if (!q) {
    return {
      section: 'recommended',
      items: RECOMMENDED_COUNTRIES,
      hint: 'Type a letter or name — list filters for all countries',
    }
  }

  const items = ALL_COUNTRIES.filter((c) => {
    const cl = c.toLowerCase()
    if (q.length === 1) return cl.startsWith(q)
    return cl.includes(q)
  })

  return {
    section: 'matches',
    items: items.slice(0, MAX_RESULTS),
    hint:
      items.length > MAX_RESULTS
        ? `Showing first ${MAX_RESULTS} matches — type more to narrow`
        : items.length === 0
          ? 'No country matches — try another spelling'
          : null,
  }
}

export function isKnownCountry(name) {
  const t = name?.trim()
  if (!t) return false
  return ALL_COUNTRIES.includes(t)
}
