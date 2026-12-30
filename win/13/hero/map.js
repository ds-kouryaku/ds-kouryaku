if(document.getElementById('scene')){
 const el=id=>document.getElementById(id), scene=el('scene'), info=el('info'),menu=el('places');
 const rows=[...document.querySelectorAll('.eventsList tbody tr')];
 const spots=[...scene.querySelectorAll('.spot')],groups=new Map(),lookup=new Map();
 const name=r=>r.cells[3].textContent, checked=r=>r.querySelector('input').checked;
 let current=null;
 for(const r of rows){
  const key=name(r);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(r);
 }
 function caption(s){el('hover').textContent=s?s.title:'色の付いた場所を選ぶと、発生条件と内容が表示されます。'}
 function refresh(){
  for(const [key,spot] of lookup){
   const list=groups.get(key), n=list.filter(checked).length;
   spot.title=key+'　発見 '+n+' / '+list.length;
   spot.setAttribute('aria-label',spot.title);
   spot.classList.toggle('complete',n===list.length);
  }
  if(current){
   for(const item of info.querySelectorAll('input')){
    item.checked=checked(rows.find(r=>r.dataset.num===item.value));
   }
   el('stats').textContent=current.title;
  }
  caption(current);
 }
 function choose(spot){
  current=spot;
  for(const s of spots)s.setAttribute('aria-pressed',String(spot===s));
  info.replaceChildren();menu.value=spot?spot.dataset.link:'';
  if(!spot){
   info.innerHTML='<h3>34か所・全100種類</h3><p>マップの枠か上のメニューから調べたい場所を選んでください。</p><p>一覧の操作対象を押すと、マップでその位置を確認できます。</p><button id="start8">No.8 の場所を見る</button>';
   el('start8').onclick=()=>choose(el('loc2'));caption(null);return;
  }
  if(spot.classList.contains('extra'))el('equip').checked=true;
  if(spot===el('loc65'))el('robot').checked=true;
  if(spot===el('loc17'))el('robot').checked=false;
  layers();
  const list=groups.get(spot.key);
  info.innerHTML='<h3 id="stats"></h3>';
  for(const r of list){
   const box=document.createElement('div'),no=r.dataset.num;
   box.className='detail';
   box.innerHTML='<label><input type="checkbox" value="'+no+'"> No.'+no+'　経験値 +'+r.dataset.points+'</label><b>'+r.cells[4].innerHTML+'</b>'+r.cells[5].innerHTML;
   box.querySelector('input').onchange=()=>r.querySelector('input').click();
   info.append(box);
  }
  info.scrollTop=0;refresh();
 }
 function layers(){
  const robot=el('robot').checked,equip=el('equip').checked;
  scene.classList.toggle('noRobot',!robot);scene.classList.toggle('noEquip',!equip);
  if(current&&((!robot&&current===el('loc65'))||(!equip&&current.classList.contains('extra'))))choose(null);
 }
 for(const spot of spots){
  const id=spot.dataset.link, key=name(rows.find(r=>r.dataset.num===id));
  lookup.set(key,spot);spot.key=key;spot.id='loc'+id;
  spot.onclick=()=>choose(spot);
  spot.onmouseenter=spot.onfocus=()=>caption(spot);
  spot.onmouseleave=spot.onblur=()=>caption(current);
 }
 for(const [key,list] of groups){
  const spot=lookup.get(key);
  menu.add(new Option(key,spot.dataset.link));
  for(const r of list){
   const btn=document.createElement('button');btn.textContent=key;btn.className='jump';btn.title='マップで位置を確認';
   btn.onclick=()=>{choose(spot);el('map').scrollIntoView({block:'start'});spot.focus({preventScroll:true})};
   r.cells[3].firstElementChild.replaceChildren(btn);
  }
 }
 menu.onchange=()=>choose(el('loc'+menu.value));
 el('off').onclick=()=>choose(null);
 el('equip').onchange=el('robot').onchange=layers;
 function shade(){scene.style.setProperty('--alpha',el('shade').value/100);el('pct').textContent=el('shade').value+'%'}
 el('normal').onclick=()=>{el('shade').value=40;shade()};
 el('shade').oninput=shade;
 document.querySelector('.eventsList').addEventListener('change',refresh);
 el('reset').addEventListener('click',refresh);
 shade();layers();choose(null);refresh();
 if(location.hash==="#event85")choose(el("loc85"));
}
