import { route } from '@stacksjs/router'
import {
  serveApiCatalog,
  serveAuthMd,
  serveLlmsTxt,
  serveMcpServerCard,
  serveOpenApiJson,
  serveOpenApiYaml,
  serveSkillMd,
} from '../app/Infra/discovery'

/**
 * Agent & Developer Discovery Surfaces:
 * - `/mcp/server-card` & `/.well-known/mcp-server-card`
 * - `/.well-known/api-catalog` (RFC 9727 linkset+json)
 * - `/llms.txt`, `/skill.md`, `/auth.md`
 * - `/openapi.json` & `/api/v1/openapi.yaml`
 */

route.get('/mcp/server-card', () => serveMcpServerCard())
route.get('/.well-known/mcp-server-card', () => serveMcpServerCard())
route.get('/.well-known/api-catalog', () => serveApiCatalog())
route.get('/openapi.json', () => serveOpenApiJson())
route.get('/api/v1/openapi.yaml', () => serveOpenApiYaml())
route.get('/llms.txt', () => serveLlmsTxt())
route.get('/skill.md', () => serveSkillMd())
route.get('/auth.md', () => serveAuthMd())
