import test from 'node:test'
import assert from 'node:assert/strict'
import {mix,dose,ph,color} from './reactions.ts'
import {balance} from './ions.ts'
test('neutralization and endpoint',()=>{
 const base=mix(dose('NaOH'),dose('Phenolphthalein'))
 assert.equal(ph(base),13)
 assert.equal(color(base),'#ff319f')
 const result=mix(base,dose('HCl'))
 assert.equal(ph(result),7)
 assert.equal(result.amount.NaCl,2)
 assert.equal(result.amount.H2O,2)
 assert.ok(result.temp>22)
 assert.equal(color(result),color(dose('HCl')))
 assert.equal(ph(dose('HCl')),1)
})
test('balances grouped ions',()=>assert.deepEqual(balance(['CuSO4','NaOH'],['Cu(OH)2','Na2SO4']),[1,2,1,1]))
