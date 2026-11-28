import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cameraErrorMessage, createDuplicateFilter } from './qrScanner.js'

test('createDuplicateFilter meldet denselben Wert erst nach der Sperrzeit erneut', () => {
  let time = 0
  const shouldReport = createDuplicateFilter({ windowMs: 2000, now: () => time })

  assert.equal(shouldReport('01010002'), true)
  time = 500
  assert.equal(shouldReport('01010002'), false)
  time = 2600
  assert.equal(shouldReport('01010002'), true)
})

test('createDuplicateFilter lässt einen anderen Wert sofort durch', () => {
  let time = 0
  const shouldReport = createDuplicateFilter({ now: () => time })

  assert.equal(shouldReport('01010002'), true)
  time = 100
  assert.equal(shouldReport('03150042'), true)
  assert.equal(shouldReport('01010002'), true)
})

test('cameraErrorMessage übersetzt bekannte Fehler und hat einen Standardtext', () => {
  assert.match(cameraErrorMessage({ name: 'NotAllowedError' }), /verweigert/)
  assert.match(cameraErrorMessage({ name: 'InsecureContextError' }), /HTTPS/)
  assert.match(cameraErrorMessage(new Error('irgendwas')), /eingegeben/)
  assert.match(cameraErrorMessage(undefined), /eingegeben/)
})
