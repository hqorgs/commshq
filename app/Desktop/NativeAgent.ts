import { createNativeDesktopAgentHandler } from './local-discovery'

export default createNativeDesktopAgentHandler({
  service: 'commshq',
  defaultUrl: 'https://commshq.org',
  defaultName: 'CommsHQ',
  urlKeys: ['COMMSHQ_URL', 'COMMSHQ_HOST'],
  readKeyKeys: ['COMMSHQ_READ_KEY'],
})
