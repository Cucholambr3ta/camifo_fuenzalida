import {pool} from './db';
export async function records(email:string|null){
 const rows=async(sql:string)=>(await pool.query(sql,[email])).rows;
 const [inquiries,quotes,bookings,galleries,photos]=await Promise.all([
 rows('select i.*,c.email from inquiries i join clients c on c.id=i.client_id where ($1::text is null or c.email=$1) order by i.created_at desc'),
 rows('select q.*,i.status,c.email,a.accepted_at,p.amount,b.id as booking_id from quote_versions q join inquiries i on i.id=q.inquiry_id join clients c on c.id=i.client_id left join acceptances a on a.quote_id=q.id left join payments p on p.quote_id=q.id left join bookings b on b.quote_id=q.id where ($1::text is null or c.email=$1) order by q.version desc'),
 rows('select b.*,p.location,p.preparation,c.email,i.brief from bookings b join projects p on p.booking_id=b.id join quote_versions q on q.id=b.quote_id join inquiries i on i.id=q.inquiry_id join clients c on c.id=i.client_id where ($1::text is null or c.email=$1) order by start_at'),
 rows("select g.*,c.email from galleries g join gallery_members m on m.gallery_id=g.id join clients c on c.id=m.client_id where $1::text is null or (c.email=$1 and g.status='published' and expires>now()) order by expires desc"),
 rows("select p.*,exists(select 1 from favorites f join \"user\" u on u.id=f.user_id where f.photo_id=p.id and u.email=$1) as favorite from photos p join galleries g on g.id=p.gallery_id join gallery_members m on m.gallery_id=g.id join clients c on c.id=m.client_id where $1::text is null or (c.email=$1 and g.status='published' and expires>now()) order by p.id")
 ]);return {inquiries,quotes,bookings,galleries,photos};
}
export const statuses:Record<string,string>={pending:'Recibida',reviewing:'En evaluación',proposal_sent:'Propuesta disponible',accepted:'Propuesta aceptada',declined:'Declinada',confirmed:'Confirmada',in_preproduction:'Preparación',session_done:'Sesión realizada',editing:'Edición',delivered:'Entregado',closed:'Cerrado',cancelled:'Cancelado',draft:'Borrador',published:'Publicada',revoked:'Revocada'};
