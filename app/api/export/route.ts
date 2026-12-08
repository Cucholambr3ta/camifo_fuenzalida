import {identity} from '@/lib/access';
import {records} from '@/lib/records';
export async function GET(req:Request){const u=await identity(req.headers);if(!u)return new Response(null,{status:401});return Response.json({email:u.email,...await records(u.email)},{headers:{'Cache-Control':'no-store','Content-Disposition':'attachment; filename="mi-archivo.json"'}})}
