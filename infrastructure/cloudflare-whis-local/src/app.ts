// ─── Single Unified UI for Whis-Local AI ─────────────────────────────────────

export function getAppUI(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Whis Local - AI Interview Assistant</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
:root{--bg:#0a0a14;--bg2:#12121e;--bg3:#1a1a2e;--bg4:#222240;--text:#e0e0f0;--text2:#a0a0c0;--text3:#666688;--accent:#6c5ce7;--accent2:#a29bfe;--accent-dim:rgba(108,92,231,0.15);--green:#00b894;--green-dim:rgba(0,184,148,0.15);--red:#e74c3c;--red-dim:rgba(231,76,60,0.15);--yellow:#fdcb6e;--border:#2a2a44;--radius:12px;--radius-sm:8px}
html,body{height:100%;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:var(--bg);color:var(--text)}
a{color:var(--accent2);text-decoration:none}a:hover{text-decoration:underline}
.app{display:flex;height:100vh}
.sidebar{width:300px;background:var(--bg2);border-right:1px solid var(--border);display:flex;flex-direction:column;flex-shrink:0}
.sidebar-header{padding:16px;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:10px}
.sidebar-header h1{font-size:16px;font-weight:700;background:linear-gradient(135deg,var(--accent),var(--accent2));-webkit-background-clip:text;-webkit-text-fill-color:transparent;flex:1}
.sidebar-header .status-dot{width:8px;height:8px;border-radius:50%;background:var(--text3);flex-shrink:0}
.sidebar-header .status-dot.ok{background:var(--green)}
.sidebar-header .status-dot.err{background:var(--red)}
.sidebar-header .status-text{font-size:10px;color:var(--text3)}
.modes{padding:12px}
.modes h3{font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:8px}
.mode-btn{width:100%;padding:10px 12px;background:var(--bg);border:1px solid var(--border);border-radius:var(--radius-sm);color:var(--text2);cursor:pointer;font-size:13px;text-align:left;margin-bottom:4px;transition:all .15s;display:flex;align-items:center;gap:8px}
.mode-btn:hover{border-color:var(--accent);color:var(--text)}
.mode-btn.active{border-color:var(--accent);background:var(--accent-dim);color:var(--accent2)}
.mode-btn .icon{font-size:16px}
.transcript-section{flex:1;overflow:hidden;display:flex;flex-direction:column;padding:12px}
.transcript-section h3{font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:8px;display:flex;align-items:center;gap:6px}
.transcript-section h3 .live{width:6px;height:6px;border-radius:50%;background:var(--red);display:none}
.transcript-section h3 .live.on{display:inline-block;animation:pulse 1s infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}
.transcript-box{flex:1;background:var(--bg);border:1px solid var(--border);border-radius:var(--radius-sm);padding:10px;overflow-y:auto;font-size:12px;line-height:1.6;color:var(--text2)}
.transcript-box::-webkit-scrollbar{width:3px}
.transcript-box::-webkit-scrollbar-thumb{background:var(--border);border-radius:2px}
.transcript-line{padding:2px 0;border-bottom:1px solid rgba(255,255,255,0.03)}
.transcript-line .time{color:var(--text3);font-size:10px;margin-right:6px}
.transcript-line .text{color:var(--text2)}
.transcript-line:last-child .text{color:var(--text)}
.transcript-empty{color:var(--text3);font-style:italic;text-align:center;padding:40px 0}
.sidebar-footer{padding:12px;border-top:1px solid var(--border);display:flex;flex-direction:column;gap:4px}
.sidebar-footer button{width:100%;padding:8px;background:var(--bg);border:1px solid var(--border);border-radius:var(--radius-sm);color:var(--text2);cursor:pointer;font-size:12px;transition:all .15s;text-align:left}
.sidebar-footer button:hover{border-color:var(--accent);color:var(--text)}
.main{flex:1;display:flex;flex-direction:column;min-width:0}
.main-header{padding:12px 20px;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:12px}
.main-header h2{font-size:14px;font-weight:600;flex:1}
.main-header .mode-tag{font-size:11px;padding:3px 10px;background:var(--accent-dim);color:var(--accent2);border-radius:12px;font-weight:500}
.answer-area{flex:1;overflow-y:auto;padding:20px}
.answer-area::-webkit-scrollbar{width:5px}
.answer-area::-webkit-scrollbar-thumb{background:var(--border);border-radius:3px}
.answer-content{max-width:800px;margin:0 auto;line-height:1.7;font-size:15px;white-space:pre-wrap;word-wrap:break-word}
.answer-content .cursor{display:inline-block;width:2px;height:16px;background:var(--accent);animation:blink .8s infinite;vertical-align:middle}
@keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
.answer-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;text-align:center;color:var(--text3)}
.answer-empty h2{font-size:22px;color:var(--text2);margin-bottom:8px}
.answer-empty p{font-size:13px;max-width:400px;margin:0 auto}
.answer-empty .features{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:24px;max-width:440px;width:100%}
.answer-empty .feat{background:var(--bg2);border:1px solid var(--border);border-radius:var(--radius-sm);padding:12px;text-align:left}
.answer-empty .feat .fi{font-size:18px;margin-bottom:4px}
.answer-empty .feat h4{font-size:12px;margin-bottom:2px;color:var(--text2)}
.answer-empty .feat p{font-size:11px;color:var(--text3)}
.input-area{padding:16px 20px;border-top:1px solid var(--border)}
.input-wrap{max-width:800px;margin:0 auto}
.input-box{background:var(--bg3);border:1px solid var(--border);border-radius:var(--radius);display:flex;align-items:flex-end;padding:8px;gap:8px;transition:border-color .2s}
.input-box:focus-within{border-color:var(--accent)}
.input-box textarea{flex:1;background:none;border:none;color:var(--text);font-size:14px;line-height:1.5;resize:none;outline:none;font-family:inherit;padding:6px 8px;max-height:120px;min-height:24px}
.input-box textarea::placeholder{color:var(--text3)}
.btn-mic{background:var(--bg2);border:1px solid var(--border);color:var(--text2);width:36px;height:36px;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:all .2s;font-size:16px}
.btn-mic:hover{border-color:var(--accent);color:var(--text)}
.btn-mic.recording{background:var(--red-dim);border-color:var(--red);color:var(--red);animation:pulse-mic 1.5s infinite}
@keyframes pulse-mic{0%,100%{opacity:1}50%{opacity:.6}}
.btn-send{background:var(--accent);border:none;color:#fff;width:36px;height:36px;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:background .2s,opacity .2s}
.btn-send:hover{background:var(--accent2)}
.btn-send:disabled{opacity:.3;cursor:not-allowed}
.mic-status{font-size:11px;color:var(--text3);margin-top:4px;text-align:center;min-height:16px}
.input-hint{text-align:center;font-size:11px;color:var(--text3);margin-top:4px}
.hotkeys{display:flex;gap:6px;justify-content:center;padding:8px;border-top:1px solid var(--border);font-size:10px;color:var(--text3);flex-wrap:wrap}
.hotkeys kbd{background:var(--bg3);border:1px solid var(--border);border-radius:3px;padding:1px 5px;font-family:inherit;color:var(--text2)}
.modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;z-index:100}
.modal{background:var(--bg2);border:1px solid var(--border);border-radius:var(--radius);padding:24px;max-width:460px;width:90%;box-shadow:0 4px 24px rgba(0,0,0,0.5)}
.modal h3{font-size:18px;font-weight:600;margin-bottom:16px;color:var(--accent2)}
.modal .field{margin-bottom:14px}
.modal .field label{display:block;font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px}
.modal .field input,.modal .field select{width:100%;padding:8px 12px;background:var(--bg);border:1px solid var(--border);border-radius:var(--radius-sm);color:var(--text);font-size:13px;outline:none}
.modal .field input:focus,.modal .field select:focus{border-color:var(--accent)}
.modal .field .hint{font-size:10px;color:var(--text3);margin-top:3px}
.modal .btn-row{display:flex;gap:8px;margin-top:16px}
.modal .btn{padding:8px 18px;border-radius:var(--radius-sm);font-size:13px;cursor:pointer;border:1px solid var(--border);transition:all .15s;background:var(--bg);color:var(--text2)}
.modal .btn.primary{background:var(--accent);color:#fff;border-color:var(--accent)}
.modal .btn.primary:hover{background:var(--accent2)}
.modal .btn:hover{border-color:var(--accent)}
.modal .hotkey-info{margin-top:16px;padding-top:12px;border-top:1px solid var(--border);font-size:11px;color:var(--text3);line-height:1.8}
.modal .hotkey-info kbd{background:var(--bg);border:1px solid var(--border);border-radius:3px;padding:1px 5px;font-family:inherit;color:var(--text2)}
@media(max-width:700px){.sidebar{display:none}}
</style>
</head>
<body>
<div class="app">
  <div class="sidebar">
    <div class="sidebar-header">
      <h1>WHIS LOCAL</h1>
      <div class="status-dot" id="statusDot" title="Checking..."></div>
    </div>
    <div class="modes">
      <h3>Interview Mode</h3>
      <button class="mode-btn active" data-mode="coding"><span class="icon">&#128187;</span> Coding</button>
      <button class="mode-btn" data-mode="system-design"><span class="icon">&#127959;</span> System Design</button>
      <button class="mode-btn" data-mode="behavioral"><span class="icon">&#128100;</span> Behavioral</button>
      <button class="mode-btn" data-mode="general"><span class="icon">&#128161;</span> General</button>
    </div>
    <div class="transcript-section">
      <h3><span class="live" id="liveDot"></span>Live Transcript <span id="lineCount" style="margin-left:auto;font-size:10px"></span></h3>
      <div class="transcript-box" id="transcriptBox"><div class="transcript-empty">Click mic to start listening...</div></div>
    </div>
    <div class="sidebar-footer">
      <a href="/download" target="_blank" style="display:block;width:100%;padding:8px;background:var(--accent-dim);border:1px solid var(--accent);border-radius:var(--radius-sm);color:var(--accent2);cursor:pointer;font-size:12px;text-align:center;text-decoration:none;transition:all .15s;font-weight:600">&#11015; Download for Windows</a>
      <button onclick="openSettings()">&#9881; Settings</button>
      <button onclick="window.open('https://ai-universal-assistant.ashokkunchla.workers.dev','_blank')">&#128273; Get API Key</button>
      <button onclick="window.open('/api/health','_blank')">&#128200; Health Check</button>
    </div>
  </div>
  <div class="main">
    <div class="main-header"><h2>Answer</h2><span class="mode-tag" id="modeTag">coding</span></div>
    <div class="answer-area" id="answerArea">
      <div class="answer-empty" id="answerEmpty">
        <h2>Whis Local AI</h2>
        <p>AI-powered interview assistant. Select a mode, type or speak your question.</p>
        <div class="features">
          <div class="feat"><div class="fi">&#128187;</div><h4>Coding</h4><p>DSA, algorithms, code</p></div>
          <div class="feat"><div class="fi">&#127959;</div><h4>System Design</h4><p>Architecture, scaling</p></div>
          <div class="feat"><div class="fi">&#128100;</div><h4>Behavioral</h4><p>STAR method answers</p></div>
          <div class="feat" style="border-color:var(--accent)"><div class="fi">&#11015;</div><h4><a href="/download" style="color:var(--accent2)">Download App</a></h4><p>Windows overlay</p></div>
        </div>
      </div>
      <div class="answer-content" id="answerContent" style="display:none"></div>
    </div>
    <div class="input-area">
      <div class="input-wrap">
        <div class="input-box">
          <textarea id="userInput" rows="1" placeholder="Type your interview question..." autofocus></textarea>
          <button class="btn-mic" id="btnMic" title="Record audio">&#127908;</button>
          <button class="btn-send" id="btnSend" title="Send">&#10148;</button>
        </div>
        <div class="mic-status" id="micStatus"></div>
        <div class="input-hint">Ctrl+Enter to send | Click mic for voice</div>
      </div>
    </div>
    <div class="hotkeys"><span><kbd>Ctrl+Enter</kbd> Send</span><span><kbd>Ctrl+M</kbd> Mic</span><span><kbd>Ctrl+,</kbd> Settings</span></div>
  </div>
</div>
<div class="modal-overlay" id="modalOverlay" style="display:none">
  <div class="modal">
    <h3>Settings</h3>
    <div class="field"><label>Backend URL</label><input type="text" id="settingUrl" placeholder="https://whis-local-ai.ashokkunchla.workers.dev"><div class="hint">Cloudflare Workers AI endpoint</div></div>
    <div class="field"><label>API Key <span style="color:var(--green);font-size:10px">FROM AI-ASSISTANCE</span></label><input type="password" id="settingKey" placeholder="Get key from AI-Assistance"><div class="hint">Generate at AI-Assistance &gt; API Keys</div></div>
    <div class="field"><label>Speech Language</label><select id="settingLang"><option value="en-US">English (US)</option><option value="en-GB">English (UK)</option><option value="hi-IN">Hindi</option><option value="es-ES">Spanish</option><option value="fr-FR">French</option><option value="de-DE">German</option><option value="ja-JP">Japanese</option><option value="zh-CN">Chinese</option></select></div>
    <div class="btn-row"><button class="btn primary" onclick="saveSettings()">Save</button><button class="btn" onclick="closeSettings()">Cancel</button><button class="btn" onclick="testConn()">Test</button></div>
    <div id="testResult" style="margin-top:10px;font-size:12px;min-height:16px"></div>
    <div class="hotkey-info"><strong>Shortcuts:</strong><br><kbd>Ctrl+Enter</kbd> Send<br><kbd>Ctrl+M</kbd> Toggle mic<br><kbd>Ctrl+,</kbd> Settings<br><kbd>Escape</kbd> Close</div>
  </div>
</div>
<script>
(function(){
var D='https://whis-local-ai.ashokkunchla.workers.dev';
var apiUrl=localStorage.getItem('whis-url')||D;
var apiKey=sessionStorage.getItem('whis-key')||localStorage.getItem('whis-key')||'';
var speechLang=localStorage.getItem('whis-lang')||'en-US';
var currentMode='coding';
var isStreaming=false;
var abortCtrl=null;
var transcriptLines=[];
var recognition=null;
var isListening=false;
var $=function(s){return document.querySelector(s)};
var userInput=$('#userInput'),btnSend=$('#btnSend'),btnMic=$('#btnMic'),micStatus=$('#micStatus'),
  answerContent=$('#answerContent'),answerEmpty=$('#answerEmpty'),transcriptBox=$('#transcriptBox'),
  statusDot=$('#statusDot'),liveDot=$('#liveDot'),lineCount=$('#lineCount'),modeTag=$('#modeTag');

function redactKey(k){return k ? k.slice(0,4)+'****'+k.slice(-4) : ''}

window.openSettings=function(){
  $('#settingUrl').value=apiUrl;
  $('#settingKey').value=apiKey;
  $('#settingLang').value=speechLang;
  $('#modalOverlay').style.display='flex';
};
window.closeSettings=function(){$('#modalOverlay').style.display='none'};
window.saveSettings=function(){
  apiUrl=$('#settingUrl').value.trim()||D;
  apiKey=$('#settingKey').value.trim();
  speechLang=$('#settingLang').value;
  localStorage.setItem('whis-url',apiUrl);
  sessionStorage.setItem('whis-key',apiKey);
  localStorage.setItem('whis-lang',speechLang);
  closeSettings();
  checkHealth();
};
window.testConn=function(){
  var tr=$('#testResult');
  tr.textContent='Testing...';
  tr.style.color='';
  fetch(apiUrl+'/api/health').then(function(r){
    if(!r.ok)throw new Error('HTTP '+r.status);
    return r.json();
  }).then(function(d){
    tr.style.color=d.status==='ok'?'var(--green)':'var(--red)';
    tr.textContent=d.status==='ok'?'Connected! AI: '+(d.ai?'Active':'Missing'):'Error';
  }).catch(function(e){
    tr.style.color='var(--red)';
    tr.textContent='Failed: '+e.message;
  });
};

function checkHealth(){
  fetch(apiUrl+'/api/health').then(function(r){
    if(!r.ok)throw new Error('HTTP '+r.status);
    return r.json();
  }).then(function(d){
    statusDot.className='status-dot '+(d.status==='ok'?'ok':'err');
    statusDot.title=d.status==='ok'?'Connected':'Error';
  }).catch(function(){
    statusDot.className='status-dot err';
    statusDot.title='Offline';
  });
}

document.querySelectorAll('.mode-btn').forEach(function(btn){
  btn.addEventListener('click',function(){
    currentMode=btn.dataset.mode;
    document.querySelectorAll('.mode-btn').forEach(function(b){b.classList.toggle('active',b.dataset.mode===currentMode)});
    modeTag.textContent=currentMode;
  });
});

function addTranscriptLine(text,isFinal){
  var now=new Date();
  var time=now.toLocaleTimeString('en-US',{hour12:false,hour:'2-digit',minute:'2-digit',second:'2-digit'});
  var empty=transcriptBox.querySelector('.transcript-empty');
  if(empty)empty.remove();
  if(!isFinal&&transcriptLines.length>0&&transcriptLines[transcriptLines.length-1].partial){
    transcriptLines[transcriptLines.length-1].text=text;
    transcriptLines[transcriptLines.length-1].time=time;
  }else{
    transcriptLines.push({text:text,time:time,partial:!isFinal});
  }
  if(isFinal)transcriptLines.forEach(function(l,i){if(i<transcriptLines.length-1)l.partial=false});
  renderTranscript();
}

function renderTranscript(){
  transcriptBox.innerHTML=transcriptLines.map(function(line,i){
    var style=i===transcriptLines.length-1&&!line.partial?'color:var(--text)':'color:var(--text2)';
    return '<div class="transcript-line"><span class="time">'+line.time+'</span><span class="text" style="'+style+'">'+esc(line.text)+(line.partial?'<span class="cursor"></span>':'')+'</span></div>';
  }).join('');
  lineCount.textContent=transcriptLines.length>0?'('+transcriptLines.length+')':'';
  transcriptBox.scrollTop=transcriptBox.scrollHeight;
}

function startListening(){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){micStatus.textContent='Speech not supported in this browser';return}
  recognition=new SR();
  recognition.continuous=true;
  recognition.interimResults=true;
  recognition.lang=speechLang;
  recognition.onstart=function(){isListening=true;btnMic.classList.add('recording');micStatus.textContent='Listening...';liveDot.classList.add('on')};
  recognition.onresult=function(e){
    var interim='',final='';
    for(var i=e.resultIndex;i<e.results.length;i++){
      var t=e.results[i][0].transcript;
      if(e.results[i].isFinal)final+=t;else interim+=t;
    }
    if(interim)addTranscriptLine(interim,false);
    if(final)addTranscriptLine(final,true);
  };
  recognition.onerror=function(e){if(e.error!=='no-speech')micStatus.textContent='Error: '+e.error};
  recognition.onend=function(){if(isListening)try{recognition.start()}catch(e){}};
  try{recognition.start()}catch(e){micStatus.textContent='Failed to start mic'}
}

function stopListening(){
  isListening=false;
  if(recognition)try{recognition.stop()}catch(e){}
  btnMic.classList.remove('recording');
  micStatus.textContent='';
  liveDot.classList.remove('on');
}

btnMic.addEventListener('click',function(){if(isListening)stopListening();else startListening()});

function askAI(question){
  if(!question.trim()||isStreaming)return;
  var prompts={
    coding:'You are an expert coding interview assistant. Solve coding problems with clear, efficient solutions. Include time/space complexity. Be concise and direct.',
    'system-design':'You are a system design interview expert. Provide structured answers covering requirements, architecture, scaling, and trade-offs.',
    behavioral:'You are a behavioral interview coach. Use the STAR method. Be concise and impactful.',
    general:'You are a helpful interview assistant. Provide clear, concise answers.'
  };
  if(abortCtrl)abortCtrl.abort();
  answerEmpty.style.display='none';
  answerContent.style.display='block';
  answerContent.innerHTML='<span class="cursor"></span>';
  isStreaming=true;
  btnSend.disabled=true;
  var headers={'Content-Type':'application/json'};
  if(apiKey)headers['Authorization']='Bearer '+apiKey;
  abortCtrl=new AbortController();
  fetch(apiUrl+'/api/ai',{
    method:'POST',headers:headers,
    body:JSON.stringify({messages:[{role:'user',content:question}],system:prompts[currentMode]||prompts.coding,max_tokens:2000,temperature:0.3,stream:true}),
    signal:abortCtrl.signal
  }).then(function(r){
    if(!r.ok)throw new Error('HTTP '+r.status);
    var reader=r.body.getReader();
    var decoder=new TextDecoder();
    var buffer='',fullAnswer='';
    function read(){
      return reader.read().then(function(result){
        if(result.done){
          answerContent.textContent=fullAnswer;
          isStreaming=false;
          abortCtrl=null;
          btnSend.disabled=false;
          return;
        }
        buffer+=decoder.decode(result.value,{stream:true});
        var blocks=buffer.split('\\n\\n');
        buffer=blocks.pop();
        for(var b=0;b<blocks.length;b++){
          var lines=blocks[b].split('\\n');
          for(var i=0;i<lines.length;i++){
            if(lines[i].indexOf('data: ')===0){
              var data=lines[i].slice(6);
              if(data==='[DONE]')continue;
              try{
                var p=JSON.parse(data);
                if(p.error)throw new Error(p.error);
                if(p.token){
                  fullAnswer+=p.token;
                  var cur=answerContent.querySelector('.cursor');
                  if(cur)cur.remove();
                  answerContent.appendChild(document.createTextNode(p.token));
                  var nc=document.createElement('span');
                  nc.className='cursor';
                  answerContent.appendChild(nc);
                  $('#answerArea').scrollTop=99999;
                }
              }catch(e){}
            }
          }
        }
        return read();
      });
    }
    return read();
  }).catch(function(e){
    if(e.name!=='AbortError'){
      answerContent.textContent='[Error: '+e.message+']';
    }
    isStreaming=false;
    abortCtrl=null;
    btnSend.disabled=false;
  });
}

userInput.addEventListener('keydown',function(e){
  if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){
    e.preventDefault();
    askAI(userInput.value);
  }
});
userInput.addEventListener('input',function(){userInput.style.height='auto';userInput.style.height=Math.min(userInput.scrollHeight,120)+'px'});
btnSend.addEventListener('click',function(){askAI(userInput.value)});
document.addEventListener('keydown',function(e){
  if(e.ctrlKey&&e.key==='m'){e.preventDefault();btnMic.click()}
  if(e.ctrlKey&&e.key===','){e.preventDefault();openSettings()}
  if(e.key==='Escape')closeSettings();
});
$('#modalOverlay').addEventListener('click',function(e){if(e.target===$('#modalOverlay'))closeSettings()});
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;')}
checkHealth();setInterval(checkHealth,30000);
})();
</script>
</body>
</html>`;
}
