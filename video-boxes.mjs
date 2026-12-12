// Inspect ISO BMFF top-level boxes using bounded reads, never load media payloads.
export async function inspectBoxes(file) {
 const boxes=[]; let offset=0;
 while(offset<file.size){
  if(boxes.length>=10000 || file.size-offset<8) throw Error('Invalid or unsupported container');
  const bytes=await file.slice(offset,Math.min(offset+16,file.size)).arrayBuffer();
  const view=new DataView(bytes); let size=view.getUint32(0); let header=8;
  const type=String.fromCharCode(...new Uint8Array(bytes,4,4));
  if(size===1){if(bytes.byteLength<16)throw Error('Truncated extended header');size=Number(view.getBigUint64(8));header=16;}
  else if(size===0)size=file.size-offset;
  if(type==='uuid')header+=16;
  if(!Number.isSafeInteger(size)||size<header||size>file.size-offset)throw Error('Invalid box size');
  boxes.push({type,offset,size});offset+=size;
 }
 if(!boxes.some(b=>b.type==='moov')||!boxes.some(b=>b.type==='mdat'))throw Error('Not a supported MP4/MOV container');
 return boxes;
}
