// Run with: pnpm test
//
// Adding a check: put the logic in src/lib/ (plain TypeScript, no Vue imports), import it here with
// its .ts extension, and assert both a good input and the bad inputs that must be refused.
// A failed assert stops the script and prints expected vs actual.
import assert from 'node:assert/strict'
import { bmi, fr, isValidLogin, parseNameAge, safeRedirect } from '../rules.ts'

assert.equal(isValidLogin('dr.martin@medilab.fr', 'motdepasse'), true)
assert.equal(isValidLogin('dr.martin', 'motdepasse'), false)
assert.equal(isValidLogin('dr.martin@medilab.fr', 'court'), false)

assert.equal(safeRedirect('/alertes?x=1'), '/alertes?x=1')
for (const bad of ['//evil.com', '/\\evil.com', 'https://evil.com', undefined, ['/a']]) {
  assert.equal(safeRedirect(bad), '/')
}

assert.deepEqual(parseNameAge('Claire Moreau, 61 ans'), { name: 'Claire Moreau', age: 61 })
assert.deepEqual(parseNameAge('Claire Moreau,61'), { name: 'Claire Moreau', age: 61 })
for (const bad of ['Claire Moreau', ', 61', 'Claire, 0', 'Claire, 200', 'Claire, abc']) {
  assert.equal(parseNameAge(bad), null)
}

assert.equal(fr(bmi(68.5, 1.72)), '23,2')
console.log('rules ok')
