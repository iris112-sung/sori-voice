const http=require('node:http'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const token=crypto.randomBytes(18).toString('hex');
const gate=http.createServer((req,res)=>{
 res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Cache-Control','no-store');
 if(req.url==='/demo/'+token){
 res.writeHead(302,{'Set-Cookie':'sori='+token+'; Secure; HttpOnly; SameSite=Lax; Path=/','Location':'/'}).end();return}
 if(!(req.headers.cookie||'').split(/; */).includes('sori='+token))return res.writeHead(403).end('Open the complete demo link.');
 if(!['GET','POST'].includes(req.method)||!['/','/audio.js','/health','/voice-health','/chat','/speak','/listen'].includes(req.url))return res.writeHead(404).end();
 const proxy=http.request({host:'127.0.0.1',port:18763,path:req.url,method:req.method,headers:{'content-type':req.headers['content-type']||'','sec-fetch-site':req.headers['sec-fetch-site']||''}},r=>{res.writeHead(r.statusCode,r.headers);r.pipe(res)});
 proxy.on('error',()=>res.end());req.pipe(proxy)
});
gate.listen(18769,'127.0.0.1',()=>{
 const dir=path.resolve(__dirname,'../work');
 const ssh=require('node:child_process').spawn('ssh.exe',['-F','NUL','-o','IdentityAgent=none','-o','IdentitiesOnly=yes','-o','IdentityFile=none','-o','StrictHostKeyChecking=accept-new','-o','UserKnownHostsFile='+path.join(dir,'demo_hosts').replaceAll('\\','/'),'-o','ExitOnForwardFailure=yes','-o','ServerAliveInterval=30','-o','ServerAliveCountMax=3','-o','ConnectTimeout=12','-o','BatchMode=no','-o','NumberOfPasswordPrompts=1','-T','-R','0:127.0.0.1:18769','-p','443','anonymous@a.pinggy.io'],{windowsHide:true,env:{...process.env,SSH_ASKPASS_REQUIRE:'force',SSH_ASKPASS:path.join(dir,'blank.cmd')}});
 ssh.stderr.pipe(process.stderr);
 ssh.stdout.on('data',b=>{const s=b.toString();const url=s.match(/[a-z0-9-]+\.(?:a\.)?(?:free\.)?pinggy\.(?:net|link|online|pro|host|site)/i);if(url&&!url[0].includes('admin.')){const link='https://'+url[0]+'/demo/'+token;fs.writeFileSync(path.join(dir,'ping.txt'),link);console.log(link)}else console.log(s.slice(-400))});
 ssh.on('exit',()=>process.exit());process.on('exit',()=>ssh.kill());
})





