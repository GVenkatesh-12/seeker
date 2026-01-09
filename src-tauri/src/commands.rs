use crate::file_handler;
use crate::file_handler::{SeekDocument, State};
use serde_json::Value;
use std::path::PathBuf;
use tauri::State as TauriState;
use std::sync::Mutex;

// In-memory document state
#[derive(Default)]
pub struct DocumentState {
    pub document: Option<SeekDocument>,
    pub file_path: Option<PathBuf>,
}

#[tauri::command]
pub fn load_seek_file(
    path: String,
    state: TauriState<'_, Mutex<DocumentState>>,
) -> Result<Value, String> {
    let document = file_handler::load_seek_file(&path)?;
    let document_json = serde_json::to_value(&document)
        .map_err(|e| format!("Failed to serialize document: {}", e))?;
    
    // Store in state
    let mut doc_state = state.lock().unwrap();
    doc_state.document = Some(document);
    doc_state.file_path = Some(PathBuf::from(path));
    
    Ok(document_json)
}

#[tauri::command]
pub fn save_seek_file(
    path: String,
    document: Value,
    state: TauriState<'_, Mutex<DocumentState>>,
) -> Result<(), String> {
    let seek_doc: SeekDocument = serde_json::from_value(document)
        .map_err(|e| format!("Failed to parse document: {}", e))?;
    
    file_handler::save_seek_file(&path, &seek_doc)?;
    
    // Update state
    let mut doc_state = state.lock().unwrap();
    doc_state.document = Some(seek_doc);
    doc_state.file_path = Some(PathBuf::from(path));
    
    Ok(())
}

#[tauri::command]
pub fn update_state(
    new_state: Value,
    state: TauriState<'_, Mutex<DocumentState>>,
) -> Result<(), String> {
    let state_obj: State = serde_json::from_value(new_state)
        .map_err(|e| format!("Failed to parse state: {}", e))?;
    
    let mut doc_state = state.lock().unwrap();
    
    if let Some(ref mut doc) = doc_state.document {
        doc.state = state_obj.clone();
        doc.state.last_modified = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap()
            .as_secs() as i64;
        
        // Auto-save to file if path exists
        if let Some(ref file_path) = doc_state.file_path {
            file_handler::update_state_in_file(file_path, &state_obj)?;
        }
    } else {
        return Err("No document loaded".to_string());
    }
    
    Ok(())
}

#[tauri::command]
pub fn export_media(
    _file: Vec<u8>,
    filename: String,
) -> Result<String, String> {
    // For now, just return the filename
    // In a full implementation, this would save to media/ directory
    // and return the relative path
    Ok(format!("media/{}", filename))
}

#[tauri::command]
pub fn create_new_document(
    state: TauriState<'_, Mutex<DocumentState>>,
) -> Result<Value, String> {
    let document = file_handler::create_new_document();
    let document_json = serde_json::to_value(&document)
        .map_err(|e| format!("Failed to serialize document: {}", e))?;
    
    let mut doc_state = state.lock().unwrap();
    doc_state.document = Some(document);
    doc_state.file_path = None;
    
    Ok(document_json)
}

#[tauri::command]
pub fn get_current_document(
    state: TauriState<'_, Mutex<DocumentState>>,
) -> Result<Value, String> {
    let doc_state = state.lock().unwrap();
    
    if let Some(ref doc) = doc_state.document {
        serde_json::to_value(doc)
            .map_err(|e| format!("Failed to serialize document: {}", e))
    } else {
        Ok(serde_json::json!({}))
    }
}
