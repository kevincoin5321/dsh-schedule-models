window.__ModuleLoader__.load({
  id: '@local/dsh-schedule-models',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useRef, useCallback } = React
    const NS = 'scheduleModels'
    const zh = 0
    const en = 1
    const strings = [
      ['模型时段', 'Model hours'],
      ['高峰', 'High'],
      ['空闲', 'Idle'],
      ['设置模型时段', 'Set model hours'],
      ['启用自动切换', 'Enable automatic switching'],
      ['关闭时保持当前模型，不会自动切换。', 'When off, the current model is kept; no automatic switches.'],
      ['空闲时段', 'Idle period'],
      ['非空闲时段', 'Non-idle period'],
      ['选择模型', 'Choose model'],
      ['保存', 'Save'],
      ['已保存', 'Saved'],
      ['正在保存…', 'Saving…'],
      ['正在读取…', 'Loading…'],
      ['正在切换…', 'Switching…'],
      ['刷新模型', 'Refresh models'],
      ['关闭', 'Close'],
      ['当前模型', 'Current model'],
      ['当前高峰模型', 'Current high-peak model'],
      ['当前空闲模型', 'Current idle model'],
      ['请在下方修改模型后保存。', 'Choose models below and save.'],
      ['加载模型列表失败，请检查提供方后重试。', 'Could not load the model list. Check your provider and try again.'],
      ['保存失败，设置未变更。', 'Save failed. Your settings were not changed.'],
      ['请为两个时段选择不同的模型。', 'Choose two different models.'],
      ['高峰时段', 'High-peak hours'],
      ['工作日 09:00–12:00、14:00–18:00 · 北京时间', 'Weekdays 09:00–12:00 and 14:00–18:00 · Beijing time'],
      ['法定节假日及周末全天为空闲', 'Holidays and weekends are idle all day'],
      ['在空闲时段用 DeepSeek，非空闲时段用 Qwen。两个模型都可自行更换。', 'Use DeepSeek when idle and Qwen when high-peak. You can customize both models.'],
      ['请先保存两个时段，再开启自动切换。', 'Save both models before enabling automatic switching.'],
      ['部分会话切换失败', 'Some sessions could not switch'],
      ['尚未映射到模型', 'Not mapped to a model yet'],
      ['载入失败，请重试。', 'Could not load. Try again.'],
      ['未载入年度安排', 'Annual schedule not bundled'],
      ['当前为调休周末，仍为空闲。', 'A make-up working weekend still stays idle.'],
      ['时隙由会话模型自动切换；正在生成的一轮不会被中断。', 'Sessions follow the schedule. A response already in progress is not interrupted.'],
      ['已关闭', 'Off'],
      ['不可用', ' (unavailable)'],
    ]
    function translate(lang, key) {
      const i = strings.findIndex(pair => pair[0] === key)
      return i < 0 ? key : strings[i][lang]
    }
    const css = `
.sm-trigger{display:flex;align-items:center;gap:8px;min-height:36px;padding:5px 9px;width:100%;border:0;border-radius:8px;color:var(--dsw-alias-label-primary);background:transparent;font:inherit;text-align:left;cursor:pointer}
.sm-trigger:hover{background:var(--dsw-alias-border-l1)}
.sm-trigger:focus-visible,.sm-button:focus-visible,.sm-input:focus-visible,.sm-close:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.sm-trigger .sm-glyph{flex:none;display:grid;place-items:center;width:26px;height:26px;color:var(--dsw-alias-label-secondary)}
.sm-trigger .sm-text{min-width:0;flex:1}
.sm-trigger .sm-label{display:block;font-size:13px;font-weight:500;line-height:18px}
.sm-trigger .sm-caption{display:block;font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap;line-height:15px}
.sm-dot{display:inline-block;width:6px;height:6px;border-radius:3px;background:var(--dsw-alias-state-idle-primary);flex:none}
.sm-dot[data-active=true]{background:var(--dsw-alias-state-success-primary)}
.sm-dot[data-active=false]{opacity:.45}
.sm-rail{justify-content:center;padding:0;width:36px;height:36px}
.sm-backdrop{position:fixed;inset:0;z-index:1600;background:var(--dsw-alias-bg-overlay);opacity:.35}
.sm-dialog{position:fixed;z-index:1601;top:50%;left:50%;transform:translate(-50%,-50%);box-sizing:border-box;width:min(540px,calc(100vw - 32px));max-height:calc(100vh - 32px);display:flex;flex-direction:column;overflow:hidden;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l2);border-radius:16px;box-shadow:0 16px 48px var(--dsw-alias-border-l2);font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft YaHei",sans-serif}
.sm-header{display:flex;align-items:center;justify-content:space-between;padding:17px 20px 11px}
.sm-title{margin:0;font-size:17px;line-height:24px;font-weight:600}
.sm-close{display:inline-flex;align-items:center;justify-content:center;background:transparent;border:0;border-radius:7px;height:29px;width:29px;color:var(--dsw-alias-label-secondary);cursor:pointer}
.sm-close:hover{background:var(--dsw-alias-border-l1);color:var(--dsw-alias-label-primary)}
.sm-body{overflow:auto;padding:0 20px 17px}
.sm-intro{font-size:13px;color:var(--dsw-alias-label-secondary);margin:0 0 13px}
.sm-card{padding:13px 14px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-radius:11px;margin-bottom:12px}
.sm-now{display:flex;align-items:center;gap:10px}
.sm-now .sm-big{font-size:16px;font-weight:600;flex:1}
.sm-cap{font-size:12px;color:var(--dsw-alias-state-success-primary);font-variant-numeric:tabular-nums}
.sm-model{margin-top:3px;font-size:12px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
.sm-row{display:flex;align-items:center;justify-content:space-between;gap:16px}
.sm-row-label{font-size:14px;font-weight:500}
.sm-row-help{margin-top:2px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.sm-switch{width:38px;height:22px;box-sizing:border-box;flex:none;display:inline-flex;align-items:center;padding:2px;border-radius:12px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);cursor:pointer}
.sm-switch[aria-checked=true]{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary)}
.sm-thumb{display:block;width:16px;height:16px;border-radius:8px;background:var(--dsw-alias-label-secondary);transition:transform 120ms ease}
.sm-switch[aria-checked=true] .sm-thumb{background:var(--dsw-alias-bg-base);transform:translateX(16px)}
.sm-fields{margin-top:14px;display:grid;gap:10px}
.sm-field-label{display:block;font-size:12px;font-weight:500;margin-bottom:5px;color:var(--dsw-alias-label-secondary)}
.sm-select-wrap{position:relative}
.sm-select-wrap:after{content:'';position:absolute;pointer-events:none;top:12px;right:15px;width:6px;height:6px;border-right:1.5px solid var(--dsw-alias-label-secondary);border-bottom:1.5px solid var(--dsw-alias-label-secondary);transform:rotate(45deg)}
.sm-input{appearance:none;-webkit-appearance:none;width:100%;min-width:0;height:36px;box-sizing:border-box;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);padding:0 32px 0 10px;font:13px inherit;cursor:pointer}
.sm-input:disabled{opacity:.58;cursor:default}
.sm-rule{margin-top:12px;line-height:1.7}
.sm-note{margin:7px 0 0;font-size:12px;color:var(--dsw-alias-label-secondary)}
.sm-warning,.sm-error{font-size:12px;line-height:1.6;margin:9px 0 0;color:var(--dsw-alias-state-error-primary)}
.sm-warning{padding:8px 10px;border-radius:7px;background:var(--dsw-alias-bg-layer-2)}
.sm-error{white-space:pre-wrap}
.sm-details{margin-top:12px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.sm-details summary{cursor:pointer}
.sm-sessions{padding-left:18px;margin:7px 0}
.sm-session-title{color:var(--dsw-alias-label-primary);margin-right:4px}
.sm-session-error{display:block;color:var(--dsw-alias-state-error-primary);margin:5px 0}
.sm-footer{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px 20px;border-top:1px solid var(--dsw-alias-border-l1)}
.sm-saved{font-size:12px;color:var(--dsw-alias-label-secondary);flex:1;white-space:nowrap}
.sm-buttons{display:flex;align-items:center;gap:6px}
.sm-button{display:inline-flex;align-items:center;justify-content:center;min-height:32px;padding:5px 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;cursor:pointer;white-space:nowrap}
.sm-button:hover{background:var(--dsw-alias-border-l1)}
.sm-button[data-primary=true]{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base)}
.sm-button:disabled{opacity:.5;cursor:default}
@media (max-width:400px){.sm-header{padding:14px}.sm-body{padding:0 14px 14px}.sm-footer{padding:10px 14px}.sm-saved{display:none}.sm-buttons{margin-left:auto}}
@media (prefers-reduced-motion:reduce){.sm-thumb{transition:none}}
`
    const pairKey = model => model ? `${model.provider}\0${model.model}` : ''
    const equal = (a, b) => pairKey(a) === pairKey(b)
    const modelTitle = m => m ? `${m.name || m.model} · ${m.provider}` : ''
    const statusText = (lang, state) => state.target ? `→ ${modelTitle(state.target)}` : (state.enabled ? translate(lang,'尚未映射到模型') : translate(lang,'当前模型'))
    const icon = h('svg', { viewBox: '0 0 24 24', width: 19, height: 19, fill:'none', stroke:'currentColor', strokeWidth:1.65, strokeLinecap:'round', strokeLinejoin:'round', 'aria-hidden':true },
      h('circle', {cx:12,cy:12,r:8.4}), h('path',{d:'M12 7.5V12l3 2'}))
    const closeIcon = h('svg',{viewBox:'0 0 18 18',width:15,height:15,fill:'none',stroke:'currentColor',strokeWidth:1.6,strokeLinecap:'round','aria-hidden':true},h('path',{d:'m4 4 10 10M14 4 4 14'}))

    function Gate({ wide = true, ctx }) {
      const [lang,setLang] = useState(0)
      const [open,setOpen] = useState(false)
      const [state,setState] = useState(null)
      const [models,setModels] = useState([])
      const [idle,setIdle] = useState(null)
      const [peak,setPeak] = useState(null)
      const [busy,setBusy] = useState(null)
      const [error,setError] = useState(null)
      const [loading,setLoading] = useState(false)
      const [savedMessage,setSavedMessage] = useState(null)
      const alive = useRef(true)
      const currentDialog = useRef(null)
      const opener = useRef(null)
      const requestVersion = useRef(0)
      const t = key => translate(lang,key)
      const apply = data => {
        if (requestVersion.current < 0) return
        if (!data || typeof data !== 'object') return
        setState(data.snapshot)
        if (Array.isArray(data.models)) setModels(data.models)
        if (data.snapshot?.routes?.idle) setIdle(snapshotIdle(data.snapshot))
        if (data.snapshot?.routes?.peak) setPeak(snapshotPeak(data.snapshot))
      }
      const snapshotIdle = s => s.routes?.idle ? ({ provider:s.routes.idle.provider, model:s.routes.idle.model }) : null
      const snapshotPeak = s => s.routes?.peak ? ({ provider:s.routes.peak.provider, model:s.routes.peak.model }) : null
      const send = useCallback(async (action, timeout = 60_000) => {
        const gen = ++requestVersion.current
        try {
          let request = { ...action }
          if (action.action === 'enabled') {
            request = { enabled: action.enabled }
          } else if (action.action === 'set') {
            request = { idle: action.idle, peak: action.peak }
          }
          const endpoint = action.action === 'state' ? 'state' : action.action === 'enabled' ? 'enable' : action.action === 'set' ? 'choose' : action.action === 'refresh' ? 'retry' : 'get'
          const result = await ctx.connection.rpc.call('/local-schedule-models', endpoint, request, AbortSignal.timeout(timeout))
          if (!alive.current || gen < requestVersion.current) return null
          if (!result.ok) {
            setError(result.error.message)
            return null
          }
          const data = result.value
          if (!data?.snapshot) { setError(t('载入失败，请重试。')); return null }
          apply(data)
          if (data.catalogError) setError(`${t('加载模型列表失败，请检查提供方后重试。')} ${data.catalogError}`)
          else setError(null)
          return data
        } catch (e) {
          if (alive.current && gen === requestVersion.current) setError(e?.message || String(e))
          return null
        }
      }, [])
      const loadState = useCallback(async () => {
        await send({ action:'state' })
      }, [send])
      const load = useCallback(async () => {
        setLoading(true)
        await send({ action:'getAll' })
        if (alive.current) setLoading(false)
      }, [send])
      useEffect(() => {
        alive.current = true
        const locale = ctx.get('locale')
        let unsubscribe = () => {}
        let disposeReset = () => {}
        try {
          const readLang = () => {
            const snapshot = locale?.getLocale?.() ?? locale?.getSnapshot?.()
            setLang(/^zh/i.test(snapshot?.active ?? snapshot?.id ?? '') ? zh : en)
          }
          readLang()
          if (locale?.subscribe) unsubscribe = locale.subscribe(readLang)
        } catch {}
        // Wait for the core connection generation before crossing the bridge.
        try {
          disposeReset = ctx.on('connection/reset', () => {
            setError(null); void loadState()
          })
        } catch {}
        void loadState()
        return () => {
          alive.current = false
          requestVersion.current += 1
          unsubscribe(); disposeReset()
        }
      }, [ctx, loadState])
      useEffect(() => {
        if (!open) return
        void load()
        const previous = opener.current
        return () => { previous?.focus?.() }
      }, [open, load])
      const close = () => { setOpen(false); setError(null); setSavedMessage(null) }
      const initialIdle = snapshotIdle(state || {})
      const initialPeak = snapshotPeak(state || {})
      const usable = Array.isArray(models) ? models : []
      const ensureOption = m => m && !usable.some(x => equal(x,m))
      const idleOption = ensureOption(idle) ? { ...idle, name: `${idle.model}${t('不可用')}`, unavailable:true } : null
      const peakOption = ensureOption(peak) ? { ...peak, name: `${peak.model}${t('不可用')}`, unavailable:true } : null
      const changed = !equal(idle,initialIdle) || !equal(peak,initialPeak)
      const saving = busy === 'save' || busy === 'enable'
      const save = async () => {
        if (!idle || !peak) { setError(t('请为两个时段选择不同的模型。')); return }
        if (equal(idle,peak)) { setError(t('请为两个时段选择不同的模型。')); return }
        setBusy('save'); setSavedMessage(null); setError(null)
        const ok = await send({ action:'set', idle, peak })
        setBusy(null)
        if (ok) { setSavedMessage(t('已保存')); setError(null) }
        else setError(t('保存失败，设置未变更。'))
      }
      const toggle = async () => {
        if (busy !== null || !state?.ready?.ok) return
        if (!state.enabled && changed) { setError(t('请先保存两个时段，再开启自动切换。')); setSavedMessage(null); return }
        setBusy('enable'); setSavedMessage(null); setError(null)
        const ok = await send({ action:'enabled', enabled:!state.enabled })
        setBusy(null)
        if (ok) { setSavedMessage(t('已保存')); setError(null) }
        else setError(t('保存失败，设置未变更。'))
      }
      const renderOptions = pinned => [
        h('option',{key:'placeholder',value:''},t('选择模型')),
        ...(pinned ? [h('option',{key:`pinned-${pairKey(pinned)}`, value:pairKey(pinned), disabled:true},modelTitle(pinned))] : []),
        ...usable.map(m => h('option', { key:pairKey(m),value:pairKey(m),disabled:m.unavailable },modelTitle(m))),
      ]
      const readSelect = (event, setter) => {
        setSavedMessage(null)
        const chosen = usable.find(x => pairKey(x) === event.target.value)
        if (chosen) { setter({ provider:chosen.provider, model:chosen.model }); setError(null) }
      }
      function DialogView() {
        const dialog = useRef(null)
        useEffect(() => {
          dialog.current = currentDialog.current
          const onKey = event => {
            if (event.key === 'Escape') { event.preventDefault(); close(); return }
            if (event.key !== 'Tab') return
            const nodes = [...dialog.current.querySelectorAll('button:not([disabled]),select:not([disabled]),summary,[tabindex="0"]')].filter(n=>!n.closest('[hidden]'))
            const first = nodes[0], last = nodes[nodes.length - 1]
            if (!first) return
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
          }
          window.addEventListener('keydown', onKey)
          return () => window.removeEventListener('keydown', onKey)
        }, [])
        if (!open) return null
        const pending = state?.sessions?.filter(s => s.pending) || []
        const stateFailure = state && !state.ready?.ok
        const statusNow = state?.enabled ? (state.peak ? t('高峰时段') : t('空闲时段')) : t('当前模型')
        return h(React.Fragment, null,
          h('div',{className:'sm-backdrop','aria-hidden':true,onClick:close}),
          h('div',{className:'sm-dialog',role:'dialog','aria-modal':'true','aria-labelledby':'sm-title',ref:d => {
            dialog.current=d
            currentDialog.current=d
            if (d) window.requestAnimationFrame(() => d.isConnected && !d.contains(document.activeElement) && d.querySelector('select,button:not([disabled])')?.focus?.())
          }},
            h('div',{className:'sm-header'},h('h2',{className:'sm-title',id:'sm-title'},t('模型时段')),
              h('button',{type:'button',className:'sm-close','aria-label':t('关闭'),title:t('关闭'),onClick:close},closeIcon)),
            h('div',{className:'sm-body'},
              h('p',{className:'sm-intro'},t('在空闲时段用 DeepSeek，非空闲时段用 Qwen。两个模型都可自行更换。')),
              stateFailure && h('p',{className:'sm-warning',role:'alert'},state.ready.error),
              h('div',{className:'sm-card'},
                h('div',{className:'sm-now'},
                  h('span',{className:'sm-dot','data-active':state?.enabled && !!state?.target,'aria-hidden':true}),
                  h('span',{className:'sm-big'},statusNow),
                  state && h('span',{className:'sm-cap'},state.enabled ? (state.peak ? '09:00–12:00 · 14:00–18:00' : 'UTC+08:00') : t('已关闭'))),
                state && h('div',{className:'sm-model'},state.enabled ? statusText(lang,state) : (state.routes?.idle && state.routes?.peak ? `${t('当前空闲模型')} ${modelTitle(state.routes.idle)} / ${t('当前高峰模型')} ${modelTitle(state.routes.peak)}` : t('请在下方修改模型后保存。'))),
              ),
              h('div',{className:'sm-card'},
                h('div',{className:'sm-row'},h('div',null,h('div',{className:'sm-row-label'},t('启用自动切换')),
                  h('div',{className:'sm-row-help'},t('关闭时保持当前模型，不会自动切换。'))),
                  h('button',{type:'button',className:'sm-switch',role:'switch','aria-label':t('启用自动切换'),'aria-checked':!!state?.enabled,'aria-busy':busy==='enable',
                    disabled:!state?.ready?.ok || busy !== null,onClick:() => { void toggle() }},h('span',{className:'sm-thumb','aria-hidden':true}))),
                h('div',{className:'sm-fields'},
                  h('label',{className:'sm-field',htmlFor:'sm-idle'},h('span',{className:'sm-field-label'},t('空闲时段')),
                    h('span',{className:'sm-select-wrap'},h('select',{id:'sm-idle',className:'sm-input',value:pairKey(idle),disabled:loading || busy !== null,onChange:e => readSelect(e,setIdle)},renderOptions(idleOption)))),
                  h('label',{className:'sm-field',htmlFor:'sm-peak'},h('span',{className:'sm-field-label'},t('非空闲时段')),
                    h('span',{className:'sm-select-wrap'},h('select',{id:'sm-peak',className:'sm-input',value:pairKey(peak),disabled:loading || busy !== null,onChange:e => readSelect(e,setPeak)},renderOptions(peakOption))))),
                h('div',{className:'sm-rule'},
                  h('strong',null,t('高峰时段')),
                  h('div',null,t('工作日 09:00–12:00、14:00–18:00 · 北京时间')),
                  h('div',null,t('法定节假日及周末全天为空闲'))),
                state?.makeUp && state?.weekend && h('p',{className:'sm-note'},t('当前为调休周末，仍为空闲。')),
                state && state.known === false && h('p',{className:'sm-warning'},state.calendarNote || t('未载入年度安排')),
                h('p',{className:'sm-note'},t('时隙由会话模型自动切换；正在生成的一轮不会被中断。')),
                error && h('p',{className:'sm-error',role:'alert'},error),
                pending.length > 0 && h('details',{className:'sm-details'},h('summary',null,pending.some(s=>s.pending.phase==='error') ? t('部分会话切换失败') : t('正在切换…')),
                  h('ul',{className:'sm-sessions'},pending.map(s => h('li',{key:s.sessionId},h('span',{className:'sm-session-title'},s.title || s.sessionId),s.pending.phase === 'switching' ? `→ ${modelTitle(s.pending.target)}…` : '',s.pending.error && h('span',{className:'sm-session-error',role:'alert'},s.pending.error))))))
            ),
            h('div',{className:'sm-footer'},
              h('span',{className:'sm-saved',role:'status','aria-live':'polite'},busy === 'save' ? t('正在保存…') : savedMessage || (loading ? t('正在读取…') : '')),
              h('div',{className:'sm-buttons'},
                h('button',{type:'button',className:'sm-button',disabled:busy!==null || !state?.ready?.ok,onClick:()=>{ setSavedMessage(null); setError(null); void send({action:'refresh'}) }},t('刷新模型')),
                h('button',{type:'button',className:'sm-button','data-primary':true,disabled:saving || !state?.ready?.ok || !changed || !idle || !peak,onClick:()=>{ void save() }},busy==='save'?t('正在保存…'):t('保存')),
                h('button',{type:'button',className:'sm-button',onClick:close},t('关闭'))
              ))
          )
        )
      }
      return h(React.Fragment, null,
        h('style',null,css),
        h('button',{type:'button',className:`sm-trigger${wide ? '' : ' sm-rail'}`,'aria-haspopup':'dialog','aria-label':`${t('模型时段')}，${t('设置模型时段')}`,title:`${t('模型时段')} · ${t('设置模型时段')}`,onClick:event=>{
          opener.current=event.currentTarget
          setOpen(true)
        }},
          h('span',{className:'sm-glyph'},icon),
          wide && h('span',{className:'sm-text'},h('span',{className:'sm-label'},t('模型时段')),h('span',{className:'sm-caption'},state?.enabled && state?.target ? `${state.peak ? t('非空闲时段') : t('空闲时段')} · ${state.target.model}` : (state?.enabled ? (state.peak ? t('高峰') : t('空闲')) : t('已关闭')))),
          wide && h('span',{className:'sm-dot','data-active':state?.enabled && !!state?.target,'aria-hidden':true})
        ),
        open && h(DialogView,{key:'dialog'})
      )
    }
    return {
      name: NS,
      inject: ['slots','locale','theme','connection'],
      apply(ctx) {
        ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({name:'sidebar.footer.action',id:'schedule-models',label:()=>'模型时段',order:12},({wide})=>h(Gate,{wide,ctx})))
      },
    }
  },
})
