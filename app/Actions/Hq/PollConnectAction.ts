import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { hqRequest } from '../../Hq/http'
import { hq } from '../../Hq/service'

/** GET /api/cli/connect/{code}: pending, approved with both keys (once), or expired. */
export default new Action({
  name: 'Poll HQ Connect',
  description: 'Tells a waiting CLI whether its connect was approved',
  method: 'GET',
  async handle(request: RequestInstance) {
    return hq.pollConnect(hqRequest(request), String(request.params?.code ?? ''))
  },
})
