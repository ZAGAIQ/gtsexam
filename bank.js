const keys=lessons.map(t=>[t.key,t.brief+'<br><br>'+t.example])
const bank=lessons.flatMap(t=>[
 {id:t.n*10,t,mode:0,prompt:t.title,outside:t.extra},
 ...t.tests.map(([prompt,options,why],i)=>({id:t.n*10+i+1,t,mode:i+1,prompt,options,why,outside:t.extra}))
])
