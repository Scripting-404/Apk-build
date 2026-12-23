#[tauri::command]
async fn http(method: String, url: String, token: Option<String>, body: Option<String>) -> Result<(u16, String), String> {
    if !url.starts_with("https://") { return Err("Only https links are allowed".into()); }
    let m = reqwest::Method::from_bytes(method.as_bytes()).map_err(|e| e.to_string())?;
    let mut r = reqwest::Client::builder().user_agent("NLStudio/1.2").build().map_err(|e| e.to_string())?.request(m, &url);
    if let Some(t) = token {
        if url.starts_with("https://gitlab.com/api/") { r = r.header("PRIVATE-TOKEN", t); }
        else if url.starts_with("https://pasteblox.com/api/") { r = r.header("x-api-key", t); }
    }
    if let Some(b) = body { r = r.header("Content-Type", "application/json").body(b); }
    let res = r.send().await.map_err(|e| e.to_string())?;
    let code = res.status().as_u16();
    Ok((code, res.text().await.map_err(|e| e.to_string())?))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![http])
        .run(tauri::generate_context!())
        .expect("failed to start");
}
