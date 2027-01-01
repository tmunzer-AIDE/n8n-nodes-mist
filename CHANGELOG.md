# Changelog

## 1.0.0-rc.1 (unpublished)

- Compact the npm package and show API descriptions in the action picker. Retain the single action node and confirmation routes.
- Mask recognized secrets in live JSON by default, including existing workflows. Enable Include Secrets in Output explicitly where needed.
- Retry transient safe reads, reuse selected editor lists briefly and use documented page bounds. Preserve queued updates during recoverable reconnects and offer optional webhook duplicate suppression.

- Added Juniper Mist actions generated from OpenAPI 2611.1.5, with request previews, simulated responses, searchable objects and explicit confirmation for changes.
- Added organization and site webhook diagnostics, signed webhooks with optional managed registration, and continuous WebSocket subscriptions.
- Renamed the editor entries to Juniper Mist, Juniper Mist Trigger and Juniper Mist WebSocket Trigger. Workflows using the separate development Diagnostics node must recreate that step under Juniper Mist. History Size now defaults to 50.
- Replaced prototype installation names in the four inactive examples. A package prefix change does not transfer credentials. Back up workflows and credentials before testing and deactivate old triggers before activating replacements.
