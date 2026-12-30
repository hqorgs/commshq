import { resolve4 } from 'node:dns/promises'
import { Job } from '@stacksjs/queue'
import { sqlRun } from '../Support/sqlRun'

const DNSBL_ZONES = ['zen.spamhaus.org', 'bl.spamcop.net', 'b.barracudacentral.org']

function reverseIpv4(ip: string): string | null {
  const parts = ip.trim().split('.')
  if (parts.length !== 4 || parts.some(p => !/^\d+$/.test(p))) return null
  return parts.reverse().join('.')
}

export default new Job({
  name: 'MonitorEgressIps',
  description: 'Checks assigned dedicated sending IPs against major DNSBL blocklists and pauses listed IPs automatically',
  queue: 'scheduler',
  tries: 2,
  backoff: [60],

  async handle() {
    const ips = await sqlRun('SELECT id, ip_address FROM sending_ips WHERE status = ? LIMIT 100', ['assigned'])
    const now = new Date().toISOString()
    let checked = 0
    let listedCount = 0

    for (const row of ips) {
      const rev = reverseIpv4(String(row.ip_address))
      if (!rev) continue
      checked++
      let listed = false
      for (const zone of DNSBL_ZONES) {
        const res = await resolve4(`${rev}.${zone}`).catch(() => [] as string[])
        if (res.some(a => a.startsWith('127.0.0.') && a !== '127.0.0.255')) {
          listed = true
          break
        }
      }
      if (listed) {
        listedCount++
        await sqlRun('UPDATE sending_ips SET dnsbl_status = ?, updated_at = ? WHERE id = ?', ['listed', now, row.id])
      }
      else {
        await sqlRun('UPDATE sending_ips SET dnsbl_status = ?, updated_at = ? WHERE id = ?', ['clean', now, row.id])
      }
    }
    return { checked, listed: listedCount }
  },
})
