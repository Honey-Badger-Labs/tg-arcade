// Coordinates in the Seahorse Valley. Width is measured in the complex plane.
const origin=[-.743643887037151,.13182590420533]
const depths=[100,500,2500,15000,85000,400000]
const palettes=[
 ['090720','2b155d','6834ab','ff678e','ffd5a0','4bddd8','134987','090720'],
 ['030a26','173377','037eab','8affee','fff7d4','ed88d9','542184','030a26'],
 ['180525','741747','fb5143','ffc154','fff7ba','934cfb','361267','180525']
]
function render(n,x,y,z,index){
 const pixels=new Uint8ClampedArray(n*n*4)
 const stops=palettes[index].map(h=>h.match(/../g).map(s=>parseInt(s,16)))
 const table=Array.from({length:1024},(_,k)=>{
  const v=k/1024*(stops.length-1),a=Math.floor(v)
  return stops[a].map((c,i)=>c+(stops[a+1][i]-c)*(v-a))
 })
 const unit=3.4/z/n,limit=Math.round(125+Math.log2(z)*16)
 for(let j=0,p=0;j<n;j++){
  const b=y+(n/2-j)*unit
  for(let i=0;i<n;i++,p+=4){
   const a=x+(i-n/2)*unit
   let u=0,v=0,uu=0,vv=0,t=0
   while(uu+vv<256&&t<limit){
    v=2*u*v+b;u=uu-vv+a;uu=u*u;vv=v*v;t++
   }
   const smooth=t+1-Math.log2(Math.log(uu+vv)*.5)
   const c=t===limit?[6,5,23]:table[Math.floor(1024*(Math.log(smooth+3)*1.62+smooth*.012))%1024]
   pixels[p]=c[0];pixels[p+1]=c[1];pixels[p+2]=c[2];pixels[p+3]=255
  }
 }
 return pixels
}
if(typeof module!=='undefined')module.exports={render,depths,origin}
