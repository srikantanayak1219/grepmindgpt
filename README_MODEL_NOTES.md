MODEL NOTES - GrepMindGPT Final
-----------------------------

LLaMA (llama.cpp/ggml):
- Place a ggml model (rename to ggml-model.bin) into services/llama_cpp/models/
- The wrapper calls /app/bin/main - adjust LLAMA_BIN if different.
- For testing, use a small permissive ggml model (check Hugging Face community models).

Coqui TTS:
- Place Coqui model files per TTS docs into services/coqui_tts/models or set COQUI_MODEL env var.

Whisper STT (faster-whisper):
- Place model (e.g., small) under services/whisper_stt/models and set WHISPER_MODEL env var if needed.
