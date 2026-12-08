import {getMigrations} from 'better-auth/db/migration';
import {readFile,readdir} from 'node:fs/promises';
import {auth} from '../lib/auth';
import {pool,transaction} from '../lib/db';
try{
 await (await getMigrations(auth.options)).runMigrations();
 await transaction(async c=>{
 await c.query('select pg_advisory_xact_lock(828040)');
 await c.query('create table if not exists schema_versions(version text primary key)');
 for(const file of (await readdir('migrations')).filter(s=>s.endsWith('.sql')).sort()){
 if((await c.query('select 1 from schema_versions where version=$1',[file])).rowCount)continue;
 await c.query(await readFile('migrations/'+file,'utf8'));await c.query('insert into schema_versions values($1)',[file]);
 }});
 console.log('Migraciones aplicadas.');
}finally{await pool.end()}
