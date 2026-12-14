# Web apps and APIs

## Decide who performs the action

- **The user drives**: ask them to perform the flow while you capture passively (DevTools HAR export, or their browser pointed at mitmproxy). Passive capture keeps initiator stacks in a DevTools HAR, which can tie a request to the script that sent it.
- **The agent drives**: use the Playwright or Chrome DevTools MCP when available, within the authority rules in SKILL.md (public pages as a visitor; logins and account actions only with the user's go-ahead). Declare the actions before running them, add waits for the expected page state, and report that you performed them.

Do not overlap your own actions with a capture the user is driving on the same page.

## Capture

- **Browser HAR**: DevTools Network panel, "Preserve log" on, then "Export HAR (with sensitive data)" only if the user agrees, otherwise the sanitized export. The sanitized export strips `Authorization`, `Cookie` and `Set-Cookie`, so it cannot show the auth scheme; record that as a boundary and, if auth matters, ask for the sensitive export or use mitmproxy and redact values in notes. With a Playwright script, record via a context with `recordHar`; through an MCP session, export the network requests the tool exposes and note what it omits.
- **mitmproxy** (`brew install --cask mitmproxy`): `mitmdump -w inputs/flows.mitm` with the client proxied through it. Read flows back with `mitmdump -nr inputs/flows.mitm --flow-detail 2` or export to HAR with `mitmdump -nr inputs/flows.mitm --set hardump=inputs/flows.har`.
- Hash the capture into `inputs/SHA256SUMS` before analysis, and record the start and end time, the flows exercised and the account type used.

## Find the real API origins

A single-page app's data API usually lives on a different origin from the page. Before reporting that an API is absent:

1. Search loaded bundles and inline scripts for absolute URLs, `baseURL`, `apiUrl`, GraphQL endpoints and WebSocket URLs.
2. Make sure the capture includes those origins and was not filtered to the page origin.
3. Count entries per host (`jq -r '.log.entries[].request.url' inputs/flows.har | awk -F/ '{print $3}' | sort | uniq -c | sort -rn`).

## Map the API surface

- Group requests by method, origin and path template (`/users/123/orders/9` becomes `/users/{id}/orders/{id}`). Templates are **derived**; whether two paths are the same handler is **inferred**.
- Cite each group with the HAR entry indexes that support it.
- Record observed query parameter names, not values. Observed names do not establish which parameters are required or the full server schema.
- Record request and response body shapes (keys and types), not values. One observed response is not a schema.
- GraphQL: list operation names and fields observed. Introspection results, when the server allows them, are **observed** server claims; do not run introspection against a server unless authorized.
- WebSockets and SSE: note the URL, subprotocol and message types seen.

## Authentication and session

Record the scheme and where it appears, never the value: `Authorization: Bearer` (decode a JWT header and claim names locally if useful, without sharing the token), cookies by name and flags (`HttpOnly`, `Secure`, `SameSite`), CSRF headers or form fields, API keys in headers or query strings, and the token refresh endpoint. Note which requests succeed without credentials only if that was observed, not tested by replay.

## JavaScript bundles

- Download bundles into `inputs/` and hash them. Check for source maps (`//# sourceMappingURL=` and `SourceMap` headers); a public source map gives original module paths and is **observed** evidence of the build, not of runtime behavior.
- Search for route tables, API client modules, feature flag names, analytics and third-party SDK hosts, and environment config objects.
- A function present in a bundle is not evidence that it runs. Tie runtime claims to the capture.

## Completeness

State what the capture did not cover: flows not exercised, account roles not used, origins filtered out, headers stripped by a sanitized export, requests that failed, service workers or cached responses that hid network traffic, and anything blocked by TLS errors. Keep these as search boundaries on every negative finding.
