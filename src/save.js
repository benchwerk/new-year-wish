import{mp4}from'./mp4.js';
const FPS=30,RATE=48000;
const ac={codec:'mp4a.40.2',sampleRate:RATE,numberOfChannels:2,bitrate:192000};
// setTimeout slows down to once a second in a tab that isn't in front; messages don't
const pipe=new MessageChannel(),turns=[];pipe.port1.onmessage=()=>turns.shift()();
const turn=()=>new Promise(r=>{turns.push(r);pipe.port2.postMessage(0)});
const planar=(l,r,at)=>{const d=new Float32Array(l.length*2);d.set(l);d.set(r,l.length);return new AudioData({format:'f32-planar',sampleRate:RATE,numberOfFrames:l.length,numberOfChannels:2,timestamp:Math.round(at*1e6/RATE),data:d})};

async function videoConfig(width,height){
  if(!window.VideoEncoder||!window.AudioEncoder||!(await AudioEncoder.isConfigSupported(ac)).supported)return;
  for(const codec of['avc1.640028','avc1.4d0028','avc1.42002a']){const c={codec,width,height,bitrate:9e6,framerate:FPS,avc:{format:'avc'},latencyMode:'quality'};if((await VideoEncoder.isConfigSupported(c)).supported)return c}
}
export const canSave=async canvas=>!!await videoConfig(canvas.width,canvas.height);

/** AAC encoders put silence in front of the sound, and how much depends on the computer. Sends a click through to measure it. */
async function silence(){
  const AT=4800,click=new Float32Array(14400);for(let i=0;i<48;i++)click[AT+i]=.8*Math.sin(i/48*Math.PI);
  try{let config,fail;const parts=[],out=[];
    const enc=new AudioEncoder({output:(c,m)=>{config??=m?.decoderConfig;parts.push(c)},error:e=>fail=e});enc.configure(ac);const a=planar(click,click,0);enc.encode(a);a.close();await enc.flush();enc.close();
    const dec=new AudioDecoder({output:d=>{const x=new Float32Array(d.numberOfFrames);d.copyTo(x,{planeIndex:0,format:'f32-planar'});out.push(...x);d.close()},error:e=>fail=e});dec.configure(config);parts.forEach(c=>dec.decode(c));await dec.flush();dec.close();
    if(fail)throw fail;let top=0;out.forEach((v,i)=>{if(Math.abs(v)>Math.abs(out[top]))top=i});const n=top-AT-24;return Math.abs(out[top])>.1&&n>=0&&n<8192?n:2112;
  }catch{return 2112}
}

/** Draws every picture, adds the sound, and returns an MP4 file. draw(t) must paint time t on the canvas. */
export async function save({canvas,draw,seconds,from=0,sound,progress=()=>{},stop=()=>false}){
  const vc=await videoConfig(canvas.width,canvas.height);if(!vc)throw new Error('no encoder');
  const vs=[],as=[];let avcC,asc,fail;const bytes=b=>new Uint8Array(ArrayBuffer.isView(b)?b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength):b.slice(0));
  const take=(list,extra)=>(c,m)=>{const data=new Uint8Array(c.byteLength);c.copyTo(data);list.push({data,key:c.type==='key',...extra});return m?.decoderConfig?.description};
  const tv=take(vs,{dur:1}),ta=take(as,{dur:1024});
  const ve=new VideoEncoder({output:(c,m)=>{const d=tv(c,m);if(d)avcC=bytes(d)},error:e=>fail=e}),ae=new AudioEncoder({output:(c,m)=>{const d=ta(c,m);if(d)asc=bytes(d)},error:e=>fail=e});
  ve.configure(vc);ae.configure(ac);
  const n=Math.round(seconds*FPS);
  for(let i=0;i<n;i++){if(fail)throw fail;if(stop()){ve.close();ae.close();return null}
    draw(from+i/FPS);const f=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/FPS),duration:Math.round(1e6/FPS)});ve.encode(f,{keyFrame:i%60===0});f.close();
    while(ve.encodeQueueSize>4)await new Promise(r=>{ve.addEventListener('dequeue',r,{once:true});setTimeout(r,500)});progress((i+1)/n);await turn()}
  const L=sound.getChannelData(0),R=sound.getChannelData(sound.numberOfChannels>1?1:0),N=Math.round(seconds*RATE),F=Math.round(from*RATE);
  for(let i=0;i<N;i+=4800){const m=Math.min(4800,N-i,L.length-F-i);if(m<=0)break;const a=planar(L.subarray(F+i,F+i+m),R.subarray(F+i,F+i+m),i);ae.encode(a);a.close()}
  await ve.flush();await ae.flush();if(fail)throw fail;ve.close();ae.close();
  const skip=await silence();
  return mp4({video:{width:canvas.width,height:canvas.height,scale:FPS,avcC,samples:vs},audio:{rate:RATE,channels:2,asc,skip,samples:as}});
}
