import { test } from 'node:test'
import assert from 'node:assert/strict'
import { START, clampPlacement, findWindow } from '../src/lib/photoCard.ts'

/** Solid picture with the given see-through rectangles [x, y, width, height]. */
function picture(width: number, height: number, holes: number[][]): Uint8ClampedArray {
  const data = new Uint8ClampedArray(width * height * 4).fill(255)
  for (const [x, y, w, h] of holes) {
    for (let row = y; row < y + h; row++) for (let col = x; col < x + w; col++) data[(row * width + col) * 4 + 3] = 0
  }
  return data
}

test('a design without a see-through part has no window', () => {
  assert.equal(findWindow(picture(100, 80, []), 100, 80), null)
  assert.equal(findWindow(picture(100, 80, [[10, 10, 5, 5]]), 100, 80), null)
})

test('the window is found, and wins over a larger empty margin', () => {
  assert.deepEqual(findWindow(picture(100, 80, [[30, 20, 40, 30]]), 100, 80), { x: 30, y: 20, width: 40, height: 30 })
  assert.deepEqual(findWindow(picture(100, 80, [[0, 0, 100, 15], [30, 40, 20, 20]]), 100, 80), { x: 30, y: 40, width: 20, height: 20 })
})

test('a window that reaches the edge still counts when it is the only one', () => {
  assert.deepEqual(findWindow(picture(100, 80, [[60, 40, 40, 40]]), 100, 80), { x: 60, y: 40, width: 40, height: 40 })
})

test('a photo behind a window always keeps covering it', () => {
  const window = { x: 10, y: 10, width: 100, height: 100 }
  const card = { width: 500, height: 500 }
  const wide = { width: 400, height: 200 }
  assert.deepEqual(clampPlacement({ ...START, dx: 999, dy: 999 }, wide, card, window), { ...START, dx: 50, dy: 0 })
  assert.equal(clampPlacement({ ...START, zoom: 0.2 }, wide, card, window).zoom, 1)
  assert.equal(clampPlacement({ ...START, zoom: 2, dy: -80 }, wide, card, window).dy, -50)
})

test('a photo on top of the design may move anywhere on the card', () => {
  const moved = clampPlacement({ ...START, zoom: 0.5, dx: -400, dy: 100 }, { width: 10, height: 10 }, { width: 600, height: 800 }, null)
  assert.deepEqual(moved, { ...START, zoom: 0.5, dx: -300, dy: 100 })
})
