const stats=['Water','Power','Jobs']
const plans=[
 ['Wetland',[19,-4,3],'Water returns to the reeds','Naledi spots a kingfisher on a pipe that used to carry sewage.'],
 ['Solar roofs',[-3,19,3],'The ovens stay hot','At the corner bakery, the night shift finishes its first full batch in weeks.'],
 ['Repair yard',[-5,-7,17],'Old machines find new owners','Sipho takes apart a dead fridge. By sunset, the clinic has a working cooler.'],
 ['Food forest',[-10,-2,12],'The first harvest is free','The school cook stops counting portions. Today there is enough for seconds.'],
 ['Flats',[-6,-6,14],'The night bus loses a regular','Naledi moves upstairs from the bakery. Her commute is now fourteen steps.']
]
const followups=[
 ['The birds cross the bay','Naledi draws a second blue line on her map. This week the kingfishers followed it.','The reed beds fill with frogs','The school choir takes its rehearsal outside. The frogs join in.'],
 ['A bakery sells electricity','The ovens cool at noon. The surplus runs the library until closing time.','The night class lights up','Sipho starts teaching electrical repairs after work.'],
 ['The apprentice takes the keys','Sipho hands his youngest apprentice the key to a workshop of her own.','A spare part travels across town','A school fan spins again with a bearing from the old mill.'],
 ['The lunch queue gets shorter','A second orchard opens beside the path to school. Children pick breakfast on the way in.','Seedlings leave the bay','The school cook sends young trees home in empty milk cartons.'],
 ['Neighbours reclaim the courtyard','The moving vans leave. Before dark, someone has painted a hopscotch grid.','A spare room becomes a crèche','Three families pool their shifts so the night workers can sleep.']
]
const links={
 '03':[[8,0,4],'Filtered water feeds the orchard'],
 '12':[[0,8,4],'Sunlight powers the tools'],
 '24':[[0,4,8],'Residents hire the repair crew'],
 '34':[[4,0,7],'Kitchen scraps become compost'],
 '01':[[5,5,0],'Panels shade the reservoir'],
 '04':[[10,0,0],'Households reuse greywater'],
 '14':[[0,10,0],'Tenants share rooftop power'],
 '23':[[3,3,5],'The yard restores irrigation pumps']
}
const weather=[
 ['A new mandate',[0,0,0],'Eight plots surround the market. Aim for 60 in each measure by 2058.'],
 ['Dry winter',[-10,0,0],'The river drops below the old footbridge.'],
 ['Factory closure',[0,0,-9],'The last textile mill closes its gates.'],
 ['A hot December',[-6,-8,0],'Fans run all night. Water tanks empty by noon.'],
 ['Grid repairs',[0,-12,0],'The northern line shuts for repairs.'],
 ['Rent rises',[0,0,-8],'Workers move away from the centre.'],
 ['Two rainless months',[-14,0,0],'The city opens its emergency wells.'],
 ['The final test',[-5,-6,-5],'A heatwave hits during exam week.']
]
function adjacent(a,b){return Math.abs(a%3-b%3)+Math.abs(Math.floor(a/3)-Math.floor(b/3))===1}
function simulate(moves,hard=false){
 const board=Array(9).fill(-1),values=[72,70,34],reports=[]
 board[4]=5
 for(const [p,k] of moves){
  if(board[p]!==-1||!plans[k])throw Error('Invalid build')
  const [,base,headline,body]=plans[k],pairs=[]
  const delta=base.slice(),event=weather[reports.length]
  board.forEach((q,i)=>{
   const pair=links[[q,k].sort().join('')]
   if(adjacent(i,p)&&pair){
    pairs.push(pair[1])
    pair[0].forEach((v,j)=>delta[j]+=v)
   }
  })
  const previous=board.filter(v=>v===k).length
  const f=followups[k]
  const article=previous===0?[headline,body]:previous<=2?f.slice(previous*2-2,previous*2):['Plot '+(p+1)+' joins the network','The new team welcomes visitors from the other '+previous+' sites. Together they draw up a shared maintenance rota.']
  const impact=event[1].map(v=>hard?Math.round(v*1.25):v)
  delta.forEach((v,i)=>{values[i]+=v+impact[i]})
  board[p]=k
  reports.push({p,k,headline:article[0],body:article[1],pairs,delta,impact,values:values.slice()})
 }
 const weakest=Math.min(...values)
 const stars=[30,45,60,70,80].filter(n=>weakest>=n).length
 return {board,values,reports,weakest,stars}
}
if(typeof module!=='undefined')module.exports={simulate,plans,weather,adjacent}
