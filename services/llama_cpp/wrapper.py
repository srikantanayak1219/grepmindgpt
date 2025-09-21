#!/usr/bin/env python3
from flask import Flask, request, jsonify, Response
import subprocess, os, json
app = Flask('llama_wrapper')
LLAMA_BIN = os.environ.get('LLAMA_BIN','/app/bin/main')
MODEL_PATH = os.environ.get('LLAMA_MODEL','/app/models/ggml-model.bin')
def build_prompt(messages):
    prompt=''
    for m in messages:
        role=m.get('role','user'); content=m.get('content','')
        if role=='system': prompt+=f"System: {content}\n"
        elif role=='assistant': prompt+=f"Assistant: {content}\n"
        else: prompt+=f"User: {content}\n"
    prompt+='Assistant:'
    return prompt
@app.route('/generate', methods=['POST'])
def generate():
    data=request.get_json() or {}
    messages=data.get('messages',[])
    prompt=build_prompt(messages)
    if not os.path.exists(LLAMA_BIN): return jsonify({'error':'llama binary not found','LLAMA_BIN':LLAMA_BIN}),500
    if not os.path.exists(MODEL_PATH): return jsonify({'error':'model file not found','MODEL_PATH':MODEL_PATH}),500
    cmd=[LLAMA_BIN,'-m',MODEL_PATH,'-p',prompt,'-n','128']
    try:
        proc=subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        out,err=proc.communicate(timeout=120)
        if proc.returncode!=0: return jsonify({'error':'llama exited','code':proc.returncode,'stderr':err}),500
        return jsonify({'text':out.strip()})
    except subprocess.TimeoutExpired:
        proc.kill(); return jsonify({'error':'timeout'}),504
    except Exception as e:
        return jsonify({'error':str(e)}),500
@app.route('/stream', methods=['POST'])
def stream():
    data=request.get_json() or {}
    messages=data.get('messages',[])
    prompt=build_prompt(messages)
    if not os.path.exists(LLAMA_BIN) or not os.path.exists(MODEL_PATH):
        return jsonify({'error':'llama binary or model not found'}),500
    cmd=[LLAMA_BIN,'-m',MODEL_PATH,'-p',prompt,'-n','128']
    def gen():
        try:
            proc=subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
            for line in proc.stdout:
                yield f'data: {json.dumps({"chunk": line.rstrip()})}\n\n'
            proc.wait()
            yield 'data: '+json.dumps({'done':True})+'\n\n'
        except Exception as e:
            yield 'data: '+json.dumps({'error':str(e)})+'\n\n'
    return Response(gen(), mimetype='text/event-stream')
if __name__=='__main__':
    app.run(host='0.0.0.0', port=int(os.environ.get('PORT',5000)))
