import {test} from 'node:test'
import assert from 'node:assert/strict'
import {newShift,review,stars,sauces,tops} from '../src/shift.ts'
test('all shifts can be completed and have a fixed tutorial and finale',()=>{
 for(let i=0;i<100;i++){
  const orders=newShift()
  assert.equal(orders.length,6)
  assert.deepEqual(orders[0].wants,['butter','cheese'])
  assert.equal(orders[5].who,'keith')
  assert.ok(!orders[5].wants.some(x=>sauces.includes(x)))
  for(const o of orders) {
   assert.equal(new Set(o.wants).size,o.wants.length)
   assert.ok(o.wants.every(x=>[...tops,...sauces].includes(x)))
   assert.ok(review(o,o.wants,0,8,0).perfect)
  }
 }
})
test('spills cost tips, unwanted sauce breaks accuracy, patience never blocks service',()=>{
 const o=newShift()[0]
 assert.ok(review(o,o.wants,1,0,2).tip>review(o,o.wants,1,2,2).tip)
 assert.equal(review(o,[...o.wants,'mayo'],1,0,2).tip,0)
 assert.equal(review(o,[],0,10,0).missing.length,2)
 assert.equal(review(o,o.wants,0,10,0).paid,350)
 assert.deepEqual([0,1,4,6].map(stars),[0,1,2,3])
})
