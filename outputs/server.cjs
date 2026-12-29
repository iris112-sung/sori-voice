const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(__dirname,'../work'),base='http://127.0.0.1:18764';
let gpu,stt,transcribing=0,active=0;
let synth,seq=0;
const waiting=new Map();
function startVoice(){
 const child=synth=require('node:child_process').spawn(path.join(dir,'py/python.exe'),['-X','utf8',path.join(__dirname,'voice.py')],{windowsHide:true,stdio:['pipe','pipe','inherit']});
 require('node:readline').createInterface({input:child.stdout}).on('line',line=>{
  if(!line.startsWith('{'))return;
  try{const j=JSON.parse(line);waiting.get(j.id)?.(j.audio)}catch{}
 });
 child.stdin.on('error',()=>{});
 const fail=()=>{if(synth!==child)return;synth=null;for(const cb of waiting.values())cb()};
 child.on('error',fail);child.on('exit',fail)
}
function generate(job){
 if(!synth)startVoice();
 const id=++seq;
 return new Promise(resolve=>{
 const timer=setTimeout(()=>{waiting.get(id)?.();synth?.kill()},60000);
 waiting.set(id,a=>{clearTimeout(timer);waiting.delete(id);resolve(a)});
 synth.stdin.write(JSON.stringify({...job,id})+'\n')
 })
}
async function voiceRoute(req,res,end){
 if(req.headers['content-type']!=='application/json'||req.headers['sec-fetch-site']==='cross-site')return end(403,{});
 let raw='';req.setEncoding('utf8');for await(const part of req){raw+=part;if(raw.length>3000)return end(413,{})}
 let job;try{job=JSON.parse(raw)}catch{return end(400,{})}
 if(typeof job?.text!=='string'||!job.text.trim()||job.text.length>500||!['F1','F2','F3','M1','M2'].includes(job.voice)||![0.94,1.04,1.14].includes(job.speed))return end(400,{});
 if(waiting.size>=4)return end(429,{});
 const audio=await generate({text:job.text,voice:job.voice,speed:job.speed});
 if(!audio)return end(503,{});
 res.writeHead(200,{'Content-Type':'audio/wav','Cache-Control':'no-store'}).end(Buffer.from(audio,'base64'))
}

const server=http.createServer(async(req,res)=>{
const end=(status,data)=>res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify(data));
try{
if(req.method==='POST'&&req.url==='/speak')return await voiceRoute(req,res,end);
if(req.method==='GET'&&req.url==='/')return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Frame-Options':'DENY'}).end(fs.readFileSync(__dirname+'/index.html'));

if(req.method==='GET'&&req.url==='/audio.js')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(fs.readFileSync(__dirname+'/audio.js'));
if(req.method==='GET'&&req.url==='/voice-health')return end((await fetch('http://127.0.0.1:18765/',{signal:AbortSignal.timeout(2000)})).ok?200:503,{});
if(req.method==='POST'&&req.url==='/listen'){
 if(req.headers['content-type']!=='audio/pcm'||req.headers['sec-fetch-site']==='cross-site')return end(403,{});
 if(transcribing>=3)return end(429,{});
 const parts=[];let n=0;
 for await(const chunk of req){n+=chunk.length;if(n>1050000)return end(413,{});parts.push(chunk)}
 if(n<3200||n%2)return end(400,{});
 const wav=Buffer.alloc(44);wav.write('RIFF');wav.writeUInt32LE(n+36,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(16000,24);wav.writeUInt32LE(32000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(n,40);
 const form=new FormData();form.append('file',new Blob([wav,...parts],{type:'audio/wav'}),'voice.wav');form.append('language','ko');form.append('response_format','json');
 transcribing++;
 try{const r=await fetch('http://127.0.0.1:18765/inference',{method:'POST',body:form,signal:AbortSignal.timeout(25000)});if(!r.ok)return end(503,{});return end(200,{text:(await r.json()).text.trim()})}finally{transcribing--}
}
if(req.method==='GET'&&req.url==='/health')return end((await fetch(base+'/health',{signal:AbortSignal.timeout(2000)})).ok?200:503,{model:'Qwen3-14B'});
if(req.method!=='POST'||req.url!=='/chat')return end(404,{});
if(req.headers['content-type']!=='application/json'||req.headers['sec-fetch-site']==='cross-site')return end(403,{});
let raw='';req.setEncoding('utf8');for await(const part of req){raw+=part;if(raw.length>12000)return end(413,{})}
let h;try{h=JSON.parse(raw)}catch{return end(400,{})}
const streamed=h?.stream===true;
if(streamed)h=h.messages;
if(!Array.isArray(h)||!h.length||h.length>15||h.length%2===0||h.some((m,i)=>m?.role!==(i%2?'assistant':'user')||typeof m.content!=='string'||m.content.length>800))return end(400,{});
if(active>=3)return end(429,{});
active++;
try{
const now=new Date().toLocaleString('ko-KR',{timeZone:'Asia/Seoul'});
const question=h.at(-1).content;
const think=/계산|몇 시|몇시|얼마|수학|추론|논리|비교|분석|검증|증명|단계별|자세히|복잡|코딩|코드|풀어|판단|무거|가벼|보다|이유|왜|어떻게|정확|조건|\d.*[+*/%×÷-]|\d.*\d/.test(question) || question.length>90;
const streaming=req.headers.accept==='application/x-ndjson' || streamed;
const messages=[{role:'system',content:'너는 한국어 음성 대화 도우미 소리야. 사용자의 의도와 이전 대화의 조건을 반영해 자연스러운 한국어 존댓말로 답해. 결론부터 말하고 간단한 대화는 한두 문장, 설명이 필요하면 충분히 풀어서 말해. 첫 문장은 짧게 핵심부터 말해. 계산과 조건을 검토하고, 주어진 정보로 판단할 수 없으면 이유를 말해. 실제로 확인하지 않은 최신 정보나 수행하지 않은 작업을 지어내지 마. 장소를 모르면 상호명을 추측하지 말고 활동 자체를 추천해. 음성으로 듣기 좋게 이모지나 마크다운 없이 답해. 시간을 직접 물어볼 때만 참고할 한국 시간은 '+(/시간|오늘|지금|며칠|날짜|요일|몇 시|몇시/.test(question)?now:'생략')},...h.map(({role,content})=>({role,content}))];

const abort=new AbortController();
res.once('close',()=>abort.abort());
const r=await fetch(base+'/v1/chat/completions',{
 method:'POST',headers:{'Content-Type':'application/json'},
 body:JSON.stringify({model:'qwen',messages,stream:true,max_tokens:think?896:384,
 temperature:think?0.6:0.4,top_p:0.95,chat_template_kwargs:{enable_thinking:think}}),
 signal:AbortSignal.any([abort.signal,AbortSignal.timeout(45000)])
});
if(!r.ok)return end(503,{});
let reply='',pending='',done=false;
const decoder=new TextDecoder();
for await(const chunk of r.body){
 pending+=decoder.decode(chunk,{stream:true});
 const lines=pending.split('\n');
 pending=lines.pop();
 for(const line of lines){
  if(!line.startsWith('data:'))continue;
  const data=line.slice(5).trim();
  if(data==='[DONE]'){done=true;break}
  const token=JSON.parse(data).choices[0]?.delta?.content;
  if(!token)continue;
  reply+=token;
  if(streaming){
   if(!res.headersSent)res.writeHead(200,{'Content-Type':'application/x-ndjson','Cache-Control':'no-store, no-transform','X-Accel-Buffering':'no'});
   res.write(JSON.stringify({token})+'\n')
  }
 }
}
if(!done||!reply.trim())throw Error('Incomplete response');
if(streaming)return res.end('{"done":true}\n');
return end(200,{reply:reply.trim()})
}finally{active--}
}catch{if(res.headersSent)return res.end();return end(503,{})}
});
server.listen(18763,'127.0.0.1',()=>{
startVoice();
stt=require('node:child_process').spawn(path.join(dir,'stt/Release/whisper-server.exe'),['-m',path.join(dir,'turbo.bin'),'--host','127.0.0.1','--port','18765','-l','ko','-t','6'],{stdio:['ignore','ignore','ignore'],windowsHide:true});
gpu=require('node:child_process').spawn(path.join(dir,'llama/llama-server.exe'),['-m',path.join(dir,'q3.gguf'),'--host','127.0.0.1','--port','18764','-ngl','99','-c','12288','--reasoning','on','--reasoning-budget','512','-np','1','--alias','qwen'],{stdio:'inherit',windowsHide:true});
gpu.on('exit',code=>process.exit(code||0));console.log('http://127.0.0.1:18763/')
});
process.on('exit',()=>{gpu?.kill();stt?.kill();synth?.kill()});






