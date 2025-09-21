
import React, {useState, useRef, useEffect} from 'react';
import axios from 'axios';

function MiniChartLoader(){ 
  return (
    <div className="w-24 h-6 flex items-end gap-1">
      <div className="w-1 h-3 bg-sky-400 animate-pulse" style={{animationDelay:'0s'}}></div>
      <div className="w-1 h-5 bg-sky-500 animate-pulse" style={{animationDelay:'0.1s'}}></div>
      <div className="w-1 h-4 bg-sky-400 animate-pulse" style={{animationDelay:'0.2s'}}></div>
      <div className="w-1 h-6 bg-sky-600 animate-pulse" style={{animationDelay:'0.3s'}}></div>
      <div className="w-1 h-3 bg-sky-400 animate-pulse" style={{animationDelay:'0.4s'}}></div>
    </div>
  );
}

export default function App(){
  const [messages,setMessages]=useState([{role:'assistant',content:'Welcome to GrepMindGPT — demo.'}]);
  const [input,setInput]=useState('');
  const [loading,setLoading]=useState(false);
  const bottomRef=useRef();
  const evtRef = useRef(null);

  useEffect(()=>{ return ()=>{ if(evtRef.current){ evtRef.current.close(); } } },[]);

  async function send(){
    if(!input) return;
    const newMsg = {role:'user', content: input};
    setMessages(m=>[...m, newMsg]);
    setInput('');
    setLoading(true);

    // Start SSE connection to backend for streaming tokens
    try{
      const messagesForApi = [...messages, newMsg];
      const url = '/api/chat?stream=true';
      // Close any existing
      if(evtRef.current){ evtRef.current.close(); }
      const es = new EventSourcePolyfill(url, {
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
        body: JSON.stringify({ messages: messagesForApi })
      });
      evtRef.current = es;
      let assistantText = '';
      // show typing placeholder
      setMessages(m=>[...m, {role:'assistant', content: ''}]);
      es.onmessage = (e)=>{
        try{
          const data = JSON.parse(e.data);
          if(data.chunk){
            assistantText += data.chunk;
            setMessages(m=>{
              const copy = [...m];
              copy[copy.length-1] = {role:'assistant', content: assistantText};
              return copy;
            });
          }else if(data.done){
            es.close(); evtRef.current = null; setLoading(false);
          }else if(data.error){
            setMessages(m=>[...m, {role:'assistant', content: 'Error: '+data.error}]);
            es.close(); evtRef.current = null; setLoading(false);
          }
        }catch(err){
          // ignore parse errors
        }
      };
      es.onerror = (err)=>{
        console.error('SSE error', err);
        setLoading(false);
        try{ es.close(); }catch{}
      };
    }catch(e){
      console.error(e);
      setMessages(m=>[...m,{role:'assistant',content:'Error starting stream: '+(e.message||e)}]);
      setLoading(false);
    }
  }

  // Fallback EventSource polyfill using fetch+readable stream for environments lacking streaming POST support
  function EventSourcePolyfill(url, opts){
    // If native EventSource available and server supports GET streaming, would use that. Here we implement fetch streaming.
    let controller = new AbortController();
    let closed = false;
    const listeners = {message:[], open:[], error:[]};
    async function start(){
      const resp = await fetch(url, { method: opts.method || 'GET', headers: opts.headers || {}, body: opts.body || undefined, signal: controller.signal });
      if(!resp.body) throw new Error('No streaming body');
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = '';
      while(true){
        const { value, done } = await reader.read();
        if(done) break;
        buf += decoder.decode(value, { stream: true });
        let parts = buf.split('\n\n');
        while(parts.length>1){
          const chunk = parts.shift();
          buf = parts.join('\n\n');
          // lines starting with "data: "
          const lines = chunk.split('\n');
          for(const line of lines){
            if(line.startsWith('data:')){
              const data = line.replace(/^data:\s*/,'').trim();
              listeners['message'].forEach(fn=>fn({data}));
            }
          }
        }
      }
      listeners['open'].forEach(fn=>fn());
    }
    start().catch(e=>listeners['error'].forEach(fn=>fn(e)));
    return {
      onmessage:null,
      onopen:null,
      onerror:null,
      addEventListener:(type,fn)=>{ listeners[type].push(fn); },
      close:()=>{ controller.abort(); closed=true; }
    };
  }

  return (<div className="min-h-screen bg-slate-900 text-slate-100 flex">
    <aside className="w-72 bg-slate-800 p-4 border-r border-slate-700">
      <h1 className="text-xl font-bold mb-4">GrepMindGPT</h1>
      <button className="w-full bg-sky-500 py-2 rounded mb-4">+ New chat</button>
      <div className="mt-6 text-sm text-slate-300">Conversations</div>
      <ul className="mt-2 space-y-2"><li className="p-2 rounded bg-slate-700">Demo conversation</li></ul>
      <div className="mt-6 text-xs text-slate-400">Settings</div>
    </aside>
    <main className="flex-1 p-6 flex flex-col">
      <div className="flex-1 overflow-auto mb-4">
        {messages.map((m,i)=>(
          <div key={i} className={`mb-3 max-w-3xl ${m.role==='user'?'ml-auto text-right':'mr-auto text-left'}`}>
            <div className={`inline-block p-3 rounded ${m.role==='user'?'bg-sky-600':'bg-slate-700'}`}>
              <pre className="whitespace-pre-wrap">{m.content}</pre>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <div className="flex items-center gap-3">
        <input value={input} onChange={e=>setInput(e.target.value)} className="flex-1 p-3 rounded bg-slate-800 border border-slate-700" placeholder="Type a message..." />
        <button onClick={send} className="px-4 py-2 bg-sky-500 rounded">Send</button>
        {loading && <MiniChartLoader />}
      </div>
    </main>
  </div>);
}
