import {hashPassword} from 'better-auth/crypto';
import {randomUUID,randomBytes} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import {z} from 'zod';
import {pool,transaction} from '../lib/db';
const email=z.email().parse(process.argv[3]).toLowerCase();
try{
 if(process.argv[2]==='create'){
 const password=randomBytes(24).toString('base64url'),id=randomUUID(),digest=await hashPassword(password);
 await mkdir('.local/credentials',{recursive:true,mode:0o700});
 await transaction(async c=>{
 await c.query('insert into "user"(id,email,name,"emailVerified","createdAt","updatedAt") values($1,$2,$3,true,now(),now())',[id,email,process.argv[4]||'Cliente']);
 await c.query('insert into account(id,"accountId","userId","providerId",password,"createdAt","updatedAt") values($1,$2,$2,\'credential\',$3,now(),now())',[randomUUID(),id,digest]);
 await writeFile('.local/credentials/'+id,JSON.stringify({email,password}),{flag:'wx',mode:0o600});});
 console.log('Credencial inicial en .local/credentials/'+id);
 }else if(process.argv[2]==='promote'){
 await transaction(async c=>{
 const u=(await c.query('select id from "user" where email=$1 and "twoFactorEnabled" is true for update',[email])).rows[0];
 if(!u)throw Error('Primero configura y verifica TOTP desde tu cuenta.');
 await c.query('delete from session where "userId"=$1',[u.id]);await c.query('insert into studio_admins values($1) on conflict do nothing',[u.id]);});
 console.log('Rol de estudio asignado. Vuelve a ingresar con segundo factor.');
 }else throw Error('Usa create o promote.');
}finally{await pool.end()}
