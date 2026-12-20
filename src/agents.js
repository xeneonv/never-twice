import {tokenize} from './meko.js';
// Three support agents sharing one Meko datapack: Triage, Resolver, Auditor.
export class NeverTwice {
  constructor(store){this.store=store;this.traces=[]}
  async handle(ticket,{agent='resolver-1'}={}){
    const trace={ticket_id:ticket.id,agent,steps:[],started_at:new Date().toISOString()};
    const query=`${ticket.subject} ${ticket.body}`;
    const hits=await this.store.searchContext(query);
    trace.steps.push({step:'context_search',hits:hits.length,top_score:hits[0]?.score??null});
    const best=hits[0];
    if(best && best.score>=0.35){
      trace.steps.push({step:'reuse_resolution',memory_id:best.id});
      const out={status:'resolved_from_memory',answer:best.metadata?.resolution||best.text,source_memory:best.id,confidence:best.score,trace};
      this.traces.push(trace);return out;
    }
    trace.steps.push({step:'no_match_escalate'});
    const out={status:'needs_human',answer:null,confidence:best?.score??0,trace};
    this.traces.push(trace);return out;
  }
  async learn(ticket,resolution,{agent='human-1',verified=true}={}){
    if(!verified) throw new Error('only verified resolutions are promoted to shared memory');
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
