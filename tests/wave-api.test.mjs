import assert from 'node:assert/strict';
import test from 'node:test';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { GET, POST } from '../src/server/wave/handlers.ts';
import { WaveRun } from '../src/components/wave/course.ts';

test('Wave handlers preserve reads, validated submissions, duplicate handling and cache invalidation', async () => {
  const originalUrl=process.env.SUPABASE_URL;
  const originalKey=process.env.SUPABASE_SECRET_KEY;
  const originalMode=process.env.NODE_ENV;
  let rows=[{initials:'ACE',score:1000,mode:'easy'}];
  let reads=0;
  const submissions=[];
  const database=createServer(async(request,response)=>{
    response.setHeader('Content-Type','application/json');
    assert.equal(request.headers.apikey,'local-test-key');
    if(request.method==='GET') { reads++; response.end(JSON.stringify(rows)); return; }
    let text=''; for await(const chunk of request) text+=chunk;
    const body=JSON.parse(text); submissions.push(body);
    if(submissions.length>1) { response.end(JSON.stringify({duplicate:true})); return; }
    rows=[{initials:body.p_initials,score:body.p_score,mode:body.p_mode},...rows];
    response.end(JSON.stringify({accepted:true,entries:rows}));
  });
  database.listen(0,'127.0.0.1'); await once(database,'listening');
  process.env.SUPABASE_URL=`http://127.0.0.1:${database.address().port}`;
  process.env.SUPABASE_SECRET_KEY='local-test-key';
  process.env.NODE_ENV='production';
  const url='http://localhost/api/wave';
  const request=body=>new Request(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  try {
    assert.deepEqual(await (await GET(new Request(url))).json(),rows);
    await GET(new Request(url)); assert.equal(reads,1);
    assert.equal((await POST(new Request(url,{method:'POST',headers:{Origin:'https://elsewhere.example'}}))).status,403);
    assert.equal((await POST(request({initials:'ACE',result:null}))).status,400);
    const run=new WaveRun('easy',873); let inputs='';
    for(;;) {
      const x=run.x; run.ensureAhead(x+320); const next=run.at(x+1);
      const held=x<1600 && run.y>=(next.top+next.bottom)/2;
      const alive=run.advance(1/60,held);
      inputs+=(held?'1':'0').repeat(run.x-x);
      if(!alive) break;
    }
    const result={mode:'easy',seed:873,score:run.score,inputs};
    assert.equal((await POST(request({initials:'ZED',result:{...result,score:run.score+1}}))).status,422);
    assert.equal((await POST(request({initials:'zed',result}))).status,200);
    assert.equal(submissions[0].p_initials,'ZED');
    assert.equal(submissions[0].p_score,run.score);
    assert.ok(!Object.hasOwn(submissions[0],'inputs'));
    assert.match(submissions[0].p_run_id,/^[a-f0-9]{64}$/);
    assert.deepEqual(await(await GET(new Request(url))).json(),rows);
    assert.equal(reads,1);
    assert.equal((await POST(request({initials:'ZED',result}))).status,409);
  } finally {
    for(const [key,value] of Object.entries({SUPABASE_URL:originalUrl,SUPABASE_SECRET_KEY:originalKey,NODE_ENV:originalMode})) {
      if(value===undefined) delete process.env[key]; else process.env[key]=value;
    }
    await new Promise(resolve=>database.close(resolve));
  }
});
