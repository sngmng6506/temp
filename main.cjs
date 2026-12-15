'use strict';
const {app, BrowserWindow, ipcMain, screen} = require('electron');
const path = require('node:path');
const {ask} = require('./llm.cjs');
let win, expanded = true, busy = false;
const lock = app.requestSingleInstanceLock();
function layout(open) {
  if (!win || win.isDestroyed()) return;
  const area = screen.getDisplayMatching(win.getBounds()).workArea;
  const width = open ? Math.min(400,area.width) : 30;
  const height = open ? Math.min(640,area.height) : Math.min(110,area.height);
  expanded = open;
  win.setBounds({x:area.x+area.width-width,y:area.y+Math.round((area.height-height)/2),width,height});
  win.webContents.send('panel:state',open);
}
function createWindow() {
  const area = screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea;
  win = new BrowserWindow({
    title:'Temp LLM', x:area.x+area.width-Math.min(400,area.width),y:area.y,
    width:Math.min(400,area.width),height:Math.min(640,area.height),show:false,
    frame:false,resizable:false,alwaysOnTop:true,backgroundColor:'#181c23',
    webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}
  });
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  win.webContents.on('will-navigate',e=>e.preventDefault());
  win.once('ready-to-show',()=>{layout(true);win.show();});
  win.on('blur',()=>{if(expanded && !win.isMinimized()) layout(false);});
  win.on('restore',()=>layout(true));
  win.on('closed',()=>{win=null;});
  win.loadFile('index.html');
}
function trusted(event) { return win && event.sender === win.webContents && event.senderFrame === win.webContents.mainFrame; }
if (!lock) app.quit();
else {
  app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();layout(true);win.show();win.focus();}});
  app.whenReady().then(()=>{
    ipcMain.on('panel:open',e=>{if(trusted(e))layout(true);});
    ipcMain.on('panel:collapse',e=>{if(trusted(e))layout(false);});
    ipcMain.on('panel:leave',e=>{if(trusted(e)&&!win.isFocused()&&expanded)layout(false);});
    ipcMain.on('panel:minimize',e=>{if(trusted(e))win.minimize();});
    ipcMain.on('panel:close',e=>{if(trusted(e))win.close();});
    ipcMain.handle('llm:ask',async(e,payload)=>{
      if(!trusted(e))return {ok:false,error:'Invalid sender'};
      if(busy)return {ok:false,error:'이미 요청 중입니다.'};
      busy=true;
      try{return {ok:true,answer:await ask(payload)};}
      catch(err){return {ok:false,error:err.name==='TimeoutError'?'응답 시간이 초과되었습니다.':(err.message==='fetch failed'?'API에 연결할 수 없습니다.':err.message)};}
      finally{busy=false;}
    });
    createWindow();
    screen.on('display-metrics-changed',()=>layout(expanded));
    screen.on('display-removed',()=>layout(expanded));
  });
  app.on('window-all-closed',()=>app.quit());
}
