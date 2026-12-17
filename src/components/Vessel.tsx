import * as T from 'three'
import {useFrame} from '@react-three/fiber'
import {useMemo,useRef} from 'react'

const profiles=[
 [[0,-1.7],[1.23,-1.7],[1.33,-1.68],[1.4,-1.6],[1.41,-1.5],[1.38,-1.38],[.51,.48],[.44,.66],[.41,.82],[.41,1.7]],
 [[0,-1.7],...Array.from({length:29},(_,i)=>[1.32*Math.sin(i*.101),-.38-1.32*Math.cos(i*.101)]),[.4,1],[.4,1.7]],
 [[0,-1.55],[1.16,-1.55],[1.25,-1.51],[1.28,-1.4],[1.28,1.45]]
]
const vertexShader=`
varying vec3 n,v,p;
void main(){
 n=normalMatrix*normal;
 vec4 pos=modelViewMatrix*vec4(position,1.);
 v=-pos.xyz;p=position;
 gl_Position=projectionMatrix*pos;
}`
const fragmentShader=`
varying vec3 n,v,p;
uniform vec3 tint;
uniform float fill,tilt,hero;
float band(float x,float center,float width){return 1.-smoothstep(width*.75,width,abs(x-center));}
void main(){
 vec3 N=normalize(n),V=normalize(v);
 float fres=pow(1.-abs(dot(N,V)),2.);
 vec3 r=reflect(-V,N);
 float x=r.x;
 float light=band(x,-.86,.115)*.68+band(x,-.68,.023)+band(x,.83,.06)+band(x,.97,.018);
 light*=.15+.85*smoothstep(-.85,.5,r.y+.4*sin(4.*p.y));
 light+=band(r.y,.72,.09)*.6+band(r.y,-.86,.04)*.45;
 float h=p.y*cos(tilt)+p.x*sin(tilt)-fill;
 float wet=step(h,0.);
 float edge=band(h,0.,.022);
 vec3 col=vec3(.22,.19,.36)+vec3(.55,.7,1.)*fres;
 float alpha=.13+.76*fres+.5*light;
 if(wet>.5){
 col=tint*(.37+fres*2.+.5*sin(p.x*3.+1.)+.8*exp(h*4.)) + vec3(.1,.015,.3)*hero;
 col+=tint*2.*band(p.y,-1.53,.17)+.38*fres;
 alpha=.89;
 }else if(!gl_FrontFacing && h<.32 && hero>.5){col=tint*1.6;alpha=.75;}
 float tick=band(mod(p.y+.08,.16),.08,.007)*step(abs(p.x-.08),.09+.1*step(.31,mod(p.y+.08,.48)));
 if(p.z<0. || p.y>.4 || p.y< -1.36)tick=0.;
 col+=vec3(.87,.93,1.)*(light+edge*.8+tick*.9)+fres*.35;
 gl_FragColor=vec4(col,min(1.,alpha+edge+tick));
 #include <colorspace_fragment>
}`
export default function Vessel({shape,level,color,show=false}:{shape:number,level:number,color:string,show?:boolean}){
 const profile=profiles[shape], [radius,height]=profile[profile.length-1]
 const points=useMemo(()=>profile.map(([x,y])=>new T.Vector2(x,y)),[profile])
 const material=useRef<T.ShaderMaterial>(null)
 const initial=useMemo(()=>({tint:{value:new T.Color()},fill:{value:-2},tilt:{value:0},hero:{value:Number(show)}}),[show])
 const target=useMemo(()=>new T.Color(color),[color])
 useFrame(({clock},dt)=>{
 if(!material.current)return
 const uniforms=material.current.uniforms as typeof initial
 uniforms.tint.value.lerp(target,Math.min(1,dt*6))
 uniforms.fill.value=T.MathUtils.damp(uniforms.fill.value,level?level*3.2-1.65:-2,6,dt)
 uniforms.tilt.value=show?-.29+.055*Math.sin((matchMedia('(prefers-reduced-motion: reduce)').matches?0:clock.elapsedTime)*.55):0
 })
 return <group>
 <mesh castShadow><latheGeometry args={[points,96]}/><shaderMaterial transparent depthWrite={false} side={T.DoubleSide} ref={material} uniforms={initial} vertexShader={vertexShader} fragmentShader={fragmentShader}/></mesh>
 {[height,height-.08].map((y,i)=><mesh key={y} position={[0,y,0]} rotation-x={Math.PI/2}><torusGeometry args={[radius+.016,i?.014:.067,24,96]}/><meshPhongMaterial color="#9e93cd" shininess={70} specular="white" transparent opacity={.74}/></mesh>)}
 {show&&<SparklesInside/>}
 </group>
}
import {Sparkles as Dots} from '@react-three/drei'
function SparklesInside(){return <Dots count={115} position={[0,-.91,.47]} scale={[1.36,1.1,.6]} size={4} color="white"/>}
