const $=s=>document.querySelector(s), app=$('#app');
const glyphs={
 arrow:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4m6-6-6 6 6 6',chev:'m9 6 6 6-6 6',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',check:'m5 12 4 4L19 6',
 waves:'M2 7q3-3 7 0t7 0 6 0M2 12q3-3 7 0t7 0 6 0M2 17q3-3 7 0t7 0 6 0',
 channel:'M2 5h3l4 14h6l4-14h3M8 11q2-2 4 0t4 0',curve:'M3 3v18h18M6 7c10 0 4 9 15 9M6 11l14 9',
 dam:'M3 19h18M4 5h16M6 5 4 19m14-14 2 14M9 5 8 19m7-14 1 14M5 10h14',
 pipe:'M4 18V9a8 8 0 0 1 16 0v12h-4V9a4 4 0 0 0-8 0v9Z',
 drop:'M12 2C10 6 4 11 5 15a7 7 0 0 0 14 0C20 11 14 6 12 2ZM9 15q0 2 3 3',
 moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1 1m14 14 1 1M4 20l1-1M19 5l1-1',
 repeat:'M3 11a9 9 0 1 1 3 8M3 4v7h7M12 7v5l3 2',
 cards:'M6 7h15v13H6zM3 16V4h14M10 12h7m-7 4h4',
 test:'M9 6h12M9 12h12M9 18h12M2 6l1 1 2-3M2 12l1 1 2-3M2 18l1 1 2-3',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2 6 6 6',
 close:'m6 6 12 12M6 18 18 6',chart:'M4 20V10m8 10V4m8 16v-7',
 eye:'M2 12Q12-4 22 12 12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0'
};
const icon=(name,size=21)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+glyphs[name]+'"/></svg>';
const storeKey='goimk.course.1';
let db={read:[],events:[],sessions:{},theme:'light'},local=true;
try{Object.assign(db,JSON.parse(localStorage.getItem(storeKey)||'{}'))}catch{local=false}
function save(){
 try{localStorage.setItem(storeKey,JSON.stringify(db))}catch{local=false}
 $('#save').textContent=local?'Прогресс сохраняется в этом браузере':'Нет доступа к хранилищу. Прогресс только до закрытия страницы.';
}
function theme(){
 document.documentElement.dataset.theme=db.theme;
 $('#theme').innerHTML=icon(db.theme==='dark'?'sun':'moon');
}
theme();save();
$('#theme').onclick=()=>{db.theme=db.theme==='dark'?'light':'dark';theme();save()};
const pad=i=>String(i).padStart(2,'0');
const lesson=n=>lessons[n-1], item=id=>bank.find(x=>x.id===id);
const stages=['Конспекты','Карточки','Тест 1','Тест 2'];
const kind=m=>['Устная карточка','Тест 1 · Понятия','Тест 2 · Применение'][m];
const btn=(text,action,cl='primary')=>'<button class="btn '+cl+'" data-act="'+action+'">'+text+'</button>';
const link=(text,to,cl='primary')=>'<a class="btn '+cl+'" href="#'+to+'">'+text+'</a>';
const go=target=>{if(location.hash==='#'+target)render();else location.hash=target};
const back=(text,to)=>'<a class="back" href="#'+to+'">'+icon('back',17)+text+'</a>';
const bar=(n,total)=>'<div class="bar"><i style="width:'+100*n/total+'%"></i></div>';
const slug=(u,m)=>'unit-'+u+'-'+m;
let h,route,params,review,weak,due;
function sync(){
 h=schedule(db.events);
 weak=bank.filter(x=>h[x.id]?.grade<2);
 due=bank.filter(x=>h[x.id]?.grade===2&&h[x.id].due<=Date.now());
 review=[...weak,...due];
}
const knows=n=>db.read.includes(n)&&[0,1,2].every(m=>h[n*10+m]?.grade===2);
const finished=u=>units[u][1].filter(knows).length;
const count=(u,m)=>units[u][1].filter(n=>m<0?db.read.includes(n):h[n*10+m]?.grade===2).length;
const status=n=>knows(n)?'Освоено':weak.some(x=>x.t.n===n)?'Повторить':db.read.includes(n)?'Прочитано':'';
function num(n){return '<span class="num">'+lesson(n).label+'</span>'}
function meter(){
 const k=lessons.filter(t=>knows(t.n)).length,pct=Math.round(100*k/lessons.length);
 return '<div class="panel overall"><h2>Мой прогресс</h2><div class="meter"><div class="ring" style="--pct:'+pct+'%"><b>'+pct+'%</b></div><div><strong>'+k+' из 69</strong><small>вопросов освоено</small></div></div>'+
 [['book','Прочитано',db.read.length,69],['cards','Карточки',bank.filter(x=>x.mode===0&&h[x.id]?.grade===2).length,69],['test','Верные ответы',bank.filter(x=>x.mode&&h[x.id]?.grade===2).length,138]].map(([i,label,k,t])=>'<div class="stat">'+icon(i,18)+label+'<b>'+k+' <em>/ '+t+'</em></b></div>').join('')+'</div>';
}
function home(){
 let u=units.findIndex((a,i)=>finished(i)<a[1].length);
 let started=db.read.length||db.events.length;
 let cards=units.map(([name,ids,ico],i)=>{
  let k=finished(i),done=k===ids.length,active=i===u;
  return '<a class="blockrow '+(active?'next':'')+'" href="#block/'+i+'"><span class="tile">'+icon(ico,26)+'</span><div class="rowbody"><small>'+(i<3?'Защита':'Теория')+' · Блок '+pad(i+1)+'</small><h3>'+name+'</h3></div><div class="rowprogress">'+(done?'<span class="done">'+icon('check')+'Пройден</span>':'<small>'+k+' из '+ids.length+'</small>'+bar(k,ids.length))+'</div>'+icon('chev',18)+'</a>'
 }).join('');
 app.innerHTML='<section class="hero"><div><div class="eyebrow">'+icon('book',18)+' Плоский двухригельный затвор</div><h1>Защита курсовой</h1><p>12 вопросов по проекту <span>·</span> 57 по теории</p>'+link((u<0?'Повторить курс':started?'Продолжить курс':'Начать курс')+icon('arrow'),'block/'+Math.max(0,u))+'</div></section>'+
 '<a class="rehearse" href="#defense">'+icon('book',18)+'Репетиция по чертежу'+icon('arrow',18)+'</a><div class="dashboard"><section><div class="sectiontitle"><h2>Программа курса</h2><small>'+units.filter((a,i)=>finished(i)===a[1].length).length+' из 16 блоков</small></div><div class="blocks">'+cards+'</div></section><aside class="right">'+meter()+
 '<div class="panel quick"><h2>Перед защитой</h2><p>Покажи на чертеже путь нагрузки и объясни выбор сечений. Затем проверь спорные подстановки в ПЗ.</p>'+link('Репетиция по чертежу','defense','soft')+'</div><div class="panel reviewbox"><h2>'+icon('repeat')+' Повторение</h2><p>'+(review.length?'Ошибки и отложенные задания — '+weak.length+'. По расписанию — '+due.length+'.':'Здесь появятся ошибки и карточки, которые ты отложишь.')+'</p>'+link((review.length?'Повторить задания':'Открыть повторение')+icon('arrow',18),'review','soft')+'</div><details class="help"><summary>Как считается прогресс?</summary><p>Вопрос освоен, когда конспект прочитан, карточка отмечена как верная и оба тестовых задания решены правильно.</p></details></aside></div>';
}
function lessonRows(ids,from){
 return ids.map(n=>'<a class="lessonrow" href="#read/'+n+'/'+from+'">'+num(n)+'<span>'+lesson(n).name+'</span><small>'+status(n)+'</small>'+icon('chev',17)+'</a>').join('')
}
function block(u){
 const [name,ids]=units[u],first=ids.find(n=>!db.read.includes(n)), k=finished(u);
 let m=[-1,0,1,2].find(i=>count(u,i)<ids.length);
 let rows=stages.map((s,i)=>{let a=i-1,v=count(u,a),sesh=db.sessions[slug(u,a)];
 const target=a<0?'read/'+(first||ids[0])+'/block':'run/'+slug(u,a);
 return '<a class="stage '+(m===a?'active':'')+'" href="#'+target+'"><span class="tile">'+(v===ids.length?icon('check'):i+1)+'</span><div><b>'+s+'</b><small>'+['Прочитай ответы по порядку','Ответь вслух и сверь себя','Проверь основные понятия','Примени знания к задаче'][i]+'</small></div><small>'+(sesh?'Продолжить · ':'')+v+' из '+ids.length+'</small>'+icon('chev',18)+'</a>'}).join('');
 app.innerHTML='<div class="narrow">'+back('Программа курса','course')+'<div class="eyebrow">Блок '+pad(u+1)+' из 16</div><h1>'+name+'</h1><p class="muted">Освоено '+k+' из '+ids.length+' вопросов</p>'+bar(k,ids.length)+'<div class="steps panel">'+rows+'</div><h2>Вопросы блока</h2><div class="panel list">'+lessonRows(ids,'block')+'</div>'+(k===ids.length&&u<units.length-1?link('Следующий блок '+icon('arrow'),'block/'+(u+1)):'')+'</div>';
}
function notes(t){
 return '<article>'+t.body+'<section class="ref"><b>Где проверить</b><p>'+t.ref+'</p><a href="#sources">Материалы курса</a></section></article>';
}
function read(n,from){
 const t=lesson(n),u=t.u,ids=units[u][1],i=ids.indexOf(n),single=from==='all'||from==='defense';
 const target=from==='defense'?'defense':single?'all':from==='review'?'review':'block/'+u;
 let next=from==='defense'?'К репетиции':from==='review'?'К повторению':single?'К списку вопросов':i===ids.length-1?'К карточкам':'Следующий вопрос';
 app.innerHTML='<div class="narrow">'+back(from==='defense'?'Репетиция':single?'Все вопросы':from==='review'?'Повторение':units[u][0],target)+'<section class="panel paper"><div class="eyebrow">'+t.label+' · Конспект '+(i+1)+' из '+ids.length+'</div><h1>'+t.title+'</h1>'+notes(t)+'<div class="actions">'+(i&&!single?link(icon('back',17)+'Назад','read/'+ids[i-1]+'/block','ghost'):'')+btn((db.read.includes(n)?next:'Прочитано · '+next)+icon('arrow',17),'read')+'</div></section></div>';
}
function all(){
 app.innerHTML='<div class="narrow"><h1>Все вопросы</h1><p class="muted">Ищи по теме, сквозному номеру 1–57 или коду из списка, например VI.4. Вопросы по проекту обозначены КР.1–КР.12.</p><label class="search">'+icon('search')+'<input id="query" aria-label="Номер или тема" placeholder="Например, ригель, VI.4 или КР.2" type="search"></label><div class="panel list" id="results"></div></div>';
 const inp=$('#query');
 function filter(){const v=inp.value.trim().toLowerCase().replaceAll('ё','е').replace(/^№\s*/,'');
 const ids=units.flatMap(a=>a[1]).filter(n=>{
  const t=lesson(n), key=v.replace(/\s+/g,'').replace(/\.$/,'')
  if(/^\d+$/.test(v))return n===+v
  if(/^(?:[iv]+|кр)\.?\d*$/.test(key))return t.label.toLowerCase()===key||t.label.toLowerCase().split('.')[0]===key
  return (t.title+' '+t.name+' '+units[t.u][0]+' '+t.brief+' '+t.example).toLowerCase().replaceAll('ё','е').includes(v)
 });
 $('#results').innerHTML=lessonRows(ids,'all')||'<p class="muted">Ничего не найдено</p>'}
 inp.value=db.query||'';inp.oninput=()=>{db.query=inp.value;filter()};filter();
}
function reviewPage(){
 const groups=[['Ошибки и отложенные',weak],['Пора освежить',due]];
 let soon=bank.map(x=>h[x.id]).filter(v=>v?.grade===2&&v.due>Date.now()).sort((a,b)=>a.due-b.due)[0];
 app.innerHTML='<div class="narrow"><h1>Повторение</h1><p class="muted">После верного ответа задание вернётся через 1, 3, 7, 14, 30 или 60 дней. Ошибки и отложенные доступны сразу.</p>'+
 (review.length||db.sessions.review?link((db.sessions.review?'Продолжить повторение':'Повторить задания')+icon('arrow'),'run/review'):'<section class="panel empty">'+icon('check',32)+'<h2>Пока всё разобрано</h2><p>'+(soon?'Ближайшее повторение — '+new Date(soon.due).toLocaleString('ru-RU',{dateStyle:'long',timeStyle:'short'}):'После занятий здесь появятся задания для повторения.')+'</p>'+link('К курсу','course','soft')+'</section>')+
 groups.map(([title,list])=>list.length?'<h2 class="gap">'+title+' · '+list.length+'</h2>'+list.map(x=>'<section class="panel mistake"><small>'+x.t.label+' · '+kind(x.mode)+'</small><h3>'+x.prompt+'</h3>'+(h[x.id].grade===0&&x.mode?'<p>Твой ответ — '+x.options[h[x.id].err]+'</p>':'')+'<div class="actions">'+link('Повторить','run/one-'+x.id,'soft')+link('Конспект','read/'+x.t.n+'/review','ghost')+'</div></section>').join(''):'').join('')+'</div>'
}

function current(){return db.sessions[params[0]]}
function visual(t,id){
 const doc=document.createElement('template');doc.innerHTML=t.body;
 return doc.content.querySelector('img[data-key="'+id+'"]')?.closest('figure').outerHTML||'';
}
function run(key){
 const isUnit=key.startsWith('unit-'),[,u,m]=key.split('-').map(Number);
 const target=isUnit?'block/'+u:'review';
 if(!current()){
  let ids=isUnit?units[u][1].map(n=>n*10+m):key==='review'?select(review,h,review.length).map(x=>x.id):[u];
  if(!ids.length)return go(target);
  db.sessions[key]={ids,pos:0,scores:[]};save();
 }
 const s=current(),x=item(s.ids[s.pos]),total=s.ids.length;
 const exit=back(isUnit?'К блоку':'К повторению',target);
 if(!x){
  const misses=s.ids.filter((id,i)=>s.scores[i]!==2);
  const title=misses.length?'Осталось повторить':'Отлично, всё верно!';
  let next=isUnit&&m<2?link('К тесту '+(m+1)+icon('arrow'),'run/'+slug(u,m+1)):isUnit&&finished(u)===units[u][1].length&&u<units.length-1?link('Следующий блок '+icon('arrow'),'block/'+(u+1)):link(isUnit?'К блоку':'К повторению',target);
  app.innerHTML='<div class="narrow">'+exit+'<section class="panel paper"><div class="eyebrow">'+(isUnit?kind(m):'Повторение')+'</div><h1>'+title+'</h1><p>Верно '+(total-misses.length)+' из '+total+'</p>'+bar(total-misses.length,total)+misses.map(id=>'<p class="miss">'+item(id).t.label+' · '+item(id).prompt+'</p>').join('')+'<div class="actions">'+(misses.length?btn('Повторить сейчас','retry','soft'):'')+next+'</div></section></div>';
  delete db.sessions[key];save();return;
 }
 const oral=x.mode===0,show=s.result!==undefined;
 if(!s.order){s.order=shuffle([0,1,2]);save()}
 let content='';
 if(oral){
  const [key,brief]=keys[x.t.n-1];
  content=show?'<h2>Сверь свой ответ</h2><article><p>'+brief+'</p>'+visual(x.t,key)+'</article><details><summary>Весь конспект и источник</summary>'+notes(x.t)+'</details>'+'<div class="actions">'+btn('Оставить на потом','later','ghost')+btn(icon('check',18)+'Я ответил правильно','yes')+'</div>':'<div class="actions">'+btn('Оставить на потом','later','ghost')+btn(icon('eye',18)+'Показать ответ','show','soft')+btn(icon('check',18)+'Я ответил правильно','yes')+'</div>';
 }else{
  content='<div class="options">'+s.order.map((j,i)=>'<button data-act="answer-'+j+'" '+(show?'disabled':'')+' class="'+(show?(j===0?'correct':j===s.result?'wrong':''):'')+'"><span>'+'АБВ'[i]+'</span>'+x.options[j]+(show&&(j===0||j===s.result)?icon(j?'close':'check',19):'')+'</button>').join('')+'</div>';

  if(show)content+='<div role="status" class="feedback '+(s.result?'bad':'')+'"><b>'+(s.result?'Ошибка · добавлено в повторение':'Верно')+'</b><p><strong>'+x.options[0]+'</strong></p><p>'+x.why+'</p></div><details><summary>Посмотреть конспект и источник</summary>'+notes(x.t)+'</details><div class="actions">'+btn((s.pos+1===total?'Результат':'Дальше')+icon('arrow',18),'advance')+'</div>';
 }
 app.innerHTML='<div class="narrow">'+exit+'<section class="panel paper task"><div class="sectiontitle"><div class="eyebrow">'+kind(x.mode)+'</div><small>'+(s.pos+1)+' из '+total+'</small></div>'+bar(s.pos+(show&&!oral?1:0),total)+'<div class="prompt"><small>'+x.t.label+(x.outside?' · Дополнение':'')+(oral?' · Ответь вслух':'')+'</small><h1>'+x.prompt+'</h1></div>'+content+'</section></div>';
}
function record(s,grade,answer){
 const id=s.ids[s.pos];
 db.events.push([Date.now(),id,grade,answer]);s.scores.push(grade);
 if(params[0]!=='review')delete db.sessions.review;
 save();
}
function advance(s){s.pos++;delete s.order;delete s.result;save();render()}
function action(a){
 if(a==='read'){
  const n=+params[0],u=lesson(n).u,ids=units[u][1];
  if(!db.read.includes(n))db.read.push(n);save();
  const next=ids[ids.indexOf(n)+1];
  return go(params[1]==='defense'?'defense':params[1]==='all'?'all':params[1]==='review'?'review':next?'read/'+next+'/block':'run/'+slug(u,0));
 }
 if(a==='retry'){delete db.sessions.review;save();return go('run/review')}
 const s=current();if(!s)return;
 if(a==='show'){s.result=-1;save();render();if(innerWidth<701)$('.prompt').scrollIntoView()}
 if(a==='yes'||a==='later'){record(s,a==='yes'?2:1,-1);advance(s)}
 if(a.startsWith('answer-')&&s.result===undefined){s.result=Number(a.slice(7));record(s,s.result?0:2,s.result);render(false);if(innerWidth<701)$('.feedback').scrollIntoView({block:'nearest'})}
 if(a==='advance')advance(s);
}
function sources(){
 app.innerHTML='<div class="narrow">'+back('К курсу','course')+'<section class="paper panel"><h1>Материалы курса</h1><article><p>КР.1–КР.12 — разбор конкретного проекта. I.1–VII.6 повторяют нумерацию списка «Вопросы к экзамену по курсу ГОиМК». Уплотнения включены в VII.3.</p><h3>Проект</h3><p>ПЗ — исправленная пояснительная записка, версия (3). Чертёж — исправленная графическая часть, один лист. МУ — «Плоские затворы», методические указания к курсовому проектированию. Числа из примера МУ не переносятся в проект.</p><h3>Лекции</h3><p>2 — свойства стали. 3, 4 и 5 — расчёт металлических конструкций. 6–7 — соединения. 8–9 — балки. 10 — колонны. 11 — фермы. Номера страниц отсчитываются от начала соответствующего PDF.</p><h3>Дополнительное чтение</h3><p>Список шире комплекта лекций. Дополнения отмечены в начале конспекта. Тесты, примеры и пояснения составлены для самопроверки.</p><p><a rel="noopener noreferrer" target="_blank" href="https://mgsu.ru/universityabout/Struktura/Kafedri/Metall_i_der_konstr/teaching-materials/TusninAR-TusninaOA_ProektirovanieIRaschetMetallicheskihKonstrukciy.pdf#page=7">Туснин и Туснина. Проектирование и расчёт металлических конструкций ↗</a></p><p><a rel="noopener noreferrer" target="_blank" href="https://djvu.online/file/fjMPTy83ybBJi">Серов и др. Технологические основы литья, сварки и обработки металлов давлением ↗</a></p><p><a rel="noopener noreferrer" target="_blank" href="https://ru.djvu.online/file/uDHoSTz3Notz9">Горев, ред. Металлические конструкции, т. 3, гл. 22 ↗</a></p><p><a rel="noopener noreferrer" target="_blank" href="https://djvu.online/file/WaR9BtetcCbRr">Гришин, ред. Гидротехнические сооружения, ч. 2, гл. 18 ↗</a></p><p><a rel="noopener noreferrer" target="_blank" href="https://djvu.online/file/8fIylQPAp1Kon">Беленя, ред. Металлические конструкции ↗</a></p><p><a rel="noopener noreferrer" target="_blank" href="https://meganorm.ru/mega_doc/norm_update_01022026/gost-r_gosudarstvennyj-standart/0/gost_r_72314-2025_natsionalnyy_standart_rossiyskoy.html">ГОСТ Р 72314-2025, раздел 6.6 ↗</a></p><p>Расчёты разбираются по учебной работе. При расхождениях в ПЗ отдельно показаны допущения пересчёта.</p></article></section></div>'
}
function render(scroll=true){
 sync();
 [route,...params]=location.hash.slice(1).split('/');
 let [arg,from]=params;
 let valid=route==='block'&&/^\d+$/.test(arg)&&!!units[+arg]||route==='read'&&/^\d+$/.test(arg)&&lesson(+arg)||route==='run'&&((arg==='review'||/^unit-\d+-[012]$/.test(arg)&&!!units[+arg.split('-')[1]])||/^one-\d+$/.test(arg)&&item(+arg.slice(4)))||['all','review','sources','defense'].includes(route);
 if(!valid)route='course';
 let active=route==='all'||from==='all'?'all':route==='review'||from==='review'||route==='run'&&!arg.startsWith('unit-')?'review':'course';
 $('#nav').innerHTML=[['course','Курс'],['all','Все вопросы'],['review','Повторение'+(review.length?' <span>'+review.length+'</span>':'')]].map(([key,title])=>'<a '+(active===key?'aria-current="page"':'')+' href="#'+key+'">'+title+'</a>').join('');
 if(route==='course')home();
 if(route==='block')block(+arg);
 if(route==='all')all();
 if(route==='read')read(+arg,from);
 if(route==='review')reviewPage();
 if(route==='run')run(arg);
 if(route==='sources')sources();if(route==='defense')defense();
 if(scroll)window.scrollTo(0,0);
}
app.onclick=e=>{
 const b=e.target.closest('[data-act]');if(b&&!b.disabled)action(b.dataset.act);
 if(e.target.matches('article img')){
  const img=$('#zoom img');img.src=e.target.src;img.alt=e.target.alt;$('#zoom').showModal()
 }
};
$('#zoom').onclick=e=>{if(e.target.tagName!=='IMG')$('#zoom').close();else e.target.classList.toggle('large')};
$('#zoom').onclose=()=>$('#zoom img').classList.remove('large');
window.onhashchange=()=>render();
render();

function defense(){
 const prompts=[
 [58,'Покажи, где измеряют 10 м и 10,6 м. Что находится выше воды?'],
 [59,'Нарисуй эпюру давления. Объясни единицы T и q.'],
 [60,'Покажи обе оси и назови размеры от порога до верхней кромки.'],
 [61,'Где максимальны момент и поперечная сила?'],
 [62,'Почему у нижней кромки отдельная проверка?'],
 [63,'Покажи пять пролётов. Почему 18П не подошёл?'],
 [64,'Покажи, какая часть листа заменяет пояс. Где нужна высокая стенка?'],
 [65,'Объясни отдельно прогиб и устойчивость. Нужна ли аэрация?'],
 [66,'Покажи раскосы. Как вес влияет на нижний пояс?'],
 [67,'Покажи узел ригеля со стойкой. Обоснуй катет.'],
 [68,'Покажи опору. Почему колёс восемь?'],
 [69,'Какие данные для привода надо уточнить перед защитой?']]
 app.innerHTML='<div class="narrow">'+back('К курсу','course')+'<h1>Репетиция по чертежу</h1><p class="muted">Проведи короткую защиту вслух. Нажми на чертёж, чтобы увеличить его. Под каждым вопросом есть ответ для сверки.</p><section class="panel paper"><article><div class="views">'+['front','split','plan','wheel','section','rail'].map(k=>lessons.flatMap(t=>[visual(t,k)]).find(Boolean)).join('')+'</div></article>'+prompts.map(([n,p],i)=>'<details class="oral"><summary>'+(i+1)+'. '+p+'</summary><article><p>'+lesson(n).brief+'</p><p>'+lesson(n).example+'</p><a href="#read/'+n+'/defense">Разбор и источник →</a></article></details>').join('')+'</section></div>'
}
