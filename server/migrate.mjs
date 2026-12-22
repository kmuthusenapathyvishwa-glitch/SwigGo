import pg from 'pg';
import {readFile} from 'node:fs/promises';
const connectionString=process.env.DATABASE_URL||process.env.POSTGRES_URL;
if(!connectionString)throw Error('DATABASE_URL required');
const pool=new pg.Pool({connectionString,connectionTimeoutMillis:10000});
const client=await pool.connect();
try{await client.query('BEGIN');await client.query("SELECT pg_advisory_xact_lock(172022)");
await client.query('CREATE TABLE IF NOT EXISTS schema_migrations (version text PRIMARY KEY, applied_at timestamptz DEFAULT now())');
const v='001_initial';if(!(await client.query('SELECT 1 FROM schema_migrations WHERE version=$1',[v])).rowCount){await client.query(await readFile(new URL('../db/001_initial.sql',import.meta.url),'utf8'));await client.query('INSERT INTO schema_migrations(version) VALUES($1)',[v]);}
await client.query('COMMIT');console.log('Migration complete');
}catch(e){await client.query('ROLLBACK');throw e}finally{client.release();await pool.end()}
