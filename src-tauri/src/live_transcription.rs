use log::{debug, error, info, warn};
use std::sync::Arc;
use tauri::State;
use tauri::{AppHandle, Emitter};
use tokio::sync::{oneshot, Mutex};
use wiretap::AdaptiveAudioEngine;

// Global state to manage the engine
#[derive(Default)]
pub struct TranscriptionState {
    pub shutdown_tx: Option<oneshot::Sender<()>>,
    pub engine_handle: Option<std::thread::JoinHandle<()>>, // Add this to track the engine thread
}

#[tauri::command(async)]
pub async fn start_transcription_stream(
    app: AppHandle,
    state: State<'_, Mutex<TranscriptionState>>,
    url: &str,
    access_token: &str,
) -> Result<(), String> {
    // Check if already running
    {
        let state_guard = state.lock().await;
        if state_guard.shutdown_tx.is_some() {
            return Err("Transcription already running".to_string());
        }
    }

    // Create shutdown channel
    let (shutdown_tx, shutdown_rx) = oneshot::channel();

    // Create a oneshot channel to get the transcript receiver
    let (setup_tx, setup_rx) = oneshot::channel();
    let ws_url = url.to_string();
    let ws_access_token = access_token.to_string();

    // Spawn on a dedicated thread that will own the engine for its entire lifetime
    let engine_handle = std::thread::spawn(move || {
        let rt = tokio::runtime::Runtime::new().unwrap();

        rt.block_on(async move {
            let mut engine = AdaptiveAudioEngine::new(&ws_url, &ws_access_token);

            let transcript_rx = engine
                .take_transcript_rx()
                .expect("Failed to take transcript receiver");

            let _ = setup_tx.send(transcript_rx);

            if let Err(e) = engine.start().await {
                eprintln!("Engine start error: {}", e);
                return;
            }

            // Use tokio::select! to wait for shutdown signal
            tokio::select! {
                _ = shutdown_rx => {
                    println!("🔚 Received shutdown signal");
                }
                _ = async {
                    loop {
                        tokio::time::sleep(tokio::time::Duration::from_secs(1)).await;
                        if engine.shutting_down {
                            break;
                        }
                    }
                } => {
                    println!("🔚 Engine shutting down naturally");
                }
            }

            // Properly stop the engine before dropping
            engine.stop().await;
            println!("🔚 Engine stopped and cleaned up");
        });
    });

    // Store both shutdown sender and engine handle in state
    {
        let mut state_guard = state.lock().await;
        state_guard.shutdown_tx = Some(shutdown_tx);
        state_guard.engine_handle = Some(engine_handle);
    }

    // Wait for the transcript receiver to be set up
    if let Ok(mut transcript_rx) = setup_rx.await {
        tokio::spawn(async move {
            while let Some(transcript) = transcript_rx.recv().await {
                println!("📝 Received transcript: {}", transcript);

                if let Err(e) = app.emit("transcript-received", &transcript) {
                    eprintln!("Failed to emit transcript: {}", e);
                }
            }
            println!("🔚 Transcript receiver closed");
        });
    }

    Ok(())
}

#[tauri::command(async)]
pub async fn stop_transcription_stream(
    state: State<'_, Mutex<TranscriptionState>>,
) -> Result<(), String> {
    let mut state_guard = state.lock().await;

    if let Some(shutdown_tx) = state_guard.shutdown_tx.take() {
        if let Err(_) = shutdown_tx.send(()) {
            return Err("Failed to send shutdown signal".to_string());
        }
        println!("✅ Transcription stop signal sent");
        Ok(())
    } else {
        Err("No transcription running".to_string())
    }
}
