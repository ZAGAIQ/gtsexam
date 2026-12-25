function shuffle(a){
 const b=a.slice()
 for(let i=b.length-1;i>0;--i){
  const j=Math.floor(Math.random()*(i+1))
  ;[b[i],b[j]]=[b[j],b[i]]
 }
 return b
}
const day=86400000
function schedule(events){
 const map={}
 for(const [time,id,grade,err,seed] of events){
  const prev=map[id]
  // Repeating an already answered question immediately cannot advance its interval.
  const level=grade<2?0:!prev?.level?1:time<prev.due?prev.level:Math.min(6,prev.level+1)
  const due=level?(prev?.level&&time<prev.due?prev.due:time+[0,1,3,7,14,30,60][level]*day):time+(grade?30:5)*60000
  map[id]={time,grade,level,due,err,seed}
 }
 return map
}
function select(pool,h,count,now=Date.now()){
 const rank=i=>!h[i.id]?2:h[i.id].due<=now?(h[i.id].grade<2?0:1):3
 const candidates=shuffle(pool).sort((a,b)=>rank(a)-rank(b)||(h[a.id]?.due||0)-(h[b.id]?.due||0))
 const chosen=[]
 while(chosen.length<count && candidates.length){
  const firstRank=rank(candidates[0])
  const samePriority=x=>rank(x)===firstRank
  const last=chosen.at(-1)
  let j=candidates.findIndex(x=>samePriority(x)&&x.t.u!==last?.t.u&&!chosen.some(i=>i.t===x.t))
  if(j<0)j=candidates.findIndex(x=>samePriority(x)&&!chosen.some(i=>i.t===x.t))
  if(j<0)j=candidates.findIndex(x=>samePriority(x)&&x.t!==last?.t)
  chosen.push(candidates.splice(Math.max(0,j),1)[0])
 }
 return chosen
}
