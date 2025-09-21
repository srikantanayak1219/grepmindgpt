from flask import Flask, request, send_file, jsonify
import os
app=Flask('coqui_tts')
try:
    from TTS.api import TTS
    model_name = os.environ.get('COQUI_MODEL')
    tts = TTS(model_name) if model_name else None
except Exception as e:
    tts=None
@app.route('/synthesize', methods=['POST'])
def synthesize():
    data=request.get_json() or {}
    text=data.get('text','Hello')
    if not tts:
        return jsonify({'error':'TTS model not configured'}),501
    wav = tts.tts(text)
    import io, soundfile as sf
    buf=io.BytesIO()
    sf.write(buf, wav, samplerate=tts.synthesizer.output_sample_rate, format='WAV')
    buf.seek(0)
    return send_file(buf, mimetype='audio/wav', as_attachment=False, download_name='speech.wav')
if __name__=='__main__': app.run(host='0.0.0.0', port=5100)
