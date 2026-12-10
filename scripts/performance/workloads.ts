import assert from 'node:assert/strict'
import type { Workload } from './run'

export async function workloads(root: string): Promise<Workload[]> {
  const { readRunnableGraph, canonicalGraph, graphChecksum } = await import(`${root}/app/Support/automationGraph.ts`)
  const source = JSON.stringify({ sender_identity_id: 1, nodes: Array.from({ length: 20 }, (_, n) => ({ id: `step-${n}`, type: 'send_email', config: { subject: `Message ${n}`, body: 'Welcome to your workspace. '.repeat(50) } })) })
  const run = () => {
    const result = readRunnableGraph(source)
    if (!result.graph) throw new Error(result.error)
    return graphChecksum(canonicalGraph(result.graph, 'subscriber_joined'))
  }
  return [{ name: 'validate and hash 20-step automation', run, verify: () => { assert.match(run(), /^[a-f0-9]{64}$/) } }]
}
