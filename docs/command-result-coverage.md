# Finite command result coverage

Scanned 1093 pinned operations for WebSocket descriptions, subscriptions and response contracts. 21 have OAS channel and session discovery, 6 need channel or session exceptions and 12 stream candidates stay REST only. Other actions retain ordinary HTTP handling.

Discovery is separate from envelope and completion policies. Every result needs an exact channel and HTTP session. 22 commands can collect output without proving completion. An observed terminal marker ends collection without establishing business success. Reviewed assumptions require live confirmation.

| Operation | Discovery | Completion | Evidence or exception |
| --- | --- | --- | --- |
| arpFromDevice | OAS | No verified marker | Documented device channel and required HTTP session |
| bounceDevicePort | Override | Port bounce complete. | HTTP OK lacks a session schema. Collect only if the server supplies a session. |
| cableTestFromSwitch | OAS | No verified marker | Documented device channel and required HTTP session |
| clearSiteDeviceDot1xSession | Override | No verified marker | Assume the shared device channel for a session-only device command. |
| clearSiteDeviceMacTable | OAS | No verified marker | Documented device channel and required HTTP session |
| clearSiteDevicePolicyHitCount | REST only | — | Session URL is never followed |
| clearSiteSsrArpCache | Override | No verified marker | Assume the shared device channel for a session-only device command. |
| clearSiteSsrBgpRoutes | Override | No verified marker | Assume the shared device channel for a session-only device command. |
| createOrgJsiDeviceShellSession | REST only | — | Session URL is never followed |
| createSiteDeviceShellSession | REST only | — | Session URL is never followed |
| enableSiteDeviceZigbeeJoin | REST only | — | Outside finite device command scope |
| initiateSiteAnalyzeSpectrum | REST only | — | Outside finite device command scope |
| monitorSiteDeviceTraffic | REST only | — | Session URL is never followed |
| pingFromDevice | OAS | No verified marker | Documented device channel and required HTTP session |
| releaseSiteSsrDhcpLease | OAS | Successfully released DHCP lease. | Nested MAC envelope and exact lease release message. |
| runSiteSrxTopCommand | REST only | — | Session URL is never followed |
| servicePingFromSsr | OAS | No verified marker | Documented device channel and required HTTP session |
| showSiteDeviceArpTable | OAS | No verified marker | Documented device channel and required HTTP session |
| showSiteDeviceBgpSummary | OAS | No verified marker | Documented device channel and required HTTP session |
| showSiteDeviceDhcpLeases | Override | No verified marker | Assume the shared device channel for a session-only device command. |
| showSiteDeviceDot1xTable | OAS | No verified marker | Documented device channel and required HTTP session |
| showSiteDeviceEvpnDatabase | Override | No verified marker | Assume the shared device channel for a session-only device command. |
| showSiteDeviceForwardingTable | OAS | No verified marker | Documented device channel and required HTTP session |
| showSiteDeviceMacTable | OAS | No verified marker | Nested MAC envelope inside the exact UUID channel. |
| showSiteGatewayOspfDatabase | OAS | No verified marker | Documented device channel and required HTTP session |
| showSiteGatewayOspfInterfaces | OAS | No verified marker | Documented device channel and required HTTP session |
| showSiteGatewayOspfNeighbors | OAS | No verified marker | Documented device channel and required HTTP session |
| showSiteGatewayOspfSummary | OAS | No verified marker | Documented device channel and required HTTP session |
| showSiteSsrAndSrxRoutes | OAS | No verified marker | Documented device channel and required HTTP session |
| showSiteSsrAndSrxSessions | OAS | raw.finished | Documented device channel and required HTTP session |
| showSiteSsrServicePath | OAS | raw.finished | Documented device channel and required HTTP session |
| startOrgPacketCapture | REST only | — | Outside finite device command scope |
| startSiteFlowCapture | REST only | — | Outside finite device command scope |
| startSitePacketCapture | REST only | — | Outside finite device command scope |
| startSiteSwitchRadiusSyntheticTest | OAS | Test complete. Exiting | Nested MAC envelope and end of test, including failed tests. |
| stopOrgPacketCapture | REST only | — | Outside finite device command scope |
| testSiteSsrDnsResolution | OAS | No verified marker | Documented device channel and required HTTP session |
| tracerouteFromDevice | OAS | No verified marker | Documented device channel and required HTTP session |
| validateOrgIdpCredential | REST only | — | No verified device channel and event session pair |
