use serde_json::Value;
use std::collections::HashMap;
use std::io::{Error as StdError, Read, Write};
use std::os::unix::net::UnixStream;
use tauri::Error as TauriError;

use tauri::{AppHandle, Emitter};
use tauri_plugin_sentry::sentry;
use tauri_plugin_shell::process::CommandEvent;
use tauri_plugin_shell::ShellExt;
use wiretap::AdaptiveAudioEngine;

#[tauri::command(async)]
async fn test() {
    let mut engine = AdaptiveAudioEngine::new();
    let mut transcript_rx = engine
        .take_transcript_rx()
        .expect("Failed to take transcript receiver");

    tokio::spawn(async move {
        while let Some(transcript) = transcript_rx.recv().await {
            println!("📝 Transcript: {}", transcript);
        }
    });

    let _ = engine.start().await;
}

fn report_error(error: &str) {
    sentry::capture_message(error, sentry::Level::Error);
    eprintln!("{}", error);
}

#[tauri::command(async)]
async fn upload_audio(
    file_path: String,
    note_id: String,
    user_id: String,
    token: String,
    url: String,
    app: AppHandle,
) -> Result<String, String> {
    println!(
        "Parameters - file_path: {}, note_id: {}, user_id: {}, token: {}",
        file_path, note_id, user_id, token
    );
    let _ = app
        .emit("upload-result", "Starting to upload audio...")
        .unwrap();
    let result = tokio::task::spawn_blocking(move || {
        use std::time::Instant;

        let start = Instant::now();
        let cwd = std::env::current_dir()
            .map_err(|e| format!("Failed to get current directory: {:?}", e))?;
        println!("Current working directory: {:?}", cwd);
        println!("Time to get current directory: {:?}", start.elapsed());

        println!("FILE PATH: {:?}", file_path);
        let start = Instant::now();
        let absolute_path = std::fs::canonicalize(&file_path)
            .map_err(|e| format!("Failed to convert to absolute path: {:?}", e))?;
        println!("Time to convert to absolute path: {:?}", start.elapsed());
        println!("Absolute file path: {:?}", absolute_path);

        let start = Instant::now();
        if !absolute_path.exists() {
            report_error("upload_audio: File does not exist");
            return Err("File does not exist".to_string());
        }
        println!("Time to check file existence: {:?}", start.elapsed());

        let file_name = absolute_path
            .file_name()
            .ok_or_else(|| "Failed to get file name".to_string())?
            .to_str()
            .ok_or_else(|| "Failed to convert file name to string".to_string())?
            .to_string();
        println!("File name: {:?}", file_name);

        let start = Instant::now();
        let file_content =
            std::fs::read(&absolute_path).map_err(|e| format!("Failed to read file: {:?}", e))?;
        println!("Time to read file: {:?}", start.elapsed());

        let start = Instant::now();
        let file_part = reqwest::blocking::multipart::Part::bytes(file_content)
            .file_name(file_name.clone())
            .mime_str("application/octet-stream")
            .map_err(|_| "Failed to set MIME type".to_string())?;
        println!("Time to create file part: {:?}", start.elapsed());

        let form = reqwest::blocking::multipart::Form::new()
            .part("file", file_part)
            .text("note_id", note_id)
            .text("user_id", user_id)
            .text("file_name", file_name);

        let start = Instant::now();
        let client = reqwest::blocking::Client::new();
        let response = client
            .post(url)
            .bearer_auth(token)
            .multipart(form)
            .send()
            .map_err(|e| format!("Request failed: {}", e))?;
        let response_text = response
            .text()
            .map_err(|_| "Failed to read response as text".to_string())?;
        println!("Time to send request: {:?}", start.elapsed());

        Ok(response_text)
    })
    .await
    .map_err(|e| format!("Task join error: {:?}", e))?;
    result.into()
}

#[tauri::command(async)]
async fn get_combined_url() -> Result<String, String> {
    tokio::task::spawn_blocking(move || {
        let command = "GET_COMBINED_URL";
        let mut stream: UnixStream = get_unix_stream();

        if let Err(e) = stream.write_all(command.as_bytes()) {
            let msg = format!("Write failed: {}", e);
            report_error(&msg);
            return Err(msg);
        }

        let mut response = String::new();
        if let Err(e) = stream.read_to_string(&mut response) {
            let msg = format!("Read failed: {}", e);
            report_error(&msg);
            return Err(msg);
        }

        let cleaned_response: String = response.chars().filter(|&c| c != '\0').collect();
        println!("{:#}", cleaned_response);
        Ok(cleaned_response)
    })
    .await
    .map_err(|e| format!("Join error: {:?}", e))?
}

#[tauri::command]
fn get_system_recording_url() -> String {
    let command = "GET_SYSTEM_RECORDING_URL";
    let mut stream: UnixStream = get_unix_stream();
    let _ = stream.write_all(command.as_bytes());
    let mut response = String::new();
    if let Err(e) = stream.read_to_string(&mut response) {
        report_error(&format!("Read failed: {}", e));
    }
    response.chars().filter(|&c| c != '\0').collect()
}

#[tauri::command]
fn get_recording_dir() -> String {
    let command = "GET_RECORDING_DIR";
    let mut stream: UnixStream = get_unix_stream();
    let _ = stream.write_all(command.as_bytes());
    let mut response = String::new();
    if let Err(e) = stream.read_to_string(&mut response) {
        report_error(&format!("Read failed: {}", e));
    }
    response.chars().filter(|&c| c != '\0').collect()
}

#[tauri::command]
fn get_recording_urls() -> String {
    let command = "GET_RECORDING_URLS";
    let mut stream: UnixStream = get_unix_stream();
    let _ = stream.write_all(command.as_bytes());
    let mut response = String::new();
    if let Err(e) = stream.read_to_string(&mut response) {
        report_error(&format!("Read failed: {}", e));
    }
    response.chars().filter(|&c| c != '\0').collect()
}

#[tauri::command]
fn add_pid(pid: &str) {
    if let Err(e) = process_pid_command(pid, "ADD") {
        report_error(&format!("Error processing PID command: {}", e));
    }
}

#[tauri::command]
fn remove_pid(pid: &str) -> std::result::Result<(), TauriError> {
    process_pid_command(pid, "REMOVE")
}

#[tauri::command]
fn start_loopback() {
    dispatch_command("START_LOOPBACK");
}

#[tauri::command]
fn stop_loopback() {
    dispatch_command("STOP_LOOPBACK");
}

#[tauri::command]
fn get_system_pids() -> Vec<HashMap<String, Value>> {
    let result = expect_command("LIST_PROCESSES");
    println!("{:?}", result);
    result
}

#[tauri::command]
fn tap_all() {
    dispatch_command("TAP_ALL");
}

#[tauri::command]
fn untap_all() {
    dispatch_command("UNTAP_ALL");
}

#[tauri::command]
fn start_recording() {
    println!("Starting recording...");
    dispatch_command("START");
}

#[tauri::command]
fn stop_recording() {
    println!("Stopping recording...");
    dispatch_command("STOP");
}

#[tauri::command]
fn mute() {
    println!("Muting...");
    dispatch_command("MUTE");
}

#[tauri::command]
fn unmute() {
    println!("Unmuting...");
    dispatch_command("UNMUTE");
}

fn process_pid_command(pid: &str, action: &str) -> std::result::Result<(), tauri::Error> {
    let pid: i32 = match pid.parse() {
        Ok(num) => num,
        Err(_) => {
            return Err(TauriError::from(StdError::new(
                std::io::ErrorKind::InvalidInput,
                "Invalid PID",
            )))
        }
    };
    let command = format!("{}_PID {}\n", action, pid);
    dispatch_command(command.as_str());
    Ok(())
}

fn dispatch_command(command: &str) {
    let mut stream: UnixStream = get_unix_stream();
    let _ = stream.write_all(command.as_bytes());
    let mut response = String::new();
    if let Err(e) = stream.read_to_string(&mut response) {
        report_error(&format!("Dispatch command read failed: {}", e));
    }
    println!("Server response: {}", response);
}

fn expect_command(command: &str) -> Vec<HashMap<String, Value>> {
    let mut stream: UnixStream = get_unix_stream();
    let _ = stream.write_all(command.as_bytes());
    let mut response = String::new();
    if let Err(e) = stream.read_to_string(&mut response) {
        report_error(&format!("Read failed: {}", e));
    }
    let cleaned_response: String = response.chars().filter(|&c| c != '\0').collect();
    serde_json::from_str(&cleaned_response).expect("Failed to parse JSON response")
}

fn get_unix_stream() -> UnixStream {
    let socket_path = "/tmp/audio_tap_server_socket";
    match UnixStream::connect(socket_path) {
        Ok(stream) => stream,
        Err(e) => {
            let error_msg = format!("Failed to connect to Unix socket: {}", e);
            report_error(&error_msg);
            let (stream, _) = UnixStream::pair().expect("Failed to create fallback UnixStream");
            stream
        }
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let client = sentry::init((
        "https://389003a2ec19842a958050ff4757c06e@o4509402429456384.ingest.us.sentry.io/4509403044315136",
        sentry::ClientOptions {
            release: sentry::release_name!(),
            auto_session_tracking: true,
            send_default_pii: true,
            ..Default::default()
        },
    ));

    tauri::Builder::default()
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_sentry::init(&client))
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_oauth::init())
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }

            let binaries: [&'static str; 3] = ["ffmpeg", "ffprobe", "wiretap"];

            let build_env = String::from("local");
            let tap_car_enabled: bool = true; // build_env != String::from("local");
            println!(
                "Build env: {}, tap_car_enabled: {}",
                build_env, tap_car_enabled
            );
            if tap_car_enabled {
                for binary in binaries {
                    let sidecar = app.shell().sidecar(binary).unwrap();
                    let (mut rx, mut _child) = sidecar
                        .spawn()
                        .expect(&format!("Failed to spawn {}", binary));
                    println!("\t * Spawned {}", binary);

                    // Clone binary for use in async block
                    let binary = binary.to_string();

                    // Read output lines (spawned on a new thread to avoid blocking)
                    tauri::async_runtime::spawn(async move {
                        while let Some(event) = rx.recv().await {
                            match event {
                                CommandEvent::Stdout(line) => match String::from_utf8(line) {
                                    Ok(text) => {
                                        println!("[{} stdout]: {}", binary, text.trim_end());
                                    }
                                    Err(e) => {
                                        eprintln!("[{} decode error]: {}", binary, e);
                                    }
                                },
                                CommandEvent::Stderr(line) => match String::from_utf8(line) {
                                    Ok(text) => {
                                        println!("[{} stderr]: {}", binary, text.trim_end());
                                    }
                                    Err(e) => {
                                        eprintln!("[{} decode error]: {}", binary, e);
                                    }
                                },
                                CommandEvent::Error(err) => {
                                    eprintln!("[{} error]: {}", binary, err);
                                }
                                CommandEvent::Terminated(exit_status) => {
                                    println!("[{} exited]: {:?}", binary, exit_status);
                                }
                                _ => {}
                            }
                        }
                    });
                }
                tap_all();
                unmute();
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            add_pid,
            remove_pid,
            start_loopback,
            stop_loopback,
            get_system_pids,
            tap_all,
            untap_all,
            get_system_recording_url,
            get_recording_dir,
            start_recording,
            stop_recording,
            upload_audio,
            get_combined_url,
            get_recording_urls,
            mute,
            unmute,
            // live_transcription::start_live_transcription
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
