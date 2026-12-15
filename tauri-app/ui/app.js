'use strict';
const $=id=>document.getElementById(id);
const invoke=window.__TAURI__.core.invoke;
$('register').addEventListener('submit',async e=>{
  e.preventDefault();
  const button=e.currentTarget.querySelector('button');
  button.disabled=true;
  try {
    await invoke('register_api',{base:$('base').value,model:$('model').value,key:$('key').value});
    $('key').value='';
    $('config-status').textContent='등록 완료 (현재 실행 중)';
    $('settings').open=false;
    $('send').disabled=false;
    $('question').focus();
  } catch(err){$('config-status').textContent=String(err);}
  finally{button.disabled=false;}
});
$('query').addEventListener('submit',async e=>{
  e.preventDefault();
  if($('send').disabled)return;
  $('send').disabled=true;
  $('status').textContent='응답 요청 중…';
  $('answer').textContent='';
  try{
    $('answer').textContent=await invoke('ask',{question:$('question').value});
    $('status').textContent='';
  }catch(err){$('status').textContent=String(err);}
  finally{$('send').disabled=false;}
});
