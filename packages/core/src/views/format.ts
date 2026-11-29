// Tanggal untuk view model: selalu dengan locale dan zona waktu SITE, bukan
// zona waktu server. Server di UTC tetap menampilkan "19 November 2026"
// untuk artikel yang terbit pukul 01.00 WIB tanggal 19.
import type { DateView } from '@framework/template-kit'

export interface DateFormatter {
  /** Tanggal artikel, mis. "17 November 2026". */
  date(value: Date): DateView
  /** Tanggal dan jam, mis. "17 November 2026, 06.10 WIB" (berita perlu jam terbit). */
  dateTime(value: Date): DateView
  /** Jam saja, mis. "09.30 WIB" (pembaruan di hari yang sama). */
  time(value: Date): DateView
  /** Hari ini lengkap dengan nama hari, untuk header; iso berupa YYYY-MM-DD. */
  today(now: Date): DateView
  /** Hari kalender sebuah waktu (sama dengan today), mis. judul kelompok di Indeks berita. */
  day(value: Date): DateView
}

/** Singkatan zona waktu Indonesia yang dikenal pembaca; zona lain memakai nama pendek Intl. */
const ZONE_LABEL: Record<string, string> = {
  'Asia/Jakarta': 'WIB',
  'Asia/Pontianak': 'WIB',
  'Asia/Makassar': 'WITA',
  'Asia/Jayapura': 'WIT',
}

export function createDateFormatter(locale: string, timeZone: string): DateFormatter {
  const long = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone })
  const full = new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone })
  const clock = new Intl.DateTimeFormat(locale, { timeStyle: 'short', timeZone })
  const zoneName = new Intl.DateTimeFormat(locale, { timeZoneName: 'short', timeZone })
  const zone = (value: Date) =>
    ZONE_LABEL[timeZone] ?? zoneName.formatToParts(value).find((p) => p.type === 'timeZoneName')?.value ?? timeZone
  const time = (value: Date) => `${clock.format(value)} ${zone(value)}`
  // en-CA menulis tanggal sebagai YYYY-MM-DD.
  const isoDay = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone })
  return {
    date: (value) => ({ iso: value.toISOString(), label: long.format(value) }),
    dateTime: (value) => ({ iso: value.toISOString(), label: `${long.format(value)}, ${time(value)}` }),
    time: (value) => ({ iso: value.toISOString(), label: time(value) }),
    today: (now) => ({ iso: isoDay.format(now), label: full.format(now) }),
    day: (value) => ({ iso: isoDay.format(value), label: full.format(value) }),
  }
}

/** Tanggal kalender (YYYY-MM-DD) di zona waktu tertentu. */
export function calendarDay(value: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone }).format(value)
}
