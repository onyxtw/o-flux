use serde::{Deserialize, Serialize};
use reqwest::blocking::Client;
use std::collections::HashMap;

#[derive(Serialize, Deserialize)]
pub struct RenderConfig {
    pub id: String,
    pub title: String,
    pub content: String,
    pub r#type: String,
    pub style: Option<String>,
    pub animation: Option<String>,
    pub props: Option<HashMap<String, String>>,
}

pub fn render(cfg: &RenderConfig, endpoint: &str) -> Result<bool, reqwest::Error> {
    let client = Client::new();
    let res = client.post(endpoint).json(cfg).send()?;
    Ok(res.status().is_success())
}
