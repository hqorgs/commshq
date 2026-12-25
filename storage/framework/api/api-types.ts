/** Generated from OpenAPI. Do not edit; run buddy generate:openapi. */

export interface paths {
  "/.well-known/jwks.json": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/.well-known/oauth-authorization-server": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/.well-known/openid-configuration": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/_stacks/email/unsubscribe/{token}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "token": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "token": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/_stacks/mail/preview": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/_stacks/mail/preview/{name}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "name": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/_stacks/mail/preview/{name}/raw": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "name": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/ai/ask": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: { content: { "application/json": { "question": string } } }
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/ai/complete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/ai/summary": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: { content: { "application/json": { "text": string } } }
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/analytics/blog": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/analytics/browsers": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/analytics/commerce": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/analytics/countries": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/analytics/devices": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/analytics/events": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/analytics/marketing": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/analytics/pages": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/analytics/referrers": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/analytics/sales": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/analytics/web": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/auth/impersonation/status": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/auth/impersonation/stop": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/automations": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "name": string; "status": "draft" | "active" | "paused" | "archived"; "version": number; "trigger": string; "graph": string; "published_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "status": "draft" | "active" | "paused" | "archived"; "version": number; "trigger": string; "graph": string; "published_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/automations/bulk-delete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/automations/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "status": "draft" | "active" | "paused" | "archived"; "version": number; "trigger": string; "graph": string; "published_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "status": "draft" | "active" | "paused" | "archived"; "version": number; "trigger": string; "graph": string; "published_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "status": "draft" | "active" | "paused" | "archived"; "version": number; "trigger": string; "graph": string; "published_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "status": "draft" | "active" | "paused" | "archived"; "version": number; "trigger": string; "graph": string; "published_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/campaigns": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "name": string; "description"?: string; "type": "email" | "sms" | "push" | "social" | "multi-channel"; "status": "draft" | "scheduled" | "sending" | "sent" | "paused" | "cancelled" | "failed" | "active" | "completed" | "archived"; "status_reason"?: string; "snapshot_at"?: string; "resume_at"?: string; "subject"?: string; "template"?: string; "text"?: string; "content"?: string; "channel_settings"?: string; "segment_definition"?: string; "from_name"?: string; "from_address"?: string; "reply_to"?: string; "timezone": string; "recurrence"?: string; "experiment_metric"?: "open_rate" | "click_rate" | "conversion_rate"; "email_list_id"?: number; "scheduled_at"?: string; "sent_at"?: string; "audience_size"?: number; "sent_count"?: number; "open_rate"?: number; "click_rate"?: number; "conversion_rate"?: number; "budget"?: number; "spent"?: number; "currency": string; "start_date"?: string; "end_date"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "description"?: string; "type": "email" | "sms" | "push" | "social" | "multi-channel"; "status": "draft" | "scheduled" | "sending" | "sent" | "paused" | "cancelled" | "failed" | "active" | "completed" | "archived"; "status_reason"?: string; "snapshot_at"?: string; "resume_at"?: string; "subject"?: string; "template"?: string; "text"?: string; "content"?: string; "channel_settings"?: string; "segment_definition"?: string; "from_name"?: string; "from_address"?: string; "reply_to"?: string; "timezone": string; "recurrence"?: string; "experiment_metric"?: "open_rate" | "click_rate" | "conversion_rate"; "email_list_id"?: number; "scheduled_at"?: string; "sent_at"?: string; "audience_size"?: number; "sent_count"?: number; "open_rate"?: number; "click_rate"?: number; "conversion_rate"?: number; "budget"?: number; "spent"?: number; "currency": string; "start_date"?: string; "end_date"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/campaigns/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "description"?: string; "type": "email" | "sms" | "push" | "social" | "multi-channel"; "status": "draft" | "scheduled" | "sending" | "sent" | "paused" | "cancelled" | "failed" | "active" | "completed" | "archived"; "status_reason"?: string; "snapshot_at"?: string; "resume_at"?: string; "subject"?: string; "template"?: string; "text"?: string; "content"?: string; "channel_settings"?: string; "segment_definition"?: string; "from_name"?: string; "from_address"?: string; "reply_to"?: string; "timezone": string; "recurrence"?: string; "experiment_metric"?: "open_rate" | "click_rate" | "conversion_rate"; "email_list_id"?: number; "scheduled_at"?: string; "sent_at"?: string; "audience_size"?: number; "sent_count"?: number; "open_rate"?: number; "click_rate"?: number; "conversion_rate"?: number; "budget"?: number; "spent"?: number; "currency": string; "start_date"?: string; "end_date"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "description"?: string; "type": "email" | "sms" | "push" | "social" | "multi-channel"; "status": "draft" | "scheduled" | "sending" | "sent" | "paused" | "cancelled" | "failed" | "active" | "completed" | "archived"; "status_reason"?: string; "snapshot_at"?: string; "resume_at"?: string; "subject"?: string; "template"?: string; "text"?: string; "content"?: string; "channel_settings"?: string; "segment_definition"?: string; "from_name"?: string; "from_address"?: string; "reply_to"?: string; "timezone": string; "recurrence"?: string; "experiment_metric"?: "open_rate" | "click_rate" | "conversion_rate"; "email_list_id"?: number; "scheduled_at"?: string; "sent_at"?: string; "audience_size"?: number; "sent_count"?: number; "open_rate"?: number; "click_rate"?: number; "conversion_rate"?: number; "budget"?: number; "spent"?: number; "currency": string; "start_date"?: string; "end_date"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "description"?: string; "type": "email" | "sms" | "push" | "social" | "multi-channel"; "status": "draft" | "scheduled" | "sending" | "sent" | "paused" | "cancelled" | "failed" | "active" | "completed" | "archived"; "status_reason"?: string; "snapshot_at"?: string; "resume_at"?: string; "subject"?: string; "template"?: string; "text"?: string; "content"?: string; "channel_settings"?: string; "segment_definition"?: string; "from_name"?: string; "from_address"?: string; "reply_to"?: string; "timezone": string; "recurrence"?: string; "experiment_metric"?: "open_rate" | "click_rate" | "conversion_rate"; "email_list_id"?: number; "scheduled_at"?: string; "sent_at"?: string; "audience_size"?: number; "sent_count"?: number; "open_rate"?: number; "click_rate"?: number; "conversion_rate"?: number; "budget"?: number; "spent"?: number; "currency": string; "start_date"?: string; "end_date"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/cart": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/cart/add": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/cart/discount": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/cart/update": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/checkout/contact": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: { content: { "application/json": { "email": string } } }
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/checkout/place": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/checkout/shipping": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: { content: { "application/json": { "shipping_name": string; "shipping_address": string; "shipping_city": string; "shipping_state": string; "shipping_zip": string } } }
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/cli/connect": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/cli/connect/{code}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "code": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/cli/connect/{code}/approve": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "code": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/coupons": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/coupons/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/commerce/couriers": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/couriers/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/commerce/customers": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/customers/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/commerce/dashboard": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/delivery-routes": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/delivery-routes/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/commerce/digital-deliveries": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/digital-deliveries/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/commerce/gift-cards": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/gift-cards/stats": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/gift-cards/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/commerce/gift-cards/{id}/balance": {
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/commerce/license-keys": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/license-keys/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/commerce/orders": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/orders/export": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/orders/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/commerce/payment-stats": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/payment-trends": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/payments": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/payments/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/commerce/pos": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/print-devices": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/print-devices/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/commerce/product-categories": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/product-categories/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/commerce/product-manufacturers": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/product-manufacturers/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/commerce/products": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/products/reviews": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/products/reviews/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/commerce/products/units": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/products/units/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/commerce/products/variants": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/products/variants/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/commerce/products/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/commerce/products/{productId}/variants": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "productId": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/receipts": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/receipts/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/commerce/shipping-methods": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/shipping-methods/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/commerce/shipping-rates": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/shipping-rates/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/commerce/shipping-zones": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/shipping-zones/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/commerce/tax-rates": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/tax-rates/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/commerce/waitlist/products": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/waitlist/products/analytics": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/waitlist/products/quantity-distribution": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/waitlist/products/status": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/waitlist/products/time-series": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/waitlist/products/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/commerce/waitlist/restaurants": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/waitlist/restaurants/dashboard": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/commerce/waitlist/restaurants/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/contact": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/activity": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/analytics/marketing": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/analytics/sales": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/analytics/web": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/auth/me": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/authors": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/authors/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/billing": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/blog": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/blog/{slug}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "slug": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "slug": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "slug": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/buddy/chat": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/buddy/chat/clear": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/categories": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/categories/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/ci/repos/{owner}/{name}/runs": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "owner": string; "name": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/ci/repos/{owner}/{name}/runs/{runId}/jobs": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "owner": string; "name": string; "runId": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/ci/runner-history": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/ci/status": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/cloud": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/comments": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/comments/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/categories": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/categories/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/coupons": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/coupons/export": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/coupons/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/couriers": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/couriers/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/customer-choices": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/customers": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/customers/export": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/customers/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/delivery": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/delivery-routes": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/delivery-routes/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/digital-deliveries": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/digital-deliveries/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/discounts": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/discounts/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/gift-cards": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/gift-cards/export": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/gift-cards/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/gift-cards/{id}/balance": {
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/license-key-options": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/license-keys": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/license-keys/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/manufacturers": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/manufacturers/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/orders": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/orders/customers": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/orders/export": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/orders/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/payments": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/payments/export": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/payments/{id}/refund": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/pos": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/pos/checkout": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/pos/products": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/print-devices": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/print-devices/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/print-logs": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/print-logs/export": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/print-logs/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/product-choices": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/products": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/products/export": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/products/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/reviews": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/reviews/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/shipping-methods": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/shipping-methods/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/shipping-rates": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/shipping-rates/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/shipping-zones": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/shipping-zones/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/stats": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/taxes": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/taxes/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/taxes/{id}/default": {
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/units": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/units/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/units/{id}/default": {
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/upsells": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/upsells/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/variants": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/variants/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/waitlist-products": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/waitlist-products/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/commerce/waitlist-restaurants": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/commerce/waitlist-restaurants/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/content/overview": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/data/activity": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/data/subscribers": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/data/teams": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/data/users": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/deployments": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/deployments/avg-time": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/deployments/count": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/deployments/preview": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/deployments/recent": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/deployments/rollback": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/deployments/rollback/preview": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/deployments/script": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/deployments/terminal": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/deployments/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/dns": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/email/activity": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/email/captured": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/email/captured/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/email/inbox": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/email/inbox/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/email/inbox/{id}/attachments/{attachmentId}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string; "attachmentId": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/email/preferences": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/email/read": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/email/send": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: { content: { "application/json": { "to": string; "subject": string; "body": string } } }
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/email/stats": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/email/unread": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/environment": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/event-metrics": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/files": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/files/directories": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/files/duplicates": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/files/favorite": {
    get?: never
    put: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/files/inspect": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/files/reprocess": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/files/tags": {
    get?: never
    put: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/files/transform": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/files/uploads": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/files/visibility": {
    get?: never
    put: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/health": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/home": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/insights": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/jobs": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/jobs/definitions": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/jobs/stats": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/jobs/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/jobs/{id}/retry": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/kanban/boards": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/kanban/boards/reorder": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/kanban/boards/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/kanban/cards": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/kanban/cards/reorder": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/kanban/cards/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/kanban/cards/{id}/assignees": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/kanban/cards/{id}/comments": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/kanban/cards/{id}/labels": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/kanban/columns": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/kanban/columns/reorder": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/kanban/columns/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/kanban/comments/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/kanban/labels": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/kanban/labels/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/kanban/users": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/library/components": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/library/dependencies": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/library/functions": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/library/packages": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/logs": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/mail-settings": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/mailboxes": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/markdown": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/marketing/abandoned-carts": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/marketing/abandoned-carts/campaign": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/marketing/campaigns": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/marketing/campaigns/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/marketing/campaigns/{id}/cancel": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/marketing/campaigns/{id}/schedule": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/marketing/campaigns/{id}/send": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/marketing/lists": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/marketing/lists/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/marketing/social-posts": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/marketing/social-posts/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/models": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/models/{dashboardModel}/{id}/actions/{dashboardAction}": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "dashboardModel": string; "id": string; "dashboardAction": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/models/{slug}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "slug": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "slug": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/models/{slug}/export": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "slug": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/models/{slug}/options": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "slug": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/models/{slug}/uploads": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "slug": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/models/{slug}/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "slug": string; "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "slug": string; "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/models/{slug}/{id}/related": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "slug": string; "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/models/{slug}/{id}/save": {
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "slug": string; "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/monitoring/errors": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/monitoring/errors/group": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/monitoring/errors/ignore": {
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/monitoring/errors/resolve": {
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/monitoring/errors/stats": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/monitoring/errors/timeline": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/monitoring/errors/unresolve": {
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/monitoring/errors/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/notification-deliveries": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/notification-deliveries/history": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/notification-deliveries/overview": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/notification-deliveries/{id}/retry": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/onboarding/app": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/operations/audit": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/operations/audit/application": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/operations/changes": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/operations/changes/releases/{id}/decision": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/operations/incidents": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/operations/incidents/{id}": {
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/operations/migrations": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/operations/migrations/apply": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/operations/migrations/reconcile": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/operations/recovery": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/operations/recovery/destinations": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/operations/recovery/destinations/{id}/test": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/operations/recovery/points/{id}/protection": {
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/operations/recovery/points/{id}/restore": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/operations/recovery/points/{id}/verify": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/operations/recovery/policies": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/operations/recovery/policies/{id}/run": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/operations/recovery/retention": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/operations/scheduler": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/operations/scheduler/{name}": {
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "name": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/operations/scheduler/{name}/run": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "name": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/page-builder": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/page-builder/generate": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/page-builder/save": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/pages": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/pages/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/posts": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/posts/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/preferences": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/queries": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/queries/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/queue/batches": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/queue/batches/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/queue/batches/{id}/cancel": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/queue/dlq": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/queue/dlq/{id}/retry": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/queue/failed": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/queue/failed/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/queue/metrics": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/queue/pause": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/queue/quarantine": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/queue/quarantine/{jobName}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "jobName": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/queue/resume": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/queue/retry-failed": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/queue/stats": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/queue/workers": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/rbac/permissions": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/rbac/permissions/{name}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "name": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/rbac/roles": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/rbac/roles/{name}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "name": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/rbac/roles/{name}/permissions": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "name": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "name": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/rbac/users": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/rbac/users/{id}/roles": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/realtime": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/releases": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/remote/commands": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/remote/run": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/remote/terminals": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/remote/terminals/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/remote/terminals/{id}/input": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/remote/terminals/{id}/resize": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/remote/terminals/{id}/stream": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/requests": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/search": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/search-engine": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/security/compliance": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/security/compliance/evidence": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/security/quarantine": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/security/quarantine/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/security/quarantine/{id}/restore": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/serverless": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/servers": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/servers/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/setup": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: { content: { "application/json": { "name": string; "email": string; "password": string } } }
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/setup/validate": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/sidebar-order": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { [key: string]: unknown } } }
      "422": { content: never }
      "500": { content: never }
      "503": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: { content: { "application/json": { "order": Record<string, unknown>; "scope": string } } }
    responses: {
      "200": { content: { "application/json": { [key: string]: unknown } } }
      "409": { content: never }
      "422": { content: never }
      "500": { content: never }
      "503": { content: never }
    }
  }
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/source/actions": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/source/commands": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/source/commands/run": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/stats": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/tags": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/tags/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/teams/{id}/invitations": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/teams/{id}/invitations/{invitationId}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string; "invitationId": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/teams/{id}/invitations/{invitationId}/resend": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string; "invitationId": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/teams/{id}/members/{memberId}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string; "memberId": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string; "memberId": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/teams/{id}/people": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/users/invitations": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/webhooks/deliveries/{id}/redeliver": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/webhooks/endpoints": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/webhooks/endpoints/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/dashboard/webhooks/endpoints/{id}/deliveries": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/webhooks/endpoints/{id}/rotate": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/webhooks/endpoints/{id}/test": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/dashboard/webhooks/events": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/data/activity": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/data/subscribers": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/data/teams": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/data/users": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/email/confirm": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/email/subscribe": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/email/unsubscribe": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/feedback/{token}": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "token": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/marketing/campaigns": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/marketing/lists": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/marketing/social-posts": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/me": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: { content: { "application/json": { "password"?: string; "code"?: string; "ceremony"?: string; "credential"?: Record<string, unknown> } } }
    responses: {
      "200": { content: { "application/json": { "deleted": boolean } } }
      "401": { content: never }
      "403": { content: never }
      "409": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/monitoring/errors": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/monitoring/errors/group": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/monitoring/errors/ignore": {
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/monitoring/errors/resolve": {
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/monitoring/errors/stats": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/monitoring/errors/timeline": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/monitoring/errors/unresolve": {
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/monitoring/errors/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/newsletter/webhooks/{provider}": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "provider": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/notifications/dashboard": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/notifications/email": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/notifications/history": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/notifications/sms": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/orders/offers/accept": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/orders/offers/decline": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/queries/dashboard": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/queries/frequent": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/queries/prune": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/queries/recent": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/queries/slow": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/queries/stats": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/queries/timeline": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/queries/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/reviews/submit": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/serverless": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/settings/mail": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/team-invitation-links/{token}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "token": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/team-invitations/{token}/accept": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "token": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/teams": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "name"?: string; "description"?: string; "mailing_address"?: string; "member_count"?: number; "status"?: string; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/teams/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name"?: string; "description"?: string; "mailing_address"?: string; "member_count"?: number; "status"?: string; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name"?: string; "description"?: string; "mailing_address"?: string; "member_count"?: number; "status"?: string; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name"?: string; "description"?: string; "mailing_address"?: string; "member_count"?: number; "status"?: string; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/teams/{id}/invitations": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/teams/{id}/invitations/{invitationId}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string; "invitationId": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/teams/{id}/invitations/{invitationId}/resend": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string; "invitationId": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/teams/{id}/leave": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/teams/{id}/members/{memberId}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string; "memberId": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string; "memberId": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/teams/{id}/people": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/teams/{id}/switch": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/teams/{id}/transfer-ownership": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/theme-forms/save": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/updates/files/{channel}/{target}/{version}/{file}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "channel": string; "target": string; "version": string; "file": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/updates/native/files/{channel}/{target}/{version}/{file}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "channel": string; "target": string; "version": string; "file": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/updates/native/{platform}/{arch}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "platform": string; "arch": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/updates/{platform}/{arch}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "platform": string; "arch": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/ad-inventory": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "name": string; "format": "newsletter" | "web" | "podcast" | "recommendation"; "position": string; "rate": number; "currency": string; "capacity": number; "status": "active" | "paused" | "sold_out" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "format": "newsletter" | "web" | "podcast" | "recommendation"; "position": string; "rate": number; "currency": string; "capacity": number; "status": "active" | "paused" | "sold_out" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/ad-inventory/bulk-delete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/ad-inventory/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "format": "newsletter" | "web" | "podcast" | "recommendation"; "position": string; "rate": number; "currency": string; "capacity": number; "status": "active" | "paused" | "sold_out" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "format": "newsletter" | "web" | "podcast" | "recommendation"; "position": string; "rate": number; "currency": string; "capacity": number; "status": "active" | "paused" | "sold_out" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "format": "newsletter" | "web" | "podcast" | "recommendation"; "position": string; "rate": number; "currency": string; "capacity": number; "status": "active" | "paused" | "sold_out" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "format": "newsletter" | "web" | "podcast" | "recommendation"; "position": string; "rate": number; "currency": string; "capacity": number; "status": "active" | "paused" | "sold_out" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/ad-placements": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "slot_key": string; "rate": number; "impressions": number; "clicks": number; "status": "reserved" | "approved" | "delivered" | "cancelled"; "team_id"?: number; "advertiser_offer_id"?: number; "campaign_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "slot_key": string; "rate": number; "impressions": number; "clicks": number; "status": "reserved" | "approved" | "delivered" | "cancelled"; "team_id"?: number; "advertiser_offer_id"?: number; "campaign_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/ad-placements/bulk-delete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/ad-placements/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "slot_key": string; "rate": number; "impressions": number; "clicks": number; "status": "reserved" | "approved" | "delivered" | "cancelled"; "team_id"?: number; "advertiser_offer_id"?: number; "campaign_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "slot_key": string; "rate": number; "impressions": number; "clicks": number; "status": "reserved" | "approved" | "delivered" | "cancelled"; "team_id"?: number; "advertiser_offer_id"?: number; "campaign_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "slot_key": string; "rate": number; "impressions": number; "clicks": number; "status": "reserved" | "approved" | "delivered" | "cancelled"; "team_id"?: number; "advertiser_offer_id"?: number; "campaign_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "slot_key": string; "rate": number; "impressions": number; "clicks": number; "status": "reserved" | "approved" | "delivered" | "cancelled"; "team_id"?: number; "advertiser_offer_id"?: number; "campaign_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/advertiser-offers": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "name": string; "creative": string; "budget": number; "currency": string; "starts_at"?: string; "ends_at"?: string; "status": "draft" | "offered" | "accepted" | "active" | "completed" | "cancelled"; "team_id"?: number; "sponsor_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "creative": string; "budget": number; "currency": string; "starts_at"?: string; "ends_at"?: string; "status": "draft" | "offered" | "accepted" | "active" | "completed" | "cancelled"; "team_id"?: number; "sponsor_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/advertiser-offers/bulk-delete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/advertiser-offers/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "creative": string; "budget": number; "currency": string; "starts_at"?: string; "ends_at"?: string; "status": "draft" | "offered" | "accepted" | "active" | "completed" | "cancelled"; "team_id"?: number; "sponsor_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "creative": string; "budget": number; "currency": string; "starts_at"?: string; "ends_at"?: string; "status": "draft" | "offered" | "accepted" | "active" | "completed" | "cancelled"; "team_id"?: number; "sponsor_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "creative": string; "budget": number; "currency": string; "starts_at"?: string; "ends_at"?: string; "status": "draft" | "offered" | "accepted" | "active" | "completed" | "cancelled"; "team_id"?: number; "sponsor_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "creative": string; "budget": number; "currency": string; "starts_at"?: string; "ends_at"?: string; "status": "draft" | "offered" | "accepted" | "active" | "completed" | "cancelled"; "team_id"?: number; "sponsor_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/ai-generations": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "purpose": "writing" | "segmentation" | "summary" | "optimization" | "recommendation"; "idempotency_key": string; "model": string; "prompt_hash": string; "provenance": string; "output": string; "input_tokens": number; "output_tokens": number; "cost": number; "status": "generating" | "draft" | "approved" | "rejected" | "published" | "failed"; "failure_reason"?: string; "approved_by"?: number; "approved_at"?: string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/ai-generations/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "purpose": "writing" | "segmentation" | "summary" | "optimization" | "recommendation"; "idempotency_key": string; "model": string; "prompt_hash": string; "provenance": string; "output": string; "input_tokens": number; "output_tokens": number; "cost": number; "status": "generating" | "draft" | "approved" | "rejected" | "published" | "failed"; "failure_reason"?: string; "approved_by"?: number; "approved_at"?: string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/ai-generations/{id}/decision": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/ai/generate": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/app-keys": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "kind": "send" | "read"; "hint": string; "created_by"?: number; "last_used_at"?: string; "revoked_at"?: string; "team_id"?: number; "connected_app_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/app-keys/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "kind": "send" | "read"; "hint": string; "created_by"?: number; "last_used_at"?: string; "revoked_at"?: string; "team_id"?: number; "connected_app_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/app-sends": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "idempotency_key"?: string; "from_address": string; "authenticated": "domain" | "fallback"; "status": "sent" | "failed" | "sending"; "recipients": string; "suppressed": string; "recipient_count"?: number; "subject": string; "team_id"?: number; "connected_app_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/app-sends/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "idempotency_key"?: string; "from_address": string; "authenticated": "domain" | "fallback"; "status": "sent" | "failed" | "sending"; "recipients": string; "suppressed": string; "recipient_count"?: number; "subject": string; "team_id"?: number; "connected_app_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/app/contacts": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/app/signup-form": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/attribution-events": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "kind": "visit" | "signup" | "conversion" | "purchase" | "renewal" | "churn"; "source": string; "medium"?: string; "campaign_key"?: string; "revenue"?: number; "currency"?: string; "occurred_at": string; "team_id"?: number; "contact_id"?: number; "commerce_event_id"?: number; "campaign_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/attribution-events/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "kind": "visit" | "signup" | "conversion" | "purchase" | "renewal" | "churn"; "source": string; "medium"?: string; "campaign_key"?: string; "revenue"?: number; "currency"?: string; "occurred_at": string; "team_id"?: number; "contact_id"?: number; "commerce_event_id"?: number; "campaign_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/audience-exports": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "status": "pending" | "processing" | "completed" | "expired" | "failed"; "filters": string; "row_count": number; "completed_at"?: string; "team_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/audience-exports/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "status": "pending" | "processing" | "completed" | "expired" | "failed"; "filters": string; "row_count": number; "completed_at"?: string; "team_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/audience-imports": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "filename": string; "status": "pending" | "validating" | "processing" | "completed" | "failed"; "mapping": string; "total_rows": number; "imported_rows": number; "rejected_rows": number; "completed_at"?: string; "team_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/audience-imports/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "filename": string; "status": "pending" | "validating" | "processing" | "completed" | "failed"; "mapping": string; "total_rows": number; "imported_rows": number; "rejected_rows": number; "completed_at"?: string; "team_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/audience-memberships": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "status": "active" | "pending" | "unsubscribed"; "joined_at": string; "left_at"?: string; "team_id"?: number; "audience_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/audience-memberships/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "status": "active" | "pending" | "unsubscribed"; "joined_at": string; "left_at"?: string; "team_id"?: number; "audience_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/audience-tags": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "name": string; "color": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "color": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/audience-tags/bulk-delete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/audience-tags/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "color": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "color": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "color": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "color": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/audiences": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "name": string; "description"?: string; "channel": "all" | "email" | "sms"; "member_count": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "description"?: string; "channel": "all" | "email" | "sms"; "member_count": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/audiences/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "description"?: string; "channel": "all" | "email" | "sms"; "member_count": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "description"?: string; "channel": "all" | "email" | "sms"; "member_count": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "description"?: string; "channel": "all" | "email" | "sms"; "member_count": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "description"?: string; "channel": "all" | "email" | "sms"; "member_count": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/audiences/{id}/members": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/audit-events": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "action": string; "subject_type"?: string; "subject_id"?: string; "metadata": string; "ip_address"?: string; "occurred_at": string; "team_id"?: number; "user_id"?: number }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/audit-events/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "action": string; "subject_type"?: string; "subject_id"?: string; "metadata": string; "ip_address"?: string; "occurred_at": string; "team_id"?: number; "user_id"?: number } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/automation-approvals": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "action": string; "payload": string; "status": "pending" | "approved" | "rejected" | "expired" | "cancelled"; "requested_by": number; "decided_by"?: number; "reason"?: string; "expires_at"?: string; "decided_at"?: string; "team_id"?: number; "automation_id"?: number; "automation_run_id"?: number; "automation_step_run_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/automation-approvals/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "action": string; "payload": string; "status": "pending" | "approved" | "rejected" | "expired" | "cancelled"; "requested_by": number; "decided_by"?: number; "reason"?: string; "expires_at"?: string; "decided_at"?: string; "team_id"?: number; "automation_id"?: number; "automation_run_id"?: number; "automation_step_run_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/automation-dead-letters": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "node_id": string; "payload": string; "error_class": string; "error_message": string; "attempts": number; "status": "open" | "replaying" | "recovered" | "discarded"; "recovered_by"?: number; "recovered_at"?: string; "team_id"?: number; "automation_id"?: number; "automation_run_id"?: number; "automation_step_run_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/automation-dead-letters/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "node_id": string; "payload": string; "error_class": string; "error_message": string; "attempts": number; "status": "open" | "replaying" | "recovered" | "discarded"; "recovered_by"?: number; "recovered_at"?: string; "team_id"?: number; "automation_id"?: number; "automation_run_id"?: number; "automation_step_run_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/automation-dead-letters/{id}/replay": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/automation-step-runs": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "node_id": string; "type": string; "status": "queued" | "running" | "waiting" | "completed" | "failed" | "dead_lettered" | "cancelled"; "attempt": number; "idempotency_key": string; "input"?: string; "output"?: string; "error"?: string; "available_at"?: string; "started_at"?: string; "completed_at"?: string; "team_id"?: number; "automation_run_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/automation-step-runs/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "node_id": string; "type": string; "status": "queued" | "running" | "waiting" | "completed" | "failed" | "dead_lettered" | "cancelled"; "attempt": number; "idempotency_key": string; "input"?: string; "output"?: string; "error"?: string; "available_at"?: string; "started_at"?: string; "completed_at"?: string; "team_id"?: number; "automation_run_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/automation-versions": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "version": number; "graph": string; "checksum": string; "published_by": number; "published_at": string; "team_id"?: number; "automation_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/automation-versions/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "version": number; "graph": string; "checksum": string; "published_by": number; "published_at": string; "team_id"?: number; "automation_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/automations/activity": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/automations/failures": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/automations/{id}/publish": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/automations/{id}/qualifying": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/billing": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/billing/plan": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/billing/portal": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/campaign-experiments": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "kind": "subject" | "sender" | "content" | "send_time"; "allocation": string; "winning_metric": "open_rate" | "click_rate" | "conversion_rate" | "revenue"; "status": "draft" | "running" | "evaluating" | "completed" | "cancelled"; "winner_variant_id"?: number; "evaluate_at"?: string; "completed_at"?: string; "team_id"?: number; "campaign_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/campaign-experiments/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "kind": "subject" | "sender" | "content" | "send_time"; "allocation": string; "winning_metric": "open_rate" | "click_rate" | "conversion_rate" | "revenue"; "status": "draft" | "running" | "evaluating" | "completed" | "cancelled"; "winner_variant_id"?: number; "evaluate_at"?: string; "completed_at"?: string; "team_id"?: number; "campaign_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/campaign-recipients": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "channel": "email" | "sms"; "status": "queued" | "sent" | "delivered" | "failed" | "suppressed" | "cancelled"; "snapshot": string; "scheduled_at"?: string; "team_id"?: number; "campaign_id"?: number; "contact_id"?: number; "campaign_variant_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/campaign-recipients/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "channel": "email" | "sms"; "status": "queued" | "sent" | "delivered" | "failed" | "suppressed" | "cancelled"; "snapshot": string; "scheduled_at"?: string; "team_id"?: number; "campaign_id"?: number; "contact_id"?: number; "campaign_variant_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/campaigns/preview": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/campaigns/{id}/cancel": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/campaigns/{id}/dispatch": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/campaigns/{id}/pause": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/campaigns/{id}/retry": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/campaigns/{id}/test": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/commerce-carts": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "external_id": string; "status": string; "amount"?: number; "currency"?: string; "item_count"?: number; "last_activity_at": string; "abandoned_at"?: string; "closed_at"?: string; "team_id"?: number; "commerce_connection_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/commerce-carts/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "external_id": string; "status": string; "amount"?: number; "currency"?: string; "item_count"?: number; "last_activity_at": string; "abandoned_at"?: string; "closed_at"?: string; "team_id"?: number; "commerce_connection_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/commerce-connections": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "provider": "stacks" | "shopify" | "woocommerce" | "stripe" | "csv" | "api"; "name": string; "external_account_id"?: string; "status": "pending" | "active" | "error" | "disabled"; "last_synced_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/commerce-connections/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "provider": "stacks" | "shopify" | "woocommerce" | "stripe" | "csv" | "api"; "name": string; "external_account_id"?: string; "status": "pending" | "active" | "error" | "disabled"; "last_synced_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/commerce-events": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "external_id": string; "type": "product_viewed" | "cart_updated" | "checkout_started" | "order_created" | "order_paid" | "order_fulfilled" | "order_refunded" | "subscription_changed"; "amount"?: number; "currency"?: string; "payload": string; "occurred_at": string; "team_id"?: number; "commerce_connection_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/commerce-events/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "external_id": string; "type": "product_viewed" | "cart_updated" | "checkout_started" | "order_created" | "order_paid" | "order_fulfilled" | "order_refunded" | "subscription_changed"; "amount"?: number; "currency"?: string; "payload": string; "occurred_at": string; "team_id"?: number; "commerce_connection_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/commerce/stores": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/commerce/stores/{id}": {
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/commissions": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "kind": "referral" | "recommendation" | "sponsorship" | "affiliate"; "gross_amount": number; "fee_basis_points": number; "fee_amount": number; "net_amount": number; "currency": string; "status": "pending" | "approved" | "payable" | "paid" | "reversed"; "payable_at"?: string; "paid_at"?: string; "team_id"?: number; "earning_id"?: number; "referral_id"?: number; "recommendation_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/commissions/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "kind": "referral" | "recommendation" | "sponsorship" | "affiliate"; "gross_amount": number; "fee_basis_points": number; "fee_amount": number; "net_amount": number; "currency": string; "status": "pending" | "approved" | "payable" | "paid" | "reversed"; "payable_at"?: string; "paid_at"?: string; "team_id"?: number; "earning_id"?: number; "referral_id"?: number; "recommendation_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/connected-apps": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "name": string; "name_key": string; "sending_paused_at"?: string; "sending_paused_reason"?: string; "sending_resumed_at"?: string; "from_address"?: string; "created_by"?: number; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/connected-apps/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "name_key": string; "sending_paused_at"?: string; "sending_paused_reason"?: string; "sending_resumed_at"?: string; "from_address"?: string; "created_by"?: number; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/contact-field-values": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "value"?: string; "team_id"?: number; "contact_id"?: number; "custom_field_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "value"?: string; "team_id"?: number; "contact_id"?: number; "custom_field_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/contact-field-values/bulk-delete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/contact-field-values/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "value"?: string; "team_id"?: number; "contact_id"?: number; "custom_field_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "value"?: string; "team_id"?: number; "contact_id"?: number; "custom_field_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "value"?: string; "team_id"?: number; "contact_id"?: number; "custom_field_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "value"?: string; "team_id"?: number; "contact_id"?: number; "custom_field_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/contact-identities": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "channel": "email" | "sms" | "push" | "external"; "value": string; "verified_at"?: string; "is_primary": boolean; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "channel": "email" | "sms" | "push" | "external"; "value": string; "verified_at"?: string; "is_primary": boolean; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/contact-identities/bulk-delete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/contact-identities/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "channel": "email" | "sms" | "push" | "external"; "value": string; "verified_at"?: string; "is_primary": boolean; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "channel": "email" | "sms" | "push" | "external"; "value": string; "verified_at"?: string; "is_primary": boolean; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "channel": "email" | "sms" | "push" | "external"; "value": string; "verified_at"?: string; "is_primary": boolean; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "channel": "email" | "sms" | "push" | "external"; "value": string; "verified_at"?: string; "is_primary": boolean; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/contact-merges": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "source_contact_uuid": string; "snapshot": string; "merged_by_user_id": number; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/contact-merges/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "source_contact_uuid": string; "snapshot": string; "merged_by_user_id": number; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/contact-tags": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "source": string; "applied_by"?: number; "team_id"?: number; "contact_id"?: number; "audience_tag_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "source": string; "applied_by"?: number; "team_id"?: number; "contact_id"?: number; "audience_tag_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/contact-tags/bulk-delete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/contact-tags/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "source": string; "applied_by"?: number; "team_id"?: number; "contact_id"?: number; "audience_tag_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/contacts": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "email"?: string; "phone"?: string; "first_name"?: string; "last_name"?: string; "status": "active" | "pending" | "unsubscribed" | "suppressed" | "archived"; "source": string; "properties"?: string; "last_engaged_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "email"?: string; "phone"?: string; "first_name"?: string; "last_name"?: string; "status": "active" | "pending" | "unsubscribed" | "suppressed" | "archived"; "source": string; "properties"?: string; "last_engaged_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/contacts/export": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/contacts/import": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/contacts/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "email"?: string; "phone"?: string; "first_name"?: string; "last_name"?: string; "status": "active" | "pending" | "unsubscribed" | "suppressed" | "archived"; "source": string; "properties"?: string; "last_engaged_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "email"?: string; "phone"?: string; "first_name"?: string; "last_name"?: string; "status": "active" | "pending" | "unsubscribed" | "suppressed" | "archived"; "source": string; "properties"?: string; "last_engaged_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "email"?: string; "phone"?: string; "first_name"?: string; "last_name"?: string; "status": "active" | "pending" | "unsubscribed" | "suppressed" | "archived"; "source": string; "properties"?: string; "last_engaged_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/contacts/{id}/data": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/custom-fields": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "name": string; "key": string; "type": "text" | "number" | "boolean" | "date" | "select" | "json"; "options"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "key": string; "type": "text" | "number" | "boolean" | "date" | "select" | "json"; "options"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/custom-fields/bulk-delete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/custom-fields/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "key": string; "type": "text" | "number" | "boolean" | "date" | "select" | "json"; "options"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "key": string; "type": "text" | "number" | "boolean" | "date" | "select" | "json"; "options"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "key": string; "type": "text" | "number" | "boolean" | "date" | "select" | "json"; "options"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "key": string; "type": "text" | "number" | "boolean" | "date" | "select" | "json"; "options"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/data-requests": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "type": "access" | "export" | "erasure" | "restriction" | "correction"; "status": "pending" | "verifying" | "processing" | "completed" | "rejected"; "jurisdiction"?: string; "requested_at": string; "completed_at"?: string; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/data-requests/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "type": "access" | "export" | "erasure" | "restriction" | "correction"; "status": "pending" | "verifying" | "processing" | "completed" | "rejected"; "jurisdiction"?: string; "requested_at": string; "completed_at"?: string; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/data-retention-policies": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "kind": "contacts" | "events" | "deliveries" | "analytics" | "audit" | "integrations"; "retention_days": number; "legal_hold": boolean; "jurisdiction"?: string; "status": "active" | "paused"; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/data-retention-policies/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "kind": "contacts" | "events" | "deliveries" | "analytics" | "audit" | "integrations"; "retention_days": number; "legal_hold": boolean; "jurisdiction"?: string; "status": "active" | "paused"; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/delivery-attempts": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "channel": "email" | "sms"; "provider": string; "provider_message_id"?: string; "idempotency_key": string; "attempt": number; "status": "pending" | "sending" | "deferred" | "sent" | "failed" | "dead_lettered"; "retry_class"?: "transient" | "rate_limited" | "permanent" | "suppressed"; "error_code"?: string; "error_message"?: string; "retry_at"?: string; "attempted_at": string; "team_id"?: number; "campaign_recipient_id"?: number; "campaign_send_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/delivery-attempts/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "channel": "email" | "sms"; "provider": string; "provider_message_id"?: string; "idempotency_key": string; "attempt": number; "status": "pending" | "sending" | "deferred" | "sent" | "failed" | "dead_lettered"; "retry_class"?: "transient" | "rate_limited" | "permanent" | "suppressed"; "error_code"?: string; "error_message"?: string; "retry_at"?: string; "attempted_at": string; "team_id"?: number; "campaign_recipient_id"?: number; "campaign_send_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/delivery-events": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "channel": "email" | "sms" | "push"; "type": "queued" | "sent" | "delivered" | "opened" | "clicked" | "failed" | "bounced" | "complained" | "unsubscribed"; "provider": string; "provider_event_id": string; "delivery_key": string; "payload": string; "occurred_at": string; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/delivery-events/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "channel": "email" | "sms" | "push"; "type": "queued" | "sent" | "delivered" | "opened" | "clicked" | "failed" | "bounced" | "complained" | "unsubscribed"; "provider": string; "provider_event_id": string; "delivery_key": string; "payload": string; "occurred_at": string; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/earnings": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "source_type": "paid_publication" | "sponsorship" | "recommendation" | "digital_product" | "referral"; "source_id": string; "gross_amount": number; "fee_amount": number; "net_amount": number; "currency": string; "occurred_at": string; "team_id"?: number; "ad_placement_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/earnings/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "source_type": "paid_publication" | "sponsorship" | "recommendation" | "digital_product" | "referral"; "source_id": string; "gross_amount": number; "fee_amount": number; "net_amount": number; "currency": string; "occurred_at": string; "team_id"?: number; "ad_placement_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/earnings/{id}/reverse": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/email-messages": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "subject": string; "preheader"?: string; "from_name": string; "from_address": string; "reply_to"?: string; "document": string; "html"?: string; "text"?: string; "revision": number; "team_id"?: number; "campaign_id"?: number; "message_template_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "subject": string; "preheader"?: string; "from_name": string; "from_address": string; "reply_to"?: string; "document": string; "html"?: string; "text"?: string; "revision": number; "team_id"?: number; "campaign_id"?: number; "message_template_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/email-messages/bulk-delete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/email-messages/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "subject": string; "preheader"?: string; "from_name": string; "from_address": string; "reply_to"?: string; "document": string; "html"?: string; "text"?: string; "revision": number; "team_id"?: number; "campaign_id"?: number; "message_template_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "subject": string; "preheader"?: string; "from_name": string; "from_address": string; "reply_to"?: string; "document": string; "html"?: string; "text"?: string; "revision": number; "team_id"?: number; "campaign_id"?: number; "message_template_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "subject": string; "preheader"?: string; "from_name": string; "from_address": string; "reply_to"?: string; "document": string; "html"?: string; "text"?: string; "revision": number; "team_id"?: number; "campaign_id"?: number; "message_template_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "subject": string; "preheader"?: string; "from_name": string; "from_address": string; "reply_to"?: string; "document": string; "html"?: string; "text"?: string; "revision": number; "team_id"?: number; "campaign_id"?: number; "message_template_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/entitlements": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "key": string; "value": string; "source": "plan" | "override" | "promotion"; "expires_at"?: string; "team_id"?: number; "subscription_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/entitlements/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "key": string; "value": string; "source": "plan" | "override" | "promotion"; "expires_at"?: string; "team_id"?: number; "subscription_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/episodes": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "title": string; "slug": string; "summary"?: string; "audio_url": string; "duration_seconds"?: number; "published_at"?: string; "status": "draft" | "scheduled" | "published" | "archived"; "team_id"?: number; "podcast_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "title": string; "slug": string; "summary"?: string; "audio_url": string; "duration_seconds"?: number; "published_at"?: string; "status": "draft" | "scheduled" | "published" | "archived"; "team_id"?: number; "podcast_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/episodes/bulk-delete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/episodes/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "title": string; "slug": string; "summary"?: string; "audio_url": string; "duration_seconds"?: number; "published_at"?: string; "status": "draft" | "scheduled" | "published" | "archived"; "team_id"?: number; "podcast_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "title": string; "slug": string; "summary"?: string; "audio_url": string; "duration_seconds"?: number; "published_at"?: string; "status": "draft" | "scheduled" | "published" | "archived"; "team_id"?: number; "podcast_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "title": string; "slug": string; "summary"?: string; "audio_url": string; "duration_seconds"?: number; "published_at"?: string; "status": "draft" | "scheduled" | "published" | "archived"; "team_id"?: number; "podcast_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "title": string; "slug": string; "summary"?: string; "audio_url": string; "duration_seconds"?: number; "published_at"?: string; "status": "draft" | "scheduled" | "published" | "archived"; "team_id"?: number; "podcast_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/form-submissions": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "payload": string; "dedupe_key": string; "source_url"?: string; "status": "accepted" | "confirmed" | "rejected" | "spam"; "team_id"?: number; "form_definition_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/form-submissions/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "payload": string; "dedupe_key": string; "source_url"?: string; "status": "accepted" | "confirmed" | "rejected" | "spam"; "team_id"?: number; "form_definition_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/forms": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "name": string; "slug": string; "kind": "inline" | "popup" | "landing_page" | "gated_resource"; "schema_document": string; "double_opt_in": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "site_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "slug": string; "kind": "inline" | "popup" | "landing_page" | "gated_resource"; "schema_document": string; "double_opt_in": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "site_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/forms/bulk-delete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/forms/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "slug": string; "kind": "inline" | "popup" | "landing_page" | "gated_resource"; "schema_document": string; "double_opt_in": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "site_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "slug": string; "kind": "inline" | "popup" | "landing_page" | "gated_resource"; "schema_document": string; "double_opt_in": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "site_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "slug": string; "kind": "inline" | "popup" | "landing_page" | "gated_resource"; "schema_document": string; "double_opt_in": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "site_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "slug": string; "kind": "inline" | "popup" | "landing_page" | "gated_resource"; "schema_document": string; "double_opt_in": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "site_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/gated-resources": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "name": string; "slug": string; "access": "subscriber" | "paid" | "product" | "segment"; "segment_id"?: number; "content": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "publication_id"?: number; "product_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "slug": string; "access": "subscriber" | "paid" | "product" | "segment"; "segment_id"?: number; "content": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "publication_id"?: number; "product_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/gated-resources/bulk-delete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/gated-resources/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "slug": string; "access": "subscriber" | "paid" | "product" | "segment"; "segment_id"?: number; "content": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "publication_id"?: number; "product_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "slug": string; "access": "subscriber" | "paid" | "product" | "segment"; "segment_id"?: number; "content": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "publication_id"?: number; "product_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "slug": string; "access": "subscriber" | "paid" | "product" | "segment"; "segment_id"?: number; "content": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "publication_id"?: number; "product_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "slug": string; "access": "subscriber" | "paid" | "product" | "segment"; "segment_id"?: number; "content": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "publication_id"?: number; "product_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/hq-connect-codes": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "app": string; "status": string; "failed_attempts": number; "expires_at": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/integration-credentials": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "provider": "twilio" | "stripe" | "shopify" | "woocommerce" | "mail" | "bedrock" | "yelp" | "google_business" | "generic"; "name": string; "last_four"?: string; "rotated_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "provider": "twilio" | "stripe" | "shopify" | "woocommerce" | "mail" | "bedrock" | "yelp" | "google_business" | "generic"; "name": string; "last_four"?: string; "rotated_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/integration-credentials/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "provider": "twilio" | "stripe" | "shopify" | "woocommerce" | "mail" | "bedrock" | "yelp" | "google_business" | "generic"; "name": string; "last_four"?: string; "rotated_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "provider": "twilio" | "stripe" | "shopify" | "woocommerce" | "mail" | "bedrock" | "yelp" | "google_business" | "generic"; "name": string; "last_four"?: string; "rotated_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/integrations/google/callback": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/integrations/google/connect": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/landing-pages": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "name": string; "slug": string; "status": "draft" | "scheduled" | "published" | "archived"; "document": string; "seo": string; "published_at"?: string; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "slug": string; "status": "draft" | "scheduled" | "published" | "archived"; "document": string; "seo": string; "published_at"?: string; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/landing-pages/bulk-delete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/landing-pages/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "slug": string; "status": "draft" | "scheduled" | "published" | "archived"; "document": string; "seo": string; "published_at"?: string; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "slug": string; "status": "draft" | "scheduled" | "published" | "archived"; "document": string; "seo": string; "published_at"?: string; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "slug": string; "status": "draft" | "scheduled" | "published" | "archived"; "document": string; "seo": string; "published_at"?: string; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "slug": string; "status": "draft" | "scheduled" | "published" | "archived"; "document": string; "seo": string; "published_at"?: string; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/link-pages": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "title": string; "slug": string; "bio"?: string; "links": string; "theme": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "title": string; "slug": string; "bio"?: string; "links": string; "theme": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/link-pages/bulk-delete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/link-pages/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "title": string; "slug": string; "bio"?: string; "links": string; "theme": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "title": string; "slug": string; "bio"?: string; "links": string; "theme": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "title": string; "slug": string; "bio"?: string; "links": string; "theme": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "title": string; "slug": string; "bio"?: string; "links": string; "theme": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/message-blocks": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "type": "heading" | "text" | "image" | "button" | "divider" | "product" | "columns" | "footer"; "content": string; "styles"?: string; "position": number; "reusable": boolean; "team_id"?: number; "message_template_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "type": "heading" | "text" | "image" | "button" | "divider" | "product" | "columns" | "footer"; "content": string; "styles"?: string; "position": number; "reusable": boolean; "team_id"?: number; "message_template_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/message-blocks/bulk-delete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/message-blocks/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "type": "heading" | "text" | "image" | "button" | "divider" | "product" | "columns" | "footer"; "content": string; "styles"?: string; "position": number; "reusable": boolean; "team_id"?: number; "message_template_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "type": "heading" | "text" | "image" | "button" | "divider" | "product" | "columns" | "footer"; "content": string; "styles"?: string; "position": number; "reusable": boolean; "team_id"?: number; "message_template_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "type": "heading" | "text" | "image" | "button" | "divider" | "product" | "columns" | "footer"; "content": string; "styles"?: string; "position": number; "reusable": boolean; "team_id"?: number; "message_template_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "type": "heading" | "text" | "image" | "button" | "divider" | "product" | "columns" | "footer"; "content": string; "styles"?: string; "position": number; "reusable": boolean; "team_id"?: number; "message_template_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/message-templates": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "name": string; "channel": "email" | "sms" | "landing_page"; "subject"?: string; "document": string; "plain_text"?: string; "revision": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "channel": "email" | "sms" | "landing_page"; "subject"?: string; "document": string; "plain_text"?: string; "revision": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/message-templates/bulk-delete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/message-templates/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "channel": "email" | "sms" | "landing_page"; "subject"?: string; "document": string; "plain_text"?: string; "revision": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "channel": "email" | "sms" | "landing_page"; "subject"?: string; "document": string; "plain_text"?: string; "revision": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "channel": "email" | "sms" | "landing_page"; "subject"?: string; "document": string; "plain_text"?: string; "revision": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "channel": "email" | "sms" | "landing_page"; "subject"?: string; "document": string; "plain_text"?: string; "revision": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/monitored-profiles": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "platform": "google_business" | "yelp" | "facebook" | "instagram" | "x" | "tiktok" | "linkedin" | "youtube" | "trustpilot" | "reddit"; "kind": "business_listing" | "social_handle"; "display_name": string; "handle"?: string; "external_id": string; "location_label"?: string; "profile_url"?: string; "status": "active" | "paused" | "unconfigured" | "error"; "poll_interval_minutes": number; "next_poll_at"?: string; "last_polled_at"?: string; "last_mention_at"?: string; "cursor"?: string; "consecutive_failures": number; "last_error"?: string; "team_id"?: number; "integration_credential_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "platform": "google_business" | "yelp" | "facebook" | "instagram" | "x" | "tiktok" | "linkedin" | "youtube" | "trustpilot" | "reddit"; "kind": "business_listing" | "social_handle"; "display_name": string; "handle"?: string; "external_id": string; "location_label"?: string; "profile_url"?: string; "status": "active" | "paused" | "unconfigured" | "error"; "poll_interval_minutes": number; "next_poll_at"?: string; "last_polled_at"?: string; "last_mention_at"?: string; "cursor"?: string; "consecutive_failures": number; "last_error"?: string; "team_id"?: number; "integration_credential_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/monitored-profiles/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "platform": "google_business" | "yelp" | "facebook" | "instagram" | "x" | "tiktok" | "linkedin" | "youtube" | "trustpilot" | "reddit"; "kind": "business_listing" | "social_handle"; "display_name": string; "handle"?: string; "external_id": string; "location_label"?: string; "profile_url"?: string; "status": "active" | "paused" | "unconfigured" | "error"; "poll_interval_minutes": number; "next_poll_at"?: string; "last_polled_at"?: string; "last_mention_at"?: string; "cursor"?: string; "consecutive_failures": number; "last_error"?: string; "team_id"?: number; "integration_credential_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "platform": "google_business" | "yelp" | "facebook" | "instagram" | "x" | "tiktok" | "linkedin" | "youtube" | "trustpilot" | "reddit"; "kind": "business_listing" | "social_handle"; "display_name": string; "handle"?: string; "external_id": string; "location_label"?: string; "profile_url"?: string; "status": "active" | "paused" | "unconfigured" | "error"; "poll_interval_minutes": number; "next_poll_at"?: string; "last_polled_at"?: string; "last_mention_at"?: string; "cursor"?: string; "consecutive_failures": number; "last_error"?: string; "team_id"?: number; "integration_credential_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "platform": "google_business" | "yelp" | "facebook" | "instagram" | "x" | "tiktok" | "linkedin" | "youtube" | "trustpilot" | "reddit"; "kind": "business_listing" | "social_handle"; "display_name": string; "handle"?: string; "external_id": string; "location_label"?: string; "profile_url"?: string; "status": "active" | "paused" | "unconfigured" | "error"; "poll_interval_minutes": number; "next_poll_at"?: string; "last_polled_at"?: string; "last_mention_at"?: string; "cursor"?: string; "consecutive_failures": number; "last_error"?: string; "team_id"?: number; "integration_credential_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/payouts": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "provider_id"?: string; "amount": number; "currency": string; "status": "pending" | "processing" | "paid" | "failed" | "cancelled"; "scheduled_at"?: string; "paid_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/payouts/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "provider_id"?: string; "amount": number; "currency": string; "status": "pending" | "processing" | "paid" | "failed" | "cancelled"; "scheduled_at"?: string; "paid_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/podcasts": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "title": string; "slug": string; "description"?: string; "author": string; "explicit": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "title": string; "slug": string; "description"?: string; "author": string; "explicit": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/podcasts/bulk-delete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/podcasts/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "title": string; "slug": string; "description"?: string; "author": string; "explicit": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "title": string; "slug": string; "description"?: string; "author": string; "explicit": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "title": string; "slug": string; "description"?: string; "author": string; "explicit": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "title": string; "slug": string; "description"?: string; "author": string; "explicit": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/publication-members": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "status": "pending" | "active" | "cancelled" | "past_due"; "tier": string; "started_at"?: string; "ended_at"?: string; "team_id"?: number; "publication_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/publication-members/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "status": "pending" | "active" | "cancelled" | "past_due"; "tier": string; "started_at"?: string; "ended_at"?: string; "team_id"?: number; "publication_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/publications": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "name": string; "slug": string; "description"?: string; "status": "draft" | "active" | "paused" | "archived"; "access": "free" | "paid" | "mixed"; "settings"?: string; "team_id"?: number; "site_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "slug": string; "description"?: string; "status": "draft" | "active" | "paused" | "archived"; "access": "free" | "paid" | "mixed"; "settings"?: string; "team_id"?: number; "site_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/publications/bulk-delete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/publications/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "slug": string; "description"?: string; "status": "draft" | "active" | "paused" | "archived"; "access": "free" | "paid" | "mixed"; "settings"?: string; "team_id"?: number; "site_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "slug": string; "description"?: string; "status": "draft" | "active" | "paused" | "archived"; "access": "free" | "paid" | "mixed"; "settings"?: string; "team_id"?: number; "site_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "slug": string; "description"?: string; "status": "draft" | "active" | "paused" | "archived"; "access": "free" | "paid" | "mixed"; "settings"?: string; "team_id"?: number; "site_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "slug": string; "description"?: string; "status": "draft" | "active" | "paused" | "archived"; "access": "free" | "paid" | "mixed"; "settings"?: string; "team_id"?: number; "site_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/recommendations": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "partner_publication_id": number; "direction": "outbound" | "inbound" | "exchange"; "status": "pending" | "active" | "paused" | "declined" | "ended"; "reward_amount": number; "currency": string; "terms": string; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "partner_publication_id": number; "direction": "outbound" | "inbound" | "exchange"; "status": "pending" | "active" | "paused" | "declined" | "ended"; "reward_amount": number; "currency": string; "terms": string; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/recommendations/bulk-delete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/recommendations/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "partner_publication_id": number; "direction": "outbound" | "inbound" | "exchange"; "status": "pending" | "active" | "paused" | "declined" | "ended"; "reward_amount": number; "currency": string; "terms": string; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "partner_publication_id": number; "direction": "outbound" | "inbound" | "exchange"; "status": "pending" | "active" | "paused" | "declined" | "ended"; "reward_amount": number; "currency": string; "terms": string; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "partner_publication_id": number; "direction": "outbound" | "inbound" | "exchange"; "status": "pending" | "active" | "paused" | "declined" | "ended"; "reward_amount": number; "currency": string; "terms": string; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "partner_publication_id": number; "direction": "outbound" | "inbound" | "exchange"; "status": "pending" | "active" | "paused" | "declined" | "ended"; "reward_amount": number; "currency": string; "terms": string; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/referrals": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "code": string; "status": "clicked" | "pending" | "qualified" | "rewarded" | "rejected"; "reward"?: string; "qualified_at"?: string; "team_id"?: number; "publication_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/referrals/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "code": string; "status": "clicked" | "pending" | "qualified" | "rewarded" | "rejected"; "reward"?: string; "qualified_at"?: string; "team_id"?: number; "publication_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/reputation-alert-rules": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "name": string; "metric": "negative_mention_count" | "mention_volume" | "average_rating" | "average_sentiment" | "unanswered_negative_count"; "comparator": "gte" | "lte"; "threshold": number; "window_minutes": number; "minimum_sample_size": number; "platforms": string; "severity": "info" | "warning" | "critical"; "channels": string; "cooldown_minutes": number; "status": "active" | "paused"; "next_evaluation_at"?: string; "last_evaluated_at"?: string; "last_triggered_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "metric": "negative_mention_count" | "mention_volume" | "average_rating" | "average_sentiment" | "unanswered_negative_count"; "comparator": "gte" | "lte"; "threshold": number; "window_minutes": number; "minimum_sample_size": number; "platforms": string; "severity": "info" | "warning" | "critical"; "channels": string; "cooldown_minutes": number; "status": "active" | "paused"; "next_evaluation_at"?: string; "last_evaluated_at"?: string; "last_triggered_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/reputation-alert-rules/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "metric": "negative_mention_count" | "mention_volume" | "average_rating" | "average_sentiment" | "unanswered_negative_count"; "comparator": "gte" | "lte"; "threshold": number; "window_minutes": number; "minimum_sample_size": number; "platforms": string; "severity": "info" | "warning" | "critical"; "channels": string; "cooldown_minutes": number; "status": "active" | "paused"; "next_evaluation_at"?: string; "last_evaluated_at"?: string; "last_triggered_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/reputation-alerts": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "fingerprint": string; "metric": "negative_mention_count" | "mention_volume" | "average_rating" | "average_sentiment" | "unanswered_negative_count"; "severity": "info" | "warning" | "critical"; "observed_value": number; "threshold_value": number; "sample_size": number; "window_start": string; "window_end": string; "status": "open" | "acknowledged" | "resolved"; "context": string; "notified_channels": string; "acknowledged_by"?: number; "acknowledged_at"?: string; "resolved_at"?: string; "team_id"?: number; "reputation_alert_rule_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/reputation-alerts/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "fingerprint": string; "metric": "negative_mention_count" | "mention_volume" | "average_rating" | "average_sentiment" | "unanswered_negative_count"; "severity": "info" | "warning" | "critical"; "observed_value": number; "threshold_value": number; "sample_size": number; "window_start": string; "window_end": string; "status": "open" | "acknowledged" | "resolved"; "context": string; "notified_channels": string; "acknowledged_by"?: number; "acknowledged_at"?: string; "resolved_at"?: string; "team_id"?: number; "reputation_alert_rule_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/reputation-alerts/{id}/decision": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/reputation-mentions": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "platform": "google_business" | "yelp" | "facebook" | "instagram" | "x" | "tiktok" | "linkedin" | "youtube" | "trustpilot" | "reddit"; "kind": "review" | "comment" | "mention" | "question"; "external_id": string; "author_name"?: string; "author_handle"?: string; "body": string; "rating"?: number; "sentiment": "positive" | "neutral" | "negative" | "unknown"; "sentiment_score": number; "language"?: string; "url"?: string; "status": "new" | "triaged" | "responded" | "ignored"; "responded_at"?: string; "responded_by"?: number; "raw": string; "posted_at": string; "fetched_at": string; "team_id"?: number; "monitored_profile_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/reputation-mentions/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "platform": "google_business" | "yelp" | "facebook" | "instagram" | "x" | "tiktok" | "linkedin" | "youtube" | "trustpilot" | "reddit"; "kind": "review" | "comment" | "mention" | "question"; "external_id": string; "author_name"?: string; "author_handle"?: string; "body": string; "rating"?: number; "sentiment": "positive" | "neutral" | "negative" | "unknown"; "sentiment_score": number; "language"?: string; "url"?: string; "status": "new" | "triaged" | "responded" | "ignored"; "responded_at"?: string; "responded_by"?: number; "raw": string; "posted_at": string; "fetched_at": string; "team_id"?: number; "monitored_profile_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/reputation-mentions/{id}/triage": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/segment-rules": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "field": string; "operator": "equals" | "not_equals" | "contains" | "greater_than" | "less_than" | "before" | "after" | "exists" | "not_exists" | "in"; "value"?: string; "position": number; "team_id"?: number; "segment_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/segment-rules/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "field": string; "operator": "equals" | "not_equals" | "contains" | "greater_than" | "less_than" | "before" | "after" | "exists" | "not_exists" | "in"; "value"?: string; "position": number; "team_id"?: number; "segment_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/segment-snapshots": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "rule_checksum": string; "contact_ids": string; "contact_count": number; "source": "campaign" | "automation" | "export" | "preview"; "created_by": number; "team_id"?: number; "segment_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/segment-snapshots/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "rule_checksum": string; "contact_ids": string; "contact_count": number; "source": "campaign" | "automation" | "export" | "preview"; "created_by": number; "team_id"?: number; "segment_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/segments": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "name": string; "description"?: string; "match_type": "all" | "any"; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "description"?: string; "match_type": "all" | "any"; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/segments/preview": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/segments/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "description"?: string; "match_type": "all" | "any"; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "description"?: string; "match_type": "all" | "any"; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "description"?: string; "match_type": "all" | "any"; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/send": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/sender-domain-keys": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "selector": string; "public_key": string; "dkim_verified_at"?: string; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/sender-domain-keys/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "selector": string; "public_key": string; "dkim_verified_at"?: string; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/sender-domains": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/sender-domains/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/sender-domains/{id}/verify": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/sender-identities": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "channel": "email" | "sms"; "name": string; "address": string; "reply_to"?: string; "status": "pending" | "verified" | "disabled" | "failed"; "verification"?: string; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "channel": "email" | "sms"; "name": string; "address": string; "reply_to"?: string; "status": "pending" | "verified" | "disabled" | "failed"; "verification"?: string; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/sender-identities/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "channel": "email" | "sms"; "name": string; "address": string; "reply_to"?: string; "status": "pending" | "verified" | "disabled" | "failed"; "verification"?: string; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "channel": "email" | "sms"; "name": string; "address": string; "reply_to"?: string; "status": "pending" | "verified" | "disabled" | "failed"; "verification"?: string; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/sending-domain": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/sending-domain/verify": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/sms-messages": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "body": string; "encoding": "gsm7" | "ucs2"; "segment_count": number; "stop_language_included": boolean; "quiet_hours_timezone": string; "revision": number; "team_id"?: number; "campaign_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "body": string; "encoding": "gsm7" | "ucs2"; "segment_count": number; "stop_language_included": boolean; "quiet_hours_timezone": string; "revision": number; "team_id"?: number; "campaign_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/sms-messages/bulk-delete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/sms-messages/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "body": string; "encoding": "gsm7" | "ucs2"; "segment_count": number; "stop_language_included": boolean; "quiet_hours_timezone": string; "revision": number; "team_id"?: number; "campaign_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "body": string; "encoding": "gsm7" | "ucs2"; "segment_count": number; "stop_language_included": boolean; "quiet_hours_timezone": string; "revision": number; "team_id"?: number; "campaign_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "body": string; "encoding": "gsm7" | "ucs2"; "segment_count": number; "stop_language_included": boolean; "quiet_hours_timezone": string; "revision": number; "team_id"?: number; "campaign_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "body": string; "encoding": "gsm7" | "ucs2"; "segment_count": number; "stop_language_included": boolean; "quiet_hours_timezone": string; "revision": number; "team_id"?: number; "campaign_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/sponsors": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "name": string; "contact_email": string; "website"?: string; "status": "prospect" | "active" | "paused" | "blocked"; "notes"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "201": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "contact_email": string; "website"?: string; "status": "prospect" | "active" | "paused" | "blocked"; "notes"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/sponsors/bulk-delete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/sponsors/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "contact_email": string; "website"?: string; "status": "prospect" | "active" | "paused" | "blocked"; "notes"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "contact_email": string; "website"?: string; "status": "prospect" | "active" | "paused" | "blocked"; "notes"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "contact_email": string; "website"?: string; "status": "prospect" | "active" | "paused" | "blocked"; "notes"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "contact_email": string; "website"?: string; "status": "prospect" | "active" | "paused" | "blocked"; "notes"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/sponsors/{id}/payments": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/subscriptions": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "type": string; "plan": string; "provider_id": string; "provider_status": string; "unit_price": number; "provider_type": string; "provider_price_id"?: string; "provider_customer_id"?: string; "quantity": number; "cancel_at_period_end": boolean; "trial_ends_at"?: string; "ends_at"?: string; "last_used_at"?: string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/subscriptions/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "type": string; "plan": string; "provider_id": string; "provider_status": string; "unit_price": number; "provider_type": string; "provider_price_id"?: string; "provider_customer_id"?: string; "quantity": number; "cancel_at_period_end": boolean; "trial_ends_at"?: string; "ends_at"?: string; "last_used_at"?: string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/summary": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/team/people": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/teams/{id}/invitations": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/teams/{id}/invitations/{invitationId}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string; "invitationId": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/teams/{id}/invitations/{invitationId}/resend": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string; "invitationId": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/teams/{id}/members/{memberId}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string; "memberId": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string; "memberId": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/usage": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/usage-events": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "meter": string; "quantity": number; "source_type": string; "source_id"?: string; "idempotency_key": string; "provider_cost": number; "metadata": string; "occurred_at": string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/usage-events/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "meter": string; "quantity": number; "source_type": string; "source_id"?: string; "idempotency_key": string; "provider_cost": number; "metadata": string; "occurred_at": string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/usage-meters": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "key": "contacts" | "emails" | "sms_segments" | "ai_generations" | "custom_domains"; "quantity": number; "included_quantity"?: number; "period_start": string; "period_end": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/usage-meters/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "key": "contacts" | "emails" | "sms_segments" | "ai_generations" | "custom_domains"; "quantity": number; "included_quantity"?: number; "period_start": string; "period_end": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/webhook-endpoints": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "name": string; "provider": "twilio" | "stripe" | "shopify" | "woocommerce" | "mail" | "generic"; "direction": "inbound" | "outbound"; "url"?: string; "events": string; "status": "active" | "paused" | "failing"; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/webhook-endpoints/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "name": string; "provider": "twilio" | "stripe" | "shopify" | "woocommerce" | "mail" | "generic"; "direction": "inbound" | "outbound"; "url"?: string; "events": string; "status": "active" | "paused" | "failing"; "team_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/webhook-events": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": Array<{ "id": number; "uuid": string; "provider": string; "provider_event_id": string; "type": string; "status": "received" | "processing" | "processed" | "failed" | "dead_lettered"; "signature_verified": boolean; "attempts": number; "error"?: string; "processed_at"?: string; "team_id"?: number; "webhook_endpoint_id"?: number; "created_at"?: string; "updated_at"?: string }> } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/webhook-events/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": { "data": { "id": number; "uuid": string; "provider": string; "provider_event_id": string; "type": string; "status": "received" | "processing" | "processed" | "failed" | "dead_lettered"; "signature_verified": boolean; "attempts": number; "error"?: string; "processed_at"?: string; "team_id"?: number; "webhook_endpoint_id"?: number; "created_at"?: string; "updated_at"?: string } } } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/workspace": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/workspace/analytics": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/workspace/settings": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/api/v1/workspace/setup": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/workspaces": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "403": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/v1/workspaces/active": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/webhooks/stripe": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/webhooks/twilio/inbound": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/webhooks/twilio/status": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/api/webhooks/{provider}/{endpoint}": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "provider": string; "endpoint": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/auth/abilities": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/auth/magic-link": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: { content: { "application/json": { "email": string } } }
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/auth/magic-link/consume": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: { content: { "application/json": { "token": string } } }
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/auth/oauth/clients": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/auth/oauth/clients/{id}": {
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/auth/oauth/clients/{id}/disable": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/auth/oauth/clients/{id}/rotate-secret": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/auth/oauth/connections": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/auth/oauth/connections/{id}/disconnect": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/auth/passkeys": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/auth/passkeys/authentication": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/auth/passkeys/authentication/options": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/auth/passkeys/confirmation/options": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/auth/passkeys/registration": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/auth/passkeys/registration/options": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/auth/passkeys/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/auth/refresh": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/auth/token": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/auth/tokens": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/auth/tokens/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/cms/authors": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/cms/authors/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/cms/categories": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/cms/categories/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/cms/comments": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/cms/comments/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/cms/dashboard": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/cms/files": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/cms/pages": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/cms/pages/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/cms/posts": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/cms/posts/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/cms/posts/{id}/views": {
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/cms/tags": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/cms/tags/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/confirm-password": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: { content: { "application/json": { "password": string } } }
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/confirm/{token}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "token": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "token": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/activity": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/buddy": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/cms/authors": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/cms/categories": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/cms/comments": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/cms/pages": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/cms/posts": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/cms/tags": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/commerce/coupons": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/commerce/customers": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/commerce/delivery": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/commerce/discounts": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/commerce/gift-cards": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/commerce/orders": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/commerce/payments": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/commerce/products": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/commerce/reviews": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/commerce/taxes": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/commerce/upsells": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/health": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/home": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/services": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/settings": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/dashboard/stats": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/delivery/pings": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/delivery/routes/{id}/start": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/delivery/stops/{id}/complete": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/delivery/stops/{id}/fail": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/delivery/stops/{id}/start": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/deployments/": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/deployments/avg-time": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/deployments/count": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/deployments/preview": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/deployments/recent": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/deployments/script": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/deployments/terminal": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/disable-two-factor": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: { content: { "application/json": { "password": string } } }
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/email/change/{token}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "token": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/email/verification-notification": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/enable-two-factor": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: { content: { "application/json": { "code": string } } }
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/forms/{form}/submit": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "form": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/generate-authentication-options": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/generate-registration-options": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/generate-two-factor-secret": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/infrastructure/cloud": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/infrastructure/dns": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/infrastructure/environment": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/infrastructure/insights": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/infrastructure/logs": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/infrastructure/mailboxes": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/infrastructure/permissions": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/infrastructure/servers": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/install": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/jobs/": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/jobs/stats": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/jobs/{id}/retry": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/library/components": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/library/components/downloads": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/library/dependencies": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/library/downloads": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/library/functions": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/library/functions/downloads": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/library/packages": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/library/releases": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/library/releases/avg-time": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/library/releases/count": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/locale/{locale}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "locale": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/login": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: { content: { "application/json": { "email": string; "password": string } } }
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/logout": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/logout-all": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/me": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/me/data-export": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/me/email": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/me/password": {
    get?: never
    put: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: { content: { "application/json": { "current_password": string; "password": string } } }
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/me/sessions": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/me/sessions/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/me/social-accounts": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/me/social-accounts/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/me/teams": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/models/": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/models/subscriber-count": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/models/user-count": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/oauth/authorize": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/oauth/introspect": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/oauth/revoke": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/oauth/token": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/password/forgot": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: { content: { "application/json": { "email": string } } }
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/password/reset": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: { content: { "application/json": { "email": string; "token": string; "password": string } } }
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/password/verify-token": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/payments/cancel-subscription/{id}": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/payments/checkout/{id}": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/payments/create-invoice-subscription/{id}": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/payments/create-payment-intent/{id}": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/payments/create-setup-intent/{id}": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/payments/create-subscription/{id}": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/payments/default-payment-method/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/payments/delete-payment-method/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/payments/fetch-active-subscription/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/payments/fetch-customer/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/payments/fetch-product/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/payments/fetch-transaction-history/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/payments/fetch-user-subscriptions/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/payments/payment-method/{id}": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/payments/payment-methods/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/payments/set-default-payment-method/{id}": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/payments/store-transaction/{id}": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/payments/update-customer/{id}": {
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    trace?: never
  }
  "/payments/update-default-payment-method/{id}": {
    get?: never
    put: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/payments/update-subscription/{id}": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/payments/user-default-payment-method/{id}": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/preferences/{token}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "token": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "token": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/queue/batches": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/queue/batches/{id}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/queue/batches/{id}/cancel": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/queue/dlq": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/queue/dlq/{id}/retry": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/queue/failed": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/queue/failed/{id}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/queue/metrics": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/queue/pause": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/queue/quarantine": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/queue/quarantine/{jobName}": {
    get?: never
    put?: never
    post?: never
    delete: {
    parameters: {
      query?: never
      header?: never
      path: { "jobName": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/queue/resume": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/queue/retry-failed": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/queue/stats": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/queue/workers": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/queues/": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/realtime/stats": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/realtime/websockets": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/referrals": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/referrals/code": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/register": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: { content: { "application/json": { "email": string; "password": string; "name": string } } }
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/releases/": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/releases/stats": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/robots.txt": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/sitemap.xml": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/test-error": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/two-factor": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/two-factor/recovery-codes": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: { content: { "application/json": { "code": string } } }
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/unsubscribe/{token}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "token": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path: { "token": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/verify-authentication": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/verify-email/{id}/{token}": {
    get: {
    parameters: {
      query?: never
      header?: never
      path: { "id": string; "token": string }
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/verify-registration": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/verify-two-factor-login": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: { content: { "application/json": { "challenge_token": string; "code": string } } }
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/voide/browse": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/voide/cancel": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/voide/commit": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/voide/github/connect": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/voide/github/disconnect": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/voide/process": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: { content: { "application/json": { "command": string } } }
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/voide/process/stream": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/voide/push": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/voide/repo": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/voide/repo/validate": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/voide/settings": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/voide/state": {
    get: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/voide/title": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "401": { content: never }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/webhooks/email/mailgun": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/webhooks/email/postmark": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/webhooks/email/sendgrid": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/webhooks/email/ses": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  "/webhooks/payments": {
    get?: never
    put?: never
    post: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      "200": { content: { "application/json": Record<string, unknown> } }
      "422": { content: never }
      "500": { content: never }
    }
  }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
}

export interface components {
  schemas: {
    "AdInventory": { "id": number; "uuid": string; "name": string; "format": "newsletter" | "web" | "podcast" | "recommendation"; "position": string; "rate": number; "currency": string; "capacity": number; "status": "active" | "paused" | "sold_out" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AdPlacement": { "id": number; "uuid": string; "slot_key": string; "rate": number; "impressions": number; "clicks": number; "status": "reserved" | "approved" | "delivered" | "cancelled"; "team_id"?: number; "advertiser_offer_id"?: number; "campaign_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AdvertiserOffer": { "id": number; "uuid": string; "name": string; "creative": string; "budget": number; "currency": string; "starts_at"?: string; "ends_at"?: string; "status": "draft" | "offered" | "accepted" | "active" | "completed" | "cancelled"; "team_id"?: number; "sponsor_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AiGeneration": { "id": number; "uuid": string; "purpose": "writing" | "segmentation" | "summary" | "optimization" | "recommendation"; "idempotency_key": string; "model": string; "prompt_hash": string; "provenance": string; "output": string; "input_tokens": number; "output_tokens": number; "cost": number; "status": "generating" | "draft" | "approved" | "rejected" | "published" | "failed"; "failure_reason"?: string; "approved_by"?: number; "approved_at"?: string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AppKey": { "id": number; "uuid": string; "kind": "send" | "read"; "hint": string; "created_by"?: number; "last_used_at"?: string; "revoked_at"?: string; "team_id"?: number; "connected_app_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AppSend": { "id": number; "uuid": string; "idempotency_key"?: string; "from_address": string; "authenticated": "domain" | "fallback"; "status": "sent" | "failed" | "sending"; "recipients": string; "suppressed": string; "recipient_count"?: number; "subject": string; "team_id"?: number; "connected_app_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AttributionEvent": { "id": number; "uuid": string; "kind": "visit" | "signup" | "conversion" | "purchase" | "renewal" | "churn"; "source": string; "medium"?: string; "campaign_key"?: string; "revenue"?: number; "currency"?: string; "occurred_at": string; "team_id"?: number; "contact_id"?: number; "commerce_event_id"?: number; "campaign_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Audience": { "id": number; "uuid": string; "name": string; "description"?: string; "channel": "all" | "email" | "sms"; "member_count": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AudienceExport": { "id": number; "uuid": string; "status": "pending" | "processing" | "completed" | "expired" | "failed"; "filters": string; "row_count": number; "completed_at"?: string; "team_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AudienceImport": { "id": number; "uuid": string; "filename": string; "status": "pending" | "validating" | "processing" | "completed" | "failed"; "mapping": string; "total_rows": number; "imported_rows": number; "rejected_rows": number; "completed_at"?: string; "team_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AudienceMembership": { "id": number; "uuid": string; "status": "active" | "pending" | "unsubscribed"; "joined_at": string; "left_at"?: string; "team_id"?: number; "audience_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AudienceTag": { "id": number; "uuid": string; "name": string; "color": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AuditEvent": { "id": number; "uuid": string; "action": string; "subject_type"?: string; "subject_id"?: string; "metadata": string; "ip_address"?: string; "occurred_at": string; "team_id"?: number; "user_id"?: number }
    "Automation": { "id": number; "uuid": string; "name": string; "status": "draft" | "active" | "paused" | "archived"; "version": number; "trigger": string; "graph": string; "published_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AutomationApproval": { "id": number; "uuid": string; "action": string; "payload": string; "status": "pending" | "approved" | "rejected" | "expired" | "cancelled"; "requested_by": number; "decided_by"?: number; "reason"?: string; "expires_at"?: string; "decided_at"?: string; "team_id"?: number; "automation_id"?: number; "automation_run_id"?: number; "automation_step_run_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AutomationDeadLetter": { "id": number; "uuid": string; "node_id": string; "payload": string; "error_class": string; "error_message": string; "attempts": number; "status": "open" | "replaying" | "recovered" | "discarded"; "recovered_by"?: number; "recovered_at"?: string; "team_id"?: number; "automation_id"?: number; "automation_run_id"?: number; "automation_step_run_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AutomationStepRun": { "id": number; "uuid": string; "node_id": string; "type": string; "status": "queued" | "running" | "waiting" | "completed" | "failed" | "dead_lettered" | "cancelled"; "attempt": number; "idempotency_key": string; "input"?: string; "output"?: string; "error"?: string; "available_at"?: string; "started_at"?: string; "completed_at"?: string; "team_id"?: number; "automation_run_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AutomationVersion": { "id": number; "uuid": string; "version": number; "graph": string; "checksum": string; "published_by": number; "published_at": string; "team_id"?: number; "automation_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Campaign": { "id": number; "uuid": string; "name": string; "description"?: string; "type": "email" | "sms" | "push" | "social" | "multi-channel"; "status": "draft" | "scheduled" | "sending" | "sent" | "paused" | "cancelled" | "failed" | "active" | "completed" | "archived"; "status_reason"?: string; "snapshot_at"?: string; "resume_at"?: string; "subject"?: string; "template"?: string; "text"?: string; "content"?: string; "channel_settings"?: string; "segment_definition"?: string; "from_name"?: string; "from_address"?: string; "reply_to"?: string; "timezone": string; "recurrence"?: string; "experiment_metric"?: "open_rate" | "click_rate" | "conversion_rate"; "email_list_id"?: number; "scheduled_at"?: string; "sent_at"?: string; "audience_size"?: number; "sent_count"?: number; "open_rate"?: number; "click_rate"?: number; "conversion_rate"?: number; "budget"?: number; "spent"?: number; "currency": string; "start_date"?: string; "end_date"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CampaignExperiment": { "id": number; "uuid": string; "kind": "subject" | "sender" | "content" | "send_time"; "allocation": string; "winning_metric": "open_rate" | "click_rate" | "conversion_rate" | "revenue"; "status": "draft" | "running" | "evaluating" | "completed" | "cancelled"; "winner_variant_id"?: number; "evaluate_at"?: string; "completed_at"?: string; "team_id"?: number; "campaign_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CampaignRecipient": { "id": number; "uuid": string; "channel": "email" | "sms"; "status": "queued" | "sent" | "delivered" | "failed" | "suppressed" | "cancelled"; "snapshot": string; "scheduled_at"?: string; "team_id"?: number; "campaign_id"?: number; "contact_id"?: number; "campaign_variant_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CommerceCart": { "id": number; "uuid": string; "external_id": string; "status": string; "amount"?: number; "currency"?: string; "item_count"?: number; "last_activity_at": string; "abandoned_at"?: string; "closed_at"?: string; "team_id"?: number; "commerce_connection_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CommerceConnection": { "id": number; "uuid": string; "provider": "stacks" | "shopify" | "woocommerce" | "stripe" | "csv" | "api"; "name": string; "external_account_id"?: string; "status": "pending" | "active" | "error" | "disabled"; "last_synced_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CommerceEvent": { "id": number; "uuid": string; "external_id": string; "type": "product_viewed" | "cart_updated" | "checkout_started" | "order_created" | "order_paid" | "order_fulfilled" | "order_refunded" | "subscription_changed"; "amount"?: number; "currency"?: string; "payload": string; "occurred_at": string; "team_id"?: number; "commerce_connection_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Commission": { "id": number; "uuid": string; "kind": "referral" | "recommendation" | "sponsorship" | "affiliate"; "gross_amount": number; "fee_basis_points": number; "fee_amount": number; "net_amount": number; "currency": string; "status": "pending" | "approved" | "payable" | "paid" | "reversed"; "payable_at"?: string; "paid_at"?: string; "team_id"?: number; "earning_id"?: number; "referral_id"?: number; "recommendation_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ConnectedApp": { "id": number; "uuid": string; "name": string; "name_key": string; "sending_paused_at"?: string; "sending_paused_reason"?: string; "sending_resumed_at"?: string; "from_address"?: string; "created_by"?: number; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Contact": { "id": number; "uuid": string; "email"?: string; "phone"?: string; "first_name"?: string; "last_name"?: string; "status": "active" | "pending" | "unsubscribed" | "suppressed" | "archived"; "source": string; "properties"?: string; "last_engaged_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ContactFieldValue": { "id": number; "uuid": string; "value"?: string; "team_id"?: number; "contact_id"?: number; "custom_field_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ContactIdentity": { "id": number; "uuid": string; "channel": "email" | "sms" | "push" | "external"; "value": string; "verified_at"?: string; "is_primary": boolean; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ContactMerge": { "id": number; "uuid": string; "source_contact_uuid": string; "snapshot": string; "merged_by_user_id": number; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ContactTag": { "id": number; "uuid": string; "source": string; "applied_by"?: number; "team_id"?: number; "contact_id"?: number; "audience_tag_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CustomField": { "id": number; "uuid": string; "name": string; "key": string; "type": "text" | "number" | "boolean" | "date" | "select" | "json"; "options"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "DataRequest": { "id": number; "uuid": string; "type": "access" | "export" | "erasure" | "restriction" | "correction"; "status": "pending" | "verifying" | "processing" | "completed" | "rejected"; "jurisdiction"?: string; "requested_at": string; "completed_at"?: string; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "DataRetentionPolicy": { "id": number; "uuid": string; "kind": "contacts" | "events" | "deliveries" | "analytics" | "audit" | "integrations"; "retention_days": number; "legal_hold": boolean; "jurisdiction"?: string; "status": "active" | "paused"; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "DeliveryAttempt": { "id": number; "uuid": string; "channel": "email" | "sms"; "provider": string; "provider_message_id"?: string; "idempotency_key": string; "attempt": number; "status": "pending" | "sending" | "deferred" | "sent" | "failed" | "dead_lettered"; "retry_class"?: "transient" | "rate_limited" | "permanent" | "suppressed"; "error_code"?: string; "error_message"?: string; "retry_at"?: string; "attempted_at": string; "team_id"?: number; "campaign_recipient_id"?: number; "campaign_send_id"?: number; "created_at"?: string; "updated_at"?: string }
    "DeliveryEvent": { "id": number; "uuid": string; "channel": "email" | "sms" | "push"; "type": "queued" | "sent" | "delivered" | "opened" | "clicked" | "failed" | "bounced" | "complained" | "unsubscribed"; "provider": string; "provider_event_id": string; "delivery_key": string; "payload": string; "occurred_at": string; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Earning": { "id": number; "uuid": string; "source_type": "paid_publication" | "sponsorship" | "recommendation" | "digital_product" | "referral"; "source_id": string; "gross_amount": number; "fee_amount": number; "net_amount": number; "currency": string; "occurred_at": string; "team_id"?: number; "ad_placement_id"?: number; "created_at"?: string; "updated_at"?: string }
    "EmailMessage": { "id": number; "uuid": string; "subject": string; "preheader"?: string; "from_name": string; "from_address": string; "reply_to"?: string; "document": string; "html"?: string; "text"?: string; "revision": number; "team_id"?: number; "campaign_id"?: number; "message_template_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Entitlement": { "id": number; "uuid": string; "key": string; "value": string; "source": "plan" | "override" | "promotion"; "expires_at"?: string; "team_id"?: number; "subscription_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Episode": { "id": number; "uuid": string; "title": string; "slug": string; "summary"?: string; "audio_url": string; "duration_seconds"?: number; "published_at"?: string; "status": "draft" | "scheduled" | "published" | "archived"; "team_id"?: number; "podcast_id"?: number; "created_at"?: string; "updated_at"?: string }
    "FormDefinition": { "id": number; "uuid": string; "name": string; "slug": string; "kind": "inline" | "popup" | "landing_page" | "gated_resource"; "schema_document": string; "double_opt_in": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "site_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string }
    "FormSubmission": { "id": number; "uuid": string; "payload": string; "dedupe_key": string; "source_url"?: string; "status": "accepted" | "confirmed" | "rejected" | "spam"; "team_id"?: number; "form_definition_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "GatedResource": { "id": number; "uuid": string; "name": string; "slug": string; "access": "subscriber" | "paid" | "product" | "segment"; "segment_id"?: number; "content": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "publication_id"?: number; "product_id"?: number; "created_at"?: string; "updated_at"?: string }
    "HqConnectCode": { "id": number; "uuid": string; "app": string; "status": string; "failed_attempts": number; "expires_at": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "IntegrationCredential": { "id": number; "uuid": string; "provider": "twilio" | "stripe" | "shopify" | "woocommerce" | "mail" | "bedrock" | "yelp" | "google_business" | "generic"; "name": string; "last_four"?: string; "rotated_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "LandingPage": { "id": number; "uuid": string; "name": string; "slug": string; "status": "draft" | "scheduled" | "published" | "archived"; "document": string; "seo": string; "published_at"?: string; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "LinkPage": { "id": number; "uuid": string; "title": string; "slug": string; "bio"?: string; "links": string; "theme": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "MessageBlock": { "id": number; "uuid": string; "type": "heading" | "text" | "image" | "button" | "divider" | "product" | "columns" | "footer"; "content": string; "styles"?: string; "position": number; "reusable": boolean; "team_id"?: number; "message_template_id"?: number; "created_at"?: string; "updated_at"?: string }
    "MessageTemplate": { "id": number; "uuid": string; "name": string; "channel": "email" | "sms" | "landing_page"; "subject"?: string; "document": string; "plain_text"?: string; "revision": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "MonitoredProfile": { "id": number; "uuid": string; "platform": "google_business" | "yelp" | "facebook" | "instagram" | "x" | "tiktok" | "linkedin" | "youtube" | "trustpilot" | "reddit"; "kind": "business_listing" | "social_handle"; "display_name": string; "handle"?: string; "external_id": string; "location_label"?: string; "profile_url"?: string; "status": "active" | "paused" | "unconfigured" | "error"; "poll_interval_minutes": number; "next_poll_at"?: string; "last_polled_at"?: string; "last_mention_at"?: string; "cursor"?: string; "consecutive_failures": number; "last_error"?: string; "team_id"?: number; "integration_credential_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Payout": { "id": number; "uuid": string; "provider_id"?: string; "amount": number; "currency": string; "status": "pending" | "processing" | "paid" | "failed" | "cancelled"; "scheduled_at"?: string; "paid_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Podcast": { "id": number; "uuid": string; "title": string; "slug": string; "description"?: string; "author": string; "explicit": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Publication": { "id": number; "uuid": string; "name": string; "slug": string; "description"?: string; "status": "draft" | "active" | "paused" | "archived"; "access": "free" | "paid" | "mixed"; "settings"?: string; "team_id"?: number; "site_id"?: number; "created_at"?: string; "updated_at"?: string }
    "PublicationMember": { "id": number; "uuid": string; "status": "pending" | "active" | "cancelled" | "past_due"; "tier": string; "started_at"?: string; "ended_at"?: string; "team_id"?: number; "publication_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Recommendation": { "id": number; "uuid": string; "partner_publication_id": number; "direction": "outbound" | "inbound" | "exchange"; "status": "pending" | "active" | "paused" | "declined" | "ended"; "reward_amount": number; "currency": string; "terms": string; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Referral": { "id": number; "uuid": string; "code": string; "status": "clicked" | "pending" | "qualified" | "rewarded" | "rejected"; "reward"?: string; "qualified_at"?: string; "team_id"?: number; "publication_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ReputationAlert": { "id": number; "uuid": string; "fingerprint": string; "metric": "negative_mention_count" | "mention_volume" | "average_rating" | "average_sentiment" | "unanswered_negative_count"; "severity": "info" | "warning" | "critical"; "observed_value": number; "threshold_value": number; "sample_size": number; "window_start": string; "window_end": string; "status": "open" | "acknowledged" | "resolved"; "context": string; "notified_channels": string; "acknowledged_by"?: number; "acknowledged_at"?: string; "resolved_at"?: string; "team_id"?: number; "reputation_alert_rule_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ReputationAlertRule": { "id": number; "uuid": string; "name": string; "metric": "negative_mention_count" | "mention_volume" | "average_rating" | "average_sentiment" | "unanswered_negative_count"; "comparator": "gte" | "lte"; "threshold": number; "window_minutes": number; "minimum_sample_size": number; "platforms": string; "severity": "info" | "warning" | "critical"; "channels": string; "cooldown_minutes": number; "status": "active" | "paused"; "next_evaluation_at"?: string; "last_evaluated_at"?: string; "last_triggered_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ReputationMention": { "id": number; "uuid": string; "platform": "google_business" | "yelp" | "facebook" | "instagram" | "x" | "tiktok" | "linkedin" | "youtube" | "trustpilot" | "reddit"; "kind": "review" | "comment" | "mention" | "question"; "external_id": string; "author_name"?: string; "author_handle"?: string; "body": string; "rating"?: number; "sentiment": "positive" | "neutral" | "negative" | "unknown"; "sentiment_score": number; "language"?: string; "url"?: string; "status": "new" | "triaged" | "responded" | "ignored"; "responded_at"?: string; "responded_by"?: number; "raw": string; "posted_at": string; "fetched_at": string; "team_id"?: number; "monitored_profile_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Segment": { "id": number; "uuid": string; "name": string; "description"?: string; "match_type": "all" | "any"; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "SegmentRule": { "id": number; "uuid": string; "field": string; "operator": "equals" | "not_equals" | "contains" | "greater_than" | "less_than" | "before" | "after" | "exists" | "not_exists" | "in"; "value"?: string; "position": number; "team_id"?: number; "segment_id"?: number; "created_at"?: string; "updated_at"?: string }
    "SegmentSnapshot": { "id": number; "uuid": string; "rule_checksum": string; "contact_ids": string; "contact_count": number; "source": "campaign" | "automation" | "export" | "preview"; "created_by": number; "team_id"?: number; "segment_id"?: number; "created_at"?: string; "updated_at"?: string }
    "SenderDomainKey": { "id": number; "uuid": string; "selector": string; "public_key": string; "dkim_verified_at"?: string; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string }
    "SenderIdentity": { "id": number; "uuid": string; "channel": "email" | "sms"; "name": string; "address": string; "reply_to"?: string; "status": "pending" | "verified" | "disabled" | "failed"; "verification"?: string; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string }
    "SmsMessage": { "id": number; "uuid": string; "body": string; "encoding": "gsm7" | "ucs2"; "segment_count": number; "stop_language_included": boolean; "quiet_hours_timezone": string; "revision": number; "team_id"?: number; "campaign_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Sponsor": { "id": number; "uuid": string; "name": string; "contact_email": string; "website"?: string; "status": "prospect" | "active" | "paused" | "blocked"; "notes"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Subscription": { "id": number; "uuid": string; "type": string; "plan": string; "provider_id": string; "provider_status": string; "unit_price": number; "provider_type": string; "provider_price_id"?: string; "provider_customer_id"?: string; "quantity": number; "cancel_at_period_end": boolean; "trial_ends_at"?: string; "ends_at"?: string; "last_used_at"?: string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Team": { "id": number; "uuid": string; "name"?: string; "description"?: string; "mailing_address"?: string; "member_count"?: number; "status"?: string; "created_at"?: string; "updated_at"?: string }
    "UsageEvent": { "id": number; "uuid": string; "meter": string; "quantity": number; "source_type": string; "source_id"?: string; "idempotency_key": string; "provider_cost": number; "metadata": string; "occurred_at": string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string }
    "UsageMeter": { "id": number; "uuid": string; "key": "contacts" | "emails" | "sms_segments" | "ai_generations" | "custom_domains"; "quantity": number; "included_quantity"?: number; "period_start": string; "period_end": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "WebhookEndpoint": { "id": number; "uuid": string; "name": string; "provider": "twilio" | "stripe" | "shopify" | "woocommerce" | "mail" | "generic"; "direction": "inbound" | "outbound"; "url"?: string; "events": string; "status": "active" | "paused" | "failing"; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "WebhookEvent": { "id": number; "uuid": string; "provider": string; "provider_event_id": string; "type": string; "status": "received" | "processing" | "processed" | "failed" | "dead_lettered"; "signature_verified": boolean; "attempts": number; "error"?: string; "processed_at"?: string; "team_id"?: number; "webhook_endpoint_id"?: number; "created_at"?: string; "updated_at"?: string }
  }
  requestSchemas: {
    "AdInventory": { "id": number; "uuid": string; "name": string; "format": "newsletter" | "web" | "podcast" | "recommendation"; "position": string; "rate": number; "currency": string; "capacity": number; "status": "active" | "paused" | "sold_out" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AdPlacement": { "id": number; "uuid": string; "slot_key": string; "rate": number; "impressions": number; "clicks": number; "status": "reserved" | "approved" | "delivered" | "cancelled"; "team_id"?: number; "advertiser_offer_id"?: number; "campaign_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AdvertiserOffer": { "id": number; "uuid": string; "name": string; "creative": string; "budget": number; "currency": string; "starts_at"?: string; "ends_at"?: string; "status": "draft" | "offered" | "accepted" | "active" | "completed" | "cancelled"; "team_id"?: number; "sponsor_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AiGeneration": { "id": number; "uuid": string; "purpose": "writing" | "segmentation" | "summary" | "optimization" | "recommendation"; "idempotency_key": string; "model": string; "prompt_hash": string; "provenance": string; "output": string; "input_tokens": number; "output_tokens": number; "cost": number; "status": "generating" | "draft" | "approved" | "rejected" | "published" | "failed"; "failure_reason"?: string; "approved_by"?: number; "approved_at"?: string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AppKey": { "id": number; "uuid": string; "kind": "send" | "read"; "hint": string; "created_by"?: number; "last_used_at"?: string; "revoked_at"?: string; "team_id"?: number; "connected_app_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AppSend": { "id": number; "uuid": string; "idempotency_key"?: string; "from_address": string; "authenticated": "domain" | "fallback"; "status": "sent" | "failed" | "sending"; "recipients": string; "suppressed": string; "recipient_count"?: number; "subject": string; "team_id"?: number; "connected_app_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AttributionEvent": { "id": number; "uuid": string; "kind": "visit" | "signup" | "conversion" | "purchase" | "renewal" | "churn"; "source": string; "medium"?: string; "campaign_key"?: string; "revenue"?: number; "currency"?: string; "occurred_at": string; "team_id"?: number; "contact_id"?: number; "commerce_event_id"?: number; "campaign_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Audience": { "id": number; "uuid": string; "name": string; "description"?: string; "channel": "all" | "email" | "sms"; "member_count": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AudienceExport": { "id": number; "uuid": string; "status": "pending" | "processing" | "completed" | "expired" | "failed"; "filters": string; "row_count": number; "completed_at"?: string; "team_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AudienceImport": { "id": number; "uuid": string; "filename": string; "status": "pending" | "validating" | "processing" | "completed" | "failed"; "mapping": string; "total_rows": number; "imported_rows": number; "rejected_rows": number; "completed_at"?: string; "team_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AudienceMembership": { "id": number; "uuid": string; "status": "active" | "pending" | "unsubscribed"; "joined_at": string; "left_at"?: string; "team_id"?: number; "audience_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AudienceTag": { "id": number; "uuid": string; "name": string; "color": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AuditEvent": { "id": number; "uuid": string; "action": string; "subject_type"?: string; "subject_id"?: string; "metadata": string; "ip_address"?: string; "occurred_at": string; "team_id"?: number; "user_id"?: number }
    "Automation": { "id": number; "uuid": string; "name": string; "status": "draft" | "active" | "paused" | "archived"; "version": number; "trigger": string; "graph": string; "published_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AutomationApproval": { "id": number; "uuid": string; "action": string; "payload": string; "status": "pending" | "approved" | "rejected" | "expired" | "cancelled"; "requested_by": number; "decided_by"?: number; "reason"?: string; "expires_at"?: string; "decided_at"?: string; "team_id"?: number; "automation_id"?: number; "automation_run_id"?: number; "automation_step_run_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AutomationDeadLetter": { "id": number; "uuid": string; "node_id": string; "payload": string; "error_class": string; "error_message": string; "attempts": number; "status": "open" | "replaying" | "recovered" | "discarded"; "recovered_by"?: number; "recovered_at"?: string; "team_id"?: number; "automation_id"?: number; "automation_run_id"?: number; "automation_step_run_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AutomationStepRun": { "id": number; "uuid": string; "node_id": string; "type": string; "status": "queued" | "running" | "waiting" | "completed" | "failed" | "dead_lettered" | "cancelled"; "attempt": number; "idempotency_key": string; "input"?: string; "output"?: string; "error"?: string; "available_at"?: string; "started_at"?: string; "completed_at"?: string; "team_id"?: number; "automation_run_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AutomationVersion": { "id": number; "uuid": string; "version": number; "graph": string; "checksum": string; "published_by": number; "published_at": string; "team_id"?: number; "automation_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Campaign": { "id": number; "uuid": string; "name": string; "description"?: string; "type": "email" | "sms" | "push" | "social" | "multi-channel"; "status": "draft" | "scheduled" | "sending" | "sent" | "paused" | "cancelled" | "failed" | "active" | "completed" | "archived"; "status_reason"?: string; "snapshot_at"?: string; "resume_at"?: string; "subject"?: string; "template"?: string; "text"?: string; "content"?: string; "channel_settings"?: string; "segment_definition"?: string; "from_name"?: string; "from_address"?: string; "reply_to"?: string; "timezone": string; "recurrence"?: string; "experiment_metric"?: "open_rate" | "click_rate" | "conversion_rate"; "email_list_id"?: number; "scheduled_at"?: string; "sent_at"?: string; "audience_size"?: number; "sent_count"?: number; "open_rate"?: number; "click_rate"?: number; "conversion_rate"?: number; "budget"?: number; "spent"?: number; "currency": string; "start_date"?: string; "end_date"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CampaignExperiment": { "id": number; "uuid": string; "kind": "subject" | "sender" | "content" | "send_time"; "allocation": string; "winning_metric": "open_rate" | "click_rate" | "conversion_rate" | "revenue"; "status": "draft" | "running" | "evaluating" | "completed" | "cancelled"; "winner_variant_id"?: number; "evaluate_at"?: string; "completed_at"?: string; "team_id"?: number; "campaign_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CampaignRecipient": { "id": number; "uuid": string; "channel": "email" | "sms"; "status": "queued" | "sent" | "delivered" | "failed" | "suppressed" | "cancelled"; "snapshot": string; "scheduled_at"?: string; "team_id"?: number; "campaign_id"?: number; "contact_id"?: number; "campaign_variant_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CommerceCart": { "id": number; "uuid": string; "external_id": string; "status": string; "amount"?: number; "currency"?: string; "item_count"?: number; "last_activity_at": string; "abandoned_at"?: string; "closed_at"?: string; "team_id"?: number; "commerce_connection_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CommerceConnection": { "id": number; "uuid": string; "provider": "stacks" | "shopify" | "woocommerce" | "stripe" | "csv" | "api"; "name": string; "external_account_id"?: string; "status": "pending" | "active" | "error" | "disabled"; "last_synced_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CommerceEvent": { "id": number; "uuid": string; "external_id": string; "type": "product_viewed" | "cart_updated" | "checkout_started" | "order_created" | "order_paid" | "order_fulfilled" | "order_refunded" | "subscription_changed"; "amount"?: number; "currency"?: string; "payload": string; "occurred_at": string; "team_id"?: number; "commerce_connection_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Commission": { "id": number; "uuid": string; "kind": "referral" | "recommendation" | "sponsorship" | "affiliate"; "gross_amount": number; "fee_basis_points": number; "fee_amount": number; "net_amount": number; "currency": string; "status": "pending" | "approved" | "payable" | "paid" | "reversed"; "payable_at"?: string; "paid_at"?: string; "team_id"?: number; "earning_id"?: number; "referral_id"?: number; "recommendation_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ConnectedApp": { "id": number; "uuid": string; "name": string; "name_key": string; "sending_paused_at"?: string; "sending_paused_reason"?: string; "sending_resumed_at"?: string; "from_address"?: string; "created_by"?: number; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Contact": { "id": number; "uuid": string; "email"?: string; "phone"?: string; "first_name"?: string; "last_name"?: string; "status": "active" | "pending" | "unsubscribed" | "suppressed" | "archived"; "source": string; "properties"?: string; "last_engaged_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ContactFieldValue": { "id": number; "uuid": string; "value"?: string; "team_id"?: number; "contact_id"?: number; "custom_field_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ContactIdentity": { "id": number; "uuid": string; "channel": "email" | "sms" | "push" | "external"; "value": string; "verified_at"?: string; "is_primary": boolean; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ContactMerge": { "id": number; "uuid": string; "source_contact_uuid": string; "snapshot": string; "merged_by_user_id": number; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ContactTag": { "id": number; "uuid": string; "source": string; "applied_by"?: number; "team_id"?: number; "contact_id"?: number; "audience_tag_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CustomField": { "id": number; "uuid": string; "name": string; "key": string; "type": "text" | "number" | "boolean" | "date" | "select" | "json"; "options"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "DataRequest": { "id": number; "uuid": string; "type": "access" | "export" | "erasure" | "restriction" | "correction"; "status": "pending" | "verifying" | "processing" | "completed" | "rejected"; "jurisdiction"?: string; "requested_at": string; "completed_at"?: string; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "DataRetentionPolicy": { "id": number; "uuid": string; "kind": "contacts" | "events" | "deliveries" | "analytics" | "audit" | "integrations"; "retention_days": number; "legal_hold": boolean; "jurisdiction"?: string; "status": "active" | "paused"; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "DeliveryAttempt": { "id": number; "uuid": string; "channel": "email" | "sms"; "provider": string; "provider_message_id"?: string; "idempotency_key": string; "attempt": number; "status": "pending" | "sending" | "deferred" | "sent" | "failed" | "dead_lettered"; "retry_class"?: "transient" | "rate_limited" | "permanent" | "suppressed"; "error_code"?: string; "error_message"?: string; "retry_at"?: string; "attempted_at": string; "team_id"?: number; "campaign_recipient_id"?: number; "campaign_send_id"?: number; "created_at"?: string; "updated_at"?: string }
    "DeliveryEvent": { "id": number; "uuid": string; "channel": "email" | "sms" | "push"; "type": "queued" | "sent" | "delivered" | "opened" | "clicked" | "failed" | "bounced" | "complained" | "unsubscribed"; "provider": string; "provider_event_id": string; "delivery_key": string; "payload": string; "occurred_at": string; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Earning": { "id": number; "uuid": string; "source_type": "paid_publication" | "sponsorship" | "recommendation" | "digital_product" | "referral"; "source_id": string; "gross_amount": number; "fee_amount": number; "net_amount": number; "currency": string; "occurred_at": string; "team_id"?: number; "ad_placement_id"?: number; "created_at"?: string; "updated_at"?: string }
    "EmailMessage": { "id": number; "uuid": string; "subject": string; "preheader"?: string; "from_name": string; "from_address": string; "reply_to"?: string; "document": string; "html"?: string; "text"?: string; "revision": number; "team_id"?: number; "campaign_id"?: number; "message_template_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Entitlement": { "id": number; "uuid": string; "key": string; "value": string; "source": "plan" | "override" | "promotion"; "expires_at"?: string; "team_id"?: number; "subscription_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Episode": { "id": number; "uuid": string; "title": string; "slug": string; "summary"?: string; "audio_url": string; "duration_seconds"?: number; "published_at"?: string; "status": "draft" | "scheduled" | "published" | "archived"; "team_id"?: number; "podcast_id"?: number; "created_at"?: string; "updated_at"?: string }
    "FormDefinition": { "id": number; "uuid": string; "name": string; "slug": string; "kind": "inline" | "popup" | "landing_page" | "gated_resource"; "schema_document": string; "double_opt_in": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "site_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string }
    "FormSubmission": { "id": number; "uuid": string; "payload": string; "dedupe_key": string; "source_url"?: string; "status": "accepted" | "confirmed" | "rejected" | "spam"; "team_id"?: number; "form_definition_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "GatedResource": { "id": number; "uuid": string; "name": string; "slug": string; "access": "subscriber" | "paid" | "product" | "segment"; "segment_id"?: number; "content": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "publication_id"?: number; "product_id"?: number; "created_at"?: string; "updated_at"?: string }
    "HqConnectCode": { "id": number; "uuid": string; "app": string; "status": string; "failed_attempts": number; "expires_at": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "IntegrationCredential": { "id": number; "uuid": string; "provider": "twilio" | "stripe" | "shopify" | "woocommerce" | "mail" | "bedrock" | "yelp" | "google_business" | "generic"; "name": string; "last_four"?: string; "rotated_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "LandingPage": { "id": number; "uuid": string; "name": string; "slug": string; "status": "draft" | "scheduled" | "published" | "archived"; "document": string; "seo": string; "published_at"?: string; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "LinkPage": { "id": number; "uuid": string; "title": string; "slug": string; "bio"?: string; "links": string; "theme": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "MessageBlock": { "id": number; "uuid": string; "type": "heading" | "text" | "image" | "button" | "divider" | "product" | "columns" | "footer"; "content": string; "styles"?: string; "position": number; "reusable": boolean; "team_id"?: number; "message_template_id"?: number; "created_at"?: string; "updated_at"?: string }
    "MessageTemplate": { "id": number; "uuid": string; "name": string; "channel": "email" | "sms" | "landing_page"; "subject"?: string; "document": string; "plain_text"?: string; "revision": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "MonitoredProfile": { "id": number; "uuid": string; "platform": "google_business" | "yelp" | "facebook" | "instagram" | "x" | "tiktok" | "linkedin" | "youtube" | "trustpilot" | "reddit"; "kind": "business_listing" | "social_handle"; "display_name": string; "handle"?: string; "external_id": string; "location_label"?: string; "profile_url"?: string; "status": "active" | "paused" | "unconfigured" | "error"; "poll_interval_minutes": number; "next_poll_at"?: string; "last_polled_at"?: string; "last_mention_at"?: string; "cursor"?: string; "consecutive_failures": number; "last_error"?: string; "team_id"?: number; "integration_credential_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Payout": { "id": number; "uuid": string; "provider_id"?: string; "amount": number; "currency": string; "status": "pending" | "processing" | "paid" | "failed" | "cancelled"; "scheduled_at"?: string; "paid_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Podcast": { "id": number; "uuid": string; "title": string; "slug": string; "description"?: string; "author": string; "explicit": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Publication": { "id": number; "uuid": string; "name": string; "slug": string; "description"?: string; "status": "draft" | "active" | "paused" | "archived"; "access": "free" | "paid" | "mixed"; "settings"?: string; "team_id"?: number; "site_id"?: number; "created_at"?: string; "updated_at"?: string }
    "PublicationMember": { "id": number; "uuid": string; "status": "pending" | "active" | "cancelled" | "past_due"; "tier": string; "started_at"?: string; "ended_at"?: string; "team_id"?: number; "publication_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Recommendation": { "id": number; "uuid": string; "partner_publication_id": number; "direction": "outbound" | "inbound" | "exchange"; "status": "pending" | "active" | "paused" | "declined" | "ended"; "reward_amount": number; "currency": string; "terms": string; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Referral": { "id": number; "uuid": string; "code": string; "status": "clicked" | "pending" | "qualified" | "rewarded" | "rejected"; "reward"?: string; "qualified_at"?: string; "team_id"?: number; "publication_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ReputationAlert": { "id": number; "uuid": string; "fingerprint": string; "metric": "negative_mention_count" | "mention_volume" | "average_rating" | "average_sentiment" | "unanswered_negative_count"; "severity": "info" | "warning" | "critical"; "observed_value": number; "threshold_value": number; "sample_size": number; "window_start": string; "window_end": string; "status": "open" | "acknowledged" | "resolved"; "context": string; "notified_channels": string; "acknowledged_by"?: number; "acknowledged_at"?: string; "resolved_at"?: string; "team_id"?: number; "reputation_alert_rule_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ReputationAlertRule": { "id": number; "uuid": string; "name": string; "metric": "negative_mention_count" | "mention_volume" | "average_rating" | "average_sentiment" | "unanswered_negative_count"; "comparator": "gte" | "lte"; "threshold": number; "window_minutes": number; "minimum_sample_size": number; "platforms": string; "severity": "info" | "warning" | "critical"; "channels": string; "cooldown_minutes": number; "status": "active" | "paused"; "next_evaluation_at"?: string; "last_evaluated_at"?: string; "last_triggered_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ReputationMention": { "id": number; "uuid": string; "platform": "google_business" | "yelp" | "facebook" | "instagram" | "x" | "tiktok" | "linkedin" | "youtube" | "trustpilot" | "reddit"; "kind": "review" | "comment" | "mention" | "question"; "external_id": string; "author_name"?: string; "author_handle"?: string; "body": string; "rating"?: number; "sentiment": "positive" | "neutral" | "negative" | "unknown"; "sentiment_score": number; "language"?: string; "url"?: string; "status": "new" | "triaged" | "responded" | "ignored"; "responded_at"?: string; "responded_by"?: number; "raw": string; "posted_at": string; "fetched_at": string; "team_id"?: number; "monitored_profile_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Segment": { "id": number; "uuid": string; "name": string; "description"?: string; "match_type": "all" | "any"; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "SegmentRule": { "id": number; "uuid": string; "field": string; "operator": "equals" | "not_equals" | "contains" | "greater_than" | "less_than" | "before" | "after" | "exists" | "not_exists" | "in"; "value"?: string; "position": number; "team_id"?: number; "segment_id"?: number; "created_at"?: string; "updated_at"?: string }
    "SegmentSnapshot": { "id": number; "uuid": string; "rule_checksum": string; "contact_ids": string; "contact_count": number; "source": "campaign" | "automation" | "export" | "preview"; "created_by": number; "team_id"?: number; "segment_id"?: number; "created_at"?: string; "updated_at"?: string }
    "SenderDomainKey": { "id": number; "uuid": string; "selector": string; "public_key": string; "dkim_verified_at"?: string; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string }
    "SenderIdentity": { "id": number; "uuid": string; "channel": "email" | "sms"; "name": string; "address": string; "reply_to"?: string; "status": "pending" | "verified" | "disabled" | "failed"; "verification"?: string; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string }
    "SmsMessage": { "id": number; "uuid": string; "body": string; "encoding": "gsm7" | "ucs2"; "segment_count": number; "stop_language_included": boolean; "quiet_hours_timezone": string; "revision": number; "team_id"?: number; "campaign_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Sponsor": { "id": number; "uuid": string; "name": string; "contact_email": string; "website"?: string; "status": "prospect" | "active" | "paused" | "blocked"; "notes"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Subscription": { "id": number; "uuid": string; "type": string; "plan": string; "provider_id": string; "provider_status": string; "unit_price": number; "provider_type": string; "provider_price_id"?: string; "provider_customer_id"?: string; "quantity": number; "cancel_at_period_end": boolean; "trial_ends_at"?: string; "ends_at"?: string; "last_used_at"?: string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Team": { "id": number; "uuid": string; "name"?: string; "description"?: string; "mailing_address"?: string; "member_count"?: number; "status"?: string; "created_at"?: string; "updated_at"?: string }
    "UsageEvent": { "id": number; "uuid": string; "meter": string; "quantity": number; "source_type": string; "source_id"?: string; "idempotency_key": string; "provider_cost": number; "metadata": string; "occurred_at": string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string }
    "UsageMeter": { "id": number; "uuid": string; "key": "contacts" | "emails" | "sms_segments" | "ai_generations" | "custom_domains"; "quantity": number; "included_quantity"?: number; "period_start": string; "period_end": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "WebhookEndpoint": { "id": number; "uuid": string; "name": string; "provider": "twilio" | "stripe" | "shopify" | "woocommerce" | "mail" | "generic"; "direction": "inbound" | "outbound"; "url"?: string; "events": string; "status": "active" | "paused" | "failing"; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "WebhookEvent": { "id": number; "uuid": string; "provider": string; "provider_event_id": string; "type": string; "status": "received" | "processing" | "processed" | "failed" | "dead_lettered"; "signature_verified": boolean; "attempts": number; "error"?: string; "processed_at"?: string; "team_id"?: number; "webhook_endpoint_id"?: number; "created_at"?: string; "updated_at"?: string }
  }
}
