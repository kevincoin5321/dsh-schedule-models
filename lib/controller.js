import { randomUUID } from 'node:crypto'
import { CALENDAR } from './calendar.js'
import { noProfile as noSavedSettings, normalRoute as routeOf, equalRoute as routeEquals, routeName as routeLabel, restoreProfile as fromStored, errorText as text } from './state.js'

export function createController(ctx, d) {
  const { now = Date.now, schedule = setTimeout, unschedule = clearTimeout, readSettings, writeSettings, readCatalog, getAgent, readCurrent = agent => routeOf(agent?.model.current()), switchSession } = d
  let profile = noSavedSettings(), revision = 0, instance = randomUUID(), ready = null, stopped = false, timer, queue = Promise.resolve(), modelsCache = null
  const attempts = new Map(), listeners = new Set()
  const targetAt = at => !profile.enabled || !profile.idle || !profile.peak ? null : CALENDAR.classify(at).peak ? profile.peak : profile.idle
  const excluded = agent => agent?.session?.origin === 'subagent' || agent?.session?.origin === 'side'
  const guard = () => { if (stopped) throw new Error('插件已重新加载，请重试。'); if (!ready?.ok) throw new Error(ready?.error || '正在读取设置，请稍候。') }
  const serial = fn => { const next = queue.then(fn); queue = next.catch(() => {}); return next }
  function snapshot(at=now()) {
    const cal = CALENDAR.classify(at)
    return { ...profile, ...cal, revision, instance, now:at, routes:{ idle:profile.idle, peak:profile.peak }, target:targetAt(at), ready:ready?.ok ? {ok:true} : {ok:false, error:ready?.error || '正在读取设置…'}, sessions:[...ctx.sessions.list()].map(session=>{const current=readCurrent(getAgent(session.id)); return current ? {sessionId:session.id,title:ctx.get('sessionTitle')?.get(session)?.title || null,current,label:routeLabel(current),pending:attempts.get(session.id) ? structuredClone(attempts.get(session.id)) : null} : null}).filter(Boolean) }
  }
  function publish() { if (!stopped) for (const notify of listeners) { try { notify(snapshot()) } catch {} } }
  function arm() {
    if (timer !== undefined) unschedule(timer)
    timer = undefined
    if (!stopped && ready?.ok) timer = schedule(() => { timer = undefined; serial(async () => { guard(); await reconcile(now()) }).catch(()=>{}).finally(arm) }, Math.max(25, CALENDAR.nextSwitch(now()) - now()))
    timer?.unref?.()
  }
  async function models(fresh=false) {
    if (!fresh && modelsCache?.instance === instance) return modelsCache.promise
    const item = { instance }
    item.promise = Promise.resolve().then(()=>readCatalog()).then(rows=>{if(!Array.isArray(rows))throw new Error('模型列表格式无效。');return rows.flatMap(row=>{const route=routeOf(row);return route?[{...route,name:typeof row.name==='string'&&row.name?row.name:route.model}]:[]})})
    item.promise.catch(()=>{if(modelsCache===item)modelsCache=null})
    modelsCache = item
    return item.promise
  }
  async function validate(value) {
    const route = routeOf(value)
    if (!route || Object.keys(value).some(k=>!['provider','model','name','id'].includes(k))) throw new Error('请选择有效模型。')
    const rows = await models()
    if (!rows.some(row=>routeEquals(row,route))) throw new Error(`${routeLabel(route)} 当前不在可用模型中。`)
    return route
  }
  async function select(agent, target) {
    if (routeEquals(readCurrent(agent),target)) return
    await switchSession({ sessionId:agent.id, ...target })
    if (!routeEquals(readCurrent(getAgent(agent.id)),target)) throw new Error('会话未确认切换到所选模型。')
  }
  function clean(at) { const target=targetAt(at); for(const [id,p] of attempts) if(p.phase==='switching' || (p.phase==='error' && !routeEquals(p.target,target))) attempts.delete(id) }
  async function reconcile(at) {
    clean(at)
    const target=targetAt(at)
    if(!target){publish();return}
    for(const session of ctx.sessions.list()){if(!routeEquals(targetAt(now()),target))break; const agent=getAgent(session.id); if(!agent || session.origin==='subagent' || session.origin==='side' || routeEquals(readCurrent(agent),target) || routeEquals(attempts.get(agent.id)?.target,target))continue; const p={phase:'switching',target:structuredClone(target),error:null}; attempts.set(agent.id,p); publish(); try{await select(agent,target); if(attempts.get(agent.id)===p)attempts.delete(agent.id)}catch(error){if(!stopped && attempts.get(agent.id)===p)Object.assign(p,{phase:'error',error:text(error)})}finally{publish()}}
  }
  async function update(form) {
    const idle=await validate(form.idle), peak=await validate(form.peak)
    if(routeEquals(idle,peak))throw new Error('请为空闲和非空闲时段选择不同的模型。')
    return serial(async()=>{guard(); for(const value of [idle,peak])await validate(value);const next={version:1,enabled:profile.enabled,idle,peak};try{await writeSettings(structuredClone(next))}catch(error){throw new Error(`模型设置未保存：${text(error)}`)};if(stopped)return;profile=next;revision++;clean(now());await reconcile(now());arm();publish();return snapshot()})
  }
  async function enabled(value) {
    if(typeof value!=='boolean')throw new Error('开关状态格式无效。')
    return serial(async()=>{guard(); if(value){if(!profile.idle || !profile.peak)throw new Error('请先为两个时段选择模型。');for(const value of [profile.idle,profile.peak])await validate(value)} const next={...profile,enabled:value};try{await writeSettings(structuredClone(next))}catch(error){throw new Error(`开关未保存：${text(error)}`)};if(stopped)return;profile=next;revision++;if(!value)attempts.clear();await reconcile(now());arm();publish();return snapshot()})
  }
  async function beforeStep(agent, signal) {
    if(stopped || !ready?.ok || !profile.enabled || excluded(agent))return
    if(signal?.aborted)throw new Error('请求已取消。')
    const target=targetAt(now())
    if(!target || routeEquals(readCurrent(agent),target))return
    return serial(async()=>{guard();const p=attempts.get(agent.id);if(p?.phase==='error' && routeEquals(p.target,target))throw new Error(`无法切换到 ${routeLabel(target)}：${p.error}。当前请求未改用其他模型。`);const entry={phase:'switching',target:structuredClone(target),error:null};attempts.set(agent.id,entry);try{await select(agent,target);if(attempts.get(agent.id)===entry)attempts.delete(agent.id)}catch(error){if(!stopped)Object.assign(entry,{phase:'error',error:text(error)});throw new Error(`无法切换到 ${routeLabel(target)}：${text(error)}。当前请求未改用其他模型。`)}finally{publish()}})
  }
  const start = () => { return serial(async()=>{try{profile=fromStored(await readSettings())}catch(error){if(!stopped){ready={ok:false,error:`读取设置失败：${text(error)}`};publish()}return} if(stopped)return;ready={ok:true};revision++;await reconcile(now());arm();publish()}) }
  /** Synchronous route check for the status transition that precedes each turn. */
  function targetFor(agent) {
    if (stopped || !ready?.ok || !profile.enabled || !agent || excluded(agent)) return null
    return targetAt(now())
  }
  return {
    targetFor, start, beforeStep, snapshot:()=>snapshot(now()), models, subscribe:fn=>listeners.add(fn), unsubscribe:fn=>listeners.delete(fn),
    instance:()=>instance, resetConnection(){instance=randomUUID();modelsCache=null;publish()}, publish,
    dispose(){stopped=true;if(timer!==undefined)unschedule(timer);listeners.clear()},
    async call(action) {
      if(!action || typeof action!=='object' || Array.isArray(action))throw new Error('无效操作。')
      if(action.action==='getAll')return {...snapshot(),models:await models()}
      if(action.action==='set' && Object.keys(action).every(k=>['action','idle','peak'].includes(k)))return update(action)
      if(action.action==='enabled' && Object.keys(action).every(k=>['action','enabled'].includes(k)))return enabled(action.enabled)
      if(action.action==='refresh' && Object.keys(action).length===1){await models(true);return serial(async()=>{guard();attempts.clear();await reconcile(now());publish();return snapshot()})}
      throw new Error('无效操作。')
    },
  }
}
