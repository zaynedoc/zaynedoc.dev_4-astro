import { spawnSync, spawn } from 'node:child_process';
const result = spawnSync(process.execPath,['scripts/build-local.mjs'],{stdio:'inherit'});
if (result.status !== 0) process.exit(result.status ?? 1);
const server = spawn(process.execPath,['scripts/serve.mjs'],{stdio:'inherit',env:{...process.env,HOST:'127.0.0.1',PORT:process.env.PORT ?? '4321'}});
for(const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>server.kill(signal));
server.on('exit',code=>process.exit(code ?? 0));
