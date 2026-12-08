import {z} from 'zod';
import type {PoolClient} from 'pg';
import {randomUUID} from 'node:crypto';
import {Rejection,type Identity} from './access';
import {storeImage} from './storage';
const id=z.uuid(),text=z.string().trim().min(1).max(1500),money=z.coerce.number().int().min(0).max(100000000),time=z.iso.datetime({offset:true});
const target={id};
const rules={
 review:z.object(target),quote:z.object({...target,scope:text,rights:text,deliverables:text,conditions:text,total:money.min(1),deposit:money,valid_until:time}),
 accept:z.object(target), decline:z.object(target),payment:z.object({...target,reference:text}),book:z.object({...target,start_at:time,end_at:time}),reschedule:z.object({...target,start_at:time,end_at:time}),
 project:z.object({...target,preparation:text,location:text}),stage:z.object({...target,status:z.enum(['in_preproduction','session_done','editing','delivered','closed','cancelled'])}),
 gallery:z.object({title:text,email:z.email(),expires:time}),publish:z.object(target),revoke:z.object(target),favorite:z.object(target),
 photo:z.object({...target,title:text,file:z.instanceof(File),replace:z.union([id,z.literal('')]).optional()}),cover:z.object({tagline:text.max(100),identity:z.enum(['p1','p2','p3','p4']),eternity:z.enum(['p5','p6','p7','p8']),after:z.enum(['p9','p10','p11','p12'])}),
 portfolio:z.object({id:z.string().regex(/^p([1-9]|1[0-2])$/),file:z.instanceof(File)}),restore:z.object({id:z.string().regex(/^p([1-9]|1[0-2])$/)}),privacy:z.object({})
};
type Action=keyof typeof rules;
export async function operate(c:PoolClient,user:Identity,action:string,values:Record<string,FormDataEntryValue>){
 if(!Object.hasOwn(rules,action))throw new Rejection(400);
 if(!['accept','decline','favorite','privacy'].includes(action)&&!user.admin)throw new Rejection(403);
 const parse=<A extends Action>(name:A)=>rules[name].parse(values) as z.output<(typeof rules)[A]>;
 const one=async(sql:string,args:unknown[])=>{const r=await c.query(sql,args);if(!r.rowCount)throw new Rejection(409);return r.rows[0]};
 const notify=async(event:string,object:string,email:string)=>{await c.query('insert into notification_outbox(event,object_id,recipient) values($1,$2,$3) on conflict do nothing',[event,object,email])};
 let object:string|null=null;
 if(action==='review'){const p=parse(action);await one("update inquiries set status='reviewing' where id=$1 and status='pending' returning id",[p.id]);object=p.id}
 if(action==='quote'){
 const p=parse(action);if(p.deposit>p.total||Date.parse(p.valid_until)<=Date.now())throw new Rejection(400);
 const inquiry=await one("select i.id,c.email from inquiries i join clients c on c.id=i.client_id where i.id=$1 and i.status in ('reviewing','proposal_sent','declined') for update of i",[p.id]);
 const q=await one('insert into quote_versions(inquiry_id,version,scope,rights,deliverables,conditions,total,deposit,valid_until) select $1, coalesce(max(version),0)+1,$2,$3,$4,$5,$6,$7,$8 from quote_versions where inquiry_id=$1 returning id',[p.id,p.scope,p.rights,p.deliverables,p.conditions,p.total,p.deposit,p.valid_until]);
 await c.query("update inquiries set status='proposal_sent' where id=$1",[p.id]);await notify('quote',q.id,inquiry.email);object=q.id;
 }
 if(action==='accept'||action==='decline'){
 const p=parse(action);
 const q=await one('select i.id from inquiries i join quote_versions q on q.inquiry_id=i.id join clients c on c.id=i.client_id where q.id=$1 and c.email=$2 for update of i',[p.id,user.email]);
 await one("update inquiries set status=$3 where id=$1 and status='proposal_sent' and $2=(select id from quote_versions where inquiry_id=$1 order by version desc limit 1) and exists(select 1 from quote_versions where id=$2 and valid_until>now()) returning id",[q.id,p.id,action==='accept'?'accepted':'declined']);
 if(action==='accept'){await c.query('insert into acceptances(quote_id,user_id) values($1,$2)',[p.id,user.id]);await notify('accepted',p.id,'@studio')}object=p.id;
 }
 if(action==='payment'){const p=parse(action);await one('insert into payments(quote_id,amount,reference,verified_by) select q.id,q.deposit,$2,$3 from quote_versions q join acceptances a on a.quote_id=q.id where q.id=$1 and q.deposit>0 on conflict(quote_id) do update set reference=payments.reference where payments.reference=excluded.reference returning quote_id',[p.id,p.reference,user.id]);object=p.id}
 if(action==='book'||action==='reschedule'){
 const p=parse(action);if(Date.parse(p.start_at)<=Date.now()||Date.parse(p.end_at)<=Date.parse(p.start_at))throw new Rejection(400);
 if(action==='book'){const b=await one('insert into bookings(quote_id,start_at,end_at) select q.id,$2,$3 from quote_versions q join acceptances a on a.quote_id=q.id left join payments p on p.quote_id=q.id where q.id=$1 and (q.deposit=0 or p.amount=q.deposit) returning id',[p.id,p.start_at,p.end_at]);await c.query('insert into projects(booking_id) values($1)',[b.id]);object=b.id}
 else{await one("update bookings set start_at=$2,end_at=$3 where id=$1 and status in ('confirmed','in_preproduction') returning id",[p.id,p.start_at,p.end_at]);object=p.id}
 }
 if(action==='stage'){const p=parse(action);const previous={in_preproduction:['confirmed'],session_done:['in_preproduction'],editing:['session_done'],delivered:['editing'],closed:['delivered'],cancelled:['confirmed','in_preproduction']};await one('update bookings set status=$2 where id=$1 and status=any($3::text[]) returning id',[p.id,p.status,previous[p.status]]);object=p.id}
 if(action==='project'){const p=parse(action);await one('update projects set preparation=$2,location=$3,updated_at=now() where booking_id=$1 returning booking_id',[p.id,p.preparation,p.location]);object=p.id}
 if(action==='gallery'){
 const p=parse(action);if(Date.parse(p.expires)<=Date.now())throw new Rejection(400);
 const client=await one('select id from clients where email=$1',[p.email.toLowerCase()]);const g=await one('insert into galleries(title,expires) values($1,$2) returning id',[p.title,p.expires]);await c.query('insert into gallery_members values($1,$2)',[g.id,client.id]);object=g.id;
 }
 if(action==='photo'||action==='portfolio'){
 const lib=action==='photo'?'private':'public',uid=randomUUID();
 const p=action==='photo'?parse('photo'):parse('portfolio');
 if('title' in p)await one("select id from galleries where id=$1 and status='draft' for update",[p.id]);
 await c.query('select pg_advisory_xact_lock(57138)');
 const size=await one('select coalesce(sum(bytes),0) as bytes from photos',[]);
 if(Number(size.bytes)+p.file.size*3>Number(process.env.STORAGE_QUOTA_BYTES||214748364800))throw new Rejection(413);
 if('replace' in p&&p.replace)await one('select id from photos where gallery_id=$1 and id=$2',[p.id,p.replace]);
 const bytes=await storeImage(lib,uid,p.file);object=uid;
 if('title' in p){if('replace' in p&&p.replace){await c.query('delete from favorites where photo_id=$1',[p.replace]);await c.query('delete from photos where id=$1',[p.replace])}await c.query('insert into photos values($1,$2,$3,$4,$5)',[uid,p.id,p.title,bytes,p.file.type==='image/jpeg'?'jpg':p.file.type.slice(6)])}
 else await c.query('insert into portfolio_entries values($1,$2) on conflict(id) do update set object_id=excluded.object_id',[p.id,uid]);
 }
 if(action==='restore'){const p=parse(action);await c.query('delete from portfolio_entries where id=$1',[p.id]);object=p.id}
 if(action==='cover'){const {tagline,...covers}=parse(action);await c.query('update site_settings set tagline=$1,covers=$2',[tagline,covers])}
 if(action==='publish'){const p=parse(action);await one("update galleries set status='published' where id=$1 and status='draft' and expires>now() and exists(select 1 from photos where gallery_id=$1) returning id",[p.id]);const members=await c.query('select email from gallery_members m join clients c on c.id=m.client_id where gallery_id=$1',[p.id]);for(const m of members.rows)await notify('gallery',p.id,m.email);object=p.id}
 if(action==='revoke'){const p=parse(action);await one("update galleries set status='revoked' where id=$1 and status='published' returning id",[p.id]);object=p.id}
 if(action==='favorite'){const p=parse(action);await one("select p.id from photos p join galleries g on g.id=p.gallery_id join gallery_members m on m.gallery_id=g.id join clients c on c.id=m.client_id where p.id=$1 and c.email=$2 and g.status='published' and g.expires>now() for share of g",[p.id,user.email]);const result=await c.query('delete from favorites where user_id=$1 and photo_id=$2',[user.id,p.id]);if(!result.rowCount)await c.query('insert into favorites values($1,$2)',[user.id,p.id]);object=p.id}
 if(action==='privacy')await c.query('insert into deletion_requests(user_id) values($1) on conflict do nothing',[user.id]);
 await c.query('insert into audit_logs(actor,event,object_id) values($1,$2,$3)',[user.id,action,object]);
}
