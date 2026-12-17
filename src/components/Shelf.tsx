import {reagents} from '@/lib/reactions'
import {add} from '@/lib/store'
export default function Shelf(){
 return <div className="shelf">{reagents.map(name=><button className="outlineBtn" key={name} onClick={()=>add(name)}>{name}</button>)}</div>
}
