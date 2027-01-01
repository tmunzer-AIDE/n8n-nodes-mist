# Read-only creation fields

238 JSON POST operations inspected. 404 read-only root fields. Nested and variant-only fields are outside this review.

3 scoped matches and 45 other UUIDs across 44 POST operations remain read-only. 0 need further review.

- Other read-only — 293
- Path owner — 62
- Named path scope — 1
- Invitation identity — 2
- Nested scope selection — 1
- Shared schema across scopes — 20
- Ownership metadata — 8
- Scope flag metadata — 7
- Parent scope metadata — 9
- Reviewed POST exception — 1

Only reviewed exceptions change requests. A matching scoped list and detail route alone do not prove writability. See [all fields](../generated/creation-references.json).

## Scoped lookup matches

The writable exception is shown alongside the read-only matches. A nested selection belongs to its own row. Never copy it to the request root.

| Operation | Field | Classification | Evidence |
| --- | --- | --- | --- |
| inviteMspAdmin | admin_id | Invitation identity | The invitation uses email. The existing identity is addressed by PUT /api/v1/msps/{msp_id}/admins/{admin_id}. |
| createMspSsoRole | org_id | Nested scope selection | Use privileges[].org_id when scope=org. |
| createMspSso | org_id | Shared schema across scopes | The same schema accepts this scope in the path on POST /api/v1/orgs/{org_id}/ssos. |
| createSiteZone | map_id | Reviewed POST exception | /api/v1/sites/{site_id}/maps/{map_id} |

## Other root UUIDs reviewed

| Operation | Field | Classification | Evidence |
| --- | --- | --- | --- |
| createInstallerMap | site_id | Named path scope | The path supplies site_name for this resource. |
| createMspSso | site_id | Ownership metadata | Associated site identifier for this SSO configuration, when site-scoped |
| createOrg | msp_id | Ownership metadata | Managed service provider account that owns this organization, when applicable |
| createOrgAAMWProfile | site_id | Ownership metadata | Site associated with this derived Advanced Anti Malware profile |
| createOrgAptemplate | site_id | Scope flag metadata | The shared response includes a read-only for_site flag and site_id. |
| createOrgAssetFilter | site_id | Shared schema across scopes | The same schema accepts this scope in the path on POST /api/v1/sites/{site_id}/assetfilters. |
| createOrgAsset | site_id | Shared schema across scopes | The same schema accepts this scope in the path on POST /api/v1/sites/{site_id}/assets. |
| createOrgAntivirusProfile | site_id | Ownership metadata | Associated site identifier for this antivirus profile, when site-scoped |
| createOrgEvpnTopology | site_id | Shared schema across scopes | The same schema accepts this scope in the path on POST /api/v1/sites/{site_id}/evpn_topologies. |
| inviteOrgAdmin | admin_id | Invitation identity | The invitation uses email. The existing identity is addressed by PUT /api/v1/orgs/{org_id}/admins/{admin_id}. |
| createOrgMxEdgeCluster | site_id | Scope flag metadata | The shared response includes a read-only for_site flag and site_id. |
| createOrgMxEdge | site_id | Scope flag metadata | The shared response includes a read-only for_site flag and site_id. |
| createOrgMxTunnel | site_id | Scope flag metadata | The shared response includes a read-only for_site flag and site_id. |
| createOrgPsk | site_id | Shared schema across scopes | The same schema accepts this scope in the path on POST /api/v1/sites/{site_id}/psks. |
| createSdkInvite | site_id | Ownership metadata | Site identifier associated with the SDK invite, when scoped to a site |
| createSdkTemplate | site_id | Scope flag metadata | The shared response includes a read-only for_site flag and site_id. |
| createOrgSecPolicy | site_id | Ownership metadata | Site identifier associated with the security policy, when scoped to a site |
| createOrgSsoRole | msp_id | Parent scope metadata | GET /api/v1/orgs/{org_id} identifies its parent via msp_id. |
| createOrgSso | msp_id | Shared schema across scopes | The same schema accepts this scope in the path on POST /api/v1/msps/{msp_id}/ssos. |
| createOrgSso | site_id | Ownership metadata | Associated site identifier for this SSO configuration, when site-scoped |
| createOrgUiSettings | site_id | Scope flag metadata | The shared response includes a read-only for_site flag and site_id. |
| updateOrgUiSetting | site_id | Scope flag metadata | The shared response includes a read-only for_site flag and site_id. |
| createOrgWebhook | site_id | Shared schema across scopes | The same schema accepts this scope in the path on POST /api/v1/sites/{site_id}/webhooks. |
| createOrgWlan | msp_id | Parent scope metadata | GET /api/v1/orgs/{org_id} identifies its parent via msp_id. |
| createOrgWlan | site_id | Shared schema across scopes | The same schema accepts this scope in the path on POST /api/v1/sites/{site_id}/wlans. |
| createOrgWxRule | site_id | Shared schema across scopes | The same schema accepts this scope in the path on POST /api/v1/sites/{site_id}/wxrules. |
| createOrgWxTag | site_id | Shared schema across scopes | The same schema accepts this scope in the path on POST /api/v1/sites/{site_id}/wxtags. |
| createOrgWxTunnel | site_id | Shared schema across scopes | The same schema accepts this scope in the path on POST /api/v1/sites/{site_id}/wxtunnels. |
| createSiteAssetFilter | org_id | Shared schema across scopes | The same schema accepts this scope in the path on POST /api/v1/orgs/{org_id}/assetfilters. |
| createSiteAsset | org_id | Shared schema across scopes | The same schema accepts this scope in the path on POST /api/v1/orgs/{org_id}/assets. |
| createSiteBeacon | org_id | Parent scope metadata | GET /api/v1/sites/{site_id} identifies its parent via org_id. |
| createSiteEvpnTopology | org_id | Shared schema across scopes | The same schema accepts this scope in the path on POST /api/v1/orgs/{org_id}/evpn_topologies. |
| createSiteMap | org_id | Parent scope metadata | GET /api/v1/sites/{site_id} identifies its parent via org_id. |
| createSitePsk | org_id | Shared schema across scopes | The same schema accepts this scope in the path on POST /api/v1/orgs/{org_id}/psks. |
| createSiteRssiZone | org_id | Parent scope metadata | GET /api/v1/sites/{site_id} identifies its parent via org_id. |
| createSiteUiSettings | org_id | Parent scope metadata | GET /api/v1/sites/{site_id} identifies its parent via org_id. |
| updateSiteUiSetting | org_id | Parent scope metadata | GET /api/v1/sites/{site_id} identifies its parent via org_id. |
| createSiteVBeacon | org_id | Parent scope metadata | GET /api/v1/sites/{site_id} identifies its parent via org_id. |
| createSiteWebhook | org_id | Shared schema across scopes | The same schema accepts this scope in the path on POST /api/v1/orgs/{org_id}/webhooks. |
| createSiteWlan | msp_id | Ownership metadata | Managed service provider identifier associated with this WLAN |
| createSiteWlan | org_id | Shared schema across scopes | The same schema accepts this scope in the path on POST /api/v1/orgs/{org_id}/wlans. |
| createSiteWxRule | org_id | Shared schema across scopes | The same schema accepts this scope in the path on POST /api/v1/orgs/{org_id}/wxrules. |
| createSiteWxTag | org_id | Shared schema across scopes | The same schema accepts this scope in the path on POST /api/v1/orgs/{org_id}/wxtags. |
| createSiteWxTunnel | org_id | Shared schema across scopes | The same schema accepts this scope in the path on POST /api/v1/orgs/{org_id}/wxtunnels. |
| createSiteZone | org_id | Parent scope metadata | GET /api/v1/sites/{site_id} identifies its parent via org_id. |
