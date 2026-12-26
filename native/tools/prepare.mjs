/* Native build preparation. The web release remains independent. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {configureAndroidProject,verifyPlugins} from './android-project.mjs';
const base=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const root=path.dirname(base), www=path.join(base,'www');
const mode=process.argv[2]||'web';
if(!['web','android','ios','sync'].includes(mode))throw new Error('Use web, android, ios or sync.');
if(mode==='ios'&&process.platform!=='darwin')throw new Error('iOS requiere macOS y Xcode.');
const assets=['index.html','style.css','energy.js','app.js','icons.js','guides.js','onboarding.js','basic.js','nutrition.js','scanner.js','progress.js','feedback.js','walk.js','native-shell.js','manifest.json','icon.svg','apple-touch-icon.png','sw.js'];
fs.mkdirSync(www,{recursive:true});
for(const f of assets)fs.copyFileSync(path.join(root,f),path.join(www,f));
const zxing=path.join(base,'node_modules/@zxing/library/umd/index.min.js');
if(!fs.existsSync(zxing))throw new Error('Ejecuta npm install dentro de native antes de preparar.');
fs.copyFileSync(zxing,path.join(www,'zxing.min.js'));
const {build}=await import('esbuild');
await build({entryPoints:[path.join(base,'tools/bridge-entry.mjs')],outfile:path.join(www,'native-bridge.js'),bundle:true,minify:true,format:'iife',platform:'browser',target:'es2020'});
const index=path.join(www,'index.html');
let html=fs.readFileSync(index,'utf8');
if(!html.includes('<script src="guides.js"></script>')||!html.includes('https://cdn.jsdelivr.net/npm/@zxing/library@0.20.0/umd/index.min.js'))throw new Error('HTML web cambió. Revisa las anclas de preparación.');
html=html.replace('script-src \'self\' https://cdn.jsdelivr.net','script-src \'self\'')
 .replace('<script src="https://cdn.jsdelivr.net/npm/@zxing/library@0.20.0/umd/index.min.js" crossorigin="anonymous" defer></script>','<script src="zxing.min.js" defer></script>\n<script src="native-bridge.js"></script>');
fs.writeFileSync(index,html);
function cap(...args){
  const cmd=process.platform==='win32'?'npm.cmd':'npm';
  const r=spawnSync(cmd,['exec','--','cap',...args],{cwd:base,stdio:'inherit',shell:process.platform==='win32'});
  if(r.error||r.status!==0)throw new Error('Capacitor falló: '+args.join(' '));
}
function ensureAndroid(){
  if(!fs.existsSync(path.join(base,'android','app')))cap('add','android');
  configureAndroidProject(base,{buildNumber:process.env.WAYNE_BUILD_NUMBER||'0',ephemeral:process.env.WAYNE_TEST_EPHEMERAL==='1'});
  cap('sync','android');
  verifyPlugins(base);
}
function ensureIOS(){
  if(process.platform!=='darwin')throw new Error('iOS requiere macOS y Xcode.');
  if(!fs.existsSync(path.join(base,'ios','App')))cap('add','ios','--packagemanager','SPM');
  const plist=path.join(base,'ios','App','App','Info.plist');
  let xml=fs.readFileSync(plist,'utf8');
  const entries={
    NSHealthShareUsageDescription:'Wayne Protocol consulta tus pasos para mostrar el progreso diario en Walk Protocol. Solo lectura, con tu permiso.',
    NSCameraUsageDescription:'Wayne Protocol usa la cámara cuando eliges escanear un código de barras o añadir una foto.',
    NSPhotoLibraryUsageDescription:'Wayne Protocol permite seleccionar fotos para tus registros personales.'
  };
  if(!xml.includes('</dict>'))throw new Error('Info.plist inesperado.');
  for(const [key,value] of Object.entries(entries))if(!xml.includes('<key>'+key+'</key>')){
    const pos=xml.lastIndexOf('</dict>');xml=xml.slice(0,pos)+'\t<key>'+key+'</key>\n\t<string>'+value+'</string>\n'+xml.slice(pos);
  }
  fs.writeFileSync(plist,xml);
  cap('sync','ios');
  console.log('IMPORTANTE: en Xcode → App target → Signing & Capabilities → + Capability → HealthKit. Configura tu equipo de firma. No habilites acceso clínico ni entrega en segundo plano.');
}
if(mode==='android')ensureAndroid();
else if(mode==='ios')ensureIOS();
else if(mode==='sync'){
  if(fs.existsSync(path.join(base,'android','app')))ensureAndroid();
  if(fs.existsSync(path.join(base,'ios','App'))&&process.platform==='darwin')ensureIOS();
}
console.log('Recursos web preparados en native/www. La raíz web no ha sido modificada.');
