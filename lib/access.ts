import {headers} from 'next/headers';
import {auth} from './auth';
import {pool} from './db';
// Vercel limita el cuerpo de una función a 4,5 MB; fuera de Vercel se permite hasta 15 MB.
export const uploadLimit=process.env.VERCEL?4*1024*1024:15*1024*1024;
export class Rejection extends Error{constructor(public status:number,message='Acceso denegado.'){super(message)}}
export async function identity(h?:Headers){
 const session=await auth.api.getSession({headers:h??await headers()});
 if(!session?.user.emailVerified)return null;
 const admin=Boolean(session.user.twoFactorEnabled && (await pool.query('select 1 from studio_admins where user_id=$1',[session.user.id])).rowCount);
 return {id:session.user.id,email:session.user.email,admin,mfa:session.user.twoFactorEnabled};
}
export type Identity=NonNullable<Awaited<ReturnType<typeof identity>>>;
export function sameOrigin(req:Request){if(req.headers.get('origin')!==new URL(process.env.BETTER_AUTH_URL!).origin)throw new Rejection(403)}
export async function limitedBody(req:Request,limit:number){
 if(Number(req.headers.get('content-length'))>limit)throw new Rejection(413);
 const reader=req.body?.getReader();if(!reader)throw new Rejection(400);
 const chunks:Uint8Array[]=[];let size=0;
 for(;;){const item=await reader.read();if(item.done)break;size+=item.value.length;if(size>limit){await reader.cancel();throw new Rejection(413)}chunks.push(item.value)}
 return Buffer.concat(chunks);
}
export async function rate(key:string,max:number){
 const {rows}=await pool.query("insert into rate_buckets values($1,1,now()+interval '1 minute') on conflict(key) do update set hits=case when rate_buckets.reset_at<now() then 1 else rate_buckets.hits+1 end,reset_at=case when rate_buckets.reset_at<now() then excluded.reset_at else rate_buckets.reset_at end returning hits",[key]);if(rows[0].hits>max)throw new Rejection(429);
}
