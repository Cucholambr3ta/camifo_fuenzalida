import sharp from 'sharp';
import {mkdir,readFile,writeFile,unlink} from 'node:fs/promises';
import {createCipheriv,createDecipheriv,randomBytes,scryptSync} from 'node:crypto';
import {S3Client,PutObjectCommand,GetObjectCommand,DeleteObjectCommand} from '@aws-sdk/client-s3';
import {Rejection,uploadLimit} from './access';
type Library='private'|'public';
type Format='original'|'social'|'web';
const client=new S3Client({region:'auto',endpoint:process.env.R2_ENDPOINT});
function remote(){if(!['local','r2'].includes(process.env.STORAGE_DRIVER||''))throw Error('Storage unconfigured');if(process.env.VERCEL&&process.env.STORAGE_DRIVER!=='r2')throw Error('En Vercel el almacenamiento debe ser r2 (el disco no es persistente).');return process.env.STORAGE_DRIVER==='r2'}
function key(lib:Library,id:string,format:Format){if(!/^[a-f0-9-]{36}$/.test(id))throw new Rejection(400);return lib+'/'+id+'/'+format}
function location(lib:Library,id:string,format:Format){return {Bucket:process.env[lib==='private'?'R2_PRIVATE_BUCKET':'R2_PORTFOLIO_BUCKET'],Key:key(lib,id,format)}}
let encryptionKey:Buffer|undefined;
function secret(){return encryptionKey??=scryptSync(process.env.STORAGE_KEY||process.env.BETTER_AUTH_SECRET!,'cf-archive-objects-v1',32)}
async function put(lib:Library,id:string,format:Format,bytes:Buffer){
 const dest=location(lib,id,format),iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',secret(),iv);
 cipher.setAAD(Buffer.from(dest.Key));
 const ciphertext=Buffer.concat([iv,cipher.update(bytes),cipher.final(),cipher.getAuthTag()]);
 if(remote())await client.send(new PutObjectCommand({...dest,Body:ciphertext}));
 else {await mkdir('.local/objects/'+lib+'/'+id,{recursive:true,mode:0o700});await writeFile('.local/objects/'+dest.Key,ciphertext,{mode:0o600,flag:'wx'})}
}
export async function getObject(lib:Library,id:string,format:Format){
 const dest=location(lib,id,format);
 const data=remote()?Buffer.from((await (await client.send(new GetObjectCommand(dest))).Body!.transformToByteArray())):await readFile('.local/objects/'+dest.Key);
 const decipher=createDecipheriv('aes-256-gcm',secret(),data.subarray(0,12));decipher.setAAD(Buffer.from(dest.Key));decipher.setAuthTag(data.subarray(-16));
 return Buffer.concat([decipher.update(data.subarray(12,-16)),decipher.final()]);
}
export async function eraseObjects(lib:Library,id:string){for(const f of ['original','social','web'] as const){const dest=location(lib,id,f);if(remote())await client.send(new DeleteObjectCommand(dest));else await unlink('.local/objects/'+dest.Key).catch((e:NodeJS.ErrnoException)=>{if(e.code!=='ENOENT')throw e})}}
export async function storeImage(lib:Library,id:string,file:File){
 if(!file.size||file.size>uploadLimit)throw new Rejection(413);
 const bytes=Buffer.from(await file.arrayBuffer()),image=sharp(bytes,{limitInputPixels:32e6,failOn:'warning'});
 const metadata=await image.metadata().catch(()=>{throw new Rejection(400)});
 const format=metadata.format==='jpeg'?'jpeg':metadata.format;
 if(!['jpeg','png','webp'].includes(format)||file.type!=='image/'+format||!new RegExp('\\.'+(format==='jpeg'?'jpe?g':format)+'$','i').test(file.name)||(metadata.pages||1)>1)throw new Rejection(400);
 const web=await image.clone().rotate().resize({width:2000,height:2000,fit:'inside',withoutEnlargement:true}).webp({quality:85}).toBuffer();
 const social=await image.clone().rotate().resize({width:1080,height:1080,fit:'inside',withoutEnlargement:true}).jpeg({quality:88}).toBuffer();
 try{await put(lib,id,'web',web);await put(lib,id,'social',social);if(lib==='private')await put(lib,id,'original',bytes)}catch(e){await eraseObjects(lib,id);throw e}
 return web.length+social.length+(lib==='private'?bytes.length:0);
}
