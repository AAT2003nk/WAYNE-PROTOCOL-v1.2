import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const windows=process.platform==='win32';
function run(cmd,args,cwd=root){
  const r=spawnSync(cmd,args,{cwd,stdio:'inherit',shell:windows});
  if(r.error||r.status!==0)throw new Error('Falló '+cmd+' '+args.join(' '));
}
run(process.execPath,[path.join(root,'tools','prepare.mjs'),'android']);
const android=path.join(root,'android');
run(windows?'gradlew.bat':'bash',windows?[':app:assembleDebug']:['./gradlew',':app:assembleDebug'],android);
const apk=path.join(android,'app','build','outputs','apk','debug','app-debug.apk');
if(!fs.existsSync(apk))throw new Error('Gradle no generó la APK esperada.');
console.log('APK de pruebas: '+apk);
