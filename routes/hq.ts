/**
 * commshq: the HQ connect and usage endpoints (`@stacksjs/hq/service`), and
 * the things a connected app may do with its send key.
 *
 *   POST /api/cli/connect                 -> { code, approveUrl, confirmCode }
 *   GET  /api/cli/connect/{code}          -> pending | approved + send key and read key (once) | expired
 *   POST /api/cli/connect/{code}/approve  -> the approve page's action (signed-in admin or owner)
 *   GET  /api/v1/usage         (read key) -> [{ meter, used, limit, period, state, upgradeUrl }]
 *
 *   POST /api/v1/send                  (send key) -> one transactional email
 *   POST /api/v1/app/contacts          (send key) -> add or update a contact
 *   POST /api/v1/app/signup-form       (send key) -> the app's own signup form, made on first asking
 *   POST /api/v1/sending-domain        (send key) -> register the app's domain, answer its DNS records
 *   POST /api/v1/sending-domain/verify (send key) -> look the records up and say what was found
 *
 * `buddy hq:connect commshq` drives the connect and the sending domain. The
 * framework's `commshq` mail driver calls `/api/v1/send`. None of the keyed
 * routes reads a session: the key is the caller, and it is one app's.
 *
 * A send leaves out recipients the workspace must not write to, and answers
 * them as `suppressed: [{ address, reason }]`, with the reason from
 * `communication_suppressions` (`bounce`, `complaint`, `unsubscribe`, ...).
 * When nobody in `to` is left, the 422 carries the same list beside `error`
 * (hqorgs/commshq#40).
 */

import { route } from '@stacksjs/router'
import { hqRequest } from '../app/Hq/http'
import { hq } from '../app/Hq/service'
import { handleCommsSummaryRequest } from '../app/Hq/summary'

// --- Connect ---

// Anyone can ask for a code, and each one is a row until it expires ten
// minutes later. Ten a minute per address is far more than a CLI needs.
route.post('/api/cli/connect', request => hq.startConnect(hqRequest(request)))
  .skipCsrf().rateLimit(10, 'minute') // called by a CLI: no browser, no cookie, nothing to forge

// A CLI polls about once every two seconds while the person approves.
route.get('/api/cli/connect/{code}', 'Actions/Hq/PollConnectAction').rateLimit(120, 'minute')

route.get('/api/v1/usage', request => hq.usage(hqRequest(request))).rateLimit(120, 'minute')
route.get('/api/v1/summary', request => handleCommsSummaryRequest(request.headers)).rateLimit(120, 'minute')

route.post('/api/cli/connect/{code}/approve', 'Actions/Hq/ApproveConnectAction').middleware('auth').skipCsrf()

// --- What a send key may do ---

route.post('/api/v1/send', 'Actions/Hq/SendAppEmailAction').skipCsrf().rateLimit(600, 'minute')

// Not `/api/v1/contacts`: that is the dashboard's own, behind a session.
route.post('/api/v1/app/contacts', 'Actions/Hq/UpsertAppContactAction').skipCsrf().rateLimit(600, 'minute')
route.post('/api/v1/app/signup-form', 'Actions/Hq/AppSignupFormAction').skipCsrf().rateLimit(60, 'minute')
route.post('/api/v1/sending-domain', 'Actions/Hq/RegisterSendingDomainAction').skipCsrf().rateLimit(60, 'minute')
route.post('/api/v1/sending-domain/verify', 'Actions/Hq/VerifySendingDomainAction').skipCsrf().rateLimit(60, 'minute')
