GrepMindGPT - Final Combined Package
==================================

This package combines v1-v3 into a final scaffold with:
- Frontend React (Vite + Tailwind) with ChatGPT-like UI, sidebar, mini-chart loader, SSE streaming support and progressive token display.
- Backend Node.js + Express with PostgreSQL persistence and endpoints for chat (stream & non-stream), tts, stt, image.
- services/llama_cpp with llama.cpp build and Flask wrapper exposing /generate and /stream (SSE).
- services/coqui_tts and services/whisper_stt (Flask wrappers) - require models.
- docker-compose.yml for local CPU-only testing.
- k8s manifests and Helm chart skeleton.
- diagrams (PNG + SVG) for phases and UI wireframe.
- Instructions in RUN_INSTRUCTIONS.md and README_MODEL_NOTES.md

IMPORTANT:
- Model weights are NOT included. Place them per README_MODEL_NOTES.md
- CPU-only inference is slow. Use small models for testing.

To run locally (quick):
1. Place models as instructed.
2. docker-compose up --build
3. Visit http://localhost:3000
