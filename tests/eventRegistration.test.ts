import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  batchFromProfile,
  clampCount,
  feeTotal,
  formatBatch,
  formatTaka,
  initialCounts,
  visibleFees,
} from '../src/lib/eventRegistration.ts'
import type { EventFee } from '../src/types/api.ts'

const fees: EventFee[] = [
  { id: 1, type: 'member', name: 'Member', amount: 500 },
  { id: 2, type: 'guest', name: 'Guest', amount: 1000 },
  { id: 3, type: 'extra', name: 'Ex-student', amount: 800 },
  { id: 4, type: 'extra', name: 'Child (under 3)', amount: 0 },
]

test('a member pays their own fee once plus the people they bring', () => {
  assert.equal(feeTotal(fees, { 1: 9, 2: 2, 4: 1 }, true), 2500)
  assert.deepEqual(initialCounts(fees, true), { 1: 1, 2: 0, 3: 0, 4: 0 })
})

test('a non-member counts themselves as a guest and cannot use the member row', () => {
  assert.equal(feeTotal(fees, { 2: 3, 3: 1 }, false), 3800)
  assert.equal(feeTotal(fees, { 1: 1, 2: 1 }, false), 1000)
  assert.deepEqual(initialCounts(fees, false), { 2: 1, 3: 0, 4: 0 })
  assert.deepEqual(visibleFees(fees, false).map((f) => f.type), ['guest', 'extra', 'extra'])
  assert.equal(visibleFees(fees, true).length, 4)
})

test('decimal amounts add up without drift', () => {
  const decimal: EventFee[] = [
    { id: 1, type: 'member', name: 'Member', amount: 500 },
    { id: 2, type: 'guest', name: 'Guest', amount: 333.33 },
  ]
  assert.equal(feeTotal(decimal, { 2: 3 }, false), 999.99)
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
