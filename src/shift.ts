export const cast = ['gaz','pam','tyler','sharon','nigel','keith'] as const
export type Who = typeof cast[number]
export const names: Record<Who,string> = {gaz:'Big Gaz',pam:'Pam',tyler:'Tyler',sharon:'Sharon',nigel:'Nigel',keith:'Keith'}
export const tops = ['butter','cheese','beans','bacon','chicken','onion','chilli','tuna']
export const sauces = ['ketchup','mayo','hot']
export const label = (s:string) => s==='hot'?'Hot sauce':s[0].toUpperCase()+s.slice(1)
export interface Order { who: Who; wants: string[]; seconds: number }
export const money = (pence:number) => '£'+(pence/100).toFixed(2)
export function newShift(random = Math.random):Order[] {
  const pick = (...v:string[])=>v[Math.floor(random()*v.length)]
  return [
    {who:'gaz',wants:['butter','cheese'],seconds:45},
    {who:'pam',wants:['beans',pick('cheese','butter','onion'),'ketchup'],seconds:39},
    {who:'tyler',wants:['chicken',pick('tuna','bacon'),pick('mayo','hot')],seconds:35},
    {who:'sharon',wants:[pick('chilli','beans'),'cheese',pick('onion','bacon'),pick('ketchup','mayo')],seconds:33},
    {who:'nigel',wants:[pick('tuna','chicken'),'butter',pick('onion','chilli'),pick('hot','mayo')],seconds:30},
    {who:'keith',wants:['tuna','bacon','chicken',pick('cheese','beans','chilli')],seconds:28}
  ]
}
export function review(order:Order, items:string[], patience:number, spills:number, aimed:number) {
  const missing = order.wants.filter(k=>!items.includes(k))
  const extras = items.filter(k=>!order.wants.includes(k))
  const errors = missing.length+extras.length
  const base = Math.max(0,350-90*errors)
  const tip = errors?0:Math.max(0,Math.round(140*patience)+Math.min(60,aimed*20)+50-15*spills)
  return {missing,extras,perfect:errors===0,tip,paid:base+tip}
}
export function stars(perfect:number){return perfect===6?3:perfect>=4?2:perfect>=1?1:0}
