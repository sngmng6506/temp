# Temp LLM

화면 오른쪽 가장자리의 작은 AI 버튼으로 열고 접는 Electron 질문·답변 위젯입니다. 일반 데스크톱 앱이며 별도 서버가 필요 없습니다.

## 실행

Node.js 및 npm 설치 후 PowerShell에서:

```powershell
git clone https://github.com/sngmng6506/temp.git
cd temp
npm install
npm start
```

API 설정에서 HTTPS Base URL, Model ID, API Key를 입력한 후 질문을 보내세요.
OpenRouter 기본 주소는 `https://openrouter.ai/api/v1`, OpenAI 호환 엔드포인트의 예시는 `https://api.openai.com/v1`입니다. 공급자가 지원하는 모델 ID를 직접 입력합니다.

- AI 버튼에 마우스를 올리거나 클릭하면 열립니다. 접기 버튼 또는 다른 창에 포커스를 주면 접힙니다.
- Ctrl+Enter로 전송, 복사 버튼으로 답변 복사, 최소화 및 종료 버튼을 지원합니다.
- 질문은 독립 요청으로 전송됩니다. 대화 기록이나 API Key는 디스크에 저장하지 않습니다.
- 질문과 키는 지정한 API 공급자에게 전송됩니다. 신뢰하는 HTTPS 주소만 사용하세요.
- 일반 창이며 캡처 차단 또는 모니터링 우회 기능은 없습니다.

## 테스트 및 Windows 설치 파일

```powershell
npm test
npm run build:win
```

빌드 결과는 `dist/`에 생성됩니다. Windows GUI 및 실제 API 호출은 사용자 환경에서 확인해야 합니다.
