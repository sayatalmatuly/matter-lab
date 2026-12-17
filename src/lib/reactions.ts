import {balance} from './ions.ts'
export const reagents=['NaOH','Phenolphthalein','HCl','H2O']
export type Rule={products:string[],heat:number,solid?:string,gas?:string}
type Result=Rule & {equation:string}
export type Mixture={amount:Record<string,number>,ml:number,temp:number,last?:Result}
export function empty():Mixture{return {amount:{},ml:0,temp:22}}
export function dose(name:string):Mixture{
 const trace=name==='Phenolphthalein'
 return {...empty(),amount:{[name]:trace?.01:name==='H2O'?1110:2},ml:trace?0:20}
}
export function ph({amount,ml}:Mixture){
 const excess=((amount.HCl||0)-(amount.NaOH||0))/(ml||1)
 return excess===0?7:excess>0?-Math.log10(excess):14+Math.log10(-excess)
}
export function color(m:Mixture){
 return m.amount.Phenolphthalein&&ph(m)>8.2?'#ff319f':'#88d4ff'
}
function rule(a:string,b:string):Rule|undefined{
 if(a==='HCl'&&b==='NaOH')return {products:['NaCl','H2O'],heat:57}
}
export function mix(first:Mixture,second:Mixture):Mixture{
 const amount={...first.amount},ml=first.ml+second.ml
 for(const [key,value] of Object.entries(second.amount))amount[key]=(amount[key]||0)+value
 let temp=ml?(first.ml*first.temp+second.ml*second.temp)/ml:22
 let last=first.last??second.last
 for(const a of Object.keys(amount))for(const b of Object.keys(amount)){
 if(a===b||!amount[a]||!amount[b])continue
 const reaction=rule(a,b)
 if(!reaction)continue
 const {products,heat,gas}=reaction
 const coefficients=balance([a,b],products)
 const extent=Math.min(amount[a]/coefficients[0],amount[b]/coefficients[1])
 const terms=[a,b,...products].map((s,i)=>{
 if(s!==gas)amount[s]=(amount[s]||0)+(i<2?-1:1)*extent*coefficients[i]
 if(Math.abs(amount[s])<1e-9)delete amount[s]
 return (coefficients[i]===1?'':coefficients[i])+s
 })
 temp+=heat*extent/(4.18*ml)
 last={...reaction,equation:terms.slice(0,2).join(' + ')+' → '+terms.slice(2).join(' + ')}
 }
 return {amount,temp,ml,last}
}
