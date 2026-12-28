// Shared model route values. Times are epoch ms; business rules are in calendar.
export const noProfile = () => ({ version: 1, enabled: false, idle: null, peak: null })
export function normalRoute(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  return typeof value.provider === 'string' && value.provider && typeof value.model === 'string' && value.model
    ? { provider: value.provider, model: value.model } : null
}
export const equalRoute = (a, b) => !!a && !!b && a.provider === b.provider && a.model === b.model
export const routeName = r => r ? `${r.provider} / ${r.model}` : ''
export function restoreProfile(value) {
  const idle = value?.idle == null ? null : normalRoute(value.idle)
  const peak = value?.peak == null ? null : normalRoute(value.peak)
  if (!value || value.version !== 1 || typeof value.enabled !== 'boolean' || (value.idle != null && !idle) || (value.peak != null && !peak)) throw new Error('已保存的模型调度设置格式无效。')
  return { version: 1, enabled: value.enabled, idle, peak }
}
export const errorText = error => error instanceof Error ? error.message : String(error)
