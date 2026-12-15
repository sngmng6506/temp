'use strict';
function requestOptions({baseUrl, model, apiKey, question}) {
  if (typeof question !== 'string' || !question.trim() || question.length > 50000) throw new Error('질문을 입력하세요 (최대 50,000자).');
  if (typeof model !== 'string' || !model.trim() || model.length > 300) throw new Error('모델 ID를 입력하세요.');
  if (typeof apiKey !== 'string' || !apiKey.trim() || /[\r\n]/.test(apiKey)) throw new Error('API Key를 입력하세요.');
  let url;
  try { url = new URL(baseUrl); } catch { throw new Error('API Base URL을 확인하세요.'); }
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) throw new Error('HTTPS API Base URL만 지원합니다.');
  url.pathname = url.pathname.replace(/\/+$/, '') + '/chat/completions';
  return {url: url.href, options: {
    method:'POST', redirect:'error',
    headers:{'Content-Type':'application/json', Authorization:'Bearer '+apiKey.trim()},
    body:JSON.stringify({model:model.trim(),messages:[{role:'user',content:question.trim()}],stream:false})
  }};
}
async function ask(payload, fetcher = fetch) {
  const {url, options} = requestOptions(payload);
  const response = await fetcher(url, {...options, signal:AbortSignal.timeout(90000)});
  if (!response.ok) throw new Error('API 오류 (HTTP '+response.status+'). 모델, 키, 잔액을 확인하세요.');
  const data = await response.json();
  const answer = data?.choices?.[0]?.message?.content;
  if (typeof answer !== 'string' || !answer.trim()) throw new Error('텍스트 답변이 반환되지 않았습니다.');
  return answer;
}
module.exports = {requestOptions, ask};
