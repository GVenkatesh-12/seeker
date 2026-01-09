// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod file_handler;
mod commands;

use tauri::Manager;
use std::sync::Mutex;

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .setup(|app| {
            app.manage(Mutex::new(commands::DocumentState::default()));
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::load_seek_file,
            commands::save_seek_file,
            commands::update_state,
            commands::export_media,
            commands::create_new_document,
            commands::get_current_document,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
