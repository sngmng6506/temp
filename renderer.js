'use strict';
const $=id=>document.getElementById(id);
const api=window.desktop;
api.onState(open=>{$('panel').hidden=!open;$('handle').hidden=open;});
$('handle').addEventListener('mouseenter',()=>api.open());
$('handle').addEventListener('click',()=>api.open());
document.documentElement.addEventListener('mouseleave',()=>api.leave());
$('collapse').onclick=()=>api.collapse();
$('minimize').onclick=()=>api.minimize();
$('close').onclick=()=>api.close();
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('answer').textContent);$('status').textContent='복사했습니다.';}catch{$('status').textContent='답변을 선택해 직접 복사하세요.';}};
$('question').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();$('form').requestSubmit();}});
$('form').addEventListener('submit',async e=>{
  e.preventDefault();
  if($('send').disabled)return;
  $('send').disabled=true;$('copy').disabled=true;$('answer').textContent='';$('status').textContent='응답 요청 중…';
  try{
    const result=await api.ask({baseUrl:$('base').value,model:$('model').value,apiKey:$('key').value,question:$('question').value});
    if(!result.ok){$('status').textContent=result.error;return;}
    $('answer').textContent=result.answer;$('copy').disabled=false;$('status').textContent='';
    $('settings').open=false;
  }catch{$('status').textContent='요청 처리 중 오류가 발생했습니다.';}
  finally{$('send').disabled=false;}
});
