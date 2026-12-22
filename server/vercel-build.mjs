import {spawnSync} from 'node:child_process';
for(const args of [['--test','test/core.test.mjs'],['--check','server/index.mjs'],['--check','dist/account.js']]){
 const result=spawnSync(process.execPath,args,{stdio:'inherit'});if(result.status!==0)process.exit(result.status||1);
}
if(process.env.DATABASE_URL||process.env.POSTGRES_URL){
 const result=spawnSync(process.execPath,['server/migrate.mjs'],{stdio:'inherit'});if(result.status!==0)process.exit(result.status||1);
}else console.warn('Database not configured: API health will report unavailable until DATABASE_URL is added and deployment rebuilt.');
