export const charge:Record<string,number>={H:1,Na:1,OH:-1,Cl:-1}
export function gcd(a:number,b:number):number{return b?gcd(b,a%b):Math.abs(a)}
export function atoms(formula:string){
 const counts:Record<string,number>={}
 const flat=formula.replace(/\(([A-Za-z0-9]+)\)(\d+)/g,(_,group:string,n:string)=>group.repeat(Number(n)))
 for(const [,s,n] of flat.matchAll(/([A-Z][a-z]?)(\d*)/g)) counts[s]=(counts[s]??0)+Number(n||1)
 return counts
}
// Reduce the atom conservation matrix, leaving the final coefficient free.
export function balance(left:string[],right:string[]){
 const species=[...left,...right].map(atoms)
 const rows=[...new Set(species.flatMap(s=>Object.keys(s)))].map(e=>species.map((s,i)=>(s[e]||0)*(i<left.length?1:-1)))
 const n=species.length-1
 for(let i=0;i<n;i++){
 const j=rows.findIndex((r,k)=>k>=i&&r[i]!==0)
 if(j<0)throw Error('Ambiguous equation')
 const pivot=rows[j]
 rows[j]=rows[i];rows[i]=pivot
 rows.forEach((r,k)=>{if(k!==i)rows[k]=r.map((v,c)=>v*pivot[i]-pivot[c]*r[i])})
 }
 const scale=rows.slice(0,n).reduce((p,r,i)=>Math.abs(p*r[i])/gcd(p,r[i]),1)
 const result=[...rows.slice(0,n).map((r,i)=>-r[n]*scale/r[i]),scale]
 if(result.some(x=>x<=0)||rows.slice(n).some(r=>r[n]))throw Error('Impossible equation')
 return result.map(x=>x/result.reduce(gcd))
}
