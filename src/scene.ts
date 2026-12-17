import { Application,Container,Graphics } from 'pixi.js'
import { FoodStage } from './food'
import { Customer } from './cast'
import { SauceStage } from './sauce'
import { Gull } from './gull'
import { Lunch } from './lunch'
import { $ } from './views'
export const BOARD=453
export async function createScene(spill:(x:number,y:number)=>void){
 const app=new Application()
 const dpr=Math.max(1.5,Math.min(devicePixelRatio||1.5,2))
 await app.init({width:400,height:800,backgroundAlpha:0,antialias:true,resolution:dpr,preference:'webgl',autoStart:false})
 $('canvas').appendChild(app.canvas)
 const faces=new Container(),foodLayer=new Container()
 const mask=new Graphics().rect(0,22,400,252).fill(0xffffff)
 faces.mask=mask
 faces.position.set(9,59)
 foodLayer.y=BOARD
 app.stage.addChild(mask,faces,foodLayer)
 const customer=new Customer(faces),food=new FoodStage(foodLayer,spill)
 const sauce=new SauceStage(app.stage,kind=>food.stack(kind)),gull=new Gull(app.stage)
 await Promise.all([customer.init(),food.init(),sauce.init(),gull.init()])
 const lunch=new Lunch(app.stage,food,customer)
 let dropped=0,frames=0
 function render(dt:number,mouth:number,fx:(name:string)=>void){
  food.update(dt)
  sauce.update(dt)
  gull.update(dt)
  lunch.update(dt,mouth,fx)
  app.render()
  if(frames++<200 && dt>.026 && ++dropped===65){
    app.renderer.resolution=1.25
    app.renderer.resize(400,800)
  }
 }
 return {food,customer,sauce,gull,lunch,render}
}
