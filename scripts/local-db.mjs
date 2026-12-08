import EmbeddedPostgres from 'embedded-postgres';
import { mkdir,writeFile,access } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
await mkdir('.local',{recursive:true,mode:0o700});
const exists=async path=>access(path).then(()=>true,()=>false);
if(!await exists('.env')){
 const password=randomBytes(24).toString('hex');
 await writeFile('.env',`DATABASE_URL=postgres://archive:${password}@127.0.0.1:55432/postgres\nBETTER_AUTH_URL=http://127.0.0.1:3000\nBETTER_AUTH_SECRET=${randomBytes(48).toString('hex')}\nSTORAGE_DRIVER=local\n`,{mode:0o600,flag:'wx'});
}
process.loadEnvFile('.env');
const url=new URL(process.env.DATABASE_URL);
if(url.hostname!=='127.0.0.1')throw Error('Este comando requiere PostgreSQL local.');
const db=new EmbeddedPostgres({databaseDir:'.local/postgres',user:url.username,password:url.password,port:Number(url.port),persistent:true,autoRehydrateSymlinks:true,authMethod:'scram-sha-256',postgresFlags:['-h','127.0.0.1'],onLog:()=>{}});
if(!await exists('.local/postgres/PG_VERSION'))await db.initialise();
await db.start();
console.log('PostgreSQL local disponible.');
for(const sig of ['SIGTERM','SIGINT'])process.once(sig,async()=>{await db.stop();process.exit()});
