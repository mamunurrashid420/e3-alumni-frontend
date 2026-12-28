import assert from 'node:assert/strict'
import { test } from 'node:test'
import { clearPaper } from '../src/lib/signatureImage.ts'

const pixels = (...rgb: [number, number, number][]) => new Uint8ClampedArray(rgb.flatMap(([r, g, b]) => [r, g, b, 255]))
const alphas = (data: Uint8ClampedArray) => Array.from(data).filter((_, i) => i % 4 === 3)

test('white paper becomes transparent and black ink stays solid', () => {
  const data = pixels([255, 255, 255], [255, 255, 255], [250, 250, 250], [0, 0, 0])
  clearPaper(data)
  assert.deepEqual(alphas(data), [0, 0, 0, 255])
  assert.deepEqual(Array.from(data.slice(12)), [0, 0, 0, 255])
})

test('grey or cream paper from a phone photo becomes transparent too', () => {
  const data = pixels([214, 208, 190], [214, 208, 190], [208, 203, 186], [230, 226, 210], [20, 20, 60])
  clearPaper(data)
  assert.deepEqual(alphas(data).slice(0, 4), [0, 0, 0, 0])
  assert.ok(alphas(data)[4] > 220)
})

test('blue ink keeps its colour', () => {
  const data = pixels([255, 255, 255], [255, 255, 255], [255, 255, 255], [30, 40, 200])
  clearPaper(data)
  const [r, g, b, a] = data.slice(12)
  assert.ok(a > 200)
  assert.ok(b > r + 100 && b > g + 100)
})

test('a picture with a dark background is left alone', () => {
  const data = pixels([30, 30, 30], [30, 30, 30], [30, 30, 30], [255, 255, 255])
  const before = Array.from(data)
  clearPaper(data)
  assert.deepEqual(Array.from(data), before)
})
