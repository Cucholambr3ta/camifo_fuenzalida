import {identity,limitedBody,uploadLimit,rate,Rejection,sameOrigin} from '@/lib/access';
import {transaction} from '@/lib/db';
import {operate} from '@/lib/operations';
export async function POST(req:Request){
 let back='/cuenta';
 try{sameOrigin(req);const u=await identity(req.headers);if(!u)throw new Rejection(401);await rate('actions:'+u.id,60);
 const bytes=await limitedBody(req,u.admin?uploadLimit+256*1024:16384);const fields=await new Response(new Uint8Array(bytes),{headers:{'Content-Type':req.headers.get('content-type')||''}}).formData();
 const a=String(fields.get('action'));back=u.admin&&fields.get('back')==='studio'?'/studio':'/cuenta';
 await transaction(c=>operate(c,u,a,Object.fromEntries(fields)));
 return Response.redirect(new URL(back+'?estado=ok',process.env.BETTER_AUTH_URL),303);
 }catch(e){if(e instanceof Rejection&&[401,403,413,429].includes(e.status))return new Response('Operación denegada.',{status:e.status});
 return Response.redirect(new URL(back+'?estado=error',process.env.BETTER_AUTH_URL),303)}
}
