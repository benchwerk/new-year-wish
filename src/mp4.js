// Writes an MP4 file from encoded H.264 pictures and AAC sound. No library, nothing leaves the computer.
const te=new TextEncoder(),cat=a=>{const n=a.reduce((s,x)=>s+x.length,0),o=new Uint8Array(n);let i=0;for(const x of a){o.set(x,i);i+=x.length}return o};
const u8=(...v)=>Uint8Array.from(v),u16=v=>u8(v>>8&255,v&255),u32=v=>u8(v>>>24,v>>>16&255,v>>>8&255,v&255),str=s=>te.encode(s),zero=n=>new Uint8Array(n);
const box=(type,...parts)=>{const b=cat(parts);return cat([u32(b.length+8),str(type),b])},full=(type,ver,flags,...p)=>box(type,u32(ver*0x1000000+flags),...p);
const MATRIX=cat([0x10000,0,0,0,0x10000,0,0,0,0x40000000].map(u32));
const list32=a=>{const o=new Uint8Array(a.length*4),d=new DataView(o.buffer);a.forEach((v,i)=>d.setUint32(i*4,v));return o};
const runs=a=>{const r=[];for(const v of a){const l=r.at(-1);if(l&&l[1]===v)l[0]++;else r.push([1,v])}return r};
const descr=(tag,...p)=>{const b=cat(p);return cat([u8(tag,0x80,0x80,0x80,b.length),b])};

/** video: {width,height,avcC,scale,samples:[{data,dur,key}]}, audio: {rate,channels,asc,skip,samples:[{data,dur}]} */
export function mp4({video:v,audio:a}){
  const MS=1000,tracks=[{...v,id:1},{...a,id:2,scale:a.rate}];
  for(const t of tracks){t.len=t.samples.reduce((s,x)=>s+x.dur,0)-(t.skip||0);t.ms=Math.round(t.len/t.scale*MS)}tracks[1].ms=Math.min(tracks[1].ms,tracks[0].ms);
  // sound and pictures are laid down in time order, so players can stream the file
  const order=[];for(const t of tracks){let at=0;for(const s of t.samples){order.push({t,s,at:at/t.scale});at+=s.dur}}order.sort((x,y)=>x.at-y.at||x.t.id-y.t.id);
  const moov=base=>{let p=base;for(const t of tracks)t.off=[];for(const o of order){o.t.off.push(p);p+=o.s.data.length}
    const trak=t=>{const vid=t.id===1,entry=vid
      ?box('avc1',zero(6),u16(1),zero(16),u16(t.width),u16(t.height),u32(0x480000),u32(0x480000),u32(0),u16(1),zero(32),u16(24),u16(0xffff),box('avcC',t.avcC),box('colr',str('nclx'),u16(1),u16(1),u16(1),u8(0)))
      :box('mp4a',zero(6),u16(1),zero(8),u16(t.channels),u16(16),u32(0),u32(t.rate*65536),full('esds',0,0,descr(3,u16(2),u8(0),descr(4,u8(0x40,0x15,0,0,0),u32(0),u32(0),descr(5,t.asc)),descr(6,u8(2)))));
      const st=runs(t.samples.map(s=>s.dur));
      return box('trak',full('tkhd',0,3,u32(0),u32(0),u32(t.id),u32(0),u32(t.ms),zero(8),u16(0),u16(vid?0:1),u16(vid?0:0x100),u16(0),MATRIX,u32(vid?t.width*65536:0),u32(vid?t.height*65536:0)),
        box('edts',full('elst',0,0,u32(1),u32(t.ms),u32(t.skip||0),u32(0x10000))),
        box('mdia',full('mdhd',0,0,u32(0),u32(0),u32(t.scale),u32(t.samples.reduce((s,x)=>s+x.dur,0)),u16(0x55c4),u16(0)),full('hdlr',0,0,u32(0),str(vid?'vide':'soun'),zero(12),str(vid?'video\0':'sound\0')),
          box('minf',vid?full('vmhd',0,1,zero(8)):full('smhd',0,0,zero(4)),box('dinf',full('dref',0,0,u32(1),full('url ',0,1))),
            box('stbl',full('stsd',0,0,u32(1),entry),full('stts',0,0,u32(st.length),list32(st.flat())),...(vid?[full('stss',0,0,u32(t.samples.filter(s=>s.key).length),list32(t.samples.flatMap((s,i)=>s.key?[i+1]:[])))]:[]),
              full('stsc',0,0,u32(1),u32(1),u32(1),u32(1)),full('stsz',0,0,u32(0),u32(t.samples.length),list32(t.samples.map(s=>s.data.length))),full('stco',0,0,u32(t.off.length),list32(t.off)),...(vid?[]:[full('sgpd',1,0,str('roll'),u32(2),u32(1),u16(0xffff)),full('sbgp',0,0,str('roll'),u32(1),u32(t.samples.length),u32(1))])))))};
    return box('moov',full('mvhd',0,0,u32(0),u32(0),u32(MS),u32(Math.max(...tracks.map(t=>t.ms))),u32(0x10000),u16(0x100),zero(10),MATRIX,zero(24),u32(3)),...tracks.map(trak))};
  const head=box('ftyp',str('isom'),u32(512),str('isomiso2avc1mp41')),size=moov(0).length,body=order.map(o=>o.s.data),n=body.reduce((s,x)=>s+x.length,0);
  return new Blob([head,moov(head.length+size+8),u32(n+8),str('mdat'),...body],{type:'video/mp4'});
}
