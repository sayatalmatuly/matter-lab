import {ArrowLeft,RotateCcw} from 'lucide-react'
import {useLab,names,reset,pour} from '@/lib/store'
import {ph} from '@/lib/reactions'
import Shelf from './Shelf'
export default function Panel(){
 const {selected,items,hint}=useLab()
 const m=items[selected]
 return <div className="hud">
 <nav className="flex justify-between items-center"><button onClick={()=>useLab.setState({active:false})}><ArrowLeft/>Back to Menu</button><p>{hint}</p><button onClick={reset}><RotateCcw/>Reset</button></nav>
 <aside className="panel">
 <div className="flex gap-1 mb-3">{names.map((name,i)=><button key={name} aria-pressed={selected===i} onClick={()=>useLab.setState({selected:i})}>{name}</button>)}</div>
 <section className="flex justify-between"><span>{m.ml} mL</span><span>pH {m.ml?ph(m).toFixed(2):'—'}</span><span>{m.temp.toFixed(1)} °C</span></section>
 <section><small>Contents · mmol</small>{Object.keys(m.amount).length?Object.entries(m.amount).map(([k,v])=><div className="flex justify-between" key={k}>{k}<span>{+v.toFixed(3)}</span></div>):<p>Empty vessel</p>}</section>
 <section aria-live="polite"><small>Last reaction</small><div>{m.last?.equation??'No reaction yet'}</div></section>
 {Object.keys(m.amount).length>0&&<div className="flex gap-2">{names.map((n,i)=>i!==selected&&<button className="outlineBtn" key={n} onClick={()=>pour(i,selected)}>Pour into {n.at(-1)}</button>)}</div>}
 </aside>
 <div><p className="text-center text-xs mb-2 md:hidden">{hint}</p><Shelf/></div>
 </div>
}
