#[tauri::command]
async fn http(url: String, method: String, body: Option<String>, token: Option<String>) -> Result<String, String> {
    if !url.starts_with("https://") { return Err("Only https links are allowed".into()); }
    let m = reqwest::Method::from_bytes(method.as_bytes()).map_err(|e| e.to_string())?;
    let gitlab = url.starts_with("https://gitlab.com/api/");
    let mut r = reqwest::Client::new().request(m, &url).header("User-Agent", "nlm");
    if let (true, Some(t)) = (gitlab, token) { r = r.header("PRIVATE-TOKEN", t); }
    if let Some(b) = body { r = r.header("Content-Type", "application/json").body(b); }
    let res = r.send().await.map_err(|e| e.to_string())?;
    let status = res.status();
    let text = res.text().await.map_err(|e| e.to_string())?;
    if status.is_success() { Ok(text) } else { Err(format!("HTTP {status}")) }
}
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![http])
        .run(tauri::generate_context!())
        .expect("failed to start");
}
