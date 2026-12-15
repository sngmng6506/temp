const test=require('node:test');
const assert=require('node:assert/strict');
const {ask,requestOptions}=require('../llm.cjs');
const payload={baseUrl:'https://example.com/v1/',model:'test-model',apiKey:'test-key',question:'2+2?'};
test('compatible API request',()=>{
  const {url,options}=requestOptions(payload);
  assert.equal(url,'https://example.com/v1/chat/completions');
  assert.equal(options.headers.Authorization,'Bearer test-key');
  assert.deepEqual(JSON.parse(options.body),{model:'test-model',messages:[{role:'user',content:'2+2?'}],stream:false});
  assert.equal(options.redirect,'error');
});
test('rejects invalid input',()=>{
  for(const patch of [{baseUrl:'http://example.com'},{baseUrl:'https://a:b@example.com/v1'},{question:' '},{apiKey:''},{model:''}]) assert.throws(()=>requestOptions({...payload,...patch}));
});
test('reads text reply',async()=>{
  assert.equal(await ask(payload,async()=>({ok:true,json:async()=>({choices:[{message:{content:'4'}}]})})),'4');
});
test('handles API errors and missing answer',async()=>{
  await assert.rejects(ask(payload,async()=>({ok:false,status:401})),/401/);
  await assert.rejects(ask(payload,async()=>({ok:true,json:async()=>({choices:[]})})),/텍스트 답변/);
});
