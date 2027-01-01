# Statistics counter families

OAS 2611.1.5 · 74 statistics GETs scanned · 4 reviewed field occurrences.

Each documented pair has integer properties num_FAMILY and num_FAMILY_connected. Reviewed counters are independent and optional. Enum membership alone never enables a check.

| GET | Row schema | Documented pairs | Reviewed fields | Device enums |
| --- | --- | --- | --- | --- |
| getOrgStats | stats_org | devices | — | — |
| getSiteStats | stats_site | ap, devices, gateway, switch | num_router, num_router_connected | device_versions_type, upgrade_org_devices_device_type |
| listMspOrgStats | stats_org | devices | — | — |
| listOrgSiteStats | stats_site | ap, devices, gateway, switch | num_router, num_router_connected | device_versions_type, upgrade_org_devices_device_type |
