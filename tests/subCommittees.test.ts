import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SUB_COMMITTEES, findSubCommittee } from '../src/lib/subCommittees.ts'

test('findSubCommittee returns the committee for a known slug', () => {
  assert.equal(findSubCommittee('sports')?.label, 'Sports Affairs Sub-Committee')
})

test('findSubCommittee returns undefined for an unknown or missing slug', () => {
  assert.equal(findSubCommittee('nope'), undefined)
  assert.equal(findSubCommittee(undefined), undefined)
})

test('lists the ten committees, organising first, with unique slugs', () => {
  assert.equal(SUB_COMMITTEES.length, 10)
  assert.equal(SUB_COMMITTEES[0].slug, 'organising')
  assert.equal(new Set(SUB_COMMITTEES.map((c) => c.slug)).size, 10)
})
