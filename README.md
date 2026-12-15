# Temp LLM

Tauri 2 + Rust + Vanilla JavaScript 기반의 간단한 질문·답변 데스크톱 앱입니다.

## Windows 실행

사전 설치: Node.js, Rust stable (MSVC), Visual Studio Build Tools의 C++ 데스크톱 개발 워크로드, Microsoft Edge WebView2 Runtime.
[Tauri 사전 요구사항](https://v2.tauri.app/start/prerequisites/)

```powershell
git clone https://github.com/sngmng6506/temp.git
cd temp\tauri-app
npm install
npm run dev
```

API 설정에서 Base URL, Model ID, API Key를 입력하고 등록한 뒤 질문을 전송합니다.
OpenRouter: `https://openrouter.ai/api/v1`, OpenAI: `https://api.openai.com/v1` (Chat Completions 호환 모델).
등록은 입력 검증이며 실제 인증 여부는 첫 요청으로 확인됩니다. 키와 모델 설정은 현재 실행 중에만 Rust 메모리에 유지되고 디스크에는 기록하지 않습니다.
질문은 독립적인 요청이며 선택한 API 공급자에게 전달됩니다. 신뢰할 수 있는 HTTPS 주소만 사용하세요.
창의 기본 최소화 버튼으로 작업표시줄에 접고 복원할 수 있습니다.

## 테스트 및 실행 파일

```powershell
npm test
npm run build
```

Windows 빌드 결과: `tauri-app/src-tauri/target/release/temp-llm.exe`.
아이콘은 npm 스크립트에서 생성됩니다. Windows GUI 빌드 및 실 API 요청은 아직 검증하지 않았습니다.

기존 Electron 코드는 루트에 보존되어 있으며 Tauri 버전은 `tauri-app/`에 있습니다.
