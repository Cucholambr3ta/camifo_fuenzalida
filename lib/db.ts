import { Pool, type PoolClient } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
const shared=globalThis as typeof globalThis & {archivePool?:Pool};
export const pool=shared.archivePool??=new Pool({connectionString:process.env.DATABASE_URL,max:process.env.VERCEL?3:8,idleTimeoutMillis:10000});
export const db=drizzle(pool);
export async function transaction<T>(work:(c:PoolClient)=>Promise<T>){
 const c=await pool.connect();
 try{await c.query('begin');const result=await work(c);await c.query('commit');return result}
 catch(error){await c.query('rollback');throw error}finally{c.release()}
}
