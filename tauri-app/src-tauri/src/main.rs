#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use reqwest::{redirect::Policy, Client, Url};
use serde::Deserialize;
use serde_json::json;
use std::{sync::Mutex, time::Duration};
use tauri::State;

#[derive(Clone)]
struct Settings {
    endpoint: Url,
    model: String,
    key: String,
}
struct AppState {
    settings: Mutex<Option<Settings>>,
    client: Client,
}

fn validate(base: &str, model: &str, key: &str) -> Result<Settings, String> {
    let mut url = Url::parse(base.trim()).map_err(|_| "API 주소를 확인하세요.")?;
    if url.scheme() != "https" || url.host_str().is_none() || !url.username().is_empty()
        || url.password().is_some() || url.query().is_some() || url.fragment().is_some() {
        return Err("HTTPS Base URL만 지원합니다.".into());
    }
    if model.trim().is_empty() || model.len() > 300 {
        return Err("모델 ID를 입력하세요.".into());
    }
    if key.trim().is_empty() || key.len() > 8192 || key.contains('\r') || key.contains('\n') {
        return Err("API Key를 확인하세요.".into());
    }
    let path = format!("{}/chat/completions", url.path().trim_end_matches('/'));
    url.set_path(&path);
    Ok(Settings { endpoint: url, model: model.trim().into(), key: key.trim().into() })
}

#[tauri::command]
fn register_api(base: String, model: String, key: String, state: State<'_, AppState>) -> Result<(), String> {
    let config = validate(&base, &model, &key)?;
    *state.settings.lock().map_err(|_| "설정 오류")? = Some(config);
    Ok(())
}

#[derive(Deserialize)]
struct Reply { choices: Vec<Choice> }
#[derive(Deserialize)]
struct Choice { message: Message }
#[derive(Deserialize)]
struct Message { content: Option<String> }

#[tauri::command]
async fn ask(question: String, state: State<'_, AppState>) -> Result<String, String> {
    if question.trim().is_empty() || question.chars().count() > 50000 {
        return Err("질문을 입력하세요 (최대 50,000자).".into());
    }
    let config = state.settings.lock().map_err(|_| "설정 오류")?.clone()
        .ok_or("API를 먼저 등록하세요.")?;
    let response = state.client.post(config.endpoint)
        .bearer_auth(config.key)
        .json(&json!({"model":config.model,"messages":[{"role":"user","content":question.trim()}],"stream":false}))
        .send().await.map_err(|e| if e.is_timeout() {"요청 시간이 초과되었습니다."} else {"API에 연결할 수 없습니다."})?;
    if !response.status().is_success() {
        return Err(format!("API 오류 (HTTP {}). 키, 모델, 잔액을 확인하세요.", response.status().as_u16()));
    }
    let reply: Reply = response.json().await.map_err(|_| "API 응답 형식을 확인하세요.")?;
    reply.choices.into_iter().next().and_then(|c| c.message.content)
        .filter(|s| !s.trim().is_empty()).ok_or_else(|| "텍스트 답변이 없습니다.".into())
}

fn main() {
    let client = Client::builder().timeout(Duration::from_secs(90))
        .redirect(Policy::none()).build().expect("HTTP client");
    tauri::Builder::default()
        .manage(AppState { settings: Mutex::new(None), client })
        .invoke_handler(tauri::generate_handler![register_api, ask])
        .run(tauri::generate_context!()).expect("Tauri application");
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn valid_endpoint() {
        let s = validate("https://example.com/v1/", "model", "key").unwrap();
        assert_eq!(s.endpoint.as_str(), "https://example.com/v1/chat/completions");
    }
    #[test]
    fn rejects_invalid_settings() {
        assert!(validate("http://example.com", "model", "key").is_err());
        assert!(validate("https://a:b@example.com", "model", "key").is_err());
        assert!(validate("https://example.com", "", "key").is_err());
        assert!(validate("https://example.com", "model", "").is_err());
    }
}
