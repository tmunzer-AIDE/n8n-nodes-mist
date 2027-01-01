# Continuous WebSocket coverage

OAS 2611.1.5 and pinned vendor samples. 14 enabled, 3 excluded. Schema matches are REST evidence only.

| Sample | Scope | Channel | Discovery | REST evidence | Examples | OAS field matches |
|---|---|---|---|---|---|---|
| [Location - BLE Assets](https://networkingdocs.hpe.com/documentation/us/en/software/mist/api/http/samples/websocket-samples/location-ble-assets) | map | `/sites/{site_id}/stats/maps/{map_id}/assets` | standalone | None | 1 | 0 |
| [Location - BLE Discovered Assets](https://networkingdocs.hpe.com/documentation/us/en/software/mist/api/http/samples/websocket-samples/location-ble-discovered-assets) | map | `/sites/{site_id}/stats/maps/{map_id}/discovered_assets` | automatic | getSiteDiscoveredAssetByMap | 1 | 6 |
| [Location - SDK Client](https://networkingdocs.hpe.com/documentation/us/en/software/mist/api/http/samples/websocket-samples/location-sdk-client) | map | `/sites/{site_id}/stats/maps/{map_id}/sdkclients` | automatic | getSiteSdkStatsByMap | 1 | 7 |
| [Location - Wi-Fi Client Connected](https://networkingdocs.hpe.com/documentation/us/en/software/mist/api/http/samples/websocket-samples/location-wi-fi-client-connected) | map | `/sites/{site_id}/stats/maps/{map_id}/clients` | automatic | getSiteWirelessClientsStatsByMap | 1 | 5 |
| [Location - Wi-Fi Client Unconnected](https://networkingdocs.hpe.com/documentation/us/en/software/mist/api/http/samples/websocket-samples/location-wi-fi-client-unconnected) | map | `/sites/{site_id}/stats/maps/{map_id}/unconnected_clients` | automatic | listSiteUnconnectedClientStats | 2 | 8 |
| [Org Insight](https://networkingdocs.hpe.com/documentation/us/en/software/mist/api/http/samples/websocket-samples/org-insight) | org | `/orgs/{org_id}/insights/summary` | standalone | None | 1 | 0 |
| [Org MxEdge Stats](https://networkingdocs.hpe.com/documentation/us/en/software/mist/api/http/samples/websocket-samples/org-mxedge-stats) | org | `/orgs/{org_id}/stats/mxedges` | automatic | listOrgMxEdgesStats | 1 | 57 |
| [Org MxEdge Upgrades](https://networkingdocs.hpe.com/documentation/us/en/software/mist/api/http/samples/websocket-samples/org-mxedge-upgrades) | org | `/orgs/{org_id}/mxedges` | event | listOrgMxEdges | 1 | 0 |
| [Org Other Devices Sync](https://networkingdocs.hpe.com/documentation/us/en/software/mist/api/http/samples/websocket-samples/org-other-devices-sync) | org | `/orgs/{org_id}/otherdevices/sync` | standalone | None | 1 | 0 |
| [Site Clients Stats](https://networkingdocs.hpe.com/documentation/us/en/software/mist/api/http/samples/websocket-samples/site-clients-stats) | site | `/sites/{site_id}/stats/clients` | automatic | listSiteWirelessClientsStats | 1 | 50 |
| [Site Devices Stats](https://networkingdocs.hpe.com/documentation/us/en/software/mist/api/http/samples/websocket-samples/site-devices-stats) | site | `/sites/{site_id}/stats/devices` | automatic | listSiteDevicesStats | 1 | 133 |
| [Site Devices Upgrades](https://networkingdocs.hpe.com/documentation/us/en/software/mist/api/http/samples/websocket-samples/site-devices-upgrades) | site | `/sites/{site_id}/devices` | event | listSiteDevices | 1 | 0 |
| [Site Mist Edges Stats](https://networkingdocs.hpe.com/documentation/us/en/software/mist/api/http/samples/websocket-samples/site-mist-edges-stats) | site | `/sites/{site_id}/stats/mxedges` | automatic | listSiteMxEdgesStats | 1 | 59 |
| [Site Mist Edges Upgrades](https://networkingdocs.hpe.com/documentation/us/en/software/mist/api/http/samples/websocket-samples/site-mist-edges-upgrades) | site | `/sites/{site_id}/mxedges` | event | listSiteMxEdges | 1 | 0 |

- org-pcap — Packet capture session
- site-device-command-output — Finite command
- site-pcap — Packet capture session
