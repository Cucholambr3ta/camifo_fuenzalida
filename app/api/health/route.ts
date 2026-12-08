import {db} from '@/lib/db';
import {sql} from 'drizzle-orm';
export const dynamic='force-dynamic';
export async function GET(){try{await db.execute(sql`select id from site_settings limit 1`);return Response.json({ready:true})}catch{return Response.json({ready:false},{status:503})}}
