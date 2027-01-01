# Success response advisories

OAS 2611.1.5 · 1093 operations reviewed · 810 with at least one typed JSON response.

Counts cover distinct schema fields reachable per status. Alternative schemas and opaque branches are skipped. Free-form keys, formats, enums and semantic constraints are outside this check. Conditional fields retain their documented required status.

| Operation | Status and root | Required | Conditional | Skipped branches |
| --- | --- | ---: | ---: | ---: |
| acceptSiteApLocalizationData | 200 status only | 0 | 0 | 0 |
| ackOrgAlarm | 200 status only | 0 | 0 | 0 |
| ackOrgAllAlarms | 200 status only | 0 | 0 | 0 |
| ackOrgMultipleAlarms | 200 status only | 0 | 0 | 0 |
| ackSiteAlarm | 200 status only | 0 | 0 | 0 |
| ackSiteAllAlarms | 200 status only | 0 | 0 | 0 |
| AckSiteMultipleAlarms | 200 status only | 0 | 0 | 0 |
| activateSdkInvite | 200 object | 3 | 0 | 0 |
| addInstallerDeviceImage | 200 status only | 0 | 0 | 0 |
| addOrgInventory | 200 object | 10 | 0 | 0 |
| addOrgMxEdgeImage | 200 status only | 0 | 0 | 0 |
| addOrgOauthAppAccounts | 200 object | 2 | 0 | 1 |
| addOrgTicketComment | 200 object | 5 | 0 | 0 |
| addSiteDeviceGbpTag | 200 object | 0 | 0 | 0 |
| addSiteDeviceImage | 200 status only | 0 | 0 | 0 |
| addSiteMapImage | 200 status only | 0 | 0 | 0 |
| adoptOrgJsiDevice | 200 object | 1 | 0 | 0 |
| applySiteAutoMapAssignment | 200 object | 2 | 0 | 0 |
| arpFromDevice | 200 object | 1 | 0 | 0 |
| assignOrgDeviceProfile | 200 object | 1 | 0 | 0 |
| assignOrgMxEdgeToSite | 200 object | 1 | 0 | 0 |
| attachSiteAssetImage | 200 status only | 0 | 0 | 0 |
| bounceDevicePort | 200 status only | 0 | 0 | 0 |
| bounceOrgMxEdgeDataPorts | 200 status only | 0 | 0 | 0 |
| bulkAssignSiteApsToMap | 200 object | 0 | 0 | 0 |
| cableTestFromSwitch | 200 object | 1 | 0 | 0 |
| cancelOrgDeviceUpgrade | 200 status only | 0 | 0 | 0 |
| cancelOrgMxEdgeUpgrade | 200 status only | 0 | 0 | 0 |
| cancelOrgSsrUpgrade | 200 status only | 0 | 0 | 0 |
| cancelSiteAutoMapAssignment | 200 status only | 0 | 0 | 0 |
| cancelSiteDeviceUpgrade | 200 status only | 0 | 0 | 0 |
| cancelSiteMxEdgeUpgrade | 200 status only | 0 | 0 | 0 |
| changeSiteSwitchVcPortMode | 200 status only | 0 | 0 | 0 |
| claimInstallerDevices | 200 object | 10 | 0 | 0 |
| claimMspLicense | 200 object | 16 | 0 | 0 |
| claimOrgLicense | 200 object | 16 | 0 | 0 |
| claimOrgMxEdge | 200 object | 2 | 0 | 0 |
| clearAllLearnedMacsFromPortOnSwitch | 200 status only | 0 | 0 | 0 |
| clearBpduErrorsFromPortsOnSwitch | 200 status only | 0 | 0 | 0 |
| clearOrgCertificates | 200 status only | 0 | 0 | 0 |
| clearSiteApAutoOrient | 200 status only | 0 | 0 | 0 |
| clearSiteApAutoplacement | 200 status only | 0 | 0 | 0 |
| clearSiteAutoMapAssignment | 200 object | 2 | 0 | 0 |
| clearSiteDeviceDot1xSession | 200 object | 1 | 0 | 0 |
| clearSiteDeviceMacTable | 200 object | 1 | 0 | 0 |
| clearSiteDevicePendingVersion | 200 status only | 0 | 0 | 0 |
| clearSiteDevicePolicyHitCount | 200 object | 2 | 0 | 0 |
| clearSiteDeviceSession | 200 status only | 0 | 0 | 0 |
| clearSiteMlOverwriteForDevice | 200 status only | 0 | 0 | 0 |
| clearSiteMlOverwriteForMap | 200 status only | 0 | 0 | 0 |
| clearSiteMultipleDevicePendingVersion | 200 status only | 0 | 0 | 0 |
| clearSiteSsrArpCache | 200 object | 1 | 0 | 0 |
| clearSiteSsrBgpRoutes | 200 object | 1 | 0 | 0 |
| cloneOrg | 200 object | 1 | 0 | 0 |
| cloneOrgTemplate | 200 object | 1 | 0 | 0 |
| confirmSiteApLocalizationData | 200 status only | 0 | 0 | 0 |
| controlOrgMxEdgeServices | 200 status only | 0 | 0 | 0 |
| convertSiteVirtualChassisToVirtualMac | 200 status only | 0 | 0 | 0 |
| countMspAuditLogs | 200 object | 7 | 0 | 0 |
| countMspsMarvisActions | 200 object | 0 | 0 | 0 |
| countMspTickets | 200 object | 7 | 0 | 0 |
| countOrgAlarms | 200 object | 7 | 0 | 0 |
| countOrgAssetsByDistanceField | 200 object | 7 | 0 | 0 |
| countOrgAuditLogs | 200 object | 7 | 0 | 0 |
| countOrgBgpStats | 200 object | 7 | 0 | 0 |
| countOrgClientFingerprints | 200 object | 7 | 0 | 0 |
| countOrgDeviceEvents | 200 object | 7 | 0 | 0 |
| countOrgDeviceLastConfigs | 200 object | 7 | 0 | 0 |
| countOrgDevices | 200 object | 7 | 0 | 0 |
| countOrgGuestAuthorizations | 200 object | 7 | 0 | 0 |
| countOrgInventory | 200 object | 7 | 0 | 0 |
| countOrgJsiAssetsAndContracts | 200 object | 7 | 0 | 0 |
| countOrgJsiPbn | 200 object | 7 | 0 | 0 |
| countOrgJsiSirt | 200 object | 7 | 0 | 0 |
| countOrgMarvisClientEvents | 200 object | 7 | 0 | 0 |
| countOrgMarvisClientsStats | 200 object | 7 | 0 | 0 |
| countOrgMxEdges | 200 object | 7 | 0 | 0 |
| countOrgNacClientEvents | 200 object | 7 | 0 | 0 |
| countOrgNacClients | 200 object | 7 | 0 | 0 |
| countOrgOspfStats | 200 object | 7 | 0 | 0 |
| countOrgOtherDeviceEvents | 200 object | 7 | 0 | 0 |
| countOrgPeerPathStats | 200 object | 7 | 0 | 0 |
| countOrgPskPortalLogs | 200 object | 7 | 0 | 0 |
| countOrgSiteMxEdgeEvents | 200 object | 7 | 0 | 0 |
| countOrgSites | 200 object | 7 | 0 | 0 |
| countOrgSwOrGwPorts | 200 object | 7 | 0 | 0 |
| countOrgSystemEvents | 200 object | 7 | 0 | 0 |
| countOrgTickets | 200 object | 7 | 0 | 0 |
| countOrgTunnelsStats | 200 object | 7 | 0 | 0 |
| countOrgUserMacs | 200 object | 1 | 0 | 0 |
| countOrgVars | 200 object | 7 | 0 | 0 |
| countOrgVtepStats | 200 object | 7 | 0 | 0 |
| countOrgWanClientEvents | 200 object | 7 | 0 | 0 |
| countOrgWanClients | 200 object | 7 | 0 | 0 |
| countOrgWebhooksDeliveries | 200 object | 7 | 0 | 0 |
| countOrgWiredClients | 200 object | 7 | 0 | 0 |
| countOrgWirelessClientEvents | 200 object | 7 | 0 | 0 |
| countOrgWirelessClients | 200 object | 7 | 0 | 0 |
| countOrgWirelessClientsSessions | 200 object | 7 | 0 | 0 |
| countSiteAlarms | 200 object | 7 | 0 | 0 |
| countSiteApps | 200 object | 7 | 0 | 0 |
| countSiteAssets | 200 object | 7 | 0 | 0 |
| countSiteBgpStats | 200 object | 7 | 0 | 0 |
| countSiteCalls | 200 object | 7 | 0 | 0 |
| countSiteDeviceConfigHistory | 200 object | 7 | 0 | 0 |
| countSiteDeviceEvents | 200 object | 7 | 0 | 0 |
| countSiteDeviceLastConfig | 200 object | 7 | 0 | 0 |
| countSiteDevices | 200 object | 7 | 0 | 0 |
| countSiteDiscoveredSwitches | 200 object | 7 | 0 | 0 |
| countSiteGuestAuthorizations | 200 object | 7 | 0 | 0 |
| countSiteIotEndpoints | 200 object | 7 | 0 | 0 |
| countSiteMarvisConfigActions | 200 object | 7 | 0 | 0 |
| countSiteMxEdgeEvents | 200 object | 7 | 0 | 0 |
| countSiteNacClientEvents | 200 object | 7 | 0 | 0 |
| countSiteNacClients | 200 object | 7 | 0 | 0 |
| countSiteOspfStats | 200 object | 7 | 0 | 0 |
| countSiteOtherDeviceEvents | 200 object | 7 | 0 | 0 |
| countSiteRogueEvents | 200 object | 7 | 0 | 0 |
| countSiteServicePathEvents | 200 object | 7 | 0 | 0 |
| countSiteSkyatpEvents | 200 object | 7 | 0 | 0 |
| countSiteSwOrGwPorts | 200 object | 7 | 0 | 0 |
| countSiteSystemEvents | 200 object | 7 | 0 | 0 |
| countSiteVtepStats | 200 object | 7 | 0 | 0 |
| countSiteWanClientEvents | 200 object | 7 | 0 | 0 |
| countSiteWanClients | 200 object | 7 | 0 | 0 |
| countSiteWanUsage | 200 object | 7 | 0 | 0 |
| countSiteWebhooksDeliveries | 200 object | 7 | 0 | 0 |
| countSiteWiredClients | 200 object | 7 | 0 | 0 |
| countSiteWirelessClientEvents | 200 object | 7 | 0 | 0 |
| countSiteWirelessClients | 200 object | 7 | 0 | 0 |
| countSiteWirelessClientSessions | 200 object | 7 | 0 | 0 |
| countSiteZoneSessions | 200 object | 7 | 0 | 0 |
| createApiToken | 200 array | 0 | 0 | 0 |
| createInstallerMap | 200 object | 3 | 0 | 0 |
| createInstallerVirtualChassis | 200 object | 3 | 0 | 0 |
| createMsp | 200 object | 0 | 0 | 0 |
| createMspOrg | 200 object | 1 | 0 | 0 |
| createMspOrgGroup | 200 object | 1 | 0 | 0 |
| createMspSso | 200 object | 1 | 0 | 0 |
| createMspSsoRole | 200 object | 4 | 0 | 0 |
| createOrg | 200 object | 1 | 0 | 0 |
| createOrgAAMWProfile | 200 object | 0 | 0 | 0 |
| createOrgAlarmTemplate | 200 object | 3 | 0 | 0 |
| createOrgAntivirusProfile | 200 object | 1 | 0 | 0 |
| createOrgApiToken | 200 object | 3 | 0 | 0 |
| createOrgAptemplate | 200 object | 1 | 0 | 0 |
| createOrgAsset | 200 object | 2 | 0 | 0 |
| createOrgAssetFilter | 200 object | 1 | 0 | 0 |
| createOrgAsyncClaim | 200 object | 0 | 0 | 0 |
| createOrgDeviceProfile | 200 ambiguous or opaque | 0 | 0 | 0 |
| createOrgEvpnTopology | 200 object | 3 | 0 | 0 |
| createOrgGatewayHaCluster | 200 status only | 0 | 0 | 0 |
| createOrgGatewayTemplate | 200 object | 2 | 0 | 3 |
| createOrgIdpProfile | 200 object | 0 | 0 | 0 |
| createOrgJsiDeviceShellSession | 200 object | 2 | 0 | 0 |
| createOrgMarvisClientInvite | 200 object | 0 | 0 | 0 |
| createOrgMxEdge | 200 object | 5 | 0 | 3 |
| createOrgMxEdgeCluster | 200 object | 0 | 0 | 0 |
| createOrgMxTunnel | 200 object | 0 | 0 | 0 |
| createOrgNacPortal | 200 object | 0 | 0 | 0 |
| createOrgNacRule | 200 object | 2 | 0 | 0 |
| createOrgNacTag | 200 object | 2 | 0 | 1 |
| createOrgNetwork | 200 object | 1 | 0 | 1 |
| createOrgNetworkTemplate | 200 object | 7 | 0 | 7 |
| createOrgPsk | 200 object | 3 | 0 | 1 |
| createOrgPskPortal | 200 object | 2 | 0 | 1 |
| createOrgRfTemplate | 200 object | 1 | 0 | 0 |
| createOrgSecIntelProfile | 200 object | 0 | 0 | 0 |
| createOrgSecPolicy | 200 object | 8 | 0 | 18 |
| createOrgSecurityZone | 200 object | 1 | 0 | 0 |
| createOrgService | 200 object | 0 | 0 | 4 |
| createOrgServicePolicy | 200 object | 0 | 0 | 0 |
| createOrgSite | 200 object | 3 | 0 | 0 |
| createOrgSiteGroup | 200 object | 1 | 0 | 0 |
| createOrgSiteTemplate | 200 object | 0 | 0 | 0 |
| createOrgSso | 200 object | 1 | 0 | 0 |
| createOrgSsoRole | 200 object | 4 | 0 | 0 |
| createOrgTemplate | 200 object | 1 | 0 | 0 |
| createOrgTicket | 200 object | 5 | 0 | 0 |
| createOrgUiSettings | 200 object | 0 | 0 | 0 |
| createOrgUserMac | 200 object | 1 | 0 | 0 |
| createOrgVpn | 200 object | 2 | 0 | 0 |
| createOrgWebhook | 200 object | 0 | 0 | 0 |
| createOrgWirelessClientsBlocklist | 200 object | 1 | 0 | 0 |
| createOrgWlan | 200 object | 8 | 0 | 18 |
| createOrgWxRule | 200 object | 2 | 0 | 0 |
| createOrgWxTag | 200 object | 2 | 0 | 1 |
| createOrgWxTunnel | 200 object | 2 | 0 | 0 |
| createOrgZonePolicy | 200 object | 4 | 0 | 0 |
| createOrUpdateInstallerSites | 200 status only | 0 | 0 | 0 |
| createSdkInvite | 200 object | 1 | 0 | 0 |
| createSdkTemplate | 200 object | 1 | 0 | 0 |
| createSiteAsset | 200 object | 2 | 0 | 0 |
| createSiteAssetFilter | 200 object | 1 | 0 | 0 |
| createSiteBeacon | 200 object | 0 | 0 | 0 |
| createSiteDeviceHaCluster | 200 object | 2 | 0 | 0 |
| createSiteDeviceShellSession | 200 object | 2 | 0 | 0 |
| createSiteDeviceSnapshot | 200 status only | 0 | 0 | 0 |
| createSiteEvpnTopology | 200 object | 3 | 0 | 0 |
| createSiteMap | 200 object | 3 | 0 | 0 |
| createSiteMapStack | 200 object | 0 | 0 | 0 |
| createSitePsk | 200 object | 3 | 0 | 1 |
| createSiteRssiZone | 200 object | 3 | 0 | 0 |
| createSiteUiSettings | 200 object | 2 | 0 | 0 |
| createSiteVBeacon | 200 object | 0 | 0 | 0 |
| createSiteVirtualChassis | 200 status only | 0 | 0 | 0 |
| createSiteWatchedStations | 200 object | 1 | 0 | 0 |
| createSiteWebhook | 200 object | 0 | 0 | 0 |
| createSiteWirelessClientsAllowlist | 200 object | 1 | 0 | 0 |
| createSiteWirelessClientsBlocklist | 200 object | 1 | 0 | 0 |
| createSiteWlan | 200 object | 8 | 0 | 18 |
| createSiteWxRule | 200 object | 2 | 0 | 0 |
| createSiteWxTag | 200 object | 2 | 0 | 1 |
| createSiteWxTunnel | 200 object | 2 | 0 | 0 |
| createSiteZone | 200 object | 2 | 0 | 0 |
| deauthSiteWirelessClientsConnectedToARogue | 200 status only | 0 | 0 | 0 |
| deleteApiToken | 200 status only | 0 | 0 | 0 |
| deleteInstallerDeviceImage | 200 status only | 0 | 0 | 0 |
| deleteInstallerMap | 200 status only | 0 | 0 | 0 |
| deleteMsp | 200 status only | 0 | 0 | 0 |
| deleteMspLogo | 200 status only | 0 | 0 | 0 |
| deleteMspOrg | 200 status only | 0 | 0 | 0 |
| deleteMspOrgGroup | 200 status only | 0 | 0 | 0 |
| deleteMspSso | 200 status only | 0 | 0 | 0 |
| deleteMspSsoAdmins | 200 object | 0 | 0 | 0 |
| deleteMspSsoRole | 200 status only | 0 | 0 | 0 |
| deleteOrg | 200 status only | 0 | 0 | 0 |
| deleteOrgAAMWProfile | 200 status only | 0 | 0 | 0 |
| deleteOrgAlarmTemplate | 200 status only | 0 | 0 | 0 |
| deleteOrgAntivirusProfile | 200 status only | 0 | 0 | 0 |
| deleteOrgApiToken | 200 status only | 0 | 0 | 0 |
| deleteOrgAptemplate | 200 status only | 0 | 0 | 0 |
| deleteOrgAsset | 200 status only | 0 | 0 | 0 |
| deleteOrgAsset | 201 status only | 0 | 0 | 0 |
| deleteOrgAssetFilter | 200 status only | 0 | 0 | 0 |
| deleteOrgCradlepointConnection | 200 status only | 0 | 0 | 0 |
| deleteOrgDeviceProfile | 200 status only | 0 | 0 | 0 |
| deleteOrgEvpnTopology | 200 status only | 0 | 0 | 0 |
| deleteOrgGatewayHaCluster | 200 status only | 0 | 0 | 0 |
| deleteOrgGatewayTemplate | 200 status only | 0 | 0 | 0 |
| deleteOrgGuestAuthorization | 200 status only | 0 | 0 | 0 |
| deleteOrgIdpProfile | 200 status only | 0 | 0 | 0 |
| deleteOrgJseIntegration | 200 status only | 0 | 0 | 0 |
| deleteOrgMarvisClient | 200 status only | 0 | 0 | 0 |
| deleteOrgMarvisClientInvite | 200 status only | 0 | 0 | 0 |
| deleteOrgMultipleUserMacs | 200 status only | 0 | 0 | 0 |
| deleteOrgMxEdge | 200 status only | 0 | 0 | 0 |
| deleteOrgMxEdgeCluster | 200 status only | 0 | 0 | 0 |
| deleteOrgMxEdgeImage | 200 status only | 0 | 0 | 0 |
| deleteOrgMxTunnel | 200 status only | 0 | 0 | 0 |
| deleteOrgNacCrl | 200 status only | 0 | 0 | 0 |
| deleteOrgNacPortal | 200 status only | 0 | 0 | 0 |
| deleteOrgNacPortalImage | 200 status only | 0 | 0 | 0 |
| deleteOrgNacRule | 200 status only | 0 | 0 | 0 |
| deleteOrgNacTag | 200 status only | 0 | 0 | 0 |
| deleteOrgNetwork | 200 status only | 0 | 0 | 0 |
| deleteOrgNetworkTemplate | 200 status only | 0 | 0 | 0 |
| deleteOrgOauthAppAuthorization | 200 status only | 0 | 0 | 0 |
| deleteOrgOtherDevice | 200 status only | 0 | 0 | 0 |
| deleteOrgPsk | 200 status only | 0 | 0 | 0 |
| deleteOrgPskList | 200 status only | 0 | 0 | 0 |
| deleteOrgPskOldPassphrase | 200 object | 3 | 0 | 1 |
| deleteOrgPskPortal | 200 status only | 0 | 0 | 0 |
| deleteOrgPskPortalImage | 200 status only | 0 | 0 | 0 |
| deleteOrgRfTemplate | 200 status only | 0 | 0 | 0 |
| deleteOrgSecIntelProfile | 200 status only | 0 | 0 | 0 |
| deleteOrgSecPolicy | 200 status only | 0 | 0 | 0 |
| deleteOrgSecurityZone | 200 status only | 0 | 0 | 0 |
| deleteOrgService | 200 status only | 0 | 0 | 0 |
| deleteOrgServicePolicy | 200 status only | 0 | 0 | 0 |
| deleteOrgSiteGroup | 200 status only | 0 | 0 | 0 |
| deleteOrgSiteTemplate | 200 status only | 0 | 0 | 0 |
| deleteOrgSkyAtpIntegration | 200 status only | 0 | 0 | 0 |
| deleteOrgSso | 200 status only | 0 | 0 | 0 |
| deleteOrgSsoAdmins | 200 object | 0 | 0 | 0 |
| deleteOrgSsoRole | 200 status only | 0 | 0 | 0 |
| deleteOrgTemplate | 200 status only | 0 | 0 | 0 |
| deleteOrgUiSetting | 200 status only | 0 | 0 | 0 |
| deleteOrgUserMac | 200 status only | 0 | 0 | 0 |
| deleteOrgVpn | 200 status only | 0 | 0 | 0 |
| deleteOrgWebhook | 200 status only | 0 | 0 | 0 |
| deleteOrgWirelessClientsBlocklist | 200 status only | 0 | 0 | 0 |
| deleteOrgWlan | 200 status only | 0 | 0 | 0 |
| deleteOrgWlanPortalImage | 200 status only | 0 | 0 | 0 |
| deleteOrgWxRule | 200 status only | 0 | 0 | 0 |
| deleteOrgWxTag | 200 status only | 0 | 0 | 0 |
| deleteOrgWxTunnel | 200 status only | 0 | 0 | 0 |
| deleteOrgZonePolicy | 200 status only | 0 | 0 | 0 |
| deleteOrgZscalerIntegration | 200 status only | 0 | 0 | 0 |
| deleteSdkTemplate | 200 status only | 0 | 0 | 0 |
| deleteSelf | 200 status only | 0 | 0 | 0 |
| deleteSite | 200 status only | 0 | 0 | 0 |
| deleteSiteApAutoOrientation | 200 status only | 0 | 0 | 0 |
| deleteSiteApAutoplacement | 200 status only | 0 | 0 | 0 |
| deleteSiteAsset | 200 status only | 0 | 0 | 0 |
| deleteSiteAsset | 201 status only | 0 | 0 | 0 |
| deleteSiteAssetFilter | 200 status only | 0 | 0 | 0 |
| deleteSiteAssetImage | 200 status only | 0 | 0 | 0 |
| deleteSiteBeacon | 200 status only | 0 | 0 | 0 |
| deleteSiteDeviceHaCluster | 200 status only | 0 | 0 | 0 |
| deleteSiteDeviceImage | 200 status only | 0 | 0 | 0 |
| deleteSiteEvpnTopology | 200 status only | 0 | 0 | 0 |
| deleteSiteGuestAuthorization | 200 status only | 0 | 0 | 0 |
| deleteSiteLocalSwitchPortConfig | 200 status only | 0 | 0 | 0 |
| deleteSiteMap | 200 status only | 0 | 0 | 0 |
| deleteSiteMapAutoZone | 200 status only | 0 | 0 | 0 |
| deleteSiteMapImage | 200 status only | 0 | 0 | 0 |
| deleteSiteMapStack | 200 status only | 0 | 0 | 0 |
| deleteSiteMarvisConfigAction | 200 status only | 0 | 0 | 0 |
| deleteSiteMxEdge | 200 status only | 0 | 0 | 0 |
| deleteSitePsk | 200 status only | 0 | 0 | 0 |
| deleteSiteRfdiagRecording | 200 status only | 0 | 0 | 0 |
| deleteSiteRssiZone | 200 status only | 0 | 0 | 0 |
| deleteSiteUiSetting | 200 status only | 0 | 0 | 0 |
| deleteSiteVBeacon | 200 status only | 0 | 0 | 0 |
| deleteSiteVirtualChassis | 200 status only | 0 | 0 | 0 |
| deleteSiteWatchedStations | 200 status only | 0 | 0 | 0 |
| deleteSiteWebhook | 200 status only | 0 | 0 | 0 |
| deleteSiteWirelessClientsAllowlist | 200 status only | 0 | 0 | 0 |
| deleteSiteWirelessClientsBlocklist | 200 status only | 0 | 0 | 0 |
| deleteSiteWlan | 200 status only | 0 | 0 | 0 |
| deleteSiteWlanPortalImage | 200 status only | 0 | 0 | 0 |
| deleteSiteWxRule | 200 status only | 0 | 0 | 0 |
| deleteSiteWxTag | 200 status only | 0 | 0 | 0 |
| deleteSiteWxTunnel | 200 status only | 0 | 0 | 0 |
| deleteSiteZone | 200 status only | 0 | 0 | 0 |
| disableOrgE911Report | 200 object | 0 | 0 | 0 |
| disableOrgMistScep | 200 object | 0 | 0 | 0 |
| disconnectOrgMxEdgeTuntermAps | 200 status only | 0 | 0 | 0 |
| disconnectSiteMultipleClients | 200 status only | 0 | 0 | 0 |
| disconnectSiteWirelessClient | 200 status only | 0 | 0 | 0 |
| downloadMspSamlMetadata | 200 binary | 0 | 0 | 0 |
| downloadOrgNacPortalSamlMetadata | 200 binary | 0 | 0 | 0 |
| downloadOrgSamlMetadata | 200 binary | 0 | 0 | 0 |
| downloadSiteRfdiagRecording | 200 binary | 0 | 0 | 0 |
| enableOrgE911Report | 200 object | 0 | 0 | 0 |
| enableSiteDeviceZigbeeJoin | 200 object | 0 | 0 | 0 |
| exchangeOauthToken | 200 preview only | 0 | 0 | 0 |
| exportOrgSsrIdTokens | 200 object | 0 | 0 | 0 |
| exportSiteDevices | 200 binary | 0 | 0 | 0 |
| generateSecretFor2faVerification | 200 object | 0 | 0 | 0 |
| getAdminRegistrationInfo | 200 object | 0 | 0 | 0 |
| getApiToken | 200 object | 0 | 0 | 0 |
| getGatewayDefaultConfig | 200 object | 0 | 0 | 0 |
| getInstallerDeviceVirtualChassis | 200 object | 3 | 0 | 0 |
| getMspAdmin | 200 object | 2 | 0 | 0 |
| getMspDetails | 200 object | 0 | 0 | 0 |
| getMspInventoryByMac | 200 object | 6 | 0 | 0 |
| getMspOrg | 200 object | 1 | 0 | 0 |
| getMspOrgGroup | 200 object | 1 | 0 | 0 |
| getMspSamlMetadata | 200 object | 0 | 0 | 0 |
| getMspSle | 200 object | 3 | 0 | 1 |
| getMspSso | 200 object | 1 | 0 | 0 |
| getOauth2AuthorizationUrlForLogin | 200 object | 2 | 0 | 0 |
| getOauth2UrlForLinking | 200 object | 2 | 0 | 0 |
| getOauthAuthorization | 200 preview only | 0 | 0 | 0 |
| getOrg | 200 object | 1 | 0 | 0 |
| getOrg128TRegistrationCommands | 200 object | 0 | 0 | 0 |
| getOrgAAMWProfile | 200 object | 0 | 0 | 0 |
| getOrgAlarmTemplate | 200 object | 3 | 0 | 0 |
| getOrgAntivirusProfile | 200 object | 1 | 0 | 0 |
| getOrgAoscxRegisterCmd | 200 object | 0 | 0 | 0 |
| getOrgApiToken | 200 object | 3 | 0 | 0 |
| getOrgApplicationList | 200 array | 3 | 0 | 0 |
| getOrgAptemplate | 200 object | 1 | 0 | 0 |
| getOrgAsset | 200 object | 2 | 0 | 0 |
| getOrgAssetFilter | 200 object | 1 | 0 | 0 |
| getOrgAsyncClaimStatus | 200 object | 0 | 0 | 0 |
| getOrgCapturingStatus | 200 object | 2 | 0 | 0 |
| getOrgCrlFile | 200 binary | 0 | 0 | 0 |
| getOrgCurrentMatchingClientsOfAWxTag | 200 array | 2 | 0 | 0 |
| getOrgDeviceProfile | 200 ambiguous or opaque | 0 | 0 | 0 |
| getOrgDeviceUpgrade | 200 object | 0 | 0 | 0 |
| getOrgE911Report | 200 object | 0 | 0 | 0 |
| getOrgEdgeconnectRegisterCmd | 200 object | 0 | 0 | 0 |
| getOrgEvpnTopology | 200 object | 3 | 0 | 0 |
| getOrgGatewayTemplate | 200 object | 2 | 0 | 3 |
| getOrgGuestAuthorization | 200 object | 0 | 0 | 0 |
| getOrgIdpProfile | 200 object | 0 | 0 | 0 |
| getOrgInventory | 200 array | 0 | 0 | 0 |
| getOrgJseInfo | 200 object | 0 | 0 | 0 |
| getOrgJseIntegration | 200 object | 0 | 0 | 0 |
| getOrgJuniperDevicesCommand | 200 object | 1 | 0 | 0 |
| GetOrgLicenseAsyncClaimStatus | 200 object | 0 | 0 | 0 |
| getOrgLicensesBySite | 200 array | 3 | 0 | 0 |
| getOrgLicensesSummary | 200 object | 0 | 0 | 0 |
| getOrgMarvisClientInsights | 200 object | 0 | 0 | 0 |
| getOrgMarvisClientInvite | 200 object | 0 | 0 | 0 |
| getOrgMistScep | 200 object | 0 | 0 | 0 |
| getOrgMxEdge | 200 object | 5 | 0 | 3 |
| getOrgMxEdgeCluster | 200 object | 0 | 0 | 0 |
| getOrgMxEdgeStats | 200 object | 0 | 0 | 0 |
| getOrgMxEdgeUpgrade | 200 object | 10 | 0 | 0 |
| getOrgMxEdgeUpgradeInfo | 200 array | 2 | 0 | 0 |
| getOrgMxEdgeVmParams | 200 object | 0 | 0 | 0 |
| getOrgMxTunnel | 200 object | 0 | 0 | 0 |
| getOrgNacCrl | 200 object | 0 | 0 | 0 |
| getOrgNacPortal | 200 object | 0 | 0 | 0 |
| getOrgNacPortalSamlMetadata | 200 object | 0 | 0 | 0 |
| getOrgNacRule | 200 object | 2 | 0 | 0 |
| getOrgNacTag | 200 object | 2 | 0 | 1 |
| getOrgNetwork | 200 object | 1 | 0 | 1 |
| getOrgNetworkTemplate | 200 object | 7 | 0 | 7 |
| getOrgOauthAppLinkedStatus | 200 object | 2 | 0 | 1 |
| getOrgOtherDevice | 200 object | 0 | 0 | 0 |
| getOrgOtherDeviceStats | 200 object | 0 | 0 | 0 |
| getOrgPsk | 200 object | 3 | 0 | 1 |
| getOrgPskPortal | 200 object | 2 | 0 | 1 |
| getOrgRfTemplate | 200 object | 1 | 0 | 0 |
| getOrgSamlMetadata | 200 object | 0 | 0 | 0 |
| getOrgSecIntelProfile | 200 object | 0 | 0 | 0 |
| getOrgSecPolicy | 200 object | 8 | 0 | 18 |
| getOrgSecurityZone | 200 object | 1 | 0 | 0 |
| getOrgService | 200 object | 0 | 0 | 4 |
| getOrgServicePolicy | 200 object | 0 | 0 | 0 |
| getOrgSettings | 200 object | 4 | 0 | 3 |
| getOrgSiteGroup | 200 object | 1 | 0 | 0 |
| getOrgSitesSle | 200 ambiguous or opaque | 0 | 0 | 0 |
| getOrgSiteTemplate | 200 object | 0 | 0 | 0 |
| getOrgSkyAtpIntegration | 200 object | 0 | 0 | 0 |
| getOrgSle | 200 object | 3 | 0 | 1 |
| getOrgSslProxyCert | 200 object | 0 | 0 | 0 |
| getOrgSso | 200 object | 1 | 0 | 0 |
| getOrgSsoRole | 200 object | 4 | 0 | 0 |
| getOrgSsrRegistrationCommands | 200 object | 0 | 0 | 0 |
| getOrgSsrUpgrade | 200 object | 9 | 0 | 0 |
| getOrgStats | 200 object | 18 | 0 | 0 |
| getOrgTemplate | 200 object | 1 | 0 | 0 |
| getOrgTicket | 200 object | 5 | 0 | 0 |
| GetOrgTicketAttachment | 200 object | 0 | 0 | 0 |
| getOrgUiSetting | 200 object | 0 | 0 | 0 |
| getOrgUserMac | 200 object | 1 | 0 | 0 |
| getOrgVpn | 200 object | 2 | 0 | 0 |
| getOrgWebhook | 200 object | 0 | 0 | 0 |
| getOrgWLAN | 200 object | 8 | 0 | 18 |
| getOrgWxRule | 200 object | 2 | 0 | 0 |
| getOrgWxTag | 200 object | 2 | 0 | 1 |
| getOrgWxTunnel | 200 object | 2 | 0 | 0 |
| getOrgZonePolicy | 200 object | 4 | 0 | 0 |
| getOrgZscalerIntegration | 200 object | 0 | 0 | 0 |
| getSdkInvite | 200 object | 1 | 0 | 0 |
| getSdkInviteQrCode | 200 binary | 0 | 0 | 0 |
| getSdkTemplate | 200 object | 1 | 0 | 0 |
| getSelf | 200 object | 2 | 0 | 0 |
| getSelfApiUsage | 200 object | 2 | 0 | 0 |
| getSelfLoginFailures | 200 object | 0 | 0 | 0 |
| getSiteAllClientsStatsByDevice | 200 array | 13 | 0 | 0 |
| getSiteAnomalyEventsForClient | 200 object | 9 | 0 | 0 |
| getSiteAnomalyEventsForDevice | 200 object | 9 | 0 | 0 |
| getSiteApAutoOrientation | 200 object | 0 | 0 | 0 |
| getSiteApAutoPlacement | 200 object | 0 | 0 | 0 |
| getSiteApplicationList | 200 array | 3 | 0 | 0 |
| getSiteAsset | 200 object | 2 | 0 | 0 |
| getSiteAssetFilter | 200 object | 1 | 0 | 0 |
| getSiteAssetsOfInterest | 200 array | 0 | 0 | 0 |
| getSiteAssetStats | 200 object | 1 | 0 | 0 |
| getSiteAutoMapAssignmentStatus | 200 object | 1 | 0 | 0 |
| getSiteBeacon | 200 object | 0 | 0 | 0 |
| getSiteBeamCoverageOverview | 200 object | 6 | 0 | 0 |
| getSiteCallsSummary | 200 object | 0 | 0 | 0 |
| getSiteCapturingStatus | 200 object | 2 | 0 | 0 |
| getSiteChannelScores | 200 object | 9 | 0 | 0 |
| getSiteCurrentChannelPlanning | 200 object | 14 | 0 | 0 |
| getSiteCurrentRrmConsiderations | 200 object | 6 | 0 | 0 |
| getSiteDefaultPlfForModels | 200 array | 0 | 0 | 0 |
| getSiteDevice | 200 ambiguous or opaque | 0 | 0 | 0 |
| getSiteDeviceConfigCmd | 200 object | 1 | 0 | 0 |
| getSiteDeviceDerivedConfig | 200 object | 0 | 0 | 0 |
| GetSiteDeviceHaClusterNode | 200 object | 2 | 0 | 0 |
| getSiteDeviceIotPort | 200 object | 0 | 0 | 0 |
| getSiteDeviceStats | 200 ambiguous or opaque | 0 | 0 | 0 |
| getSiteDeviceSyntheticTest | 200 object | 0 | 0 | 0 |
| getSiteDeviceUpgrade | 200 object | 1 | 0 | 0 |
| getSiteDeviceVirtualChassis | 200 object | 3 | 0 | 0 |
| getSiteDeviceZtpPassword | 200 object | 1 | 0 | 0 |
| getSiteDiscoveredAssetByMap | 200 array | 1 | 0 | 0 |
| getSiteEventsForClient | 200 object | 7 | 0 | 0 |
| getSiteEvpnTopology | 200 object | 3 | 0 | 0 |
| getSiteFlowCaptureStatus | 200 object | 0 | 0 | 0 |
| getSiteGatewayMetrics | 200 object | 0 | 0 | 0 |
| getSiteGuestAuthorization | 200 object | 0 | 0 | 0 |
| getSiteInfo | 200 object | 3 | 0 | 0 |
| getSiteInsightCallMetrics | 200 object | 7 | 0 | 0 |
| getSiteInsightMetrics | 200 object | 3 | 0 | 1 |
| getSiteInsightMetricsForAP | 200 object | 4 | 0 | 1 |
| getSiteInsightMetricsForClient | 200 object | 3 | 0 | 1 |
| getSiteInsightMetricsForDevice | 200 object | 4 | 0 | 1 |
| getSiteInsightMetricsForGateway | 200 object | 4 | 0 | 1 |
| getSiteInsightMetricsForMxEdge | 200 object | 4 | 0 | 1 |
| getSiteInsightMetricsForSite | 200 object | 3 | 0 | 0 |
| getSiteInsightMetricsForSwitch | 200 object | 4 | 0 | 1 |
| getSiteJseInfo | 200 object | 0 | 0 | 0 |
| getSiteLicenseUsage | 200 object | 7 | 0 | 0 |
| getSiteMachineLearningCurrentStat | 200 array | 0 | 0 | 0 |
| getSiteMap | 200 object | 3 | 0 | 0 |
| getSiteMapAutoZoneStatus | 200 object | 0 | 0 | 0 |
| getSiteMapStack | 200 object | 0 | 0 | 0 |
| getSiteMxEdge | 200 status only | 0 | 0 | 0 |
| getSiteMxEdgeStats | 200 object | 0 | 0 | 0 |
| getSiteMxEdgeUpgrade | 200 object | 10 | 0 | 0 |
| getSitePsk | 200 object | 3 | 0 | 1 |
| getSiteRfdiagRecording | 200 array | 10 | 0 | 0 |
| getSiteRogueAP | 200 object | 2 | 0 | 0 |
| getSiteRssiZone | 200 array | 3 | 0 | 0 |
| getSiteRssiZoneStats | 200 object | 10 | 0 | 0 |
| getSiteRunningSpectrumAnalysis | 200 object | 0 | 0 | 0 |
| getSiteSdkStats | 200 object | 10 | 0 | 0 |
| getSiteSdkStatsByMap | 200 array | 7 | 0 | 0 |
| getSiteSetting | 200 object | 9 | 0 | 14 |
| getSiteSettingDerived | 200 object | 9 | 0 | 14 |
| getSiteSiteRfdiagRecording | 200 array | 10 | 0 | 0 |
| getSiteSleClassifierDetails | 200 object | 22 | 0 | 2 |
| getSiteSleClassifierSummaryTrend | 200 object | 11 | 0 | 2 |
| getSiteSleHistogram | 200 object | 7 | 0 | 0 |
| getSiteSleImpactSummary | 200 object | 35 | 0 | 0 |
| getSiteSleSummary | 200 object | 30 | 0 | 5 |
| getSiteSleSummaryTrend | 200 object | 19 | 0 | 5 |
| getSiteSleThreshold | 200 object | 0 | 0 | 0 |
| getSiteSsrUpgrade | 200 object | 9 | 0 | 0 |
| getSiteStats | 200 object | 20 | 0 | 0 |
| getSiteSwitchesMetrics | 200 object | 0 | 0 | 0 |
| getSiteUiSetting | 200 object | 2 | 0 | 0 |
| getSiteVBeacon | 200 object | 0 | 0 | 0 |
| getSiteWebhook | 200 object | 0 | 0 | 0 |
| getSiteWirelessClientsStatsByMap | 200 array | 13 | 0 | 0 |
| getSiteWirelessClientStats | 200 ambiguous or opaque | 0 | 0 | 0 |
| getSiteWlan | 200 object | 8 | 0 | 18 |
| getSiteWxRule | 200 object | 2 | 0 | 0 |
| getSiteWxRulesUsage | 200 array | 9 | 5 | 0 |
| getSiteWxTag | 200 object | 2 | 0 | 1 |
| getSiteWxTunnel | 200 object | 2 | 0 | 0 |
| getSiteZone | 200 object | 2 | 0 | 0 |
| getSiteZoneStats | 200 object | 10 | 0 | 0 |
| grantOauthAuthorization | No explicit success | — | — | — |
| importInstallerMap | 200 object | 16 | 0 | 0 |
| importOrgAssets | 200 status only | 0 | 0 | 0 |
| importOrgMaps | 200 object | 16 | 0 | 0 |
| importOrgMapToSite | 200 object | 16 | 0 | 0 |
| importOrgNacCrl | 200 object | 0 | 0 | 0 |
| importOrgPsks | 200 array | 3 | 0 | 1 |
| importOrgUserMacs | 200 object | 0 | 0 | 0 |
| importSiteAssets | 200 status only | 0 | 0 | 0 |
| importSiteDevices | 200 array | 0 | 0 | 1 |
| importSiteMaps | 200 object | 16 | 0 | 0 |
| importSitePsks | 200 array | 3 | 0 | 1 |
| importSiteWayfindings | 200 status only | 0 | 0 | 0 |
| initiateSiteAnalyzeSpectrum | 200 object | 1 | 0 | 0 |
| inviteMspAdmin | 200 object | 2 | 0 | 0 |
| inviteOrgAdmin | 200 status only | 0 | 0 | 0 |
| kickSiteDeviceZigbeeClients | 200 status only | 0 | 0 | 0 |
| linkOauth2MistAccount | 200 object | 2 | 0 | 0 |
| linkOrgToJuniperJuniperAccount | 200 object | 0 | 0 | 0 |
| listAlarmDefinitions | 200 array | 5 | 0 | 0 |
| listAlarmSubscriptions | 200 array | 1 | 0 | 0 |
| listApChannels | 200 object | 0 | 0 | 0 |
| listApiTokens | 200 array | 0 | 0 | 0 |
| listApLedDefinition | 200 array | 4 | 0 | 0 |
| listApLEslVersions | 200 array | 0 | 0 | 0 |
| listAppCategoryDefinitions | 200 array | 2 | 0 | 0 |
| listApplications | 200 array | 0 | 0 | 0 |
| listAppSubCategoryDefinitions | 200 array | 3 | 0 | 0 |
| listClientEventsDefinitions | 200 array | 2 | 0 | 0 |
| listCountryCodes | 200 array | 4 | 0 | 0 |
| listDeviceEventsDefinitions | 200 array | 2 | 0 | 0 |
| listDeviceModels | 200 array | 0 | 0 | 1 |
| listFingerprintTypes | 200 object | 0 | 0 | 0 |
| listGatewayApplications | 200 array | 0 | 0 | 0 |
| listInsightMetrics | 200 object | 0 | 0 | 0 |
| listInstallerAlarmTemplates | 200 array | 0 | 0 | 0 |
| listInstallerDeviceProfiles | 200 array | 0 | 0 | 0 |
| listInstallerListOfRecentlyClaimedDevices | 200 array | 0 | 0 | 0 |
| listInstallerMaps | 200 array | 3 | 0 | 0 |
| listInstallerRfTemplatesNames | 200 array | 0 | 0 | 0 |
| listInstallerSiteGroups | 200 array | 0 | 0 | 0 |
| listInstallerSites | 200 array | 6 | 0 | 0 |
| listLicenseTypes | 200 array | 0 | 0 | 0 |
| listMarvisClientEventsDefinitions | 200 array | 0 | 0 | 0 |
| listMarvisClientVersions | 200 array | 0 | 0 | 0 |
| listMspAdmins | 200 array | 2 | 0 | 0 |
| listMspAuditLogs | 200 object | 8 | 0 | 0 |
| listMspLicenses | 200 object | 0 | 0 | 0 |
| listMspOrgGroups | 200 array | 1 | 0 | 0 |
| listMspOrgLicenses | 200 object | 0 | 0 | 0 |
| listMspOrgs | 200 array | 1 | 0 | 0 |
| listMspOrgStats | 200 array | 18 | 0 | 0 |
| listMspSsoLatestFailures | 200 object | 4 | 0 | 0 |
| listMspSsoRoles | 200 array | 4 | 0 | 0 |
| listMspSsos | 200 array | 1 | 0 | 0 |
| listMspTickets | 200 array | 5 | 0 | 0 |
| listMxEdgeEventsDefinitions | 200 array | 2 | 0 | 0 |
| listMxEdgeModels | 200 array | 0 | 0 | 0 |
| listNacEventsDefinitions | 200 array | 0 | 0 | 0 |
| listOrgAAMWProfiles | 200 array | 0 | 0 | 0 |
| listOrgAdmins | 200 array | 2 | 0 | 0 |
| listOrgAlarmTemplates | 200 array | 3 | 0 | 0 |
| listOrgAntivirusProfiles | 200 array | 1 | 0 | 0 |
| listOrgApiTokens | 200 array | 3 | 0 | 0 |
| listOrgApsMacs | 200 array | 2 | 0 | 0 |
| listOrgAptemplates | 200 array | 1 | 0 | 0 |
| listOrgAssetFilters | 200 array | 1 | 0 | 0 |
| listOrgAssets | 200 array | 2 | 0 | 0 |
| listOrgAssetsStats | 200 array | 1 | 0 | 0 |
| listOrgAsyncClaims | 200 object | 0 | 0 | 0 |
| listOrgAuditLogs | 200 object | 8 | 0 | 0 |
| listOrgAuditLogsLegacy | 200 object | 8 | 0 | 0 |
| listOrgAvailableDeviceVersions | 200 array | 2 | 0 | 0 |
| listOrgAvailableSsrVersions | 200 array | 2 | 0 | 0 |
| listOrgCertificates | 200 object | 1 | 0 | 0 |
| listOrgDeviceProfiles | 200 array | 0 | 0 | 1 |
| listOrgDevices | 200 object | 3 | 0 | 0 |
| listOrgDevicesStats | 200 array | 0 | 0 | 1 |
| listOrgDevicesSummary | 200 object | 0 | 0 | 0 |
| listOrgDeviceUpgrades | 200 array | 0 | 0 | 0 |
| listOrgEvpnTopologies | 200 array | 0 | 0 | 0 |
| listOrgGatewayTemplates | 200 array | 2 | 0 | 3 |
| listOrgGuestAuthorizations | 200 array | 0 | 0 | 0 |
| listOrgIdpProfiles | 200 array | 0 | 0 | 0 |
| listOrgIssuedClientCertificates | 200 object | 0 | 0 | 0 |
| listOrgJsiDevices | 200 array | 0 | 0 | 0 |
| listOrgJsiPastPurchases | 200 array | 0 | 0 | 0 |
| listOrgMarvisClientInvites | 200 array | 0 | 0 | 0 |
| listOrgMxEdgeClusters | 200 array | 0 | 0 | 0 |
| listOrgMxEdges | 200 array | 5 | 0 | 3 |
| listOrgMxEdgesStats | 200 array | 0 | 0 | 0 |
| listOrgMxEdgeUpgrades | 200 array | 10 | 0 | 0 |
| listOrgMxTunnels | 200 array | 0 | 0 | 0 |
| listOrgNacPortals | 200 array | 0 | 0 | 0 |
| listOrgNacPortalSsoLatestFailures | 200 object | 4 | 0 | 0 |
| listOrgNacRules | 200 array | 2 | 0 | 0 |
| listOrgNacTags | 200 array | 2 | 0 | 1 |
| listOrgNetworks | 200 array | 1 | 0 | 1 |
| listOrgNetworkTemplates | 200 array | 7 | 0 | 7 |
| listOrgOtherDevices | 200 array | 0 | 0 | 0 |
| listOrgPacketCaptures | 200 object | 7 | 0 | 0 |
| listOrgPmaDashboards | 200 array | 0 | 0 | 0 |
| listOrgPskPortalLogs | 200 object | 0 | 0 | 0 |
| listOrgPskPortals | 200 array | 2 | 0 | 1 |
| listOrgPsks | 200 array | 3 | 0 | 1 |
| listOrgRfTemplates | 200 array | 1 | 0 | 0 |
| listOrgSecIntelProfiles | 200 array | 0 | 0 | 0 |
| listOrgSecPolicies | 200 array | 8 | 0 | 18 |
| listOrgSecurityZones | 200 array | 1 | 0 | 0 |
| listOrgServicePolicies | 200 array | 0 | 0 | 0 |
| listOrgServices | 200 array | 0 | 0 | 4 |
| listOrgSiteGroups | 200 array | 1 | 0 | 0 |
| listOrgSites | 200 array | 3 | 0 | 0 |
| listOrgSiteStats | 200 array | 20 | 0 | 0 |
| listOrgSiteTemplates | 200 array | 0 | 0 | 0 |
| listOrgSsoLatestFailures | 200 object | 4 | 0 | 0 |
| listOrgSsoRoles | 200 array | 4 | 0 | 0 |
| listOrgSsos | 200 array | 1 | 0 | 0 |
| listOrgSsrUpgrades | 200 array | 11 | 0 | 0 |
| listOrgSuppressedAlarms | 200 object | 0 | 0 | 0 |
| listOrgTemplates | 200 array | 1 | 0 | 0 |
| listOrgTickets | 200 array | 5 | 0 | 0 |
| listOrgUiSettings | 200 array | 0 | 0 | 0 |
| listOrgVpns | 200 array | 2 | 0 | 0 |
| listOrgWebhooks | 200 array | 0 | 0 | 0 |
| listOrgWlans | 200 array | 8 | 0 | 18 |
| listOrgWxRules | 200 array | 2 | 0 | 0 |
| listOrgWxTags | 200 array | 2 | 0 | 1 |
| listOrgWxTunnels | 200 array | 2 | 0 | 0 |
| listOrgZonePolicies | 200 array | 4 | 0 | 0 |
| listOtherDeviceEventsDefinitions | 200 array | 2 | 0 | 0 |
| listSdkInvites | 200 array | 1 | 0 | 0 |
| listSdkTemplates | 200 array | 1 | 0 | 0 |
| listSelfAuditLogs | 200 object | 13 | 0 | 0 |
| listSiteAAMWProfilesDerived | 200 array | 1 | 0 | 0 |
| listSiteAllGuestAuthorizations | 200 array | 0 | 0 | 0 |
| listSiteAllGuestAuthorizationsDerived | 200 array | 0 | 0 | 0 |
| listSiteAnomalyEvents | 200 object | 9 | 0 | 0 |
| listSiteAntivirusProfilesDerived | 200 array | 1 | 0 | 0 |
| listSiteApps | 200 array | 3 | 0 | 0 |
| listSiteApTemplatesDerived | 200 array | 1 | 0 | 0 |
| listSiteAssetFilters | 200 array | 1 | 0 | 0 |
| listSiteAssets | 200 array | 2 | 0 | 0 |
| listSiteAssetsStats | 200 array | 1 | 0 | 0 |
| listSiteAvailableDeviceVersions | 200 array | 2 | 0 | 0 |
| listSiteBeacons | 200 array | 0 | 0 | 0 |
| listSiteBeaconsStats | 200 array | 7 | 0 | 0 |
| listSiteCurrentRrmNeighbors | 200 object | 4 | 0 | 0 |
| listSiteDeviceProfilesDerived | 200 array | 0 | 0 | 1 |
| listSiteDeviceRadioChannels | 200 object | 11 | 0 | 0 |
| listSiteDevices | 200 array | 0 | 0 | 1 |
| listSiteDevicesStats | 200 array | 0 | 0 | 1 |
| listSiteDeviceUpgrades | 200 array | 1 | 0 | 0 |
| listSiteDiscoveredAssets | 200 array | 2 | 0 | 0 |
| listSiteDiscoveredSwitchesMetrics | 200 object | 20 | 0 | 0 |
| listSiteEvpnTopologies | 200 array | 0 | 0 | 0 |
| listSiteGatewayTemplatesDerived | 200 array | 2 | 0 | 3 |
| listSiteIdpProfilesDerived | 200 array | 1 | 0 | 0 |
| listSiteLanguages | 200 array | 3 | 0 | 0 |
| listSiteMaps | 200 array | 3 | 0 | 0 |
| listSiteMapStacks | 200 array | 0 | 0 | 0 |
| listSiteMxEdges | 200 array | 5 | 0 | 3 |
| listSiteMxEdgesStats | 200 array | 0 | 0 | 0 |
| listSiteMxEdgeUpgrades | 200 array | 10 | 0 | 0 |
| listSiteNetworksDerived | 200 array | 1 | 0 | 1 |
| listSiteNetworkTemplatesDerived | 200 object | 7 | 0 | 7 |
| listSiteOtherDevices | 200 array | 0 | 0 | 0 |
| listSitePacketCaptures | 200 object | 7 | 0 | 0 |
| listSitePsks | 200 array | 3 | 0 | 1 |
| listSiteRfTemplatesDerived | 200 array | 1 | 0 | 0 |
| listSiteRoamingEvents | 200 object | 10 | 0 | 0 |
| listSiteRogueAPs | 200 object | 9 | 0 | 0 |
| listSiteRogueClients | 200 object | 11 | 0 | 0 |
| listSiteRrmEvents | 200 object | 16 | 0 | 0 |
| listSiteRssiZones | 200 array | 3 | 0 | 0 |
| listSiteRssiZonesStats | 200 array | 3 | 0 | 0 |
| listSiteSecIntelProfilesDerived | 200 array | 0 | 0 | 0 |
| listSiteSecurityZonesDerived | 200 array | 1 | 0 | 0 |
| listSiteServicePoliciesDerived | 200 array | 0 | 0 | 0 |
| listSiteServicesDerived | 200 array | 0 | 0 | 4 |
| listSiteSiteTemplatesDerived | 200 array | 0 | 0 | 0 |
| listSiteSleImpactedApplications | 200 object | 0 | 0 | 0 |
| listSiteSleImpactedAps | 200 object | 14 | 0 | 0 |
| listSiteSleImpactedChassis | 200 object | 0 | 0 | 0 |
| listSiteSleImpactedGateways | 200 object | 0 | 0 | 0 |
| listSiteSleImpactedInterfaces | 200 object | 0 | 0 | 0 |
| listSiteSleImpactedSwitches | 200 object | 0 | 0 | 0 |
| listSiteSleImpactedWiredClients | 200 object | 0 | 0 | 0 |
| listSiteSleImpactedWirelessClients | 200 object | 8 | 0 | 0 |
| listSiteSleMetricClassifiers | 200 array | 0 | 0 | 0 |
| listSiteSlesMetrics | 200 object | 2 | 0 | 0 |
| listSiteSpectrumAnalysis | 200 object | 0 | 0 | 0 |
| listSiteTroubleshootCalls | 200 object | 0 | 0 | 0 |
| listSiteUiSettingDerived | 200 object | 2 | 0 | 0 |
| listSiteUiSettings | 200 array | 2 | 0 | 0 |
| listSiteUnconnectedClientStats | 200 array | 5 | 0 | 0 |
| listSiteVBeacons | 200 array | 0 | 0 | 0 |
| listSiteVpnsDerived | 200 array | 2 | 0 | 0 |
| listSiteWebhooks | 200 array | 0 | 0 | 0 |
| listSiteWirelessClientsStats | 200 array | 0 | 0 | 1 |
| listSiteWlans | 200 array | 8 | 0 | 18 |
| listSiteWlansDerived | 200 array | 8 | 0 | 18 |
| listSiteWxRules | 200 array | 2 | 0 | 0 |
| ListSiteWxRulesDerived | 200 array | 2 | 0 | 0 |
| listSiteWxTags | 200 array | 2 | 0 | 1 |
| listSiteWxTunnels | 200 array | 2 | 0 | 0 |
| listSiteZonePoliciesDerived | 200 array | 4 | 0 | 0 |
| listSiteZones | 200 array | 2 | 0 | 0 |
| listSiteZonesStats | 200 array | 7 | 0 | 0 |
| listStates | 200 array | 0 | 0 | 0 |
| listSupportedOtherDeviceModels | 200 array | 0 | 0 | 0 |
| listSystemEventsDefinitions | 200 array | 2 | 0 | 0 |
| listTrafficTypes | 200 array | 0 | 0 | 0 |
| listWebhookTopics | 200 array | 0 | 0 | 0 |
| login | 200 object | 0 | 0 | 0 |
| loginOauth2 | 200 status only | 0 | 0 | 0 |
| logout | 200 object | 0 | 0 | 0 |
| lookup | 200 object | 0 | 0 | 0 |
| manageMspOrgs | 200 status only | 0 | 0 | 0 |
| monitorSiteDeviceTraffic | 200 object | 2 | 0 | 0 |
| moveOrDeleteMspLicenseToAnotherOrg | 200 status only | 0 | 0 | 0 |
| moveOrDeleteOrgLicenseToAnotherOrg | 200 status only | 0 | 0 | 0 |
| optimizeInstallerRrm | 200 status only | 0 | 0 | 0 |
| optimizeSiteRrm | 200 status only | 0 | 0 | 0 |
| overwriteSiteMlForDevice | 200 array | 0 | 0 | 0 |
| overwriteSiteMlForMap | 200 array | 0 | 0 | 0 |
| pingFromDevice | 200 object | 1 | 0 | 0 |
| pingOrgWebhook | 200 status only | 0 | 0 | 0 |
| pingSiteWebhook | 200 status only | 0 | 0 | 0 |
| pollSiteSwitchStats | 200 status only | 0 | 0 | 0 |
| postMspLogo | 200 status only | 0 | 0 | 0 |
| preemptSitesMxTunnel | 200 object | 1 | 0 | 0 |
| provisionInstallerDevices | 200 status only | 0 | 0 | 0 |
| readoptSiteOctermDevice | 200 status only | 0 | 0 | 0 |
| reauthOrgDot1xWiredClient | 200 object | 0 | 0 | 0 |
| reauthOrgDot1xWirelessClient | 200 status only | 0 | 0 | 0 |
| reauthSiteDot1xWiredClient | 200 object | 0 | 0 | 0 |
| reauthSiteDot1xWirelessClient | 200 status only | 0 | 0 | 0 |
| rebootOrgOtherDevice | 200 status only | 0 | 0 | 0 |
| recoverPassword | 200 status only | 0 | 0 | 0 |
| reevaluateOrgAutoAssignment | 200 status only | 0 | 0 | 0 |
| registerNewAdmin | 200 status only | 0 | 0 | 0 |
| rejoinSiteIotEndpointZigbee | 200 status only | 0 | 0 | 0 |
| releaseSiteDeviceDhcpLease | 200 status only | 0 | 0 | 0 |
| releaseSiteSsrDhcpLease | 200 object | 1 | 0 | 0 |
| removeSiteDeviceGbpTag | 200 object | 0 | 0 | 0 |
| replaceOrgDevices | 200 object | 4 | 0 | 0 |
| replaceSiteMapImage | 200 status only | 0 | 0 | 0 |
| replaceSiteSleThreshold | 200 object | 0 | 0 | 0 |
| reprovisionSiteAllDevices | 200 status only | 0 | 0 | 0 |
| reprovisionSiteOctermDevice | 200 status only | 0 | 0 | 0 |
| resetSiteAllApsToUseRrm | 200 status only | 0 | 0 | 0 |
| resetSiteMlStatsByMap | 200 status only | 0 | 0 | 0 |
| restartOrgMxEdge | 200 status only | 0 | 0 | 0 |
| restartSiteDevice | 200 status only | 0 | 0 | 0 |
| restartSiteMultipleDevices | 200 status only | 0 | 0 | 0 |
| restoreSiteDeviceBackupVersion | 200 status only | 0 | 0 | 0 |
| restoreSiteMultipleDeviceBackupVersion | 200 status only | 0 | 0 | 0 |
| revokeMspAdmin | 200 status only | 0 | 0 | 0 |
| revokeOrgAdmin | 200 status only | 0 | 0 | 0 |
| revokeOrgIssuedClientCertificates | 200 status only | 0 | 0 | 0 |
| revokeSdkInvite | 200 status only | 0 | 0 | 0 |
| rotateOrgCertificate | 200 status only | 0 | 0 | 0 |
| runSiteApAutoplacement | 200 object | 0 | 0 | 0 |
| runSiteSrxTopCommand | 200 object | 2 | 0 | 0 |
| searchMspOrgGroup | 200 object | 7 | 0 | 0 |
| searchMspOrgs | 200 object | 5 | 0 | 0 |
| searchOrgAlarms | 200 object | 12 | 0 | 0 |
| searchOrgAssets | 200 object | 6 | 0 | 0 |
| searchOrgBgpStats | 200 object | 0 | 0 | 2 |
| searchOrgClientFingerprints | 200 object | 5 | 0 | 0 |
| searchOrgDeviceEvents | 200 object | 8 | 0 | 0 |
| searchOrgDeviceLastConfigs | 200 object | 15 | 0 | 0 |
| searchOrgDevices | 200 object | 5 | 0 | 1 |
| searchOrgEvents | 200 object | 0 | 0 | 0 |
| searchOrgGuestAuthorization | 200 object | 5 | 0 | 0 |
| searchOrgInventory | 200 object | 0 | 0 | 0 |
| searchOrgJsiAssetsAndContracts | 200 object | 0 | 0 | 0 |
| searchOrgJsiPbn | 200 object | 0 | 0 | 0 |
| searchOrgJsiSirt | 200 object | 0 | 0 | 0 |
| searchOrgMarvisClientEvents | 200 object | 0 | 0 | 0 |
| searchOrgMarvisClientsStats | 200 object | 0 | 0 | 0 |
| searchOrgMistEdgeEvents | 200 object | 0 | 0 | 0 |
| searchOrgMxEdges | 200 object | 0 | 0 | 0 |
| searchOrgNacClientEvents | 200 object | 0 | 0 | 0 |
| searchOrgNacClients | 200 object | 0 | 0 | 0 |
| searchOrgOspfStats | 200 object | 0 | 0 | 0 |
| searchOrgOtherDeviceEvents | 200 object | 0 | 0 | 0 |
| searchOrgPeerPathStats | 200 object | 5 | 0 | 0 |
| searchOrgPskPortalLogs | 200 object | 0 | 0 | 0 |
| searchOrgScepEvents | 200 object | 0 | 0 | 0 |
| searchOrgSites | 200 object | 16 | 0 | 0 |
| searchOrgSwOrGwPorts | 200 object | 7 | 0 | 0 |
| searchOrgSystemEvents | 200 object | 5 | 0 | 0 |
| searchOrgTunnelsStats | 200 object | 5 | 0 | 1 |
| searchOrgUserMacs | 200 array | 1 | 0 | 0 |
| searchOrgVars | 200 object | 0 | 0 | 0 |
| searchOrgVtepStats | 200 object | 0 | 0 | 0 |
| searchOrgWanClientEvents | 200 object | 0 | 0 | 0 |
| searchOrgWanClients | 200 object | 0 | 0 | 0 |
| searchOrgWebhooksDeliveries | 200 object | 0 | 0 | 0 |
| searchOrgWiredClients | 200 object | 5 | 0 | 0 |
| searchOrgWirelessClientEvents | 200 object | 7 | 0 | 0 |
| searchOrgWirelessClients | 200 object | 5 | 0 | 0 |
| searchOrgWirelessClientSessions | 200 object | 16 | 0 | 0 |
| searchSiteAlarms | 200 object | 12 | 0 | 0 |
| searchSiteAssets | 200 object | 6 | 0 | 0 |
| searchSiteBgpStats | 200 object | 0 | 0 | 2 |
| searchSiteCalls | 200 object | 0 | 0 | 0 |
| searchSiteDeviceConfigHistory | 200 object | 15 | 0 | 0 |
| searchSiteDeviceEvents | 200 object | 8 | 0 | 0 |
| searchSiteDeviceFlows | 200 object | 0 | 0 | 0 |
| searchSiteDeviceLastConfigs | 200 object | 15 | 0 | 0 |
| searchSiteDevices | 200 object | 5 | 0 | 1 |
| searchSiteDiscoveredSwitches | 200 object | 5 | 0 | 0 |
| searchSiteDiscoveredSwitchesMetrics | 200 object | 5 | 0 | 0 |
| searchSiteFlows | 200 object | 0 | 0 | 0 |
| searchSiteGuestAuthorization | 200 object | 5 | 0 | 0 |
| searchSiteIotEndpoints | 200 object | 4 | 0 | 0 |
| searchSiteMarvisConfigActions | 200 object | 0 | 0 | 0 |
| searchSiteMistEdgeEvents | 200 object | 0 | 0 | 0 |
| searchSiteNacClientEvents | 200 object | 0 | 0 | 0 |
| searchSiteNacClients | 200 object | 0 | 0 | 0 |
| searchSiteOspfStats | 200 object | 0 | 0 | 0 |
| searchSiteOtherDeviceEvents | 200 object | 0 | 0 | 0 |
| searchSiteRogueEvents | 200 object | 11 | 0 | 0 |
| searchSiteServicePathEvents | 200 object | 0 | 0 | 0 |
| searchSiteSkyatpEvents | 200 object | 13 | 0 | 0 |
| searchSiteSwOrGwPorts | 200 object | 7 | 0 | 0 |
| searchSiteSyntheticTest | 200 object | 5 | 0 | 0 |
| searchSiteSystemEvents | 200 object | 8 | 0 | 0 |
| searchSiteVtepStats | 200 object | 0 | 0 | 0 |
| searchSiteWanClientEvents | 200 object | 0 | 0 | 0 |
| searchSiteWanClients | 200 object | 0 | 0 | 0 |
| searchSiteWanUsage | 200 object | 0 | 0 | 0 |
| searchSiteWebhooksDeliveries | 200 object | 0 | 0 | 0 |
| searchSiteWiredClients | 200 object | 5 | 0 | 0 |
| searchSiteWirelessClientEvents | 200 object | 7 | 0 | 0 |
| searchSiteWirelessClients | 200 object | 5 | 0 | 0 |
| searchSiteWirelessClientSessions | 200 object | 17 | 0 | 0 |
| searchSiteZoneSessions | 200 object | 0 | 0 | 0 |
| sendOrgNacClientCoA | 200 object | 0 | 0 | 0 |
| sendSdkInviteEmail | 200 status only | 0 | 0 | 0 |
| sendSdkInviteSms | 200 status only | 0 | 0 | 0 |
| sendSiteDevicesArbitraryBleBeacon | 200 status only | 0 | 0 | 0 |
| sendSiteNacClientCoA | 200 object | 0 | 0 | 0 |
| servicePingFromSsr | 200 object | 1 | 0 | 0 |
| setOrgCustomBucket | 200 object | 0 | 0 | 0 |
| setSiteDeviceIotPort | 200 object | 0 | 0 | 0 |
| setSiteDevicesGbpTag | 200 status only | 0 | 0 | 0 |
| setSiteVcPort | 200 status only | 0 | 0 | 0 |
| setupOrgAtpIntegration | 200 object | 0 | 0 | 0 |
| setupOrgCradlepointConnectionToMist | 200 status only | 0 | 0 | 0 |
| setupOrgJseIntegration | 200 object | 0 | 0 | 0 |
| setupOrgZscalerIntegration | 200 status only | 0 | 0 | 0 |
| showSiteDeviceArpTable | 200 object | 1 | 0 | 0 |
| showSiteDeviceBgpSummary | 200 object | 1 | 0 | 0 |
| showSiteDeviceDhcpLeases | 200 object | 1 | 0 | 0 |
| showSiteDeviceDot1xTable | 200 object | 1 | 0 | 0 |
| showSiteDeviceEvpnDatabase | 200 object | 1 | 0 | 0 |
| showSiteDeviceForwardingTable | 200 object | 1 | 0 | 0 |
| showSiteDeviceMacTable | 200 object | 1 | 0 | 0 |
| showSiteGatewayOspfDatabase | 200 object | 1 | 0 | 0 |
| showSiteGatewayOspfInterfaces | 200 object | 1 | 0 | 0 |
| showSiteGatewayOspfNeighbors | 200 object | 1 | 0 | 0 |
| showSiteGatewayOspfSummary | 200 object | 1 | 0 | 0 |
| showSiteSsrAndSrxRoutes | 200 object | 1 | 0 | 0 |
| showSiteSsrAndSrxSessions | 200 object | 1 | 0 | 0 |
| showSiteSsrServicePath | 200 object | 1 | 0 | 0 |
| startInstallerLocateDevice | 200 status only | 0 | 0 | 0 |
| startOrgPacketCapture | 200 object | 5 | 0 | 0 |
| startSiteApAutoOrientation | 200 object | 0 | 0 | 0 |
| startSiteAutoMapAssignment | 200 object | 0 | 0 | 0 |
| startSiteDeviceZigbeeEventTrail | 200 object | 0 | 0 | 0 |
| startSiteDeviceZigbeePacketTrail | 200 object | 0 | 0 | 0 |
| startSiteFlowCapture | 200 object | 0 | 0 | 0 |
| startSiteLocateDevice | 200 status only | 0 | 0 | 0 |
| startSiteMapAutoGeofence | 200 status only | 0 | 0 | 0 |
| startSiteMapAutoZone | 200 status only | 0 | 0 | 0 |
| startSiteMapsAutoGeofence | 200 status only | 0 | 0 | 0 |
| startSitePacketCapture | 200 object | 5 | 0 | 0 |
| startSiteRecording | 200 array | 10 | 0 | 0 |
| startSiteSwitchRadiusSyntheticTest | 200 object | 1 | 0 | 0 |
| stopInstallerLocateDevice | 200 status only | 0 | 0 | 0 |
| stopOrgPacketCapture | 200 status only | 0 | 0 | 0 |
| stopSiteDeviceZigbeeJoin | 200 status only | 0 | 0 | 0 |
| stopSiteFlowCapture | 200 status only | 0 | 0 | 0 |
| stopSiteLocateDevice | 200 status only | 0 | 0 | 0 |
| stopSitePacketCapture | 200 status only | 0 | 0 | 0 |
| stopSiteRfdiagRecording | 200 status only | 0 | 0 | 0 |
| submitSiteMarvisConfigFeedback | 200 object | 0 | 0 | 0 |
| subscribeOrgAlarmsReports | 200 status only | 0 | 0 | 0 |
| SubscribeSiteAlarms | 200 status only | 0 | 0 | 0 |
| suppressOrgAlarm | 200 status only | 0 | 0 | 0 |
| syncOrgCradlepointRouters | 200 status only | 0 | 0 | 0 |
| testOrgCradlepointConnection | 200 object | 0 | 0 | 0 |
| testSiteSsrDnsResolution | 200 object | 1 | 0 | 0 |
| testSiteWlanSmsGlobal | 200 status only | 0 | 0 | 0 |
| testSiteWlanTelstraSetup | 200 status only | 0 | 0 | 0 |
| testSiteWlanTwilioSetup | 200 status only | 0 | 0 | 0 |
| toogleSiteDeviceVcRoutingEnginesRole | 200 status only | 0 | 0 | 0 |
| tracerouteFromDevice | 200 object | 1 | 0 | 0 |
| triggerSiteDeviceSyntheticTest | 200 status only | 0 | 0 | 0 |
| triggerSiteSyntheticTest | 200 object | 0 | 0 | 0 |
| troubleshootOrg | 200 object | 0 | 0 | 0 |
| troubleshootSiteCall | 200 object | 0 | 0 | 0 |
| truncateOrgCrlFile | 200 status only | 0 | 0 | 0 |
| twoFactor | 200 status only | 0 | 0 | 0 |
| udpateOrgAtpAllowedList | 200 object | 2 | 0 | 0 |
| udpateOrgAtpBlockedList | 200 object | 2 | 0 | 0 |
| udpateOrgAtpIntegration | 200 object | 0 | 0 | 0 |
| unackOrgAllAlarms | 200 status only | 0 | 0 | 0 |
| unackOrgMultipleAlarms | 200 status only | 0 | 0 | 0 |
| unackSiteAlarm | 200 status only | 0 | 0 | 0 |
| unackSiteAllAlarms | 200 status only | 0 | 0 | 0 |
| unackSiteMultipleAlarms | 200 status only | 0 | 0 | 0 |
| unassignInstallerRecentlyClaimedDevice | 200 status only | 0 | 0 | 0 |
| unassignOrgDeviceProfile | 200 object | 1 | 0 | 0 |
| unassignOrgMxEdgeFromSite | 200 object | 1 | 0 | 0 |
| unauthorizeSiteMultipleClients | 200 status only | 0 | 0 | 0 |
| unauthorizeSiteWirelessClient | 200 status only | 0 | 0 | 0 |
| uninviteMspAdmin | 200 status only | 0 | 0 | 0 |
| uninviteOrgAdmin | 200 status only | 0 | 0 | 0 |
| unlinkOauth2Provider | 200 status only | 0 | 0 | 0 |
| unlinkOrgFromJuniperCustomerId | 200 status only | 0 | 0 | 0 |
| unregisterOrgMxEdge | 200 status only | 0 | 0 | 0 |
| unsubscribeOrgAlarmsReports | 200 status only | 0 | 0 | 0 |
| UnsubscribeSiteAlarms | 200 status only | 0 | 0 | 0 |
| unsuppressOrgSuppressedAlarms | 200 status only | 0 | 0 | 0 |
| updateApiToken | 200 object | 0 | 0 | 0 |
| updateInstallerMap | 200 object | 3 | 0 | 0 |
| updateInstallerVirtualChassisMember | 200 object | 3 | 0 | 0 |
| updateMsp | 200 object | 0 | 0 | 0 |
| updateMspAdmin | 200 object | 2 | 0 | 0 |
| updateMspAdminInvite | 200 object | 2 | 0 | 0 |
| updateMspOrg | 200 object | 1 | 0 | 0 |
| updateMspOrgGroup | 200 object | 1 | 0 | 0 |
| updateMspSso | 200 object | 1 | 0 | 0 |
| updateMspSsoRole | 200 object | 4 | 0 | 0 |
| updateOrg | 200 object | 1 | 0 | 0 |
| updateOrgAAMWProfile | 200 object | 0 | 0 | 0 |
| updateOrgAdmin | 200 object | 2 | 0 | 0 |
| updateOrgAdminInvite | 200 status only | 0 | 0 | 0 |
| updateOrgAlarmTemplate | 200 object | 3 | 0 | 0 |
| updateOrgAntivirusProfile | 200 object | 1 | 0 | 0 |
| updateOrgApiToken | 200 status only | 0 | 0 | 0 |
| updateOrgAptemplate | 200 object | 1 | 0 | 0 |
| updateOrgAsset | 200 object | 2 | 0 | 0 |
| updateOrgAssetFilter | 200 object | 1 | 0 | 0 |
| updateOrgCradlepointConnectionToMist | 200 status only | 0 | 0 | 0 |
| updateOrgDeviceProfile | 200 ambiguous or opaque | 0 | 0 | 0 |
| updateOrgEvpnTopology | 200 object | 3 | 0 | 0 |
| updateOrgGatewayTemplate | 200 object | 2 | 0 | 3 |
| updateOrgGuestAuthorization | 200 object | 0 | 0 | 0 |
| updateOrgIdpProfile | 200 object | 0 | 0 | 0 |
| updateOrgInventoryAssignment | 200 object | 4 | 0 | 0 |
| updateOrgInventoryModel | 200 object | 3 | 0 | 0 |
| updateOrgMarvisClientInvite | 200 object | 0 | 0 | 0 |
| updateOrgMistScep | 200 object | 0 | 0 | 0 |
| updateOrgMultiplePsks | 200 array | 3 | 0 | 1 |
| updateOrgMultipleUserMacs | 200 object | 0 | 0 | 0 |
| updateOrgMxEdge | 200 object | 5 | 0 | 3 |
| updateOrgMxEdgeCluster | 200 object | 0 | 0 | 0 |
| updateOrgMxEdgeUpgrade | 200 object | 10 | 0 | 0 |
| updateOrgMxTunnel | 200 object | 0 | 0 | 0 |
| updateOrgNacPortal | 200 object | 0 | 0 | 0 |
| updateOrgNacPortalTemplate | 200 status only | 0 | 0 | 0 |
| updateOrgNacRule | 200 object | 2 | 0 | 0 |
| updateOrgNacTag | 200 object | 2 | 0 | 1 |
| updateOrgNetwork | 200 object | 1 | 0 | 1 |
| updateOrgNetworkTemplate | 200 object | 7 | 0 | 7 |
| updateOrgOauthAppAccount | 200 object | 0 | 0 | 0 |
| updateOrgOtherDevice | 200 status only | 0 | 0 | 0 |
| updateOrgOtherDevices | 200 status only | 0 | 0 | 0 |
| updateOrgPsk | 200 object | 3 | 0 | 1 |
| updateOrgPskPortal | 200 object | 2 | 0 | 1 |
| updateOrgPskPortalTemplate | 200 status only | 0 | 0 | 0 |
| updateOrgRfTemplate | 200 object | 1 | 0 | 0 |
| updateOrgSecIntelProfile | 200 object | 0 | 0 | 0 |
| updateOrgSecPolicy | 200 object | 8 | 0 | 18 |
| updateOrgSecurityZone | 200 object | 1 | 0 | 0 |
| updateOrgService | 200 object | 0 | 0 | 4 |
| updateOrgServicePolicy | 200 object | 0 | 0 | 0 |
| updateOrgSettings | 200 object | 4 | 0 | 3 |
| updateOrgSiteGroup | 200 object | 1 | 0 | 0 |
| updateOrgSiteTemplate | 200 object | 0 | 0 | 0 |
| updateOrgSso | 200 object | 1 | 0 | 0 |
| updateOrgSsoRole | 200 object | 4 | 0 | 0 |
| updateOrgTemplate | 200 object | 1 | 0 | 0 |
| updateOrgTicket | 200 object | 5 | 0 | 0 |
| updateOrgUiSetting | 200 object | 0 | 0 | 0 |
| updateOrgUserMac | 200 object | 1 | 0 | 0 |
| updateOrgVpn | 200 object | 2 | 0 | 0 |
| updateOrgWebhook | 200 object | 0 | 0 | 0 |
| updateOrgWlan | 200 object | 8 | 0 | 18 |
| updateOrgWlanPortalTemplate | 200 object | 1 | 0 | 0 |
| updateOrgWxRule | 200 object | 2 | 0 | 0 |
| updateOrgWxTag | 200 object | 2 | 0 | 1 |
| updateOrgWxTunnel | 200 object | 2 | 0 | 0 |
| updateOrgZonePolicy | 200 object | 4 | 0 | 0 |
| updateSdkClient | 200 status only | 0 | 0 | 0 |
| updateSdkInvite | 200 object | 1 | 0 | 0 |
| updateSdkTemplate | 200 object | 1 | 0 | 0 |
| updateSelf | 200 object | 2 | 0 | 0 |
| updateSelfEmail | 200 status only | 0 | 0 | 0 |
| updateSiteAsset | 200 object | 2 | 0 | 0 |
| updateSiteAssetFilter | 200 object | 1 | 0 | 0 |
| updateSiteBeacon | 200 object | 0 | 0 | 0 |
| updateSiteDevice | 200 ambiguous or opaque | 0 | 0 | 0 |
| updateSiteEvpnTopology | 200 object | 3 | 0 | 0 |
| updateSiteGuestAuthorization | 200 object | 0 | 0 | 0 |
| updateSiteInfo | 200 object | 3 | 0 | 0 |
| updateSiteLocalSwitchPortConfig | 200 status only | 0 | 0 | 0 |
| updateSiteMap | 200 object | 3 | 0 | 0 |
| updateSiteMapStack | 200 object | 0 | 0 | 0 |
| updateSiteMultiplePsks | 200 array | 3 | 0 | 1 |
| updateSiteMxEdge | 200 object | 5 | 0 | 3 |
| updateSiteMxEdgeUpgrade | 200 object | 10 | 0 | 0 |
| updateSitePacketCapture | 200 status only | 0 | 0 | 0 |
| updateSitePsk | 200 object | 3 | 0 | 1 |
| updateSiteRfdiagRecording | 200 array | 10 | 0 | 0 |
| updateSiteRssiZone | 200 object | 3 | 0 | 0 |
| updateSiteSettings | 200 object | 9 | 0 | 14 |
| updateSiteSleThreshold | 200 object | 0 | 0 | 0 |
| updateSiteUiSetting | 200 object | 2 | 0 | 0 |
| updateSiteVBeacon | 200 object | 0 | 0 | 0 |
| updateSiteVirtualChassisMember | 200 status only | 0 | 0 | 0 |
| updateSiteWebhook | 200 object | 0 | 0 | 0 |
| updateSiteWlan | 200 object | 8 | 0 | 18 |
| updateSiteWlanPortalTemplate | 200 object | 1 | 0 | 0 |
| updateSiteWxRule | 200 object | 2 | 0 | 0 |
| updateSiteWxTag | 200 object | 2 | 0 | 1 |
| updateSiteWxTunnel | 200 object | 2 | 0 | 0 |
| updateSiteZone | 200 object | 2 | 0 | 0 |
| upgradeDevice | 200 object | 2 | 0 | 0 |
| upgradeDeviceBios | 200 object | 0 | 0 | 0 |
| upgradeDeviceFPGA | 200 object | 0 | 0 | 0 |
| upgradeOrgDevices | 200 object | 0 | 0 | 0 |
| upgradeOrgJsiDevice | 200 status only | 0 | 0 | 0 |
| upgradeOrgMxEdges | 200 status only | 0 | 0 | 0 |
| upgradeOrgSsrs | 200 object | 11 | 0 | 0 |
| upgradeSiteDevices | 200 object | 1 | 0 | 0 |
| upgradeSiteDevicesBios | 200 status only | 0 | 0 | 0 |
| upgradeSiteDevicesFpga | 200 status only | 0 | 0 | 0 |
| upgradeSiteMxEdges | 200 status only | 0 | 0 | 0 |
| upgradeSsr | 200 object | 11 | 0 | 0 |
| uploadOrgMxEdgeSupportFiles | 200 status only | 0 | 0 | 0 |
| uploadOrgNacPortalImage | 200 status only | 0 | 0 | 0 |
| uploadOrgPskPortalImage | 200 status only | 0 | 0 | 0 |
| UploadOrgTicketAttachment | 200 status only | 0 | 0 | 0 |
| uploadOrgWlanPortalImage | 200 status only | 0 | 0 | 0 |
| uploadSiteDeviceSupportFile | 200 status only | 0 | 0 | 0 |
| uploadSiteMxEdgeSupportFiles | 200 status only | 0 | 0 | 0 |
| uploadSiteWlanPortalImage | 200 status only | 0 | 0 | 0 |
| validateOrgIdpCredential | 200 object | 1 | 0 | 0 |
| verifyAdminInvite | 200 status only | 0 | 0 | 0 |
| verifyOrgCustomBucket | 200 status only | 0 | 0 | 0 |
| verifyRecoverPassword | 200 status only | 0 | 0 | 0 |
| verifyRegistration | 200 object | 0 | 0 | 0 |
| verifySelfEmail | 200 status only | 0 | 0 | 0 |
| verifyTwoFactor | 200 status only | 0 | 0 | 0 |
| zeroizeSiteFipsAllAps | 200 status only | 0 | 0 | 0 |
