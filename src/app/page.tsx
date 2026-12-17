"use client"
import dynamic from 'next/dynamic'
import Menu from '@/components/Menu'
import {useLab} from '@/lib/store'
const Scene=dynamic(()=>import('@/components/Scene'),{ssr:false})
export default function Home(){
 const active=useLab(s=>s.active)
 return <main key={String(active)} className="home">
 <div className={active?'absolute inset-0':'art'}><Scene/></div>
 {active?<button className="relative" onClick={()=>useLab.setState({active:false})}>Back to Menu</button>:<Menu/>}
 </main>
}
