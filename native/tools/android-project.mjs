/* Deterministic overlay on the official Capacitor Android template. */
import fs from 'node:fs';
import path from 'node:path';
export const TEST_VERSION='2.4.0-rc.10';
export function versionCode(raw='0'){
  if(!/^\d+$/.test(String(raw)))throw new Error('WAYNE_BUILD_NUMBER debe ser un entero no negativo.');
  const value=24000000+Number(raw);
  if(!Number.isSafeInteger(value)||value>=2100000000)throw new Error('Número de compilación fuera de rango.');
  return value;
}
function attribute(tag,key,value){
  const exp=new RegExp('(?:^|\\s)'+key+'="[^"]*"');
  return exp.test(tag)?tag.replace(exp,' '+key+'="'+value+'"'):tag.replace(/\s*\/?>$/,(end)=>' '+key+'="'+value+'"'+end);
}
export function configureManifest(xml){
  if(!/<application\b/.test(xml)||!xml.includes('</manifest>'))throw new Error('Manifest Android inesperado.');
  for(const name of ['android.permission.INTERNET','android.permission.CAMERA','android.permission.POST_NOTIFICATIONS']){
    if(!xml.includes('android:name="'+name+'"'))xml=xml.replace('</manifest>','    <uses-permission android:name="'+name+'" />\n</manifest>');
  }
  if(!xml.includes('android.hardware.camera.any'))xml=xml.replace('</manifest>','    <uses-feature android:name="android.hardware.camera.any" android:required="false" />\n</manifest>');
  xml=xml.replace(/<application\b[^>]*>/,app=>{
    for(const [k,v] of Object.entries({'android:allowBackup':'false','android:fullBackupContent':'false','android:dataExtractionRules':'@xml/wayne_data_extraction','android:usesCleartextTraffic':'false'}))app=attribute(app,k,v);
    return app;
  });
  xml=xml.replace(/<activity\b[^>]*>/g,tag=>tag.includes('MainActivity')?attribute(tag,'android:windowSoftInputMode','adjustResize'):tag);
  return xml;
}
export function configureVariables(text){
  if(!/minSdkVersion\s*=\s*\d+/.test(text))throw new Error('No se encuentra minSdkVersion.');
  return text.replace(/minSdkVersion\s*=\s*(\d+)/,(m,n)=>'minSdkVersion = '+Math.max(26,Number(n)));
}
const START='// WAYNE RC10: build identity begin', END='// WAYNE RC10: build identity end';
export function configureBuild(text,number,ephemeral=false){
  if(!/versionCode\s+\d+/.test(text)||!/versionName\s+["'][^"']*["']/.test(text))throw new Error('build.gradle de Android no reconocido.');
  text=text.replace(/versionCode\s+\d+/,'versionCode '+versionCode(number)).replace(/versionName\s+["'][^"']*["']/,'versionName "'+TEST_VERSION+'"');
  const a=text.indexOf(START);
  if(a>=0){const b=text.indexOf(END,a);if(b<0)throw new Error('Bloque de compilación incompleto.');text=text.slice(0,a)+text.slice(b+END.length);}
  text=text.trimEnd()+'\n'+START+'\n'+(ephemeral?'android { buildTypes { debug { applicationIdSuffix ".ephemeral"; versionNameSuffix "-ephemeral" } } }\n':'')+END+'\n';
  return text;
}
export function configureStyles(text){
  // The official template uses the AndroidX SplashScreen theme. Preserve every other style item.
  if(!text.includes('AppTheme.NoActionBarLaunch'))return text;
  return text.replace(/(<style\b[^>]*name="AppTheme\.NoActionBarLaunch"[^>]*>)([\s\S]*?)(<\/style>)/,(m,start,body,end)=>{
    for(const key of ['windowSplashScreenBackground','windowSplashScreenAnimatedIcon']){
      body=body.replace(new RegExp('<item\\s+name="'+key+'"[^>]*>[\\s\\S]*?<\\/item>','g'),'');
    }
    return start+body.trimEnd()+'\n        <item name="windowSplashScreenBackground">@color/wayne_background</item>\n        <item name="windowSplashScreenAnimatedIcon">@drawable/wayne_launcher_foreground</item>\n    '+end;
  });
}
export function configureAndroidProject(base,{buildNumber='0',ephemeral=false}={}){
  const android=path.join(base,'android'),main=path.join(android,'app','src','main');
  const edit=(file,fn)=>{const old=fs.readFileSync(file,'utf8'),next=fn(old);if(next!==old)fs.writeFileSync(file,next);};
  edit(path.join(android,'variables.gradle'),configureVariables);
  edit(path.join(main,'AndroidManifest.xml'),configureManifest);
  edit(path.join(android,'app','build.gradle'),s=>configureBuild(s,buildNumber,ephemeral));
  fs.cpSync(path.join(base,'android-overlay','res'),path.join(main,'res'),{recursive:true});
  for(const dir of ['values','values-v31']){
    const f=path.join(main,'res',dir,'styles.xml');if(fs.existsSync(f))edit(f,configureStyles);
  }
  console.log('Android: versión '+TEST_VERSION+', código '+versionCode(buildNumber)+(ephemeral?' (firma efímera)':''));
}
export function verifyPlugins(base){
  const file=path.join(base,'android','app','src','main','assets','capacitor.plugins.json');
  const plugins=JSON.parse(fs.readFileSync(file,'utf8'));
  for(const clazz of ['com.wayneprotocol.health.WayneHealthPlugin','com.wayneprotocol.health.WayneDevicePlugin','com.capacitorjs.plugins.app.AppPlugin']){
    if(!plugins.some(p=>p.classpath===clazz))throw new Error('Puente nativo no registrado: '+clazz);
  }
}
