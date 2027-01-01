# Unresolved REST endpoints

From the live coverage matrix. Guidance describes available diagnostics, not the cause. Never replay a request or select another route based on this report.

| Operation | HTTP | Effective route | OAS status | Guidance | Evidence |
| --- | ---: | --- | --- | --- | --- |
| countOrgVtepStats | 404 | GET /api/v1/orgs/{org_id}/stats/vtep_peers/count | Yes | HTML 404 | 0.8.3 verified html404 guidance and one request. Route availability remains unresolved. |
| countSiteVtepStats | 404 | GET /api/v1/sites/{site_id}/stats/vtep_peers/count | Yes | HTML 404 | 0.8.3 verified html404 guidance and one request. Route availability remains unresolved. |
| countSiteWanUsage | 400 | GET /api/v1/sites/{site_id}/wan_usages/count | Yes | Ambiguous 400 | 0.8.4 verified ambiguous400 with default and filtered requests. Cause remains unresolved. |
| countSiteZoneSessions | 404 | GET /api/v1/sites/{site_id}/{zone_type}/count | Yes | HTML 404 | LIVE-13. HTML 404 for zones and rssizones with site scope and distinct=scope. Diagnostics verified. |
| getOrgApplicationList | 404 | GET /api/v1/orgs/{org_id}/wxtags/apps | Yes | HTML 404 | LIVE-12. HTML 404 on documented route. Verified html404 diagnostics on 0.8.8. No alternate scope or path used. |
| getOrgCurrentMatchingClientsOfAWxTag | 404 | GET /api/v1/orgs/{org_id}/wxtags/{wxtag_id}/clients | Yes | HTML 404 | LIVE-15 and LIVE-16. HTML 404 on verified route on both saved versions between successful detail reads. No fallback or automatic replay. |
| getSiteInsightMetrics | 404 | GET /api/v1/sites/{site_id}/insights | Yes | HTML 404 | LIVE-11. HTML 404 with one and two metrics on different sites. |
| listSiteApps | 404 | GET /api/v1/sites/{site_id}/apps | Yes | HTML 404 | 0.8.3 verified html404 guidance and one request. Route availability remains unresolved. |
| listSiteSecurityZonesDerived | 404 | GET /api/v1/sites/{site_id}/securityzones/derived | Yes | HTML 404 | LIVE-12. HTML 404 on documented route. Verified html404 diagnostics on 0.8.8. No alternate scope or path used. |
| listSiteZonePoliciesDerived | 404 | GET /api/v1/sites/{site_id}/zonepolicies/derived | Yes | HTML 404 | LIVE-12. HTML 404 on documented route. Verified html404 diagnostics on 0.8.8. No alternate scope or path used. |
| searchOrgVtepStats | 404 | GET /api/v1/orgs/{org_id}/stats/vtep_peers/search | Yes | HTML 404 | 0.8.3 verified html404 guidance and one request. Route availability remains unresolved. |
| searchSiteFlows | 404 | GET /api/v1/sites/{site_id}/flows/search | Yes | HTML 404 | 0.8.3 verified html404 guidance and one request. Route availability remains unresolved. |
| searchSiteVtepStats | 404 | GET /api/v1/sites/{site_id}/stats/vtep_peers/search | Yes | HTML 404 | 0.8.3 verified html404 guidance and one request. Route availability remains unresolved. |
