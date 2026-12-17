import {Canvas,useFrame} from '@react-three/fiber'
import {Sparkles} from '@react-three/drei'
import {useRef} from 'react'
import * as T from 'three'
import {useLab} from '@/lib/store'
import Bench from './Bench'
import Vessel from './Vessel'

function Exhibit(){
 const model=useLab(s=>s.model)
 const g=useRef<T.Group>(null)
 useFrame(({clock})=>{
 const t=matchMedia('(prefers-reduced-motion: reduce)').matches?0:clock.elapsedTime
 if(g.current){g.current.rotation.z=-.29+.055*Math.sin(t*.55);g.current.position.y=.13*Math.sin(t*.85);g.current.rotation.y=.35*Math.sin(t*.45)}
 })
 return <>
 <group ref={g}><Vessel key={model} shape={model} color={['#792aff','#00bfff','#fc418d'][model]} level={.46} show/></group>
 <Sparkles count={800} scale={[10,9,6]} size={2} speed={.22} color="#cebaff"/>
 {[[-2.25,1,.24],[2.15,-.9,.35],[1.8,1.82,.13],[-1.95,-1.84,.1],[-1.42,2,.075],[2.6,-.4,.065]].map(([x,y,r])=><mesh key={x} position={[x,y,0]}><sphereGeometry args={[r,48,32]}/><meshPhongMaterial transparent opacity={.55} color="#5826ae" specular="white" shininess={30}/></mesh>)}
 {[.42,.49,-.65].map(a=><mesh key={a} rotation={[1.28,0,a,'ZXY']}><torusGeometry args={[3.65,.003,5,180]}/><meshBasicMaterial transparent opacity={.27} color="#cbb6ff"/></mesh>)}
 </>
}
export default function Scene(){
 const {high,active}=useLab()
 return <Canvas shadows={active&&high} dpr={high?[1,1.6]:1} camera={{position:[0,1,8],fov:43}} gl={{antialias:true}}>
 <ambientLight intensity={.5}/><directionalLight castShadow={active&&high} position={[-4,6,5]} intensity={2}/><directionalLight position={[3,1,-2]} color="#bfaaff" intensity={4}/>
 {active?<Bench/>:<Exhibit/>}
 </Canvas>
}
