// DSH Host entry. No model calls are made at startup; the user chooses both
// routes and enables scheduling. The preference file is plugin-owned.
import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { homedir } from 'node:os'
import { createController } from './controller.js'
import { noProfile as noSavedSettings } from './state.js'

export const inject = ['llm', 'agents', 'agentDefaultModel', 'modelController', 'connection', 'sessions']
export const name = '@local/dsh-schedule-models'

export async function apply(ctx) {
  const path = process.env.DSH_SCHEDULE_MODELS_DATA || join(process.env.DSH_HOME || join(homedir(), '.dsh'), 'schedule-models', 'preferences.json')
  let cache, models = [], error = null, sched, closed = false
  const readSettings = async () => {
    if (cache !== undefined) return structuredClone(cache)
    try { cache = JSON.parse(await readFile(path, 'utf8')); return structuredClone(cache) }
    catch (e) { if (e.code === 'ENOENT') return noSavedSettings(); throw e }
  }
  const writeSettings = async settings => {
    await mkdir(dirname(path), { recursive: true })
    const temp = path + '.' + randomUUID() + '.tmp'
    try { await writeFile(temp, JSON.stringify(settings, null, 2) + '\n', { encoding: 'utf8', mode: 0o600 }); await rename(temp, path); cache = structuredClone(settings) }
    finally { await rm(temp, { force: true }).catch(() => {}) }
  }
  const queryCatalog = async () => {
    const out = new Map(), state = sched.snapshot()
    const add = (provider, model, label) => {
      if (typeof provider === 'string' && provider.length && typeof model === 'string' && model.length) out.set(provider+'\0'+model,{provider,model,name:label||model})
    }
    try {
      const data = await ctx.modelController.catalog()
      for (const group of data.groups) for (const row of group.models) add(group.id, row.id, row.name)
      for (const row of [data.default, state.routes?.idle, state.routes?.peak]) if (row?.provider && row?.model && data.routableProviders.includes(row.provider)) add(row.provider, row.model)
    } catch (e) {
      for (const row of [ctx.agentDefaultModel.currentSelection(), state.routes?.idle, state.routes?.peak]) if (row?.provider && row?.model && await ctx.llm.isModelInCatalog(row.provider, row.model).catch(() => false)) add(row.provider, row.model)
      if (!out.size) throw e
    }
    return [...out.values()]
  }
  sched = createController(ctx, {
    readSettings, writeSettings, readCatalog: queryCatalog,
    getAgent: id => ctx.agents.get(id),
    readCurrent: agent => agent?.model?.current(),
    switchSession: async args => {
      const agent = ctx.agents.get(args.sessionId)
      const selected = { provider: args.provider, model: args.model }
      if (!agent) throw new Error('会话不存在或已关闭。')
      if (!(await ctx.llm.isModelInCatalog(selected.provider, selected.model))) throw new Error('所选模型已不可用。')
      await ctx.llm.resolveCallConfig(selected)
      // The agent's native model control records the same model/selection event
      // as the composer, without changing the shared default model preference.
      agent.model.select(selected)
    },
  })
  const loadCatalog = async (fresh = false) => {
    try { models = await sched.models(fresh); error = null } catch (e) { error = e instanceof Error ? e.message : String(e) }
    const routes = sched.snapshot().routes
    if (!error && routes?.idle == null && routes?.peak == null) {
      const label = row => `${row.provider} ${row.model} ${row.name}`.toLowerCase()
      const deepSeek = rows => rows.find(row => label(row).includes('deepseek'))
      const qwen = rows => rows.find(row => label(row).includes('qwen'))
      let preferred
      try { preferred = ctx.agentDefaultModel.currentSelection() } catch {}
      const idle = (preferred && models.find(row => row.provider === preferred.provider && row.model === preferred.model && label(row).includes('deepseek'))) || deepSeek(models)
      const peak = qwen(models)
      if (idle && peak && (idle.provider !== peak.provider || idle.model !== peak.model)) {
        try {
          await sched.call({ action:'set', idle:{ provider:idle.provider, model:idle.model }, peak:{ provider:peak.provider, model:peak.model } })
        } catch (e) { error = e instanceof Error ? e.message : String(e) }
      }
    }
    return { snapshot:sched.snapshot(), models, catalogError:error }
  }
  const cleanup = () => { closed = true; sched.dispose() }
  ctx.effect(() => cleanup)
  await sched.start()
  // agent/status becomes 'running' synchronously before a turn's model is
  // captured. Choose here so the first message of a new/resumed session
  // already uses the scheduled model. Idle sessions were reconciled on timer.
  const beforeRun = ctx.on('agent/status', ({ agent, status }) => {
    if (status !== 'running') return
    const target = sched.targetFor(agent)
    if (!target) return
    try { agent.model.select({ provider: target.provider, model: target.model }) } catch {}
  })
  const route = ctx.connection.rpc.handle('/local-schedule-models', async (endpoint, payload, _signal, peer) => {
    try {
      if (peer.principal.kind !== 'owner') throw new Error('仅限本机所有者。')
      if (closed) throw new Error('插件已重载，请重试。')
      if (payload?.instance !== undefined && payload.instance !== sched.instance()) throw new Error('连接已更新，请重新打开面板。')
      if (endpoint === 'state') return { ok:true, value:{ snapshot:sched.snapshot() } }
      if (endpoint === 'get') return { ok:true, value:await loadCatalog() }
      if (endpoint === 'retry') return { ok:true, value:await loadCatalog(true) }
      if (!sched.snapshot().ready.ok) throw new Error(sched.snapshot().ready.error)
      const answer = async action => {
        const snapshot = await sched.call(action)
        await loadCatalog()
        return { ok:true, value:{ snapshot, models, catalogError:error } }
      }
      if (endpoint === 'enable') return answer({ action:'enabled', enabled:payload.enabled })
      if (endpoint === 'choose') return answer({ action:'set', idle:payload.idle, peak:payload.peak })
      return { ok:false, error:{ message:'未知操作。' } }
    } catch (e) { return { ok:false, error:{ message:e instanceof Error ? e.message : String(e) } } }
  })
  ctx.effect(() => route)
  // Cordis treats an async plugin's resolved value as an effect; leave it empty.
}
