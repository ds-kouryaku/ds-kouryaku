const by=id=>document.getElementById(id);
const table=document.querySelector('.eventsList,.questions');
if(table){
 const events=table.classList.contains('eventsList'), body=table.tBodies[0],rows=[...body.rows], key='ds13-hero-discovered-v1';
 const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/\s/g,'');
 const entries=rows.map(r=>normalize(r.textContent));
 const warning=()=>by('save').textContent='このブラウザでは記録を保存できません。チェックはページを閉じるまで有効です。';
 if(events){
  try{let seen=JSON.parse(localStorage.getItem(key)||'[]');for(const r of rows)r.querySelector('input').checked=seen.includes(r.dataset.num)}catch{warning()}
  body.onchange=()=>update(true);
  by('reset').onclick=()=>{if(confirm('発見済みのチェックをすべて消去しますか？')){rows.forEach(r=>r.querySelector('input').checked=false);update(true)}};
  by('sort').onchange=()=>{
   const mode=by('sort').selectedIndex;
   body.append(...[...rows].sort((a,b)=>mode===1?a.dataset.num-b.dataset.num:mode===2?b.dataset.points-a.dataset.points:0))
  };
 }
 function update(save=false){
  let query=normalize(by('query').value),n=0,xp=0,seen=[];
  rows.forEach((r,i)=>{
   let show=/^\d+$/.test(query)?Number(r.cells[events?1:0].querySelector('div').firstChild.textContent)===Number(query):entries[i].includes(query);
   if(events){
    let done=r.querySelector('input').checked;
    if(done){seen.push(r.dataset.num);xp+=Number(r.dataset.points)}
    r.classList.toggle('done',done);
    if((by('missing').checked&&done)||(by('care').checked&&!r.querySelector('small')))show=false;
   }else if(by('notes').checked&&!r.lastElementChild.textContent.trim())show=false;
   r.hidden=!show;if(show)n++;
  });
  by('count').textContent=n+' / 100'+(events?'件':'問');
  if(events){
   by('progress').textContent='発見率 '+seen.length+'％　経験値 '+xp+' / 160';
   document.querySelector('progress').value=seen.length;
   if(save)try{localStorage.setItem(key,JSON.stringify(seen))}catch{warning()}
  }else table.classList.toggle('masked',by('hide').checked);
 }
 document.querySelector('.filters').oninput=()=>update();
 by('clear').onclick=()=>{by('query').value='';for(const id of ['notes','care','missing'])if(by(id))by(id).checked=false;update()};
 update();
}
