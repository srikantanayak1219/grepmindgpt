from flask import Flask, request, jsonify
import os
app=Flask('whisper_stt')
try:
    from faster_whisper import WhisperModel
    model = WhisperModel(os.environ.get('WHISPER_MODEL','small'), device='cpu', compute_type='int8_float32')
except Exception as e:
    model=None
@app.route('/transcribe', methods=['POST'])
def transcribe():
    if 'audio' not in request.files:
        return jsonify({'error':'no file'}),400
    f=request.files['audio']
    path='/tmp/uploaded_audio'
    f.save(path)
    if model is None:
        return jsonify({'error':'model not configured on server'}),501
    segments, info = model.transcribe(path, beam_size=5)
    text = ' '.join([seg.text for seg in segments])
    return jsonify({'text': text})
if __name__=='__main__': app.run(host='0.0.0.0', port=5200)
