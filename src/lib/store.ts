import {create} from 'zustand'
export const useLab=create(()=>({active:false,high:true,sound:true,model:0}))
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
