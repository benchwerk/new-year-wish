const $=id=>document.getElementById(id),say=t=>$('status').textContent=t;
let film,save,canSave,sound,busy=false,stopped=false,url;
const START='It takes a few minutes. Your name and the video stay on this computer.';
const NO_SAVE='This browser can’t save the video. Please use a recent Chrome or Edge on Windows or Mac.';
let lost=false;$('c').addEventListener('webglcontextlost',()=>lost=true);
const problem=e=>{console.error(e);say(lost?'The graphics chip was reset. Reload this page and try again.':e.message==='no encoder'?NO_SAVE:'Something went wrong. Reload this page and try again. ('+e.message+')')};
try{
  film=await import('film');({save,canSave}=await import('save'));
  sound=await new OfflineAudioContext(2,48000,48000).decodeAudioData(await(await fetch(FILES['score.m4a'])).arrayBuffer());
  film.setName('');film.frame(5);if(await canSave($('c')))say(START);else{$('make').disabled=true;say(NO_SAVE)}window.ready=true;
}catch(e){$('make').disabled=true;if(document.createElement('canvas').getContext('webgl2'))problem(e);else{say('This page needs WebGL 2. Please use a recent Chrome or Edge on Windows or Mac.');console.error(e)}}
const show=(...ids)=>{for(const id of['make','cancel','download','share','bar'])$(id).hidden=!ids.includes(id);const again=ids.includes('download');$('make').classList.toggle('again',again);$('make').textContent=again?'Make another one':'Make my video'};
const poster=()=>{const typed=$('name').value,used=film.setName(typed);film.frame(15.4);return /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(typed)?`Emoji are left out. The film will say “${used?'from '+used:'Happy New Year'}”.`:$('make').disabled?NO_SAVE:START};
const ready=text=>{$('film').hidden=false;$('c').hidden=true;show('download',...($('share').onclick?['share']:[]),'make');say(text)};
let wait;$('name').oninput=()=>{clearTimeout(wait);wait=setTimeout(()=>{if(!busy){$('film').pause();$('film').hidden=true;$('c').hidden=false;const text=poster();show('make',...(url?['download']:[]));say(url?text+' The download is still your last video.':text)}},250)};
$('cancel').onclick=()=>stopped=true;
$('form').onsubmit=async e=>{e.preventDefault();if(busy)return;clearTimeout(wait);busy=true;stopped=false;$('name').disabled=true;$('film').pause();$('film').hidden=true;$('c').hidden=false;show('cancel','bar');
  let awake;try{awake=await navigator.wakeLock?.request('screen')}catch{}
  try{film.setName($('name').value);const t0=performance.now();let said=0;
    const file=await save({canvas:$('c'),draw:film.frame,seconds:window.testSeconds||film.seconds,from:window.testFrom,sound,stop:()=>stopped,progress:p=>{$('bar').value=p;const now=performance.now(),left=(now-t0)/p*(1-p)/1000;if(now-said>3000){said=now;say(p<.03?'Drawing your film…':`${Math.round(p*100)}% done, about ${left<60?Math.max(5,Math.ceil(left/5)*5)+' seconds':Math.ceil(left/60)+' minutes'} left. Keep this tab open.`)}}});
    if(!file){if(url)ready('Stopped. Your earlier video is still here.');else{show('make');poster();say('Stopped. Nothing was saved.')}}
    else{if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(file);window.lastFile=file;const mp4=new File([file],'happy-new-year-2027.mp4',{type:'video/mp4'});
      $('film').src=url;$('download').href=url;$('download').download=mp4.name;
      $('share').onclick=navigator.canShare?.({files:[mp4]})?()=>navigator.share({files:[mp4]}).catch(()=>{}):null;
      ready('Your video is ready. Download it, then send it on WhatsApp or post it.');$('film').play().catch(()=>{})}
  }catch(e){if(url)ready('');else show('make');problem(e)}
  awake?.release();busy=false;$('name').disabled=false};
