# Deferred header pagination review

OAS 2611.1.5 · 20 previously deferred GETs. Response flags count potential sensitivity matches across the documented schemas. A classification does not authorize requests.

This table preserves the LIVE-23 assessment. See [lab methods](lab-methods.md) for subsequent checks with disposable resources.

| GET | Review | Required inputs | Array items | Response flags | Condition |
| --- | --- | --- | --- | ---: | --- |
| getSiteSiteRfdiagRecording | prerequisite | site_id | array | 12 | Requires existing RF diagnostics. Do not start a recording. |
| listInstallerListOfRecentlyClaimedDevices | prerequisite | org_id | object | 20 | Installer context required. |
| listMspOrgStats | prerequisite | msp_id | object | 2 | MSP access and identifier required. |
| listOrgJsiDevices | prerequisite | org_id | object | 6 | Confirm linked JSI account and lab inventory. |
| listOrgJsiPastPurchases | manual | org_id | object | 6 | Commercial data |
| listOrgMxEdgeClusters | manual | org_id | object | 26 | Sensitive configuration |
| listOrgNacPortals | manual | org_id | object | 28 | Secrets and access control |
| listOrgPmaDashboards | prerequisite | org_id | object | 4 | Confirm Premium Analytics entitlement and dashboard. |
| listOrgPskPortals | manual | org_id | object | 19 | Secrets and access control |
| listOrgPsks | manual | org_id | object | 15 | Secrets and access control |
| listOrgSecPolicies | manual | org_id | object | 108 | Sensitive configuration |
| listOrgSsoRoles | manual | org_id | object | 2 | Secrets and access control |
| listOrgSsos | manual | org_id | object | 32 | Secrets and access control |
| listOrgWebhooks | webhook | org_id | object | 22 | Previously read. Leave webhook work deferred. |
| listOrgWxTunnels | manual | org_id | object | 10 | Sensitive configuration |
| listSiteMxEdges | emptyInventory | site_id | object | 38 | listOrgSites and listOrgMxEdges with for_site=any |
| listSitePsks | manual | site_id | object | 15 | Secrets and access control |
| listSiteWebhooks | webhook | site_id | object | 22 | Operator-deferred webhook work. |
| listSiteWxTunnels | manual | site_id | object | 10 | Sensitive configuration |
| searchOrgUserMacs | prerequisite | org_id | object | 6 | Dedicated synthetic records and an approved exact MAC filter. |
