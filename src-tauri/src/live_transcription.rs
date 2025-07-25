use log::{debug, error, info, warn};
use std::sync::atomic::{AtomicBool, Ordering};
use tauri::State;
use tauri::{AppHandle, Emitter};
use tokio::sync::{oneshot, Mutex};
use wiretap::AdaptiveAudioEngine;

// Global state to manage the engine
#[derive(Default)]
pub struct TranscriptionState {
    pub shutdown_tx: Option<oneshot::Sender<()>>,
    pub engine_handle: Option<std::thread::JoinHandle<()>>,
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
                        if engine.shutting_down.load(Ordering::Relaxed) {
                            break;
                        }
                    }
                } => {
                    println!("🔚 Engine shutting down naturally");
                }
            }

            // CRITICAL: Stop WebSocket FIRST, then audio stream
            println!("🔚 Stopping engine (WebSocket first, then audio)...");
            engine.stop().await;

            // Add a small delay to ensure WebSocket cleanup completes
            // before audio stream cleanup triggers
            tokio::time::sleep(tokio::time::Duration::from_millis(100)).await;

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
    println!("🔍 Starting stop_transcription_stream function");

    // Longer timeout since we need to coordinate WebSocket + audio cleanup
    let timeout_duration = tokio::time::Duration::from_secs(15);

    tokio::time::timeout(timeout_duration, async {
        let (shutdown_tx, engine_handle) = {
            let mut state_guard = state.lock().await;
            println!("🔍 State lock acquired successfully");
            (
                state_guard.shutdown_tx.take(),
                state_guard.engine_handle.take(),
            )
        };

        if let Some(shutdown_tx) = shutdown_tx {
            info!("🔍 Shutdown channel found, proceeding with shutdown");

            // Send shutdown signal
            if shutdown_tx.send(()).is_err() {
                warn!("🔍 Shutdown signal receiver already dropped - engine may have already stopped");
            } else {
                info!("✅ Transcription stop signal sent");
            }

            // Wait for engine thread with MORE time for server coordination
            if let Some(handle) = engine_handle {
                println!("🔍 Engine handle found, waiting for thread to complete");

                let (join_tx, join_rx) = tokio::sync::oneshot::channel();

                std::thread::spawn(move || {
                    println!("🔍 Background thread spawned to join engine thread");
                    let result = handle.join();
                    let _ = join_tx.send(result);
                });

                // Longer timeout for server coordination
                let join_timeout = tokio::time::Duration::from_secs(10);
                match tokio::time::timeout(join_timeout, join_rx).await {
                    Ok(Ok(Ok(()))) => {
                        info!("✅ Engine thread joined successfully");
                    }
                    Ok(Ok(Err(_))) => {
                        warn!("⚠️ Engine thread panicked, but cleanup completed");
                    }
                    Ok(Err(_)) => {
                        warn!("⚠️ Join channel was dropped, engine thread may have completed");
                    }
                    Err(_) => {
                        warn!("⚠️ Timeout waiting for engine thread to complete - this may indicate server connection issues");
                        // Don't return error - the cleanup might still complete
                    }
                }
            }

            Ok(())
        } else {
            warn!("🔍 No shutdown channel found - transcription not running");
            Err("No transcription running".to_string())
        }
    })
    .await
    .map_err(|_| "Timeout stopping transcription - server may be unresponsive".to_string())?
}
