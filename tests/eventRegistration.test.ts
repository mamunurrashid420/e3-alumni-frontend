import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  batchFromProfile,
  batchRequired,
  clampCount,
  formatBatch,
  formatTaka,
  participantTypes,
  registrationTotal,
  teamMemberRows,
} from '../src/lib/eventRegistration.ts'
import { fitWithin, uploadProblem } from '../src/lib/photoUpload.ts'
import type { EventFee } from '../src/types/api.ts'

const member: EventFee = { id: 1, type: 'member', name: 'Member', amount: 500, needs_batch: false }
const guest: EventFee = { id: 2, type: 'guest', name: 'Guest', amount: 333.33, needs_batch: false }
const exStudent: EventFee = { id: 3, type: 'extra', name: 'Ex-student', amount: 800, needs_batch: true }
const teacher: EventFee = { id: 4, type: 'extra', name: 'Teacher', amount: 0, needs_batch: false }

test('people who are not logged in choose from the admin rows only', () => {
  assert.deepEqual(participantTypes([member, guest, exStudent, teacher]), [exStudent, teacher])
})

test('the total is the chosen fee once plus the guests, without drift', () => {
  assert.equal(registrationTotal(exStudent, guest, 0), 800)
  assert.equal(registrationTotal(exStudent, guest, 3), 1799.99)
  assert.equal(registrationTotal(teacher, guest, 1), 333.33)
  assert.equal(registrationTotal(undefined, guest, 0), 0)
})

test('a batch is needed for members and marked types, and never for competitions', () => {
  assert.equal(batchRequired(member, false), true)
  assert.equal(batchRequired(exStudent, false), true)
  assert.equal(batchRequired(teacher, false), false)
  assert.equal(batchRequired(undefined, false), false)
  assert.equal(batchRequired(exStudent, true), false)
})

test('a team has one row per person besides the leader and keeps typed rows', () => {
  const karim = { name: 'Karim', phone: '017', father_name: '', email: '' }
  const salam = { name: 'Salam', phone: '018', father_name: '', email: '' }
  assert.equal(teamMemberRows([], 1).length, 0)
  assert.equal(teamMemberRows([], 0).length, 0)
  assert.deepEqual(teamMemberRows([karim, salam], 2), [karim])
  assert.deepEqual(teamMemberRows([karim, salam], 4).map((m) => m.name), ['Karim', 'Salam', ''])
})

test('photos shrink to fit and never grow', () => {
  assert.deepEqual(fitWithin(4000, 3000, 1600), { width: 1600, height: 1200 })
  assert.deepEqual(fitWithin(3000, 4000, 1600), { width: 1200, height: 1600 })
  assert.deepEqual(fitWithin(800, 600, 1600), { width: 800, height: 600 })
})

test('files over 10 MB or of the wrong kind are refused', () => {
  const pdf = ['application/pdf', 'image/jpeg', 'image/png']
  assert.equal(uploadProblem({ size: 10 * 1024 * 1024, type: 'application/pdf' }, pdf), null)
  assert.match(uploadProblem({ size: 10 * 1024 * 1024 + 1, type: 'application/pdf' }, pdf) ?? '', /10 MB/)
  assert.match(uploadProblem({ size: 1, type: 'text/plain' }, pdf) ?? '', /PDF/)
  assert.match(uploadProblem({ size: 1, type: 'application/pdf' }, ['image/jpeg']) ?? '', /photo/)
})

test('batch comes from SSC year first, then JSC year', () => {
  assert.deepEqual(batchFromProfile({ ssc_year: 2005, jsc_year: 2003 }), { exam: 'SSC', year: 2005 })
  assert.deepEqual(batchFromProfile({ ssc_year: null, jsc_year: 2003 }), { exam: 'JSC', year: 2003 })
  assert.equal(batchFromProfile({ ssc_year: null, jsc_year: null }), null)
  assert.equal(batchFromProfile(undefined), null)
  assert.equal(formatBatch('SSC', 2005), 'SSC 2005')
})

test('taka amounts drop poisha only when whole', () => {
  assert.equal(formatTaka(2500), '৳2,500')
  assert.equal(formatTaka(999.99), '৳999.99')
  assert.equal(formatTaka(0), '৳0')
})

test('a typed count is clamped only when used, so clearing the box never snaps it back', () => {
  assert.equal(clampCount('', 1), 1)
  assert.equal(clampCount('3', 1), 3)
  assert.equal(clampCount('13', 0), 13)
  assert.equal(clampCount('99', 0), 50)
  assert.equal(clampCount('-2', 1), 1)
  assert.equal(clampCount('2.7', 0), 2)
  assert.equal(clampCount('abc', 0), 0)
})
