use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs::File;
use std::io::{Read, Write, BufReader, BufWriter};
use std::path::Path;
use zip::write::FileOptions;
use zip::{ZipArchive, ZipWriter};

// Type definitions matching TypeScript interfaces

#[derive(Debug, Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct AIPrompts {
    #[serde(skip_serializing_if = "Option::is_none")]
    pub hint_prompt: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub solve_prompt: Option<String>,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
#[serde(tag = "type")]
pub enum Block {
    #[serde(rename = "text")]
    Text {
        id: String,
        content: String,
        #[serde(skip_serializing_if = "Option::is_none")]
        #[serde(rename = "fontSize")]
        font_size: Option<String>,
        #[serde(skip_serializing_if = "Option::is_none")]
        ai: Option<AIPrompts>,
    },
    #[serde(rename = "heading")]
    Heading {
        id: String,
        content: String,
        level: u8,
        #[serde(skip_serializing_if = "Option::is_none")]
        ai: Option<AIPrompts>,
    },
    #[serde(rename = "divider")]
    Divider {
        id: String,
        #[serde(skip_serializing_if = "Option::is_none")]
        style: Option<String>,
        #[serde(skip_serializing_if = "Option::is_none")]
        ai: Option<AIPrompts>,
    },
    #[serde(rename = "image")]
    Image {
        id: String,
        src: String,
        #[serde(skip_serializing_if = "Option::is_none")]
        caption: Option<String>,
        #[serde(skip_serializing_if = "Option::is_none")]
        size: Option<String>,
        #[serde(skip_serializing_if = "Option::is_none")]
        width: Option<u32>,
        #[serde(skip_serializing_if = "Option::is_none")]
        height: Option<u32>,
        #[serde(skip_serializing_if = "Option::is_none")]
        position: Option<String>,
        #[serde(skip_serializing_if = "Option::is_none")]
        ai: Option<AIPrompts>,
    },
    #[serde(rename = "hidden_text")]
    HiddenText {
        id: String,
        content: String,
        #[serde(skip_serializing_if = "Option::is_none")]
        ai: Option<AIPrompts>,
    },
    #[serde(rename = "mcq")]
    MCQ {
        id: String,
        prompt: String,
        options: Vec<String>,
        correct: usize,
        #[serde(skip_serializing_if = "Option::is_none")]
        hint: Option<String>,
        #[serde(skip_serializing_if = "Option::is_none")]
        explanation: Option<String>,
        #[serde(skip_serializing_if = "Option::is_none")]
        ai: Option<AIPrompts>,
    },
    #[serde(rename = "numerical")]
    Numerical {
        id: String,
        prompt: String,
        answer: f64,
        #[serde(skip_serializing_if = "Option::is_none")]
        tolerance: Option<f64>,
        #[serde(skip_serializing_if = "Option::is_none")]
        hint: Option<String>,
        #[serde(skip_serializing_if = "Option::is_none")]
        explanation: Option<String>,
        #[serde(skip_serializing_if = "Option::is_none")]
        ai: Option<AIPrompts>,
    },
    #[serde(rename = "markdown")]
    Markdown {
        id: String,
        content: String,
        #[serde(skip_serializing_if = "Option::is_none")]
        ai: Option<AIPrompts>,
    },
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Meta {
    pub title: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub subject: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub author: Option<String>,
    pub version: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Content {
    pub blocks: Vec<Block>,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct BlockState {
    #[serde(rename = "blockId")]
    pub block_id: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub revealed: Option<bool>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub answer: Option<serde_json::Value>, // number or array
    #[serde(skip_serializing_if = "Option::is_none")]
    pub hint_used: Option<bool>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub explanation_shown: Option<bool>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub ai_response: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub timestamp: Option<i64>,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct State {
    pub block_states: HashMap<String, BlockState>,
    pub last_modified: i64,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct SeekDocument {
    pub meta: Meta,
    pub content: Content,
    pub state: State,
}

// File handler functions

pub fn load_seek_file<P: AsRef<Path>>(path: P) -> Result<SeekDocument, String> {
    let file = File::open(path.as_ref())
        .map_err(|e| format!("Failed to open file: {}", e))?;
    let mut archive = ZipArchive::new(BufReader::new(file))
        .map_err(|e| format!("Failed to read ZIP: {}", e))?;

    // Read meta.json
    let meta: Meta = {
        let mut meta_file = archive
            .by_name("meta.json")
            .map_err(|e| format!("Failed to find meta.json: {}", e))?;
        let mut meta_json = String::new();
        meta_file
            .read_to_string(&mut meta_json)
            .map_err(|e| format!("Failed to read meta.json: {}", e))?;
        serde_json::from_str(&meta_json)
            .map_err(|e| format!("Failed to parse meta.json: {}", e))?
    };

    // Read content.json
    let content: Content = {
        let mut content_file = archive
            .by_name("content.json")
            .map_err(|e| format!("Failed to find content.json: {}", e))?;
        let mut content_json = String::new();
        content_file
            .read_to_string(&mut content_json)
            .map_err(|e| format!("Failed to read content.json: {}", e))?;
        serde_json::from_str(&content_json)
            .map_err(|e| format!("Failed to parse content.json: {}", e))?
    };

    // Read state.json (may not exist for new files)
    let state: State = {
        if let Ok(mut state_file) = archive.by_name("state.json") {
            let mut state_json = String::new();
            state_file
                .read_to_string(&mut state_json)
                .map_err(|e| format!("Failed to read state.json: {}", e))?;
            serde_json::from_str(&state_json)
                .map_err(|e| format!("Failed to parse state.json: {}", e))?
        } else {
            State {
                block_states: HashMap::new(),
                last_modified: 0,
            }
        }
    };

    Ok(SeekDocument { meta, content, state })
}

pub fn save_seek_file<P: AsRef<Path>>(path: P, document: &SeekDocument) -> Result<(), String> {
    let file = File::create(path.as_ref())
        .map_err(|e| format!("Failed to create file: {}", e))?;
    let mut zip = ZipWriter::new(BufWriter::new(file));
    let options = FileOptions::default()
        .compression_method(zip::CompressionMethod::Deflated)
        .unix_permissions(0o755);

    // Write meta.json
    let meta_json = serde_json::to_string_pretty(&document.meta)
        .map_err(|e| format!("Failed to serialize meta: {}", e))?;
    zip.start_file("meta.json", options)
        .map_err(|e| format!("Failed to write meta.json: {}", e))?;
    zip.write_all(meta_json.as_bytes())
        .map_err(|e| format!("Failed to write meta.json data: {}", e))?;

    // Write content.json
    let content_json = serde_json::to_string_pretty(&document.content)
        .map_err(|e| format!("Failed to serialize content: {}", e))?;
    zip.start_file("content.json", options)
        .map_err(|e| format!("Failed to write content.json: {}", e))?;
    zip.write_all(content_json.as_bytes())
        .map_err(|e| format!("Failed to write content.json data: {}", e))?;

    // Write state.json
    let state_json = serde_json::to_string_pretty(&document.state)
        .map_err(|e| format!("Failed to serialize state: {}", e))?;
    zip.start_file("state.json", options)
        .map_err(|e| format!("Failed to write state.json: {}", e))?;
    zip.write_all(state_json.as_bytes())
        .map_err(|e| format!("Failed to write state.json data: {}", e))?;

    // Note: Media files would need to be written here if they exist
    // For now, we assume media paths are stored but files may be external

    zip.finish()
        .map_err(|e| format!("Failed to finalize ZIP: {}", e))?;

    Ok(())
}

pub fn update_state_in_file<P: AsRef<Path>>(
    path: P,
    new_state: &State,
) -> Result<(), String> {
    // Load existing document
    let mut document = load_seek_file(path.as_ref())?;
    
    // Update state
    document.state = new_state.clone();
    document.state.last_modified = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap()
        .as_secs() as i64;
    
    // Save back
    save_seek_file(path, &document)
}

// Helper function to create a new document
pub fn create_new_document() -> SeekDocument {
    SeekDocument {
        meta: Meta {
            title: "Untitled Lesson".to_string(),
            subject: None,
            author: None,
            version: "1.0.0".to_string(),
        },
        content: Content {
            blocks: Vec::new(),
        },
        state: State {
            block_states: HashMap::new(),
            last_modified: std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_secs() as i64,
        },
    }
}
