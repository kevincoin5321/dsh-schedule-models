// China national holiday arrangements 2022–2027 (official schedules, see docs).
// These day lists are intentionally literal. Make-up weekends are NEVER high-peak.
import data from './holidays.json' with { type: 'json' }
export const CALENDAR_DATA = data
export const SUPPORTED_YEARS = [2022,2023,2024,2025,2026,2027]
const OFFSET = 8*3600_000
const dayStart = (iso) => {
  const [y,m,d] = iso.split('-').map(Number)
  return Date.UTC(y,m-1,d) - OFFSET
}
function dateOf(ms) {
  const d = new Date(Math.trunc(ms) + OFFSET)
  const y = d.getUTCFullYear(), m = d.getUTCMonth()+1, d0 = d.getUTCDate()
  const pad = n => String(n).padStart(2,'0')
  return { iso:y+'-'+pad(m)+'-'+pad(d0), year:y, weekday:new Date(Date.UTC(y,m-1,d0)).getUTCDay(), h:d.getUTCHours(), mi:d.getUTCMinutes(), s:d.getUTCSeconds() }
}
function calendarAt(ms) {
  const z = dateOf(ms), data = CALENDAR_DATA[z.year]
  const h = z.h, mi = z.mi, total = h*60+mi
  const known = SUPPORTED_YEARS.includes(z.year)
  const holiday = known && data.closed.includes(z.iso)
  const weekend = z.weekday===0 || z.weekday===6
  const makeUp = known && data.work.includes(z.iso)
  const workday = !holiday && !weekend
  const morning = workday && total>=540 && total<720
  const afternoon = workday && total>=840 && total<1080
  const peak = morning || afternoon
  return { peak, workday, holiday, weekend, makeUp, known, period:morning?'morning':afternoon?'afternoon':null, reason:holiday?'holiday':weekend?(makeUp?'makeup-weekend':'weekend'):peak?'work-hours':'off-hours', label:String(z.year)+' 全国放假安排', calendarNote:known?null:String(z.year)+' 年的全国放假安排尚未载入，工作日只按周一至周五计算。', text:z.iso+' '+String(h).padStart(2,'0')+':'+String(mi).padStart(2,'0')+':'+String(z.s).padStart(2,'0')+' (UTC+08:00)', iso:z.iso, weekday:z.weekday }
}
export function nextBoundary(ms) {
  if (!Number.isFinite(ms)) throw new TypeError('Invalid timestamp')
  const status = calendarAt(ms)
  const origin = dayStart(dateOf(ms).iso)
  // Check in chronological order, strictly in the future by epoch milliseconds.
  // A boundary can be 09/12/14/18 or midnight when a workday begins or ends.
  const events = []
  for (let i=0;i<=14;i++) for (const offset of [0,32400000,43200000,50400000,64800000]) events.push(origin+i*86400000+offset)
  events.sort((a,b)=>a-b)
  for (const boundary of events) {
    if (boundary>ms && calendarAt(boundary).peak!==status.peak) return boundary
  }
  return origin+86400000
}
export const CALENDAR={classify:calendarAt,local(at){const ms=at instanceof Date?at.getTime():at;const z=dateOf(ms);return {text:z.iso,iso:z.iso,year:z.year,weekday:z.weekday,minutes:z.h*60+z.mi}},nextSwitch:nextBoundary}
