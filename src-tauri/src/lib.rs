use serde_json::Value;
use std::collections::HashMap;
use std::io::{Error as StdError, Read, Write};
use std::os::unix::net::UnixStream;
use tauri::Error as TauriError;

use tauri::{AppHandle, Emitter};
use tauri_plugin_shell::ShellExt;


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

        // Print current working directory
        let start = Instant::now();
        let cwd = std::env::current_dir()
            .map_err(|e| format!("Failed to get current directory: {:?}", e))?;
        println!("Current working directory: {:?}", cwd);
        println!("Time to get current directory: {:?}", start.elapsed());

        println!("FILE PATH: {:?}", file_path);
        // Convert to absolute path
        let start = Instant::now();
        let absolute_path = std::fs::canonicalize(&file_path)
            .map_err(|e| format!("Failed to convert to absolute path: {:?}", e))?;
        println!("Time to convert to absolute path: {:?}", start.elapsed());
        println!("Absolute file path: {:?}", absolute_path);

        // Check if the file exists
        let start = Instant::now();
        if !absolute_path.exists() {
            return Err("File does not exist".to_string());
        }
        println!("Time to check file existence: {:?}", start.elapsed());

        // Get file name
        let file_name = absolute_path
            .file_name()
            .ok_or_else(|| "Failed to get file name".to_string())?
            .to_str()
            .ok_or_else(|| "Failed to convert file name to string".to_string())?
            .to_string();
        println!("File name: {:?}", file_name);

        // Read the file as raw bytes
        let start = Instant::now();
        let file_content =
            std::fs::read(&absolute_path).map_err(|e| format!("Failed to read file: {:?}", e))?;
        println!("Time to read file: {:?}", start.elapsed());

        // Create multipart form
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
            .bearer_auth(token) // Add the Bearer token for authentication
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
    result
}

// #[tauri::command]
// fn print_local_devices() {
//     let host = cpal::default_host();
//     let devices = host.devices().unwrap();

//     for device in devices {
//         println!("Device: {}", device.name().unwrap());
//     }
// }

#[tauri::command(async)]
async fn get_combined_url() -> Result<String, String> {
    tokio::task::spawn_blocking(move || {
        let command = "GET_COMBINED_URL";
        let mut stream: UnixStream = get_unix_stream();

        // Send the command.
        stream
            .write_all(command.as_bytes())
            .map_err(|e| format!("Write failed: {}", e))?;

        let mut response = String::new();
        stream
            .read_to_string(&mut response)
            .map_err(|e| format!("Read failed: {}", e))?;

        // Remove null characters from the response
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
    // Send the command.
    let _ = stream.write_all(command.as_bytes());
    let mut response = String::new();
    let _ = stream.read_to_string(&mut response).unwrap();

    // Remove null characters from the response
    let cleaned_response: String = response.chars().filter(|&c| c != '\0').collect();
    print!("{:#}", cleaned_response);
    cleaned_response
}

#[tauri::command]
fn get_recording_dir() -> String {
    let command = "GET_RECORDING_DIR";
    let mut stream: UnixStream = get_unix_stream();
    // Send the command.
    let _ = stream.write_all(command.as_bytes());
    let mut response = String::new();
    let _ = stream.read_to_string(&mut response).unwrap();

    // Remove null characters from the response
    let cleaned_response: String = response.chars().filter(|&c| c != '\0').collect();
    print!("{:#}", cleaned_response);
    cleaned_response
}

#[tauri::command]
fn get_recording_urls() -> String {
    let command = "GET_RECORDING_URLS";
    let mut stream: UnixStream = get_unix_stream();
    // Send the command.
    let _ = stream.write_all(command.as_bytes());
    let mut response = String::new();
    let _ = stream.read_to_string(&mut response).unwrap();

    // Remove null characters from the response
    let cleaned_response: String = response.chars().filter(|&c| c != '\0').collect();
    print!("{:#}", cleaned_response);
    cleaned_response
}

#[tauri::command]
fn add_pid(pid: &str) {
    if let Err(e) = process_pid_command(pid, "ADD") {
        eprintln!("Error processing PID command: {}", e);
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
    // Command to send to the server.
    let command = format!("{}_PID {}\n", action, pid);
    // Send command
    dispatch_command(command.as_str());

    Ok(())
}

fn dispatch_command(command: &str) {
    let mut stream: UnixStream = get_unix_stream();

    // Send the command
    let _ = stream.write_all(command.as_bytes());

    // Wait for response to avoid broken pipe on server
    let mut response = String::new();
    let _ = stream.read_to_string(&mut response);

    println!("Server response: {}", response);
}


fn expect_command(command: &str) -> Vec<HashMap<String, Value>> {
    let mut stream: UnixStream = get_unix_stream();
    // Send the command.
    let _ = stream.write_all(command.as_bytes());
    let mut response = String::new();
    let _ = stream.read_to_string(&mut response).unwrap();

    // Remove null characters from the response
    let cleaned_response: String = response.chars().filter(|&c| c != '\0').collect();

    // Parse the JSON response into a Vec<HashMap<String, Value>>
    let parsed: Vec<HashMap<String, Value>> =
        serde_json::from_str(&cleaned_response).expect("Failed to parse JSON response");
    parsed
}

fn get_unix_stream() -> UnixStream {
    let socket_path = "/tmp/audio_tap_server_socket";
    // Attempt to get the Unix stream and handle potential errors.
    match UnixStream::connect(socket_path) {
        Ok(stream) => stream,
        Err(e) => {
            eprintln!("Failed to connect to Unix socket: {}", e);
            // Handle the error gracefully by creating a dummy UnixStream
            // or returning a default value that won't cause a panic.
            // Here, we will create a pair of connected UnixStream for fallback.
            let (stream, _) = UnixStream::pair().expect("Failed to create fallback UnixStream");
            stream
        }
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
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
            // AudioTapManager binary spawning in lib.rs
            let tap_car_enabled = false;
            if tap_car_enabled {
                let test = app.shell().sidecar("audiotapmanager").unwrap();
                let (mut _rx, mut _child) = test.spawn()?;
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
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
