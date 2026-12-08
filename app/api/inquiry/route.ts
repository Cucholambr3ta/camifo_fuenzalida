import {z} from 'zod';
import {limitedBody,rate,Rejection,sameOrigin} from '@/lib/access';
import {transaction} from '@/lib/db';
const short=z.string().trim().max(100),optional=z.string().trim().max(400).default('');
const schema=z.object({key:z.uuid(),purpose:z.enum(['Retrato personal','Marca personal','Moda y editorial','Campaña comercial','Matrimonio','Evento privado','Necesito orientación']),style:z.enum(['Timeless','Editorial','Natural','Cinematic','Asesoría creativa']),people:short.min(1),extras:z.array(short).max(6),detail:optional,date:z.union([z.literal(''),z.iso.date()]),time:short,flex:z.boolean(),budget:short,name:short.min(1),email:z.email().max(254).transform(v=>v.toLowerCase()),contact:z.enum(['Email','WhatsApp']),phone:z.string().max(20).optional(),notes:optional,references:z.array(z.string().regex(/^p([1-9]|1[0-2])$/)).max(12),consent:z.literal(true)}).strict().refine(v=>(v.flex||v.date)&&(!v.date||v.date>=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Santiago'}).format(new Date()))&&(v.contact==='Email'||/^\+\d{8,15}$/.test(v.phone||'')));
export async function POST(req:Request){
 try{sameOrigin(req);await rate('concierge',45);
 const {key,...brief}=schema.parse(JSON.parse((await limitedBody(req,16384)).toString()));
 await transaction(async c=>{
 await c.query('select pg_advisory_xact_lock(hashtextextended($1,0))',[key]);
 const old=(await c.query('select brief=$2::jsonb as same from inquiries where id=$1',[key,brief])).rows[0];
 if(old){if(!old.same)throw new Rejection(409);return}
 const client=(await c.query('insert into clients(email,name) values($1,$2) on conflict(email) do update set email=excluded.email returning id',[brief.email,brief.name])).rows[0];
 await c.query('insert into inquiries(id,client_id,brief) values($1,$2,$3)',[key,client.id,brief]);
 await c.query("insert into consents values($1,'brief-contact-v1',now())",[key]);
 await c.query("insert into notification_outbox(event,object_id,recipient) values('inquiry',$1,$2),('studio.inquiry',$1,'@studio')",[key,brief.email]);
 });return Response.json({received:true},{status:201});
 }catch(e){return Response.json({received:false},{status:e instanceof Rejection?e.status:e instanceof z.ZodError||e instanceof SyntaxError?400:503})}
}
