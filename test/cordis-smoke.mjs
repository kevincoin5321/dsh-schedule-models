import assert from 'node:assert/strict'; import fs from 'node:fs'; import {mkdtemp,rm} from 'node:fs/promises'; import {tmpdir} from 'node:os'; import {join} from 'node:path';
import { CALENDAR } from '../lib/calendar.js';
const base='file:///D:/Users/ccy/AppData/Local/Programs/DeepSeek Harness/resources/app.asar/dsh/node_modules/@deepseek-ai/';
const {Context}=await import(base+'cordis/lib/index.js');
const {apply,inject,name}=await import('../lib/index.js');
const plugin={apply,inject,name};
const routes=[{id:'deepseek-flash',provider:'deepseek-account',model:'deepseek-flash',name:'DeepSeek Flash',inputModalities:['text']},{id:'qwen4-35b-a3b',provider:'qwen',model:'qwen4-35b-a3b',name:'Qwen',inputModalities:['text','image']}];
// Start a host to exercise real Cordis effects with safe test service stand-ins.
const app=new Context(); const root=app; const state=[{provider:'deepseek-account',model:'deepseek-flash'}]; let catalogCalls=0;
const hooks=new Map();
root.provide('llm', { listProviders:()=>[], listModels:async p=>routes.filter(r=>r.provider===p), isModelInCatalog:async(p,m)=>routes.some(r=>r.provider===p&&r.model===m), resolveCallConfig:async x=>x });
root.provide('modelController',{catalog:async()=>{catalogCalls++;return {default:state[0],routableProviders:['deepseek-account','qwen'],groups:[{id:'deepseek-account',name:'DeepSeek',models:[routes[0]]},{id:'qwen',name:'Qwen',models:[routes[1]]}],failures:[]}}});
root.provide('agentDefaultModel',{currentSelection:()=>state[0],saveSelection:async s=>{state[0]=s}});
root.provide('agents',{get:id=>agents.get(id),list:()=>[...agents.values()]}); root.provide('sessions',{list:()=>[...agents.values()].map(x=>x.session)}); root.provide('sessionTitle',{get:s=>({title:'Test'})});
root.provide('connection',{browserPeer:{principal:{kind:'owner'}},rpc:{handle(ch,fn){hooks.set(ch,fn);return async()=>{hooks.delete(ch)}}}});
const log=[]; const agents=new Map(); const a={id:'test-user',session:{id:'test-user'},model:{current:()=>state[0],select:selected=>{log.push(selected);state[0]=selected}}}; agents.set(a.id,a);
const dir=await mkdtemp(join(tmpdir(),'schedule-cordis-')); process.env.DSH_SCHEDULE_MODELS_DATA=join(dir,'preferences.json');
const fiber=app.plugin(plugin);try{await fiber;console.log('LIVE',fiber.state)}catch(e){console.log('PLUGIN FAILURE',e.stack);console.log(fiber.state);throw e}
const rpc=hooks.get('/local-schedule-models');assert.equal(typeof rpc,'function');const owner={principal:{kind:'owner'}};
assert.equal(catalogCalls,0,'plugin startup must not query the model catalog');
const stateOnly=await rpc('state',{},null,owner);
assert.equal(stateOnly.ok,true);assert.equal(stateOnly.value.models,undefined);assert.equal(catalogCalls,0);
const initial=await rpc('get',{},null,owner);
console.log('before',log.length,initial.value.snapshot.enabled,initial.value.snapshot.routes);
assert.equal(initial.value.models.length,2);
assert.equal(initial.value.snapshot.enabled,false);
assert.equal(initial.value.snapshot.routes.idle.model,'deepseek-flash');
assert.equal(initial.value.snapshot.routes.peak.model,'qwen4-35b-a3b');
assert.equal(catalogCalls,1);
assert.equal((await rpc('get',{},null,owner)).value.models.length,2);assert.equal(catalogCalls,1,'an ordinary reopen uses the short-lived model cache');
assert.equal((await rpc('retry',{},null,owner)).value.snapshot.routes.idle.model,'deepseek-flash');assert.equal(catalogCalls,2,'refresh bypasses the model cache');
const save=await rpc('choose',{idle:{provider:routes[0].provider,model:routes[0].model},peak:{provider:routes[1].provider,model:routes[1].model}},null,owner); console.log('save',save.ok,save.error);assert.equal(save.ok,true);assert.equal(log.length,0)
const peakNow=CALENDAR.classify(Date.now()).peak;
const target=peakNow?routes[1]:routes[0], other=peakNow?routes[0]:routes[1];
state[0]={provider:other.provider,model:other.model}
const enabled=await rpc('enable',{enabled:true},null,owner);console.log('enable',enabled.ok,enabled.error,'peakNow',peakNow,log);assert.equal(enabled.ok,true);assert.equal(log.length,1);assert.equal(state[0].model,target.model)
assert.equal((await rpc('get',{},null,{principal:{kind:'guest'}})).ok,false)
await rpc('enable',{enabled:false},null,owner);log.length=0;root.emit('agent/status',{agent:a,status:'running'});assert.equal(log.length,0,'disabled should not alter the route')
console.log('pref',fs.readFileSync(process.env.DSH_SCHEDULE_MODELS_DATA,'utf8'))
await fiber.dispose();
await rm(dir,{recursive:true,force:true})
