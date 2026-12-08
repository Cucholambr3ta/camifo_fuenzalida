import {test,expect,type APIRequestContext} from '@playwright/test';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {randomUUID,createHmac} from 'node:crypto';
import sharp from 'sharp';
import {Pool} from 'pg';
process.loadEnvFile('.env');
const origin='http://127.0.0.1:3000',headers={origin},db=new Pool({connectionString:process.env.DATABASE_URL});
function account(email:string){const output=execFileSync('node',['--import','tsx','--env-file=.env','scripts/account.ts','create',email,'Prueba'],{encoding:'utf8'});return JSON.parse(readFileSync(output.trim().split(' ').pop()!,'utf8'))}
function totp(secret:string,delta=0){let bits='';for(const x of secret)bits+='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(x).toString(2).padStart(5,'0');const key=Buffer.from((bits.match(/.{8}/g)||[]).map(v=>parseInt(v,2)));const clock=Buffer.alloc(8);clock.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)+delta));const hash=createHmac('sha1',key).update(clock).digest();return String((hash.readUInt32BE(hash[19]&15)&0x7fffffff)%1000000).padStart(6,'0')}
test.afterAll(()=>db.end());
test('Estudio, cliente, propuestas, concurrencia, entrega y revocación',async({playwright,page,request})=>{
 const api=()=>playwright.request.newContext({baseURL:origin,extraHTTPHeaders:headers});
 const studio=await api(),client=await api(),outsider=await api();const uid=randomUUID();
 async function login(ctx:APIRequestContext,p:{email:string,password:string}){const r=await ctx.post('/api/auth/sign-in/email',{data:p});expect(r.status(),await r.text()).toBe(200);return r.json()}
 const owner=account('owner-'+uid+'@example.invalid'),customer=account('client-'+uid+'@example.invalid'),other=account('other-'+uid+'@example.invalid');await login(studio,owner);await login(client,customer);await login(outsider,other);
 const enabled=await studio.post('/api/auth/two-factor/enable',{data:{password:owner.password}});expect(enabled.status(),await enabled.text()).toBe(200);const secret=new URL((await enabled.json()).totpURI).searchParams.get('secret')!;
 expect((await studio.post('/api/auth/two-factor/verify-totp',{data:{code:totp(secret,-1)}})).status()).toBe(200);
 execFileSync('node',['--import','tsx','--env-file=.env','scripts/account.ts','promote',owner.email]);
 await page.waitForTimeout(10500);expect((await login(studio,owner)).twoFactorRedirect).toBe(true);expect((await studio.get('/studio',{maxRedirects:0})).status()).toBe(307);
 expect((await studio.post('/api/auth/two-factor/verify-totp',{data:{code:totp(secret)}})).status()).toBe(200);
 const act=(ctx:APIRequestContext,action:string,fields:Record<string,string>)=>ctx.post('/api/action',{form:{action,...fields},maxRedirects:0});
 const ok=async(ctx:APIRequestContext,action:string,fields:Record<string,string>)=>{const r=await act(ctx,action,fields);expect(r.headers().location,action).toContain('estado=ok')};
 const row=async(sql:string,args:unknown[])=>(await db.query(sql,args)).rows[0];
 const starts=new Date(Date.now()+86400000*(30+Math.random()*800)).toISOString(),ends=new Date(Date.parse(starts)+3600000).toISOString();
 const ids=[randomUUID(),randomUUID()],qids:string[]=[];
 for(const id of ids){const brief={key:id,purpose:'Retrato personal',style:'Natural',people:'1 persona',extras:[],detail:'',date:'',time:'Mañana',flex:true,budget:'Por definir',name:'Persona de prueba',email:customer.email,contact:'Email',notes:'',references:['p1'],consent:true};
 expect((await request.post('/api/inquiry',{headers:{origin:'http://invalid.test'},data:brief})).status()).toBe(403);
 for(let i=0;i<2;i++)expect((await request.post('/api/inquiry',{headers,data:brief})).status()).toBe(201);
 expect((await act(client,'review',{id})).status()).toBe(403);await ok(studio,'review',{id});const offer={id,scope:'Retrato',deliverables:'Una copia',conditions:'Reprogramable',rights:'Personal',deposit:'1000',total:'15000',valid_until:ends};await ok(studio,'quote',offer);const first=(await row('select id from quote_versions where inquiry_id=$1',[id])).id;await ok(studio,'quote',offer);const q=(await row('select id from quote_versions where inquiry_id=$1 and version=2',[id])).id;qids.push(q);expect((await act(client,'accept',{id:first})).headers().location).toContain('error');expect((await act(outsider,'accept',{id:q})).headers().location).toContain('error');await ok(client,'accept',{id:q});expect((await act(studio,'book',{id:q,start_at:starts,end_at:ends})).headers().location).toContain('error');await ok(studio,'payment',{id:q,reference:'TEST-'+q});
 }
 const attempts=await Promise.all(qids.map(id=>act(studio,'book',{id,start_at:starts,end_at:ends})));expect(attempts.filter(r=>r.headers().location.includes('estado=ok'))).toHaveLength(1);
 await ok(studio,'gallery',{email:customer.email,title:uid,expires:ends});const g=(await row('select id from galleries where title=$1',[uid])).id;
 const bytes=await sharp({create:{width:1600,height:900,channels:3,background:'#938672'}}).jpeg().toBuffer();
 async function upload(buffer:Buffer){return studio.post('/api/action',{multipart:{action:'photo',id:g,title:'Prueba autorizada',file:{name:'obra.jpg',mimeType:'image/jpeg',buffer}},maxRedirects:0})}
 expect((await upload(Buffer.from('invalid'))).headers().location).toContain('error');expect((await upload(bytes)).headers().location).toContain('estado=ok');const p=(await row('select id from photos where gallery_id=$1',[g])).id;
 const media='/api/media?id='+p;expect((await client.get(media)).status()).toBe(404);await ok(studio,'publish',{id:g});expect((await request.get(media)).status()).toBe(401);expect((await outsider.get(media)).status()).toBe(404);
 await ok(client,'favorite',{id:p});const social=await client.get(media+'&format=social');expect((await sharp(await social.body()).metadata()).width).toBe(1080);expect(await (await client.get(media+'&format=original')).body()).toEqual(bytes);
 const zip=await client.get('/api/media?zip=1&format=original&id='+g);const archive=await zip.body();expect(archive.subarray(0,2).toString()).toBe('PK');expect(archive.includes(bytes)).toBe(true);
 await page.context().addCookies((await studio.storageState()).cookies);await page.goto('/studio');await expect(page.locator('h1')).toHaveText('The Studio.');await ok(studio,'revoke',{id:g});expect((await client.get(media)).status()).toBe(404);await Promise.all([studio.dispose(),client.dispose(),outsider.dispose()]);
});
