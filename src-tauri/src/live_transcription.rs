use std::sync::Arc;
use tauri::{AppHandle, Emitter};
use tokio::sync::{oneshot, Mutex};
use wiretap::AdaptiveAudioEngine;

// Global state to manage the engine
pub struct TranscriptionState {
    pub engine: Option<AdaptiveAudioEngine>,
}

#[tauri::command(async)]
pub async fn start_transcription_stream(
    app: AppHandle,
    url: &str,
    access_token: &str,
) -> Result<(), String> {
    // Create a oneshot channel to get the transcript receiver
    let (setup_tx, setup_rx) = oneshot::channel();
    let ws_url = url.to_string();
    let ws_access_token = access_token.to_string();
    // Spawn on a dedicated thread that will own the engine for its entire lifetime
    std::thread::spawn(move || {
        // Create a new runtime for this thread
        let rt = tokio::runtime::Runtime::new().unwrap();

        rt.block_on(async move {
            let mut engine = AdaptiveAudioEngine::new(&ws_url, &ws_access_token);

            // Take the transcript receiver before starting the engine
            let transcript_rx = engine
                .take_transcript_rx()
                .expect("Failed to take transcript receiver");

            // Send the transcript receiver back to the main task
            let _ = setup_tx.send(transcript_rx);

            // Start the engine - this will run until the engine is dropped
            if let Err(e) = engine.start().await {
                eprintln!("Engine start error: {}", e);
            }

            // Keep the engine alive by running indefinitely
            // In a real app, you'd want a way to signal shutdown
            loop {
                tokio::time::sleep(tokio::time::Duration::from_secs(1)).await;
                if engine.shutting_down {
                    break;
                }
            }
        });
    });
    // Wait for the transcript receiver to be set up
    if let Ok(mut transcript_rx) = setup_rx.await {
        // Spawn a task to handle incoming transcripts
        tokio::spawn(async move {
            while let Some(transcript) = transcript_rx.recv().await {
                println!("📝 Received transcript: {}", transcript);

                // Optionally emit to the frontend
                if let Err(e) = app.emit("transcript-received", &transcript) {
                    eprintln!("Failed to emit transcript: {}", e);
                }
            }
            println!("🔚 Transcript receiver closed");
        });
    }

    Ok(())
}

// #[tauri::command]
// pub async fn stop_live_transcription(
//     state: tauri::State<'_, Arc<Mutex<TranscriptionState>>>,
// ) -> Result<(), String> {
//     let mut state_guard = state.lock().await;

//     if let Some(mut engine) = state_guard.engine.take() {
//         engine
//             .stop()
//             .await
//             .map_err(|e| format!("Failed to stop engine: {}", e))?;
//         println!("✅ Transcription stopped");
//         Ok(())
//     } else {
//         Err("No transcription running".to_string())
//     }
// }
