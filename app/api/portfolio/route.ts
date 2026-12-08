import {pool} from '@/lib/db';
import {getObject} from '@/lib/storage';
export const dynamic='force-dynamic';
export async function GET(req:Request){const id=new URL(req.url).searchParams.get('id');
 if(id){const p=(await pool.query('select object_id from portfolio_entries where id=$1',[id])).rows[0];if(!p)return new Response(null,{status:404});return new Response(new Uint8Array(await getObject('public',p.object_id,'web')),{headers:{'Content-Type':'image/webp'}})}
 const settings=(await pool.query('select tagline,covers from site_settings')).rows[0];
 const entries=(await pool.query('select * from portfolio_entries')).rows;return Response.json({...settings,overrides:Object.fromEntries(entries.map(r=>[r.id,r.object_id]))});
}
