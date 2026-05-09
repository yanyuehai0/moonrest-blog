export function formatRelativeTime(date: Date | string | null, options?: { empty?: string; prefix?: string }): string {
  if (!date) return options?.empty || ''
  const d = typeof date === 'string' ? new Date(date) : date
  const now = Date.now()
  const diff = now - d.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  const prefix = options?.prefix || ''
  if (minutes < 1) return prefix ? `${prefix}刚刚` : '刚刚'
  if (minutes < 60) return `${prefix}${minutes} 分钟前`
  if (hours < 24) return `${prefix}${hours} 小时前`
  if (days < 7) return `${prefix}${days} 天前`
  return ''
}

export function formatDate(date: Date | string, locale: string = 'zh-CN'): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}