import {create} from 'zustand'
import {empty,dose,mix,type Mixture} from './reactions'
export const names=['Beaker A','Flask B','Beaker C']
function clean(){return {selected:0,items:names.map(empty),drag:-1,heat:false,hint:'Select a vessel and add a reagent. Drag between vessels to pour.'}}
export const useLab=create(()=>({...clean(),active:false,high:true,sound:true,model:0}))
let audio:AudioContext|undefined
export function ping(){
 if(!useLab.getState().sound || !window.AudioContext)return
 audio??=new AudioContext()
 const tone=audio.createOscillator(), gain=audio.createGain()
 tone.connect(gain).connect(audio.destination)
 gain.gain.value=.06
 gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.18)
 tone.start()
 tone.stop(audio.currentTime+.2)
}
export function reset(){useLab.setState(clean())}
export function startExperiment(){
 const state=clean()
 state.items[0]=mix(dose('NaOH'),dose('Phenolphthalein'))
 state.items[1]=dose('HCl')
 state.hint='Pour Flask B into Beaker A. Watch the pink indicator at pH 7.'
 useLab.setState({...state,active:true})
 ping()
}
function transfer(m:Mixture,to:number,from=-1){
 const items=[...useLab.getState().items]
 if(m.ml+items[to].ml>120){useLab.setState({hint:'Capacity is 120 mL. Choose another vessel.',drag:-1});return}
 items[to]=mix(items[to],m)
 if(from>=0)items[from]=empty()
 useLab.setState({items,selected:to,drag:-1,hint:'Drag the background to orbit. Scroll to zoom.'})
 ping()
}
export function add(name:string){transfer(dose(name),useLab.getState().selected)}
export function pour(to:number,from=useLab.getState().drag){
 if(from>=0&&from!==to)transfer(useLab.getState().items[from],to,from)
 else useLab.setState({selected:to,drag:-1})
}
