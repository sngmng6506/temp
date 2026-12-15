'use strict';
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('desktop',{
  open:()=>ipcRenderer.send('panel:open'),
  collapse:()=>ipcRenderer.send('panel:collapse'),
  leave:()=>ipcRenderer.send('panel:leave'),
  minimize:()=>ipcRenderer.send('panel:minimize'),
  close:()=>ipcRenderer.send('panel:close'),
  ask:payload=>ipcRenderer.invoke('llm:ask',payload),
  onState:callback=>ipcRenderer.on('panel:state',(_event,open)=>callback(open))
});
