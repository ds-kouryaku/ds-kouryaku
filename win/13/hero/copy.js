document.getElementById('copyLua').addEventListener('click',async()=>{
 const source=document.getElementById('sourceLua'),msg=document.getElementById('copyMsg');
 try{
  await navigator.clipboard.writeText(source.textContent);
 }catch{
  const selection=window.getSelection(),range=document.createRange();
  range.selectNodeContents(source);
  selection.removeAllRanges();
  selection.addRange(range);
  let ok=false;
  try{ok=document.execCommand('copy')}catch{}
  if(!ok){msg.textContent='全文を選択しました。Ctrl+C または ⌘C でコピーしてください。';return}
  selection.removeAllRanges();
 }
 msg.textContent='全文をコピーしました。';
});
