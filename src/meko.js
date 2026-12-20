// Meko MCP client (JSON-RPC over HTTP) + offline demo store with same interface.
export class MekoClient {
  constructor({url=process.env.MEKO_MCP_URL||'https://mcp.mekodata.ai/mcp', apiKey=process.env.MEKO_API_KEY, datapackId=process.env.MEKO_DATAPACK_ID, fetchImpl=fetch}={}) {
    this.url=url; this.apiKey=apiKey; this.datapackId=datapackId; this.fetch=fetchImpl; this.id=0;
  }
  get live(){ return Boolean(this.apiKey); }
  async call(tool, args={}) {
    if(!this.live) throw new Error('MEKO_API_KEY not set');
    const body={jsonrpc:'2.0',id:++this.id,method:'tools/call',params:{name:tool,arguments:{...(this.datapackId?{datapack_id:this.datapackId}:{}),...args}}};
    const res=await this.fetch(this.url,{method:'POST',headers:{'content-type':'application/json',accept:'application/json, text/event-stream',authorization:`Bearer ${this.apiKey}`,'user-agent':'never-twice/1.0'},body:JSON.stringify(body)});
    if(!res.ok) throw new Error(`Meko MCP ${res.status}`);
    const text=await res.text();
    const json=text.startsWith('{')?JSON.parse(text):JSON.parse(text.split('\n').find(l=>l.startsWith('data:')).slice(5));
    if(json.error) throw new Error(json.error.message||'Meko error');
    const content=json.result?.content?.[0]?.text;
    try{return JSON.parse(content)}catch{return content}
  }
  searchMemory(q){return this.call('memory_search',{query:q})}
  addMemory(text,metadata){return this.call('memory_add',{text,metadata})}
  searchKnowledge(q){return this.call('knowledgebase_search',{query:q})}
  searchContext(q){return this.call('context_search',{query:q})}
}
export class DemoStore {
  constructor(){this.memories=[];this.traces=[]}
  async searchMemory(q){return rank(this.memories,q)}
  async searchKnowledge(){return []}
  async searchContext(q){return rank(this.memories,q)}
  async addMemory(text,metadata={}){const m={id:`mem_${this.memories.length+1}`,text,metadata,created_at:new Date().toISOString()};this.memories.push(m);return m}
}
export function tokenize(s){return [...new Set(String(s).toLowerCase().match(/[a-z0-9]+/g)||[])].filter(w=>w.length>2)}
export function rank(items,query){
  const q=tokenize(query);
  return items.map(m=>{const words=tokenize(m.text);const hits=q.filter(w=>words.includes(w)).length;return {...m,score:q.length?hits/q.length:0}})
    .filter(m=>m.score>0).sort((a,b)=>b.score-a.score);
}
