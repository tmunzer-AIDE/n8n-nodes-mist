# Mist error coverage

Generated from the pinned OAS and reviewed error policies.

1093 operations and 5461 documented error responses.

- status — 1109
- message — 4344
- inventoryCounts — 2
- text — 6

Message and text contracts match safe documented phrases. Inventory counts exclude claim codes. Status-only responses and unknown formats use safe guidance.

536 safe GETs document JSON-only 404 responses and offer routing guidance when HTML is returned. This does not establish endpoint availability.

1063 operations offer request-specific guidance if a documented JSON 400 message provides no safe field or explanation. No request values are included.

| Operation | HTTP status and handling |
| --- | --- |
| acceptSiteApLocalizationData | 400 status, 401 message, 403 message, 404 status, 429 message |
| ackOrgAlarm | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| ackOrgAllAlarms | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| ackOrgMultipleAlarms | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| ackSiteAlarm | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| ackSiteAllAlarms | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| AckSiteMultipleAlarms | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| activateSdkInvite | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| addInstallerDeviceImage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| addOrgInventory | 400 inventoryCounts, 401 message, 403 message, 404 status, 429 message |
| addOrgMxEdgeImage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| addOrgOauthAppAccounts | 400 status, 401 message, 403 message, 404 status, 429 message |
| addOrgTicketComment | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| addSiteDeviceGbpTag | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| addSiteDeviceImage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| addSiteMapImage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| adoptOrgJsiDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| applySiteAutoMapAssignment | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| arpFromDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| assignOrgDeviceProfile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| assignOrgMxEdgeToSite | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| attachSiteAssetImage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| bounceDevicePort | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| bounceOrgMxEdgeDataPorts | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| bulkAssignSiteApsToMap | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| cableTestFromSwitch | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| cancelOrgDeviceUpgrade | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| cancelOrgMxEdgeUpgrade | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| cancelOrgSsrUpgrade | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| cancelSiteAutoMapAssignment | 400 status, 401 message, 403 message, 404 status, 429 message |
| cancelSiteDeviceUpgrade | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| cancelSiteMxEdgeUpgrade | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| changeSiteSwitchVcPortMode | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| claimInstallerDevices | 400 inventoryCounts, 401 message, 403 message, 404 status, 429 message |
| claimMspLicense | 400 status, 401 message, 403 message, 404 status, 429 message |
| claimOrgLicense | 400 status, 401 message, 403 message, 404 status, 429 message |
| claimOrgMxEdge | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| clearAllLearnedMacsFromPortOnSwitch | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| clearBpduErrorsFromPortsOnSwitch | 400 status, 401 message, 403 message, 404 status, 429 message |
| clearOrgCertificates | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| clearSiteApAutoOrient | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| clearSiteApAutoplacement | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| clearSiteAutoMapAssignment | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| clearSiteDeviceDot1xSession | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| clearSiteDeviceMacTable | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| clearSiteDevicePendingVersion | 400 text, 401 message, 403 message, 404 status, 429 message |
| clearSiteDevicePolicyHitCount | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| clearSiteDeviceSession | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| clearSiteMlOverwriteForDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| clearSiteMlOverwriteForMap | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| clearSiteMultipleDevicePendingVersion | 400 text, 401 message, 403 message, 404 status, 429 message |
| clearSiteSsrArpCache | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| clearSiteSsrBgpRoutes | 400 status, 401 message, 403 message, 404 status, 429 message |
| cloneOrg | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| cloneOrgTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| confirmSiteApLocalizationData | 400 status, 401 message, 403 message, 404 status, 429 message |
| controlOrgMxEdgeServices | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| convertSiteVirtualChassisToVirtualMac | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| countMspAuditLogs | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countMspsMarvisActions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countMspTickets | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgAlarms | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgAssetsByDistanceField | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgAuditLogs | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgBgpStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgClientFingerprints | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgDeviceEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgDeviceLastConfigs | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgDevices | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgGuestAuthorizations | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgInventory | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgJsiAssetsAndContracts | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgJsiPbn | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgJsiSirt | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgMarvisClientEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgMarvisClientsStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgMxEdges | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgNacClientEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgNacClients | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgOspfStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgOtherDeviceEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgPeerPathStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgPskPortalLogs | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgSiteMxEdgeEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgSites | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgSwOrGwPorts | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgSystemEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgTickets | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgTunnelsStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgUserMacs | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgVars | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgVtepStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgWanClientEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgWanClients | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgWebhooksDeliveries | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgWiredClients | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgWirelessClientEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgWirelessClients | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countOrgWirelessClientsSessions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteAlarms | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteApps | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteAssets | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteBgpStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteCalls | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteDeviceConfigHistory | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteDeviceEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteDeviceLastConfig | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteDevices | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteDiscoveredSwitches | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteGuestAuthorizations | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteIotEndpoints | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteMarvisConfigActions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteMxEdgeEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteNacClientEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteNacClients | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteOspfStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteOtherDeviceEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteRogueEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteServicePathEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteSkyatpEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteSwOrGwPorts | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteSystemEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteVtepStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteWanClientEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteWanClients | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteWanUsage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteWebhooksDeliveries | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteWiredClients | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteWirelessClientEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteWirelessClients | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteWirelessClientSessions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| countSiteZoneSessions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| createApiToken | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createInstallerMap | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createInstallerVirtualChassis | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createMsp | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createMspOrg | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createMspOrgGroup | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createMspSso | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createMspSsoRole | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrg | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgAAMWProfile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgAlarmTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgAntivirusProfile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgApiToken | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgAptemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgAsset | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgAssetFilter | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgAsyncClaim | 400 status, 401 message, 403 message, 404 status, 429 message |
| createOrgDeviceProfile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgEvpnTopology | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgGatewayHaCluster | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgGatewayTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgIdpProfile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgJsiDeviceShellSession | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgMarvisClientInvite | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgMxEdge | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgMxEdgeCluster | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgMxTunnel | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgNacPortal | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgNacRule | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgNacTag | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgNetwork | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgNetworkTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgPsk | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgPskPortal | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgRfTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgSecIntelProfile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgSecPolicy | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgSecurityZone | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgService | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgServicePolicy | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgSite | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgSiteGroup | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgSiteTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgSso | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgSsoRole | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgTicket | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgUiSettings | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgUserMac | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgVpn | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgWebhook | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgWirelessClientsBlocklist | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgWlan | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgWxRule | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgWxTag | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgWxTunnel | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrgZonePolicy | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createOrUpdateInstallerSites | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSdkInvite | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSdkTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSiteAsset | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSiteAssetFilter | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSiteBeacon | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSiteDeviceHaCluster | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSiteDeviceShellSession | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSiteDeviceSnapshot | 400 text, 401 message, 403 message, 404 status, 429 message |
| createSiteEvpnTopology | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSiteMap | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSiteMapStack | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSitePsk | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSiteRssiZone | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSiteUiSettings | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSiteVBeacon | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSiteVirtualChassis | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSiteWatchedStations | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSiteWebhook | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSiteWirelessClientsAllowlist | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSiteWirelessClientsBlocklist | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSiteWlan | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSiteWxRule | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSiteWxTag | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSiteWxTunnel | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| createSiteZone | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deauthSiteWirelessClientsConnectedToARogue | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteApiToken | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteInstallerDeviceImage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteInstallerMap | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteMsp | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteMspLogo | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteMspOrg | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteMspOrgGroup | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteMspSso | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteMspSsoAdmins | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteMspSsoRole | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrg | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgAAMWProfile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgAlarmTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgAntivirusProfile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgApiToken | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgAptemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgAsset | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgAssetFilter | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgCradlepointConnection | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgDeviceProfile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgEvpnTopology | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgGatewayHaCluster | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgGatewayTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgGuestAuthorization | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgIdpProfile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgJseIntegration | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgMarvisClient | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgMarvisClientInvite | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgMultipleUserMacs | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgMxEdge | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgMxEdgeCluster | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgMxEdgeImage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgMxTunnel | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgNacCrl | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgNacPortal | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgNacPortalImage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgNacRule | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgNacTag | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgNetwork | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgNetworkTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgOauthAppAuthorization | 400 status, 401 message, 403 message, 404 status, 429 message |
| deleteOrgOtherDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgPsk | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgPskList | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgPskOldPassphrase | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgPskPortal | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgPskPortalImage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgRfTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgSecIntelProfile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgSecPolicy | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgSecurityZone | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgService | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgServicePolicy | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgSiteGroup | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgSiteTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgSkyAtpIntegration | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgSso | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgSsoAdmins | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgSsoRole | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgUiSetting | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgUserMac | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgVpn | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgWebhook | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgWirelessClientsBlocklist | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgWlan | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgWlanPortalImage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgWxRule | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgWxTag | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgWxTunnel | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgZonePolicy | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteOrgZscalerIntegration | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSdkTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSelf | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSite | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteApAutoOrientation | 400 status, 401 message, 403 message, 404 status, 429 message |
| deleteSiteApAutoplacement | 400 status, 401 message, 403 message, 404 status, 429 message |
| deleteSiteAsset | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteAssetFilter | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteAssetImage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteBeacon | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteDeviceHaCluster | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteDeviceImage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteEvpnTopology | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteGuestAuthorization | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteLocalSwitchPortConfig | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteMap | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteMapAutoZone | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteMapImage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteMapStack | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteMarvisConfigAction | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteMxEdge | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSitePsk | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteRfdiagRecording | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteRssiZone | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteUiSetting | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteVBeacon | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteVirtualChassis | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteWatchedStations | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteWebhook | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteWirelessClientsAllowlist | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteWirelessClientsBlocklist | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteWlan | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteWlanPortalImage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteWxRule | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteWxTag | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteWxTunnel | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| deleteSiteZone | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| disableOrgE911Report | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| disableOrgMistScep | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| disconnectOrgMxEdgeTuntermAps | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| disconnectSiteMultipleClients | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| disconnectSiteWirelessClient | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| downloadMspSamlMetadata | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| downloadOrgNacPortalSamlMetadata | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| downloadOrgSamlMetadata | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| downloadSiteRfdiagRecording | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| enableOrgE911Report | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| enableSiteDeviceZigbeeJoin | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| exchangeOauthToken | 400 message, 401 message, 403 message, 404 status, 429 message |
| exportOrgSsrIdTokens | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| exportSiteDevices | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| generateSecretFor2faVerification | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| getAdminRegistrationInfo | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getApiToken | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getGatewayDefaultConfig | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getInstallerDeviceVirtualChassis | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getMspAdmin | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getMspDetails | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getMspInventoryByMac | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getMspOrg | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getMspOrgGroup | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getMspSamlMetadata | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getMspSle | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getMspSso | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOauth2AuthorizationUrlForLogin | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOauth2UrlForLinking | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOauthAuthorization | 400 message, 401 message, 403 message, 404 status, 429 message |
| getOrg | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrg128TRegistrationCommands | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| getOrgAAMWProfile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgAlarmTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgAntivirusProfile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgAoscxRegisterCmd | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| getOrgApiToken | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgApplicationList | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgAptemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgAsset | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgAssetFilter | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgAsyncClaimStatus | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgCapturingStatus | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgCrlFile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgCurrentMatchingClientsOfAWxTag | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgDeviceProfile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgDeviceUpgrade | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgE911Report | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgEdgeconnectRegisterCmd | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| getOrgEvpnTopology | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgGatewayTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgGuestAuthorization | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgIdpProfile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgInventory | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgJseInfo | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgJseIntegration | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgJuniperDevicesCommand | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| GetOrgLicenseAsyncClaimStatus | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgLicensesBySite | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgLicensesSummary | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgMarvisClientInsights | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgMarvisClientInvite | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgMistScep | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgMxEdge | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgMxEdgeCluster | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgMxEdgeStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgMxEdgeUpgrade | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgMxEdgeUpgradeInfo | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgMxEdgeVmParams | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgMxTunnel | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgNacCrl | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgNacPortal | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgNacPortalSamlMetadata | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgNacRule | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgNacTag | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgNetwork | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgNetworkTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgOauthAppLinkedStatus | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgOtherDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgOtherDeviceStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgPsk | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgPskPortal | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgRfTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgSamlMetadata | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgSecIntelProfile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgSecPolicy | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgSecurityZone | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgService | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgServicePolicy | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgSettings | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgSiteGroup | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgSitesSle | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgSiteTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgSkyAtpIntegration | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgSle | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgSslProxyCert | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgSso | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgSsoRole | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgSsrRegistrationCommands | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| getOrgSsrUpgrade | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgTicket | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| GetOrgTicketAttachment | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgUiSetting | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgUserMac | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgVpn | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgWebhook | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgWLAN | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgWxRule | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgWxTag | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgWxTunnel | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgZonePolicy | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getOrgZscalerIntegration | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSdkInvite | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSdkInviteQrCode | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSdkTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSelf | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSelfApiUsage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSelfLoginFailures | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteAllClientsStatsByDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteAnomalyEventsForClient | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteAnomalyEventsForDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteApAutoOrientation | 400 status, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteApAutoPlacement | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteApplicationList | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteAsset | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteAssetFilter | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteAssetsOfInterest | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteAssetStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteAutoMapAssignmentStatus | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteBeacon | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteBeamCoverageOverview | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteCallsSummary | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteCapturingStatus | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteChannelScores | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteCurrentChannelPlanning | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteCurrentRrmConsiderations | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteDefaultPlfForModels | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteDeviceConfigCmd | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteDeviceDerivedConfig | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| GetSiteDeviceHaClusterNode | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| getSiteDeviceIotPort | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteDeviceStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteDeviceSyntheticTest | 400 status, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteDeviceUpgrade | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteDeviceVirtualChassis | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteDeviceZtpPassword | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| getSiteDiscoveredAssetByMap | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteEventsForClient | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteEvpnTopology | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteFlowCaptureStatus | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteGatewayMetrics | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteGuestAuthorization | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteInfo | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteInsightCallMetrics | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteInsightMetrics | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteInsightMetricsForAP | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteInsightMetricsForClient | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteInsightMetricsForDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteInsightMetricsForGateway | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteInsightMetricsForMxEdge | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteInsightMetricsForSite | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteInsightMetricsForSwitch | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteJseInfo | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteLicenseUsage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteMachineLearningCurrentStat | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteMap | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteMapAutoZoneStatus | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteMapStack | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteMxEdge | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteMxEdgeStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteMxEdgeUpgrade | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSitePsk | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteRfdiagRecording | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteRogueAP | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteRssiZone | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteRssiZoneStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteRunningSpectrumAnalysis | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteSdkStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteSdkStatsByMap | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteSetting | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteSettingDerived | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteSiteRfdiagRecording | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteSleClassifierDetails | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteSleClassifierSummaryTrend | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteSleHistogram | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteSleImpactSummary | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteSleSummary | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteSleSummaryTrend | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteSleThreshold | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteSsrUpgrade | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteSwitchesMetrics | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteUiSetting | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteVBeacon | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteWebhook | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteWirelessClientsStatsByMap | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteWirelessClientStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteWlan | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteWxRule | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteWxRulesUsage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteWxTag | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteWxTunnel | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteZone | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| getSiteZoneStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| grantOauthAuthorization | 400 message, 401 message, 403 message, 404 status, 429 message |
| importInstallerMap | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| importOrgAssets | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| importOrgMaps | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| importOrgMapToSite | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| importOrgNacCrl | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| importOrgPsks | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| importOrgUserMacs | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| importSiteAssets | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| importSiteDevices | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| importSiteMaps | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| importSitePsks | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| importSiteWayfindings | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| initiateSiteAnalyzeSpectrum | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| inviteMspAdmin | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| inviteOrgAdmin | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| kickSiteDeviceZigbeeClients | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| linkOauth2MistAccount | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| linkOrgToJuniperJuniperAccount | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| listAlarmDefinitions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listAlarmSubscriptions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listApChannels | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listApiTokens | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listApLedDefinition | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listApLEslVersions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listAppCategoryDefinitions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listApplications | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listAppSubCategoryDefinitions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listClientEventsDefinitions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listCountryCodes | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listDeviceEventsDefinitions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listDeviceModels | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listFingerprintTypes | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listGatewayApplications | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listInsightMetrics | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listInstallerAlarmTemplates | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listInstallerDeviceProfiles | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listInstallerListOfRecentlyClaimedDevices | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listInstallerMaps | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listInstallerRfTemplatesNames | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listInstallerSiteGroups | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listInstallerSites | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listLicenseTypes | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listMarvisClientEventsDefinitions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listMarvisClientVersions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listMspAdmins | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listMspAuditLogs | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listMspLicenses | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listMspOrgGroups | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listMspOrgLicenses | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listMspOrgs | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listMspOrgStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listMspSsoLatestFailures | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listMspSsoRoles | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listMspSsos | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listMspTickets | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listMxEdgeEventsDefinitions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listMxEdgeModels | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listNacEventsDefinitions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgAAMWProfiles | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgAdmins | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgAlarmTemplates | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgAntivirusProfiles | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgApiTokens | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgApsMacs | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgAptemplates | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgAssetFilters | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgAssets | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgAssetsStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgAsyncClaims | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgAuditLogs | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgAuditLogsLegacy | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgAvailableDeviceVersions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgAvailableSsrVersions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgCertificates | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgDeviceProfiles | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgDevices | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgDevicesStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgDevicesSummary | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgDeviceUpgrades | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgEvpnTopologies | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgGatewayTemplates | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgGuestAuthorizations | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgIdpProfiles | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgIssuedClientCertificates | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgJsiDevices | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgJsiPastPurchases | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgMarvisClientInvites | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgMxEdgeClusters | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgMxEdges | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgMxEdgesStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgMxEdgeUpgrades | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgMxTunnels | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgNacPortals | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgNacPortalSsoLatestFailures | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgNacRules | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgNacTags | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgNetworks | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgNetworkTemplates | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgOtherDevices | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgPacketCaptures | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgPmaDashboards | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgPskPortalLogs | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgPskPortals | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgPsks | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgRfTemplates | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgSecIntelProfiles | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgSecPolicies | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgSecurityZones | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgServicePolicies | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgServices | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgSiteGroups | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgSites | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgSiteStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgSiteTemplates | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgSsoLatestFailures | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgSsoRoles | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgSsos | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgSsrUpgrades | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgSuppressedAlarms | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgTemplates | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgTickets | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgUiSettings | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgVpns | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgWebhooks | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgWlans | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgWxRules | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgWxTags | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgWxTunnels | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOrgZonePolicies | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listOtherDeviceEventsDefinitions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSdkInvites | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSdkTemplates | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSelfAuditLogs | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteAAMWProfilesDerived | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteAllGuestAuthorizations | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteAllGuestAuthorizationsDerived | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteAnomalyEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteAntivirusProfilesDerived | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteApps | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteApTemplatesDerived | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteAssetFilters | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteAssets | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteAssetsStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteAvailableDeviceVersions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteBeacons | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteBeaconsStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteCurrentRrmNeighbors | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteDeviceProfilesDerived | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteDeviceRadioChannels | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteDevices | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteDevicesStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteDeviceUpgrades | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteDiscoveredAssets | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteDiscoveredSwitchesMetrics | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteEvpnTopologies | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteGatewayTemplatesDerived | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteIdpProfilesDerived | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteLanguages | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteMaps | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteMapStacks | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteMxEdges | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteMxEdgesStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteMxEdgeUpgrades | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteNetworksDerived | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteNetworkTemplatesDerived | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteOtherDevices | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSitePacketCaptures | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSitePsks | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteRfTemplatesDerived | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteRoamingEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteRogueAPs | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteRogueClients | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteRrmEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteRssiZones | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteRssiZonesStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteSecIntelProfilesDerived | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteSecurityZonesDerived | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteServicePoliciesDerived | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteServicesDerived | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteSiteTemplatesDerived | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteSleImpactedApplications | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteSleImpactedAps | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteSleImpactedChassis | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteSleImpactedGateways | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteSleImpactedInterfaces | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteSleImpactedSwitches | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteSleImpactedWiredClients | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteSleImpactedWirelessClients | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteSleMetricClassifiers | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteSlesMetrics | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteSpectrumAnalysis | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteTroubleshootCalls | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteUiSettingDerived | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteUiSettings | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteUnconnectedClientStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteVBeacons | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteVpnsDerived | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteWebhooks | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteWirelessClientsStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteWlans | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteWlansDerived | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteWxRules | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| ListSiteWxRulesDerived | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteWxTags | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteWxTunnels | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteZonePoliciesDerived | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteZones | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSiteZonesStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listStates | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSupportedOtherDeviceModels | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listSystemEventsDefinitions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listTrafficTypes | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| listWebhookTopics | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| login | 400 message + ambiguous guidance |
| loginOauth2 | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| logout | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| lookup | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| manageMspOrgs | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| monitorSiteDeviceTraffic | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| moveOrDeleteMspLicenseToAnotherOrg | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| moveOrDeleteOrgLicenseToAnotherOrg | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| optimizeInstallerRrm | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| optimizeSiteRrm | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| overwriteSiteMlForDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| overwriteSiteMlForMap | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| pingFromDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| pingOrgWebhook | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| pingSiteWebhook | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| pollSiteSwitchStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| postMspLogo | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| preemptSitesMxTunnel | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| provisionInstallerDevices | 400 message + ambiguous guidance, 401 message, 403 message, 404 message, 429 message |
| readoptSiteOctermDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| reauthOrgDot1xWiredClient | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| reauthOrgDot1xWirelessClient | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| reauthSiteDot1xWiredClient | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| reauthSiteDot1xWirelessClient | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| rebootOrgOtherDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| recoverPassword | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| reevaluateOrgAutoAssignment | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| registerNewAdmin | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| rejoinSiteIotEndpointZigbee | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| releaseSiteDeviceDhcpLease | 400 status, 401 message, 403 message, 404 status, 429 message |
| releaseSiteSsrDhcpLease | 400 status, 401 message, 403 message, 404 status, 429 message |
| removeSiteDeviceGbpTag | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| replaceOrgDevices | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| replaceSiteMapImage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| replaceSiteSleThreshold | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| reprovisionSiteAllDevices | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| reprovisionSiteOctermDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| resetSiteAllApsToUseRrm | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| resetSiteMlStatsByMap | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| restartOrgMxEdge | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| restartSiteDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| restartSiteMultipleDevices | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| restoreSiteDeviceBackupVersion | 400 text, 401 message, 403 message, 404 status, 429 message |
| restoreSiteMultipleDeviceBackupVersion | 400 text, 401 message, 403 message, 404 status, 429 message |
| revokeMspAdmin | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| revokeOrgAdmin | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| revokeOrgIssuedClientCertificates | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| revokeSdkInvite | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| rotateOrgCertificate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| runSiteApAutoplacement | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| runSiteSrxTopCommand | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| searchMspOrgGroup | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchMspOrgs | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgAlarms | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgAssets | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgBgpStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgClientFingerprints | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgDeviceEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgDeviceLastConfigs | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgDevices | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgGuestAuthorization | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgInventory | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgJsiAssetsAndContracts | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgJsiPbn | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgJsiSirt | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgMarvisClientEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgMarvisClientsStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgMistEdgeEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgMxEdges | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgNacClientEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgNacClients | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgOspfStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgOtherDeviceEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgPeerPathStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgPskPortalLogs | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgScepEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgSites | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgSwOrGwPorts | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgSystemEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgTunnelsStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgUserMacs | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgVars | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgVtepStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgWanClientEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgWanClients | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgWebhooksDeliveries | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgWiredClients | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgWirelessClientEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgWirelessClients | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchOrgWirelessClientSessions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteAlarms | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteAssets | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteBgpStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteCalls | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteDeviceConfigHistory | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteDeviceEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteDeviceFlows | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteDeviceLastConfigs | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteDevices | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteDiscoveredSwitches | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteDiscoveredSwitchesMetrics | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteFlows | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteGuestAuthorization | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteIotEndpoints | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteMarvisConfigActions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteMistEdgeEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteNacClientEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteNacClients | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteOspfStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteOtherDeviceEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteRogueEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteServicePathEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteSkyatpEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteSwOrGwPorts | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteSyntheticTest | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteSystemEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteVtepStats | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteWanClientEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteWanClients | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteWanUsage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteWebhooksDeliveries | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteWiredClients | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteWirelessClientEvents | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteWirelessClients | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteWirelessClientSessions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| searchSiteZoneSessions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| sendOrgNacClientCoA | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| sendSdkInviteEmail | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| sendSdkInviteSms | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| sendSiteDevicesArbitraryBleBeacon | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| sendSiteNacClientCoA | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| servicePingFromSsr | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| setOrgCustomBucket | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| setSiteDeviceIotPort | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| setSiteDevicesGbpTag | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| setSiteVcPort | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| setupOrgAtpIntegration | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| setupOrgCradlepointConnectionToMist | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| setupOrgJseIntegration | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| setupOrgZscalerIntegration | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| showSiteDeviceArpTable | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| showSiteDeviceBgpSummary | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| showSiteDeviceDhcpLeases | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| showSiteDeviceDot1xTable | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| showSiteDeviceEvpnDatabase | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| showSiteDeviceForwardingTable | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| showSiteDeviceMacTable | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| showSiteGatewayOspfDatabase | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| showSiteGatewayOspfInterfaces | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| showSiteGatewayOspfNeighbors | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| showSiteGatewayOspfSummary | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| showSiteSsrAndSrxRoutes | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| showSiteSsrAndSrxSessions | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| showSiteSsrServicePath | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| startInstallerLocateDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| startOrgPacketCapture | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| startSiteApAutoOrientation | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| startSiteAutoMapAssignment | 400 status, 401 message, 403 message, 404 status, 429 message |
| startSiteDeviceZigbeeEventTrail | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| startSiteDeviceZigbeePacketTrail | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| startSiteFlowCapture | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| startSiteLocateDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| startSiteMapAutoGeofence | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| startSiteMapAutoZone | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| startSiteMapsAutoGeofence | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| startSitePacketCapture | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| startSiteRecording | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| startSiteSwitchRadiusSyntheticTest | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| stopInstallerLocateDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| stopOrgPacketCapture | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| stopSiteDeviceZigbeeJoin | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| stopSiteFlowCapture | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| stopSiteLocateDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| stopSitePacketCapture | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| stopSiteRfdiagRecording | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| submitSiteMarvisConfigFeedback | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| subscribeOrgAlarmsReports | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| SubscribeSiteAlarms | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| suppressOrgAlarm | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| syncOrgCradlepointRouters | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| testOrgCradlepointConnection | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| testSiteSsrDnsResolution | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| testSiteWlanSmsGlobal | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| testSiteWlanTelstraSetup | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| testSiteWlanTwilioSetup | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| toogleSiteDeviceVcRoutingEnginesRole | 400 text, 401 message, 403 message, 404 status, 429 message |
| tracerouteFromDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| triggerSiteDeviceSyntheticTest | 400 status, 401 message, 403 message, 404 status, 429 message |
| triggerSiteSyntheticTest | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| troubleshootOrg | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| troubleshootSiteCall | 400 message + ambiguous guidance, 401 message, 403 message, 404 status + HTML guidance, 429 message |
| truncateOrgCrlFile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| twoFactor | 400 message + ambiguous guidance, 401 status, 403 message, 404 status, 429 message |
| udpateOrgAtpAllowedList | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| udpateOrgAtpBlockedList | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| udpateOrgAtpIntegration | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| unackOrgAllAlarms | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| unackOrgMultipleAlarms | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| unackSiteAlarm | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| unackSiteAllAlarms | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| unackSiteMultipleAlarms | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| unassignInstallerRecentlyClaimedDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| unassignOrgDeviceProfile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| unassignOrgMxEdgeFromSite | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| unauthorizeSiteMultipleClients | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| unauthorizeSiteWirelessClient | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| uninviteMspAdmin | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| uninviteOrgAdmin | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| unlinkOauth2Provider | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| unlinkOrgFromJuniperCustomerId | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| unregisterOrgMxEdge | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| unsubscribeOrgAlarmsReports | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| UnsubscribeSiteAlarms | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| unsuppressOrgSuppressedAlarms | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateApiToken | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateInstallerMap | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateInstallerVirtualChassisMember | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateMsp | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateMspAdmin | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateMspAdminInvite | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateMspOrg | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateMspOrgGroup | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateMspSso | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateMspSsoRole | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrg | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgAAMWProfile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgAdmin | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgAdminInvite | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgAlarmTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgAntivirusProfile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgApiToken | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgAptemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgAsset | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgAssetFilter | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgCradlepointConnectionToMist | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgDeviceProfile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgEvpnTopology | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgGatewayTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgGuestAuthorization | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgIdpProfile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgInventoryAssignment | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgInventoryModel | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgMarvisClientInvite | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgMistScep | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgMultiplePsks | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgMultipleUserMacs | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgMxEdge | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgMxEdgeCluster | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgMxEdgeUpgrade | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgMxTunnel | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgNacPortal | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgNacPortalTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgNacRule | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgNacTag | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgNetwork | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgNetworkTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgOauthAppAccount | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgOtherDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgOtherDevices | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgPsk | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgPskPortal | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgPskPortalTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgRfTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgSecIntelProfile | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgSecPolicy | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgSecurityZone | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgService | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgServicePolicy | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgSettings | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgSiteGroup | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgSiteTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgSso | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgSsoRole | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgTicket | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgUiSetting | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgUserMac | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgVpn | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgWebhook | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgWlan | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgWlanPortalTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgWxRule | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgWxTag | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgWxTunnel | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateOrgZonePolicy | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSdkClient | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSdkInvite | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSdkTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSelf | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSelfEmail | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteAsset | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteAssetFilter | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteBeacon | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteEvpnTopology | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteGuestAuthorization | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteInfo | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteLocalSwitchPortConfig | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteMap | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteMapStack | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteMultiplePsks | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteMxEdge | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteMxEdgeUpgrade | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSitePacketCapture | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSitePsk | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteRfdiagRecording | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteRssiZone | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteSettings | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteSleThreshold | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteUiSetting | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteVBeacon | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteVirtualChassisMember | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteWebhook | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteWlan | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteWlanPortalTemplate | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteWxRule | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteWxTag | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteWxTunnel | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| updateSiteZone | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| upgradeDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| upgradeDeviceBios | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| upgradeDeviceFPGA | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| upgradeOrgDevices | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| upgradeOrgJsiDevice | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| upgradeOrgMxEdges | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| upgradeOrgSsrs | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| upgradeSiteDevices | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| upgradeSiteDevicesBios | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| upgradeSiteDevicesFpga | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| upgradeSiteMxEdges | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| upgradeSsr | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| uploadOrgMxEdgeSupportFiles | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| uploadOrgNacPortalImage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| uploadOrgPskPortalImage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| UploadOrgTicketAttachment | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| uploadOrgWlanPortalImage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| uploadSiteDeviceSupportFile | 400 status, 401 message, 403 message, 404 status, 429 message |
| uploadSiteMxEdgeSupportFiles | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| uploadSiteWlanPortalImage | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| validateOrgIdpCredential | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| verifyAdminInvite | 400 message + ambiguous guidance, 401 message, 403 message, 404 message, 429 message |
| verifyOrgCustomBucket | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| verifyRecoverPassword | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| verifyRegistration | 400 message + ambiguous guidance, 401 message, 403 message, 404 message, 429 message |
| verifySelfEmail | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| verifyTwoFactor | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
| zeroizeSiteFipsAllAps | 400 message + ambiguous guidance, 401 message, 403 message, 404 status, 429 message |
