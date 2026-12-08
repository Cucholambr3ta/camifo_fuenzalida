import {identity,rate,Rejection} from '@/lib/access';
import {pool} from '@/lib/db';
import {getObject} from '@/lib/storage';
import {ZipFile} from 'yazl';
import {Readable} from 'node:stream';
import {z} from 'zod';
export const dynamic='force-dynamic';
export async function GET(req:Request){
 try{
 const user=await identity(req.headers);if(!user)throw new Rejection(401);
 const url=new URL(req.url),id=z.uuid().parse(url.searchParams.get('id')),zip=url.searchParams.get('zip')==='1',favorite=url.searchParams.get('favorites')==='1',format=z.enum(['web','social','original']).parse(url.searchParams.get('format')||'web');
 const sql=`select p.id,p.original_ext from photos p join galleries g on g.id=p.gallery_id join gallery_members m on m.gallery_id=g.id join clients c on c.id=m.client_id where c.email=$1 and g.status='published' and g.expires>now() and ${zip?'g.id':'p.id'}=$2 and (not $3::boolean or exists(select 1 from favorites f where f.photo_id=p.id and f.user_id=$4)) order by p.id`;
 const photos=(await pool.query(sql,[user.email,id,favorite,user.id])).rows;
 if(!photos.length)throw new Rejection(404);
 const headers=new Headers({'Cache-Control':'private, no-store','Content-Security-Policy':"default-src 'none'; sandbox"});
 const download=zip||url.searchParams.get('download')==='1'||format==='original';
 if(download){await rate('downloads:'+user.id,60);await pool.query('insert into download_events(user_id,object_id) values($1,$2)',[user.id,id])}
 const file=async(photo:string)=>{const data=await getObject('private',photo,format);const ext=format==='social'||data[0]===255?'jpg':data[0]===137?'png':'webp';return {data,ext}};
 if(zip){const archive=new ZipFile();headers.set('Content-Type','application/zip');headers.set('Content-Disposition','attachment; filename="Signature-Delivery.zip"');
 for(const p of photos){const ext=format==='original'?p.original_ext||'bin':format==='social'?'jpg':'webp';
 archive.addReadStreamLazy(p.id+'.'+ext,{compress:false},cb=>{getObject('private',p.id,format).then(data=>cb(null,Readable.from([data])),()=>cb(Error('Archivo inaccesible.'),Readable.from([])))});}
 const output=archive.outputStream as Readable;archive.on('error',()=>output.destroy(Error('Entrega incompleta.')));archive.end();
 return new Response(Readable.toWeb(output) as ReadableStream<Uint8Array>,{headers})}
 const {data,ext}=await file(id);headers.set('Content-Type','image/'+(ext==='jpg'?'jpeg':ext));if(download)headers.set('Content-Disposition','attachment; filename="CF-'+id+'.'+ext+'"');return new Response(new Uint8Array(data),{headers});
 }catch(e){return new Response(null,{status:e instanceof Rejection?e.status:e instanceof z.ZodError?400:503,headers:{'Cache-Control':'no-store'}})}
}
