function city(board,selected=-1,latest=-1,festival=false){
 let svg='<svg viewBox="0 0 720 450" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#302855"/><stop offset=".43" stop-color="#b46884"/><stop offset=".66" stop-color="#f9a577"/><stop offset="1" stop-color="#193e5c"/></linearGradient><linearGradient id="bay" x2="0" y2="1"><stop stop-color="#547e92"/><stop offset="1" stop-color="#09273f"/></linearGradient></defs>'
 const path=(d,c,s='none',w=1)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>'
 const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 const group=(x,y,body,cls='')=>'<g transform="translate('+x+' '+y+')"><g class="'+cls+'">'+body+'</g></g>'
 function block(x,y,w,d,h,top,left,right){
  return group(x,y,path('M-'+w+' 0L0 '+d+'V'+(d-h)+'L-'+w+' -'+h+'Z',left)+path('M'+w+' 0L0 '+d+'V'+(d-h)+'L'+w+' -'+h+'Z',right)+path('M-'+w+' -'+h+'l'+w+' -'+d+' '+w+' '+d+' -'+w+' '+d+'Z',top))
 }
 const tree=(x,y,s=1)=>group(x,y,'<g transform="scale('+s+')">'+path('M0 0V-18','none','#4c3744',4)+dot(0,-19,11,'#176866')+dot(-3,-23,9,'#40b589')+dot(-6,-25,5,'#a5df8a')+'</g>')
 function tower(x,y,h,w=19){
  let b=block(x,y,w,w/2,h,'#ffdea2','#bf7972','#493e65')
  for(let j=7;j<h-3;j+=10)for(let i=4;i<w-1;i+=6)b+=dot(i,w/2-i/2-j,1.9,(i+j)%7?'#ffdb85':'#76639b')+dot(-i,w/2-i/2-j,1.8,'#ffe8bb')
  return b+block(x,y-h,w*.55,w*.28,4,'#fff0bb','#e39e72','#74536a')
 }
 svg+='<rect width="720" height="450" fill="url(#sky)"/>'
 for(let i=0;i<66;i++)svg+=dot(i*137%720,i*i*13%107,1,'#ffefda99')
 svg+=dot(560,94,65,'#ffca7744')+dot(560,94,49,'#ffe0a4')
 for(let i=0;i<2;i++){
  let ridge='M0 185'
  for(let j=0;j<=720;j+=20)ridge+='L'+j+' '+(115+i*21+17*Math.sin(j*.026+i)+6*Math.sin(j*.11))
  svg+=path(ridge+'V200H0Z',i?'#49385d':'#774c70')
 }
 for(let i=0;i<53;i++){
  let x=i*14,h=12+i*i*7%54
  svg+=path('M'+x+' 193v-'+h+'h13v'+h,'#302e51')
  for(let j=6;j<h-4;j+=9)svg+=dot(x+4,193-j,1.2,'#ffc786')
 }
 svg+='<rect y="185" width="720" height="265" fill="url(#bay)"/>'
 for(let i=0;i<170;i++)svg+=path('M'+(i*173%720)+' '+(191+i*i*3%258)+'h'+(4+i%28),'none','#9eeaff44',1.6)
 svg+=group(0,351,path('M0 0h32l-7 7H6Z','#ffd582')+path('M14 -3v-23L28 -3Z','#fff2c6'),'ferry')
 for(const p of [0,1,3,2,4,6,5,7,8]){
  const x=360+(p%3-Math.floor(p/3))*111,y=139+(p%3+Math.floor(p/3))*55,k=board[p]
  let b=block(0,0,108,54,16,p===selected?'#f6cc75':k<0?'#668774':k===0?'#51c0bd':'#83b777','#295667','#18354f')
  b+=path('M-96 -16L0 -64 96 -16 0 32Z','none',p===selected?'#fff5be':'#e7edb877',3)
  if(k<0)b+=tree(-47,-12,.68)+tree(44,-20,.8)
  if(k===0){
   for(let i=0;i<4;i++)b+=path('M-42 '+(-22+i*8)+'q12 6 24 0t24 0t24 0','none','#b9ffe5',3)
   b+=tree(-48,-25)+tree(35,-32)+tree(49,-18,.76)+tree(5,13,.68)
  }
  if(k===1){
   for(let j=0;j<3;j++)for(let i=0;i<3;i++)b+=block((i-j)*25,-39+(i+j)*12,23,11,8,'#445da8','#213c70','#162440')+path('M'+((i-j)*25-11)+' '+(-52+(i+j)*12)+'l22 11m0 -11l-22 11','none','#88dcff',1.6)
  }
  if(k===2)b+=block(-12,-13,46,23,25,'#e87b56','#fff2bc','#85435c')+block(15,-24,11,5,48,'#ffe0a2','#d39163','#80455b')+block(23,1,17,8,13,'#ffce69','#97475b','#452e50')+tree(-58,-8)
  if(k===3)for(let i=0;i<4;i++)for(let j=0;j<4;j++)b+=tree((j-i)*20,-44+(j+i)*10,.8+(i+j)%3*.19)+dot((j-i)*20,-62+(j+i)*10,3,'#ffab52')
  if(k===4)b+=tower(-22,-20,63)+tower(17,-16,85)+tree(-47,-4)+tree(33,4)
  if(k===5)b+=tower(-18,-20,76,25)+tower(20,-15,45)+block(-4,0,34,16,15,'#feaa61','#fbe4aa','#ac5962')+tree(-52,-12)+tree(42,-11)+dot(-18,-107,4,'#fff5b7')
  svg+=group(x,y,b,p===latest?'rise':'')
 }
 if(festival)for(let j=0;j<5;j++){
  let sparks=''
  for(let i=0;i<20;i++)sparks+=dot(Math.sin(i*.314)*46,Math.cos(i*.314)*46,3,['#ffdf73','#acffee','#ff89cb'][i%3])
  svg+=group(75+j*143,55+j%2*50,sparks,'fire f'+j)
 }
 return svg+'</svg>'
}
