import {OrbitControls,Grid} from '@react-three/drei'
import {useThree,useFrame} from '@react-three/fiber'
import {useEffect,useRef} from 'react'
import * as T from 'three'
import {useLab,pour} from '@/lib/store'
import {color} from '@/lib/reactions'
import Vessel from './Vessel'

function Container({index}:{index:number}){
 const {items,selected,drag}=useLab()
 const ref=useRef<T.Group>(null)
 const m=items[index],x=(index-1)*2.1
 useFrame(({raycaster,pointer,camera})=>{
 const g=ref.current
 if(!g)return
 if(index===drag){
 raycaster.setFromCamera(pointer,camera)
 raycaster.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),g.position)
 g.position.y=.65
 }else g.position.set(x,0,0)
 })
 return <>
 <mesh position={[x,-.98,0]} rotation-x={-Math.PI/2}><ringGeometry args={[.88,.91,64]}/><meshBasicMaterial color={selected===index?'#8d54ff':'#72688a'}/></mesh>
 <mesh position={[x,0,0]} onPointerDown={e=>{e.stopPropagation();useLab.setState({selected:index,drag:index})}} onPointerUp={e=>{e.stopPropagation();pour(index)}}>
 <cylinderGeometry args={[.88,.88,2,24]}/><meshBasicMaterial visible={false}/></mesh>
 <group ref={ref} scale={index===1?.58:.64} rotation-z={drag===index?-.25:0}>
 <Vessel shape={index===1?0:2} level={m.ml?.12+.78*m.ml/120:0} color={color(m)}/>
 </group></>
}
export default function Bench(){
 const drag=useLab(s=>s.drag)
 const aspect=useThree(s=>s.size.width/s.size.height)
 const camera=useThree(s=>s.camera)
 useEffect(()=>{
 camera.position.set(0,4,Math.max(8,10/aspect))
 camera.lookAt(0,0,0)
 function end(){useLab.setState({drag:-1})}
 window.addEventListener('pointerup',end)
 window.addEventListener('pointercancel',end)
 return ()=>{window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',end)}
 },[camera,aspect])
 return <>
 <OrbitControls enabled={drag<0} enablePan={false} minDistance={5} maxDistance={20} maxPolarAngle={1.48} minPolarAngle={.45} maxAzimuthAngle={.8} minAzimuthAngle={-.8}/>
 <mesh receiveShadow position={[0,-1.16,0]}><boxGeometry args={[10,.32,5]}/><meshStandardMaterial color="#403c55"/></mesh>
 <Grid args={[10,5]} position={[0,-.995,0]} cellColor="#62597b" sectionColor="#847c99"/>
 {[0,1,2].map(i=><Container key={i} index={i}/>)}
 </>
}
