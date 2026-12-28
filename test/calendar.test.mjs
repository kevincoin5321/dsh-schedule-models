import test from 'node:test'
import assert from 'node:assert/strict'
import { CALENDAR } from '../lib/calendar.js'

const at = (text) => new Date(text).getTime()

test('Beijing workday boundaries are half-open', () => {
  assert.equal(CALENDAR.classify(at('2026-03-02T08:59:59+08:00')).peak, false)
  assert.equal(CALENDAR.classify(at('2026-03-02T09:00:00+08:00')).peak, true)
  assert.equal(CALENDAR.classify(at('2026-03-02T11:59:59+08:00')).peak, true)
  assert.equal(CALENDAR.classify(at('2026-03-02T12:00:00+08:00')).peak, false)
  assert.equal(CALENDAR.classify(at('2026-03-02T13:59:59+08:00')).peak, false)
  assert.equal(CALENDAR.classify(at('2026-03-02T14:00:00+08:00')).peak, true)
  assert.equal(CALENDAR.classify(at('2026-03-02T17:59:59+08:00')).peak, true)
  assert.equal(CALENDAR.classify(at('2026-03-02T18:00:00+08:00')).peak, false)
})

test('official holidays are idle all day', () => {
  for (const day of ['2026-01-01', '2026-02-16', '2026-04-06', '2026-05-01', '2026-06-19', '2026-09-25', '2026-10-01']) {
    const status = CALENDAR.classify(at(`${day}T10:00:00+08:00`))
    assert.equal(status.holiday, true, day)
    assert.equal(status.peak, false, day)
  }
})

test('2027 official notice includes Spring Festival bridge days and make-up weekends', () => {
  for (const day of ['2027-01-01', '2027-02-08', '2027-02-13', '2027-04-05', '2027-05-04', '2027-06-09', '2027-09-15', '2027-10-07']) {
    const status = CALENDAR.classify(at(`${day}T10:00:00+08:00`))
    assert.equal(status.known, true, day)
    assert.equal(status.holiday, true, day)
    assert.equal(status.peak, false, day)
  }
  for (const day of ['2027-01-31', '2027-02-14', '2027-05-08', '2027-09-26', '2027-10-09']) {
    const status = CALENDAR.classify(at(`${day}T10:00:00+08:00`))
    assert.equal(status.makeUp, true, day)
    assert.equal(status.peak, false, day)
  }
})

test('weekends are idle, including official make-up work weekends', () => {
  for (const day of ['2026-01-04', '2026-02-14', '2026-02-28', '2026-05-09', '2026-09-20', '2026-10-10']) {
    const status = CALENDAR.classify(at(`${day}T10:00:00+08:00`))
    assert.equal(status.weekend, true, day)
    assert.equal(status.makeUp, true, day)
    assert.equal(status.peak, false, day)
  }
  assert.equal(CALENDAR.classify(at('2026-03-07T10:00:00+08:00')).peak, false)
})

test('years after 2027 fall back to weekdays and disclose the limitation', () => {
  const status = CALENDAR.classify(at('2028-03-01T10:00:00+08:00'))
  assert.equal(status.known, false)
  assert.equal(status.peak, true)
  assert.match(status.calendarNote, /尚未载入/)
})

test('nextSwitch returns the next Beijing boundary', () => {
  assert.equal(CALENDAR.nextSwitch(at('2026-03-02T08:59:59+08:00')), at('2026-03-02T09:00:00+08:00'))
  assert.equal(CALENDAR.nextSwitch(at('2026-03-02T11:59:59+08:00')), at('2026-03-02T12:00:00+08:00'))
  assert.equal(CALENDAR.nextSwitch(at('2026-03-02T12:00:00+08:00')), at('2026-03-02T14:00:00+08:00'))
  assert.equal(CALENDAR.nextSwitch(at('2026-03-02T17:59:59+08:00')), at('2026-03-02T18:00:00+08:00'))
  assert.equal(CALENDAR.nextSwitch(at('2026-03-02T18:00:00+08:00')), at('2026-03-03T09:00:00+08:00'))
})
