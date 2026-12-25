import {tokenize} from './meko.js';
// Three support agents sharing one Meko datapack: Triage, Resolver, Auditor.
export class NeverTwice {
  constructor(store){this.store=store;this.traces=[]}
  async handle(ticket,{agent='resolver-1'}={}){
    const trace={ticket_id:ticket.id,agent,steps:[],started_at:new Date().toISOString()};
    const query=`${ticket.subject} ${ticket.body}`;
    const raw=await this.store.searchContext(query);
    const hits=(Array.isArray(raw)?raw:raw?.results||raw?.memories||[]).map(normalizeHit).filter(h=>h.text||h.answer);
    trace.steps.push({step:'context_search',hits:hits.length,top_score:hits[0]?.score??null});
    const best=hits[0];
    if(best && best.score>=0.35){
      trace.steps.push({step:'reuse_resolution',memory_id:best.id});
      const out={status:'resolved_from_memory',answer:best.answer||best.text,source_memory:best.id,confidence:best.score,trace};
      this.traces.push(trace);return out;
    }
    trace.steps.push({step:'no_match_escalate'});
    const out={status:'needs_human',answer:null,confidence:best?.score??0,trace};
    this.traces.push(trace);return out;
  }
  async learn(ticket,resolution,{agent='human-1',verified=true}={}){
    if(!verified) throw new Error('only verified resolutions are promoted to shared memory');
    // Governance: never store the same verified fix twice, and never silently
    // overwrite a different verified fix for the same ticket.
    try{
      const raw=await this.store.searchContext(`${ticket.subject} ${ticket.body}`);
      const prior=(Array.isArray(raw)?raw:raw?.results||[]).map(normalizeHit);
      const same=prior.find(h=>h.metadata?.ticket_id===ticket.id);
      if(same && same.metadata?.resolution===resolution) return {...same,deduped:true};
      if(same) throw new Error(`conflicting verified resolution already stored for ${ticket.id}; supersede explicitly`);
    }catch(e){ if(/conflicting/.test(e.message)) throw e; /* search unavailable: still learn */ }
    const text=`Problem: ${ticket.subject}. ${ticket.body} Resolution: ${resolution}`;
    const mem=await this.store.addMemory(text,{ticket_id:ticket.id,resolution,learned_by:agent,kind:'verified_resolution'});
    return mem;
  }
  metrics(){
    const resolved=this.traces.filter(t=>t.steps.some(s=>s.step==='reuse_resolution')).length;
    return {tickets:this.traces.length,resolved_from_memory:resolved,reuse_rate:this.traces.length?resolved/this.traces.length:0};
  }
}
export function similarity(a,b){const A=tokenize(a),B=tokenize(b);return A.length?A.filter(w=>B.includes(w)).length/A.length:0}

// Live Meko and the offline store may shape hits differently; normalise once
// so reuse logic never depends on one vendor's field names.
export function normalizeHit(h={}){
  const metadata=h.metadata||h.meta||{};
  return {id:h.id||h.memory_id||metadata.ticket_id||null,
    text:h.text||h.content||h.memory||'',
    answer:metadata.resolution||h.resolution||h.answer||null,
    score:typeof h.score==='number'?h.score:(typeof h.similarity==='number'?h.similarity:0),
    metadata};
}
