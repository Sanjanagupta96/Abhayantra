const STORAGE_KEY = 'abhayantraEmergencyContacts'

export const DEFAULT_EMERGENCY_CONTACTS = [
  { name: 'Mother', relation: 'Parent', phone: '+919000000001', badge: 'Family' },
  { name: 'Father', relation: 'Parent', phone: '+919000000002', badge: 'Family' },
  { name: 'Best Friend', relation: 'Friend', phone: '+919000000003', badge: 'Friend' },
  { name: 'Women Helpline', relation: 'Helpline', phone: '1091', badge: 'Govt' },
  { name: 'Emergency Response', relation: 'Police / Ambulance', phone: '112', badge: 'Govt' },
]

function safeParse(raw, fallback) {
  try {
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function getEmergencyContacts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? safeParse(raw, null) : null
    if (Array.isArray(parsed) && parsed.length > 0) return parsed
    return DEFAULT_EMERGENCY_CONTACTS
  } catch {
    return DEFAULT_EMERGENCY_CONTACTS
  }
}

export function saveEmergencyContacts(contacts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts))
}

export function normalizePhone(phone) {
  return (phone || '').replace(/[^\d+]/g, '').trim()
}

export function getEmergencyShareText(locationText, contacts) {
  const list = contacts.map((c) => `${c.name}: ${c.phone}`).join(', ')
  return `SOS Alert from Abhayantra.\nLocation: ${locationText}\nEmergency contacts: ${list}`
}

export async function getCurrentLocationText() {
  if (!navigator.geolocation) return 'Location unavailable (geolocation not supported)'
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        resolve(`https://maps.google.com/?q=${latitude},${longitude}`)
      },
      () => resolve('Location unavailable (permission denied or timeout)'),
      { enableHighAccuracy: true, timeout: 10000 },
    )
  })
}
