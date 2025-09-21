Run instructions - Final package
----------------------------
1. Ensure Docker & Docker Compose are installed.
2. Place models in their respective folders (see README_MODEL_NOTES.md).
3. From project root run: docker-compose up --build
4. Open http://localhost:3000 for the UI.
5. Use POST /api/chat?stream=true to stream (frontend uses SSE automatically).

Vagrant:
- Vagrantfile is included (optional) to run inside a VM and forward ports.
Kubernetes:
- k8s/ and helm/ directories contain manifests and a chart skeleton for production.
