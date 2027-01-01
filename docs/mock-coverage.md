# Preview mock coverage

Generated from the pinned OAS and reviewed mock overrides. Do not hand-edit.

1093 offline success samples. Examples guide field selection. Bindings use validated request inputs. Samples do not persist changes or simulate command completion. File entries contain metadata only.

- Status only — 266
- Example + schema — 697
- Schema — 123
- File metadata — 7

612 operations have request bindings. Counts overlap.

- path — 420
- body — 184
- query — 292
- Operations using reviewed policies — 23 across 12 policies
- Linked collection — 128
- Generated create ID — 73

See the [JSON report](../generated/mock-coverage.json) for individual field paths.

| Operation | Method | Status | Contract | Source | Request inputs | Override |
| --- | --- | --- | --- | --- | --- | --- |
| acceptSiteApLocalizationData | POST | 200 | auto | Status only | Static | — |
| ackOrgAlarm | POST | 200 | auto | Status only | Static | — |
| ackOrgAllAlarms | POST | 200 | auto | Status only | Static | — |
| ackOrgMultipleAlarms | POST | 200 | auto | Status only | Static | — |
| ackSiteAlarm | POST | 200 | auto | Status only | Static | — |
| ackSiteAllAlarms | POST | 200 | auto | Status only | Static | — |
| AckSiteMultipleAlarms | POST | 200 | auto | Status only | Static | — |
| activateSdkInvite | POST | 200 | object | Example + schema | Static | — |
| addInstallerDeviceImage | POST | 200 | auto | Status only | Static | — |
| addOrgInventory | POST | 200 | object | Example + schema | Static | — |
| addOrgMxEdgeImage | POST | 200 | auto | Status only | Static | — |
| addOrgOauthAppAccounts | POST | 200 | object | Example + schema | Static | — |
| addOrgTicketComment | POST | 200 | object | Example + schema | path (1) | — |
| addSiteDeviceGbpTag | POST | 200 | object | Example + schema | Static | — |
| addSiteDeviceImage | POST | 200 | auto | Status only | Static | — |
| addSiteMapImage | POST | 200 | auto | Status only | Static | — |
| adoptOrgJsiDevice | GET | 200 | object | Example + schema | Static | — |
| applySiteAutoMapAssignment | POST | 200 | object | Example + schema | body (1) | Simulate success for all submitted IDs. Empty map selections stand for all synthetic pending assignments. |
| arpFromDevice | POST | 200 | object | Schema | Static | — |
| assignOrgDeviceProfile | POST | 200 | object | Example + schema | Static | — |
| assignOrgMxEdgeToSite | POST | 200 | object | Example + schema | Static | — |
| attachSiteAssetImage | POST | 200 | auto | Status only | Static | — |
| bounceDevicePort | POST | 200 | auto | Status only | Static | — |
| bounceOrgMxEdgeDataPorts | POST | 200 | auto | Status only | Static | — |
| bulkAssignSiteApsToMap | POST | 200 | object | Example + schema | body (1) | Simulate success for all submitted IDs. Empty map selections stand for all synthetic pending assignments. |
| cableTestFromSwitch | POST | 200 | object | Schema | Static | — |
| cancelOrgDeviceUpgrade | POST | 200 | auto | Status only | Static | — |
| cancelOrgMxEdgeUpgrade | POST | 200 | auto | Status only | Static | — |
| cancelOrgSsrUpgrade | POST | 200 | auto | Status only | Static | — |
| cancelSiteAutoMapAssignment | DELETE | 200 | auto | Status only | Static | — |
| cancelSiteDeviceUpgrade | POST | 200 | auto | Status only | Static | — |
| cancelSiteMxEdgeUpgrade | POST | 200 | auto | Status only | Static | — |
| changeSiteSwitchVcPortMode | POST | 200 | auto | Status only | Static | — |
| claimInstallerDevices | POST | 200 | object | Example + schema | Static | — |
| claimMspLicense | POST | 200 | object | Example + schema | Static | — |
| claimOrgLicense | POST | 200 | object | Example + schema | Static | — |
| claimOrgMxEdge | POST | 200 | object | Example + schema | Static | — |
| clearAllLearnedMacsFromPortOnSwitch | POST | 200 | auto | Status only | Static | — |
| clearBpduErrorsFromPortsOnSwitch | POST | 200 | auto | Status only | Static | — |
| clearOrgCertificates | POST | 200 | auto | Status only | Static | — |
| clearSiteApAutoOrient | POST | 200 | auto | Status only | Static | — |
| clearSiteApAutoplacement | POST | 200 | auto | Status only | Static | — |
| clearSiteAutoMapAssignment | POST | 200 | object | Example + schema | body (1) | Simulate success for all submitted IDs. Empty map selections stand for all synthetic pending assignments. |
| clearSiteDeviceDot1xSession | POST | 200 | object | Schema | Static | — |
| clearSiteDeviceMacTable | POST | 200 | object | Schema | Static | — |
| clearSiteDevicePendingVersion | POST | 200 | auto | Status only | Static | — |
| clearSiteDevicePolicyHitCount | POST | 200 | object | Schema | Static | — |
| clearSiteDeviceSession | POST | 200 | auto | Status only | Static | — |
| clearSiteMlOverwriteForDevice | DELETE | 200 | auto | Status only | Static | — |
| clearSiteMlOverwriteForMap | DELETE | 200 | auto | Status only | Static | — |
| clearSiteMultipleDevicePendingVersion | POST | 200 | auto | Status only | Static | — |
| clearSiteSsrArpCache | POST | 200 | object | Schema | Static | — |
| clearSiteSsrBgpRoutes | POST | 200 | object | Schema | Static | — |
| cloneOrg | POST | 200 | object | Example + schema | body (1) | — |
| cloneOrgTemplate | POST | 200 | object | Example + schema | path (1), body (1) | — |
| confirmSiteApLocalizationData | POST | 200 | auto | Status only | Static | — |
| controlOrgMxEdgeServices | POST | 200 | auto | Status only | Static | — |
| convertSiteVirtualChassisToVirtualMac | POST | 200 | auto | Status only | Static | — |
| countMspAuditLogs | GET | 200 | results | Example + schema | query (2) | — |
| countMspsMarvisActions | GET | 200 | results | Example + schema | query (2) | — |
| countMspTickets | GET | 200 | results | Example + schema | query (2) | — |
| countOrgAlarms | GET | 200 | results | Example + schema | query (3) | — |
| countOrgAssetsByDistanceField | GET | 200 | results | Example + schema | query (2) | — |
| countOrgAuditLogs | GET | 200 | results | Example + schema | query (4) | — |
| countOrgBgpStats | GET | 200 | results | Example + schema | query (1) | — |
| countOrgClientFingerprints | GET | 200 | results | Example + schema | query (4) | — |
| countOrgDeviceEvents | GET | 200 | results | Example + schema | query (4) | — |
| countOrgDeviceLastConfigs | GET | 200 | results | Example + schema | query (4) | — |
| countOrgDevices | GET | 200 | results | Example + schema | query (4) | — |
| countOrgGuestAuthorizations | GET | 200 | results | Example + schema | query (4) | — |
| countOrgInventory | GET | 200 | results | Example + schema | query (2) | — |
| countOrgJsiAssetsAndContracts | GET | 200 | results | Example + schema | query (2) | — |
| countOrgJsiPbn | GET | 200 | results | Schema | query (4) | — |
| countOrgJsiSirt | GET | 200 | results | Schema | query (4) | — |
| countOrgMarvisClientEvents | GET | 200 | results | Example + schema | query (3) | — |
| countOrgMarvisClientsStats | GET | 200 | results | Example + schema | query (3) | — |
| countOrgMxEdges | GET | 200 | results | Example + schema | query (4) | — |
| countOrgNacClientEvents | GET | 200 | results | Example + schema | query (4) | — |
| countOrgNacClients | GET | 200 | results | Example + schema | query (4) | — |
| countOrgOspfStats | GET | 200 | results | Example + schema | query (4) | — |
| countOrgOtherDeviceEvents | GET | 200 | results | Example + schema | query (4) | — |
| countOrgPeerPathStats | GET | 200 | results | Example + schema | query (3) | — |
| countOrgPskPortalLogs | GET | 200 | results | Example + schema | query (4) | — |
| countOrgSiteMxEdgeEvents | GET | 200 | results | Example + schema | query (4) | — |
| countOrgSites | GET | 200 | results | Example + schema | query (4) | — |
| countOrgSwOrGwPorts | GET | 200 | results | Example + schema | query (4) | — |
| countOrgSystemEvents | GET | 200 | results | Example + schema | query (3) | — |
| countOrgTickets | GET | 200 | results | Example + schema | query (2) | — |
| countOrgTunnelsStats | GET | 200 | results | Example + schema | query (2) | — |
| countOrgUserMacs | GET | 200 | results | Example + schema | query (3) | — |
| countOrgVars | GET | 200 | results | Example + schema | query (4) | — |
| countOrgVtepStats | GET | 200 | results | Example + schema | query (4) | — |
| countOrgWanClientEvents | GET | 200 | results | Example + schema | query (4) | — |
| countOrgWanClients | GET | 200 | results | Example + schema | query (4) | — |
| countOrgWebhooksDeliveries | GET | 200 | results | Example + schema | query (4) | — |
| countOrgWiredClients | GET | 200 | results | Example + schema | query (4) | — |
| countOrgWirelessClientEvents | GET | 200 | results | Example + schema | query (4) | — |
| countOrgWirelessClients | GET | 200 | results | Example + schema | query (4) | — |
| countOrgWirelessClientsSessions | GET | 200 | results | Example + schema | query (4) | — |
| countSiteAlarms | GET | 200 | results | Example + schema | query (4) | — |
| countSiteApps | GET | 200 | results | Example + schema | query (2) | — |
| countSiteAssets | GET | 200 | results | Example + schema | query (2) | — |
| countSiteBgpStats | GET | 200 | results | Example + schema | query (1) | — |
| countSiteCalls | GET | 200 | results | Example + schema | query (4) | — |
| countSiteDeviceConfigHistory | GET | 200 | results | Example + schema | query (3) | — |
| countSiteDeviceEvents | GET | 200 | results | Example + schema | query (4) | — |
| countSiteDeviceLastConfig | GET | 200 | results | Example + schema | query (4) | — |
| countSiteDevices | GET | 200 | results | Example + schema | query (4) | — |
| countSiteDiscoveredSwitches | GET | 200 | results | Example + schema | query (4) | — |
| countSiteGuestAuthorizations | GET | 200 | results | Example + schema | query (4) | — |
| countSiteIotEndpoints | GET | 200 | results | Example + schema | query (4) | — |
| countSiteMarvisConfigActions | GET | 200 | results | Example + schema | query (3) | — |
| countSiteMxEdgeEvents | GET | 200 | results | Example + schema | query (4) | — |
| countSiteNacClientEvents | GET | 200 | results | Example + schema | query (4) | — |
| countSiteNacClients | GET | 200 | results | Example + schema | query (4) | — |
| countSiteOspfStats | GET | 200 | results | Example + schema | query (4) | — |
| countSiteOtherDeviceEvents | GET | 200 | results | Example + schema | query (4) | — |
| countSiteRogueEvents | GET | 200 | results | Example + schema | query (4) | — |
| countSiteServicePathEvents | GET | 200 | results | Example + schema | query (4) | — |
| countSiteSkyatpEvents | GET | 200 | results | Example + schema | query (4) | — |
| countSiteSwOrGwPorts | GET | 200 | results | Example + schema | query (4) | — |
| countSiteSystemEvents | GET | 200 | results | Example + schema | query (4) | — |
| countSiteVtepStats | GET | 200 | results | Example + schema | query (4) | — |
| countSiteWanClientEvents | GET | 200 | results | Example + schema | query (4) | — |
| countSiteWanClients | GET | 200 | results | Example + schema | query (4) | — |
| countSiteWanUsage | GET | 200 | results | Example + schema | query (4) | — |
| countSiteWebhooksDeliveries | GET | 200 | results | Example + schema | query (4) | — |
| countSiteWiredClients | GET | 200 | results | Example + schema | query (4) | — |
| countSiteWirelessClientEvents | GET | 200 | results | Example + schema | query (4) | — |
| countSiteWirelessClients | GET | 200 | results | Example + schema | query (4) | — |
| countSiteWirelessClientSessions | GET | 200 | results | Example + schema | query (4) | — |
| countSiteZoneSessions | GET | 200 | results | Example + schema | query (4) | — |
| createApiToken | POST | 200 | array | Example + schema | Static | — |
| createInstallerMap | POST | 200 | object | Schema | path (2), body (17) | — |
| createInstallerVirtualChassis | POST | 200 | object | Example + schema | path (1) | — |
| createMsp | POST | 200 | object | Example + schema | body (3) | — |
| createMspOrg | POST | 200 | object | Example + schema | path (1), body (4) | — |
| createMspOrgGroup | POST | 200 | object | Example + schema | path (1), body (1) | — |
| createMspSso | POST | 200 | object | Example + schema | path (1), body (12) | — |
| createMspSsoRole | POST | 200 | object | Example + schema | path (1), body (1) | — |
| createOrg | POST | 200 | object | Example + schema | body (4) | — |
| createOrgAAMWProfile | POST | 200 | object | Example + schema | path (1), body (4) | — |
| createOrgAlarmTemplate | POST | 200 | object | Schema | path (1), body (4) | — |
| createOrgAntivirusProfile | POST | 200 | object | Example + schema | path (1), body (3) | — |
| createOrgApiToken | POST | 200 | object | Example + schema | path (1), body (4) | — |
| createOrgAptemplate | POST | 200 | object | Example + schema | path (1), body (13) | — |
| createOrgAsset | POST | 200 | object | Example + schema | path (1), body (3) | — |
| createOrgAssetFilter | POST | 200 | object | Example + schema | path (1), body (8) | — |
| createOrgAsyncClaim | POST | 200 | object | Example + schema | Static | — |
| createOrgDeviceProfile | POST | 200 | object | Example + schema | path (1), body (1) | — |
| createOrgEvpnTopology | POST | 200 | object | Example + schema | path (1), body (11) | — |
| createOrgGatewayHaCluster | POST | 200 | auto | Status only | Static | — |
| createOrgGatewayTemplate | POST | 200 | object | Schema | path (1), body (46) | — |
| createOrgIdpProfile | POST | 200 | object | Example + schema | path (1), body (2) | — |
| createOrgJsiDeviceShellSession | POST | 200 | object | Schema | Static | — |
| createOrgMarvisClientInvite | POST | 200 | object | Example + schema | body (5) | — |
| createOrgMxEdge | POST | 200 | object | Example + schema | path (1), body (23) | — |
| createOrgMxEdgeCluster | POST | 200 | object | Example + schema | path (1), body (19) | — |
| createOrgMxTunnel | POST | 200 | object | Example + schema | path (1), body (10) | — |
| createOrgNacPortal | POST | 200 | object | Example + schema | path (1), body (17) | — |
| createOrgNacRule | POST | 200 | object | Schema | path (1), body (5) | — |
| createOrgNacTag | POST | 200 | object | Example + schema | path (1), body (8) | — |
| createOrgNetwork | POST | 200 | object | Example + schema | path (1), body (11) | — |
| createOrgNetworkTemplate | POST | 200 | object | Example + schema | path (1), body (40) | — |
| createOrgPsk | POST | 200 | object | Schema | path (1), body (9) | — |
| createOrgPskPortal | POST | 200 | object | Example + schema | path (1), body (11) | — |
| createOrgRfTemplate | POST | 200 | object | Example + schema | path (1), body (45) | — |
| createOrgSecIntelProfile | POST | 200 | object | Example + schema | body (1) | — |
| createOrgSecPolicy | POST | 200 | object | Example + schema | path (1), body (1) | — |
| createOrgSecurityZone | POST | 200 | object | Example + schema | path (1), body (1) | — |
| createOrgService | POST | 200 | object | Example + schema | path (1), body (10) | — |
| createOrgServicePolicy | POST | 200 | object | Schema | path (1), body (16) | — |
| createOrgSite | POST | 200 | object | Example + schema | path (1), body (14) | — |
| createOrgSiteGroup | POST | 200 | object | Example + schema | path (1), body (1) | — |
| createOrgSiteTemplate | POST | 200 | object | Example + schema | body (10) | — |
| createOrgSso | POST | 200 | object | Example + schema | path (1), body (12) | — |
| createOrgSsoRole | POST | 200 | object | Example + schema | path (1), body (2) | — |
| createOrgTemplate | POST | 200 | object | Example + schema | path (1), body (3) | — |
| createOrgTicket | POST | 200 | object | Example + schema | body (1) | — |
| createOrgUiSettings | POST | 200 | object | Example + schema | path (1), body (3) | — |
| createOrgUserMac | POST | 200 | object | Example + schema | body (1) | — |
| createOrgVpn | POST | 200 | object | Example + schema | path (1), body (3) | — |
| createOrgWebhook | POST | 200 | object | Example + schema | path (1), body (7) | — |
| createOrgWirelessClientsBlocklist | POST | 200 | object | Example + schema | body (1) | — |
| createOrgWlan | POST | 200 | object | Example + schema | path (1), body (115) | — |
| createOrgWxRule | POST | 200 | object | Example + schema | path (1), body (4) | — |
| createOrgWxTag | POST | 200 | object | Example + schema | path (1), body (5) | — |
| createOrgWxTunnel | POST | 200 | object | Example + schema | path (1), body (12) | — |
| createOrgZonePolicy | POST | 200 | object | Example + schema | path (1), body (2) | — |
| createOrUpdateInstallerSites | PUT | 200 | auto | Status only | Static | — |
| createSdkInvite | POST | 200 | object | Example + schema | path (1), body (5) | — |
| createSdkTemplate | POST | 200 | object | Example + schema | path (1), body (2) | — |
| createSiteAsset | POST | 200 | object | Example + schema | path (1), body (3) | — |
| createSiteAssetFilter | POST | 200 | object | Example + schema | path (1), body (8) | — |
| createSiteBeacon | POST | 200 | object | Example + schema | path (1), body (8) | — |
| createSiteDeviceHaCluster | POST | 200 | object | Example + schema | body (1) | — |
| createSiteDeviceShellSession | POST | 200 | object | Schema | Static | — |
| createSiteDeviceSnapshot | POST | 200 | auto | Status only | Static | — |
| createSiteEvpnTopology | POST | 200 | object | Example + schema | path (1), body (11) | — |
| createSiteMap | POST | 200 | object | Schema | path (1), body (17) | — |
| createSiteMapStack | POST | 200 | object | Schema | path (1), body (1) | — |
| createSitePsk | POST | 200 | object | Schema | path (1), body (9) | — |
| createSiteRssiZone | POST | 200 | object | Example + schema | path (1), body (1) | — |
| createSiteUiSettings | POST | 200 | object | Example + schema | path (1), body (8) | — |
| createSiteVBeacon | POST | 200 | object | Example + schema | path (1), body (8) | — |
| createSiteVirtualChassis | POST | 200 | auto | Status only | Static | — |
| createSiteWatchedStations | POST | 200 | object | Example + schema | body (1) | — |
| createSiteWebhook | POST | 200 | object | Example + schema | path (1), body (7) | — |
| createSiteWirelessClientsAllowlist | POST | 200 | object | Example + schema | body (1) | — |
| createSiteWirelessClientsBlocklist | POST | 200 | object | Example + schema | body (1) | — |
| createSiteWlan | POST | 200 | object | Example + schema | path (1), body (115) | — |
| createSiteWxRule | POST | 200 | object | Example + schema | path (1), body (4) | — |
| createSiteWxTag | POST | 200 | object | Example + schema | path (1), body (5) | — |
| createSiteWxTunnel | POST | 200 | object | Example + schema | path (1), body (12) | — |
| createSiteZone | POST | 200 | object | Example + schema | path (1), body (2) | — |
| deauthSiteWirelessClientsConnectedToARogue | POST | 200 | auto | Status only | Static | — |
| deleteApiToken | DELETE | 200 | auto | Status only | Static | — |
| deleteInstallerDeviceImage | DELETE | 200 | auto | Status only | Static | — |
| deleteInstallerMap | DELETE | 200 | auto | Status only | Static | — |
| deleteMsp | DELETE | 200 | auto | Status only | Static | — |
| deleteMspLogo | DELETE | 200 | auto | Status only | Static | — |
| deleteMspOrg | DELETE | 200 | auto | Status only | Static | — |
| deleteMspOrgGroup | DELETE | 200 | auto | Status only | Static | — |
| deleteMspSso | DELETE | 200 | auto | Status only | Static | — |
| deleteMspSsoAdmins | POST | 200 | object | Schema | Static | — |
| deleteMspSsoRole | DELETE | 200 | auto | Status only | Static | — |
| deleteOrg | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgAAMWProfile | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgAlarmTemplate | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgAntivirusProfile | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgApiToken | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgAptemplate | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgAsset | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgAssetFilter | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgCradlepointConnection | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgDeviceProfile | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgEvpnTopology | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgGatewayHaCluster | POST | 200 | auto | Status only | Static | — |
| deleteOrgGatewayTemplate | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgGuestAuthorization | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgIdpProfile | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgJseIntegration | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgMarvisClient | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgMarvisClientInvite | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgMultipleUserMacs | POST | 200 | auto | Status only | Static | — |
| deleteOrgMxEdge | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgMxEdgeCluster | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgMxEdgeImage | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgMxTunnel | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgNacCrl | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgNacPortal | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgNacPortalImage | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgNacRule | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgNacTag | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgNetwork | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgNetworkTemplate | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgOauthAppAuthorization | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgOtherDevice | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgPsk | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgPskList | POST | 200 | auto | Status only | Static | — |
| deleteOrgPskOldPassphrase | POST | 200 | object | Schema | path (1) | — |
| deleteOrgPskPortal | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgPskPortalImage | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgRfTemplate | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgSecIntelProfile | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgSecPolicy | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgSecurityZone | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgService | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgServicePolicy | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgSiteGroup | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgSiteTemplate | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgSkyAtpIntegration | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgSso | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgSsoAdmins | POST | 200 | object | Schema | Static | — |
| deleteOrgSsoRole | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgTemplate | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgUiSetting | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgUserMac | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgVpn | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgWebhook | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgWirelessClientsBlocklist | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgWlan | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgWlanPortalImage | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgWxRule | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgWxTag | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgWxTunnel | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgZonePolicy | DELETE | 200 | auto | Status only | Static | — |
| deleteOrgZscalerIntegration | DELETE | 200 | auto | Status only | Static | — |
| deleteSdkTemplate | DELETE | 200 | auto | Status only | Static | — |
| deleteSelf | DELETE | 200 | auto | Status only | Static | — |
| deleteSite | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteApAutoOrientation | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteApAutoplacement | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteAsset | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteAssetFilter | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteAssetImage | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteBeacon | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteDeviceHaCluster | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteDeviceImage | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteEvpnTopology | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteGuestAuthorization | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteLocalSwitchPortConfig | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteMap | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteMapAutoZone | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteMapImage | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteMapStack | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteMarvisConfigAction | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteMxEdge | DELETE | 200 | auto | Status only | Static | — |
| deleteSitePsk | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteRfdiagRecording | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteRssiZone | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteUiSetting | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteVBeacon | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteVirtualChassis | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteWatchedStations | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteWebhook | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteWirelessClientsAllowlist | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteWirelessClientsBlocklist | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteWlan | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteWlanPortalImage | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteWxRule | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteWxTag | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteWxTunnel | DELETE | 200 | auto | Status only | Static | — |
| deleteSiteZone | DELETE | 200 | auto | Status only | Static | — |
| disableOrgE911Report | DELETE | 200 | object | Schema | Static | Disabled reports have no available download. |
| disableOrgMistScep | DELETE | 200 | object | Example + schema | Static | — |
| disconnectOrgMxEdgeTuntermAps | POST | 200 | auto | Status only | Static | — |
| disconnectSiteMultipleClients | POST | 200 | auto | Status only | Static | — |
| disconnectSiteWirelessClient | POST | 200 | auto | Status only | Static | — |
| downloadMspSamlMetadata | GET | 200 | binary | File metadata | Static | SAML metadata download. |
| downloadOrgNacPortalSamlMetadata | GET | 200 | binary | File metadata | Static | SAML metadata download. |
| downloadOrgSamlMetadata | GET | 200 | binary | File metadata | Static | SAML metadata download. |
| downloadSiteRfdiagRecording | GET | 200 | binary | File metadata | Static | — |
| enableOrgE911Report | POST | 200 | object | Schema | Static | Enabling schedules generation before a file is available. |
| enableSiteDeviceZigbeeJoin | POST | 200 | object | Example + schema | Static | — |
| exchangeOauthToken | POST | 200 | object | Example + schema | Static | — |
| exportOrgSsrIdTokens | POST | 200 | results | Example + schema | Static | — |
| exportSiteDevices | GET | 200 | binary | File metadata | Static | CSV export documented as a generic octet stream. |
| generateSecretFor2faVerification | GET | 200 | object | Example + schema | Static | — |
| getAdminRegistrationInfo | GET | 200 | object | Example + schema | query (1) | — |
| getApiToken | GET | 200 | object | Example + schema | Static | — |
| getGatewayDefaultConfig | GET | 200 | object | Example + schema | Static | — |
| getInstallerDeviceVirtualChassis | GET | 200 | object | Example + schema | path (1) | — |
| getMspAdmin | GET | 200 | object | Example + schema | path (1) | — |
| getMspDetails | GET | 200 | object | Example + schema | path (1) | — |
| getMspInventoryByMac | GET | 200 | object | Example + schema | path (1) | The terminal device MAC identifies only the top-level mac. |
| getMspOrg | GET | 200 | object | Example + schema | path (2) | — |
| getMspOrgGroup | GET | 200 | object | Example + schema | path (2) | — |
| getMspSamlMetadata | GET | 200 | object | Example + schema | Static | — |
| getMspSle | GET | 200 | results | Example + schema | query (2) | — |
| getMspSso | GET | 200 | object | Example + schema | path (2) | — |
| getOauth2AuthorizationUrlForLogin | GET | 200 | object | Example + schema | Static | — |
| getOauth2UrlForLinking | GET | 200 | object | Example + schema | Static | — |
| getOauthAuthorization | GET | 200 | object | Example + schema | Static | — |
| getOrg | GET | 200 | object | Example + schema | path (1) | — |
| getOrg128TRegistrationCommands | GET | 200 | object | Example + schema | Static | — |
| getOrgAAMWProfile | GET | 200 | object | Example + schema | path (2) | — |
| getOrgAlarmTemplate | GET | 200 | object | Schema | path (2) | — |
| getOrgAntivirusProfile | GET | 200 | object | Example + schema | path (2) | — |
| getOrgAoscxRegisterCmd | GET | 200 | object | Schema | Static | — |
| getOrgApiToken | GET | 200 | object | Example + schema | path (1) | — |
| getOrgApplicationList | GET | 200 | array | Example + schema | Static | — |
| getOrgAptemplate | GET | 200 | object | Example + schema | path (2) | — |
| getOrgAsset | GET | 200 | object | Example + schema | path (2) | — |
| getOrgAssetFilter | GET | 200 | object | Example + schema | path (2) | — |
| getOrgAsyncClaimStatus | GET | 200 | object | Example + schema | path (2), query (1) | — |
| getOrgCapturingStatus | GET | 200 | object | Example + schema | path (1) | — |
| getOrgCrlFile | GET | 200 | binary | File metadata | Static | — |
| getOrgCurrentMatchingClientsOfAWxTag | GET | 200 | array | Schema | Static | — |
| getOrgDeviceProfile | GET | 200 | object | Example + schema | path (2) | — |
| getOrgDeviceUpgrade | GET | 200 | object | Example + schema | path (1) | — |
| getOrgE911Report | GET | 200 | object | Schema | Static | Use a stateless disabled report until an available report is simulated. |
| getOrgEdgeconnectRegisterCmd | GET | 200 | object | Schema | Static | — |
| getOrgEvpnTopology | GET | 200 | object | Example + schema | path (2) | — |
| getOrgGatewayTemplate | GET | 200 | object | Schema | path (2) | — |
| getOrgGuestAuthorization | GET | 200 | object | Example + schema | path (1) | — |
| getOrgIdpProfile | GET | 200 | object | Example + schema | path (2) | — |
| getOrgInventory | GET | 200 | array | Example + schema | path (1), query (6) | — |
| getOrgJseInfo | GET | 200 | object | Example + schema | Static | — |
| getOrgJseIntegration | GET | 200 | object | Schema | Static | — |
| getOrgJuniperDevicesCommand | GET | 200 | object | Example + schema | Static | — |
| GetOrgLicenseAsyncClaimStatus | GET | 200 | object | Example + schema | query (1) | — |
| getOrgLicensesBySite | GET | 200 | array | Example + schema | Static | — |
| getOrgLicensesSummary | GET | 200 | object | Example + schema | path (1) | — |
| getOrgMarvisClientInsights | GET | 200 | object | Example + schema | query (5) | — |
| getOrgMarvisClientInvite | GET | 200 | object | Example + schema | path (1) | — |
| getOrgMistScep | GET | 200 | object | Example + schema | Static | — |
| getOrgMxEdge | GET | 200 | object | Example + schema | path (2) | — |
| getOrgMxEdgeCluster | GET | 200 | object | Example + schema | path (2) | — |
| getOrgMxEdgeStats | GET | 200 | object | Example + schema | path (2) | — |
| getOrgMxEdgeUpgrade | GET | 200 | object | Schema | path (1) | — |
| getOrgMxEdgeUpgradeInfo | GET | 200 | array | Example + schema | query (1) | — |
| getOrgMxEdgeVmParams | GET | 200 | object | Schema | Static | — |
| getOrgMxTunnel | GET | 200 | object | Example + schema | path (2) | — |
| getOrgNacCrl | GET | 200 | results | Schema | Static | — |
| getOrgNacPortal | GET | 200 | object | Example + schema | path (2) | — |
| getOrgNacPortalSamlMetadata | GET | 200 | object | Example + schema | Static | — |
| getOrgNacRule | GET | 200 | object | Schema | path (2) | — |
| getOrgNacTag | GET | 200 | object | Example + schema | path (2) | — |
| getOrgNetwork | GET | 200 | object | Example + schema | path (2) | — |
| getOrgNetworkTemplate | GET | 200 | object | Schema | path (2) | — |
| getOrgOauthAppLinkedStatus | GET | 200 | object | Example + schema | Static | — |
| getOrgOtherDevice | GET | 200 | object | Example + schema | path (2) | — |
| getOrgOtherDeviceStats | GET | 200 | object | Example + schema | path (1) | The terminal device MAC identifies only the top-level mac. |
| getOrgPsk | GET | 200 | object | Schema | path (1) | — |
| getOrgPskPortal | GET | 200 | object | Example + schema | path (2) | — |
| getOrgRfTemplate | GET | 200 | object | Example + schema | path (2) | — |
| getOrgSamlMetadata | GET | 200 | object | Example + schema | Static | — |
| getOrgSecIntelProfile | GET | 200 | object | Example + schema | Static | — |
| getOrgSecPolicy | GET | 200 | object | Example + schema | path (2) | — |
| getOrgSecurityZone | GET | 200 | object | Example + schema | path (2) | — |
| getOrgService | GET | 200 | object | Example + schema | path (2) | — |
| getOrgServicePolicy | GET | 200 | object | Schema | path (2) | — |
| getOrgSettings | GET | 200 | object | Example + schema | path (1) | — |
| getOrgSiteGroup | GET | 200 | object | Example + schema | path (2) | — |
| getOrgSitesSle | GET | 200 | object | Example + schema | query (5) | Use a documented Wi-Fi variant and retain the whole SLE object, including its nested results. |
| getOrgSiteTemplate | GET | 200 | object | Example + schema | Static | — |
| getOrgSkyAtpIntegration | GET | 200 | object | Example + schema | Static | — |
| getOrgSle | GET | 200 | results | Example + schema | query (2) | — |
| getOrgSslProxyCert | GET | 200 | object | Example + schema | Static | — |
| getOrgSso | GET | 200 | object | Example + schema | path (2) | — |
| getOrgSsoRole | GET | 200 | object | Example + schema | path (2) | — |
| getOrgSsrRegistrationCommands | GET | 200 | object | Example + schema | Static | — |
| getOrgSsrUpgrade | GET | 200 | object | Example + schema | path (1) | — |
| getOrgStats | GET | 200 | object | Example + schema | path (1) | — |
| getOrgTemplate | GET | 200 | object | Example + schema | path (2) | — |
| getOrgTicket | GET | 200 | object | Example + schema | path (1) | — |
| GetOrgTicketAttachment | GET | 200 | object | Example + schema | Static | — |
| getOrgUiSetting | GET | 200 | object | Example + schema | path (2) | — |
| getOrgUserMac | GET | 200 | object | Example + schema | path (1) | — |
| getOrgVpn | GET | 200 | object | Example + schema | path (2) | — |
| getOrgWebhook | GET | 200 | object | Example + schema | path (2) | — |
| getOrgWLAN | GET | 200 | object | Example + schema | path (2) | — |
| getOrgWxRule | GET | 200 | object | Example + schema | path (2) | — |
| getOrgWxTag | GET | 200 | object | Example + schema | path (2) | — |
| getOrgWxTunnel | GET | 200 | object | Example + schema | path (2) | — |
| getOrgZonePolicy | GET | 200 | object | Example + schema | path (2) | — |
| getOrgZscalerIntegration | GET | 200 | object | Example + schema | Static | — |
| getSdkInvite | GET | 200 | object | Example + schema | path (2) | — |
| getSdkInviteQrCode | GET | 200 | binary | File metadata | Static | — |
| getSdkTemplate | GET | 200 | object | Example + schema | path (2) | — |
| getSelf | GET | 200 | object | Example + schema | Static | — |
| getSelfApiUsage | GET | 200 | object | Example + schema | Static | — |
| getSelfLoginFailures | GET | 200 | object | Example + schema | Static | — |
| getSiteAllClientsStatsByDevice | GET | 200 | array | Schema | path (1) | — |
| getSiteAnomalyEventsForClient | GET | 200 | results | Schema | Static | — |
| getSiteAnomalyEventsForDevice | GET | 200 | results | Schema | Static | — |
| getSiteApAutoOrientation | GET | 200 | object | Example + schema | Static | — |
| getSiteApAutoPlacement | GET | 200 | object | Example + schema | Static | — |
| getSiteApplicationList | GET | 200 | array | Example + schema | Static | — |
| getSiteAsset | GET | 200 | object | Example + schema | path (2) | — |
| getSiteAssetFilter | GET | 200 | object | Example + schema | path (2) | — |
| getSiteAssetsOfInterest | GET | 200 | array | Example + schema | query (2) | — |
| getSiteAssetStats | GET | 200 | object | Example + schema | path (1) | — |
| getSiteAutoMapAssignmentStatus | GET | 200 | object | Example + schema | Static | — |
| getSiteBeacon | GET | 200 | object | Example + schema | path (2) | — |
| getSiteBeamCoverageOverview | GET | 200 | results | Example + schema | query (2) | — |
| getSiteCallsSummary | GET | 200 | object | Example + schema | Static | — |
| getSiteCapturingStatus | GET | 200 | object | Example + schema | path (1) | — |
| getSiteChannelScores | GET | 200 | results | Example + schema | Static | — |
| getSiteCurrentChannelPlanning | GET | 200 | object | Example + schema | Static | — |
| getSiteCurrentRrmConsiderations | GET | 200 | results | Example + schema | Static | — |
| getSiteDefaultPlfForModels | GET | 200 | array | Example + schema | Static | — |
| getSiteDevice | GET | 200 | object | Example + schema | path (2) | — |
| getSiteDeviceConfigCmd | GET | 200 | object | Example + schema | Static | — |
| getSiteDeviceDerivedConfig | GET | 200 | object | Example + schema | Static | — |
| GetSiteDeviceHaClusterNode | GET | 200 | object | Example + schema | Static | — |
| getSiteDeviceIotPort | GET | 200 | object | Example + schema | Static | — |
| getSiteDeviceStats | GET | 200 | object | Example + schema | path (2) | — |
| getSiteDeviceSyntheticTest | GET | 200 | object | Example + schema | Static | — |
| getSiteDeviceUpgrade | GET | 200 | object | Example + schema | path (1) | — |
| getSiteDeviceVirtualChassis | GET | 200 | object | Example + schema | path (1) | — |
| getSiteDeviceZtpPassword | POST | 200 | object | Example + schema | Static | — |
| getSiteDiscoveredAssetByMap | GET | 200 | array | Schema | path (1) | — |
| getSiteEventsForClient | GET | 200 | results | Example + schema | query (6) | — |
| getSiteEvpnTopology | GET | 200 | object | Example + schema | path (2) | — |
| getSiteFlowCaptureStatus | GET | 200 | object | Schema | path (1) | — |
| getSiteGatewayMetrics | GET | 200 | object | Example + schema | Static | — |
| getSiteGuestAuthorization | GET | 200 | object | Example + schema | path (1) | — |
| getSiteInfo | GET | 200 | object | Example + schema | path (1) | — |
| getSiteInsightCallMetrics | GET | 200 | object | Example + schema | query (3) | — |
| getSiteInsightMetrics | GET | 200 | results | Example + schema | query (3) | — |
| getSiteInsightMetricsForAP | GET | 200 | object | Example + schema | query (5) | — |
| getSiteInsightMetricsForClient | GET | 200 | results | Example + schema | query (3) | — |
| getSiteInsightMetricsForDevice | GET | 200 | object | Example + schema | query (5) | — |
| getSiteInsightMetricsForGateway | GET | 200 | object | Example + schema | query (5) | — |
| getSiteInsightMetricsForMxEdge | GET | 200 | object | Example + schema | query (5) | — |
| getSiteInsightMetricsForSite | GET | 200 | object | Example + schema | query (5) | — |
| getSiteInsightMetricsForSwitch | GET | 200 | object | Example + schema | query (5) | — |
| getSiteJseInfo | GET | 200 | object | Example + schema | Static | — |
| getSiteLicenseUsage | GET | 200 | object | Example + schema | Static | — |
| getSiteMachineLearningCurrentStat | GET | 200 | array | Example + schema | Static | — |
| getSiteMap | GET | 200 | object | Schema | path (2) | — |
| getSiteMapAutoZoneStatus | GET | 200 | object | Example + schema | Static | — |
| getSiteMapStack | GET | 200 | object | Schema | path (2) | — |
| getSiteMxEdge | GET | 200 | auto | Status only | Static | — |
| getSiteMxEdgeStats | GET | 200 | object | Example + schema | path (2) | — |
| getSiteMxEdgeUpgrade | GET | 200 | object | Schema | path (1) | — |
| getSitePsk | GET | 200 | object | Schema | path (1) | — |
| getSiteRfdiagRecording | GET | 200 | array | Example + schema | path (1) | One recording per response. Use the response duration cap of 120 seconds despite the 180-second request maximum. |
| getSiteRogueAP | GET | 200 | object | Example + schema | Static | — |
| getSiteRssiZone | GET | 200 | array | Example + schema | path (1) | — |
| getSiteRssiZoneStats | GET | 200 | object | Example + schema | path (1) | — |
| getSiteRunningSpectrumAnalysis | GET | 200 | object | Example + schema | Static | — |
| getSiteSdkStats | GET | 200 | object | Example + schema | path (1) | — |
| getSiteSdkStatsByMap | GET | 200 | array | Schema | path (1) | — |
| getSiteSetting | GET | 200 | object | Example + schema | path (1) | — |
| getSiteSettingDerived | GET | 200 | object | Example + schema | path (1) | — |
| getSiteSiteRfdiagRecording | GET | 200 | array | Example + schema | query (2) | — |
| getSiteSleClassifierDetails | GET | 200 | object | Example + schema | path (1), query (2) | — |
| getSiteSleClassifierSummaryTrend | GET | 200 | object | Example + schema | path (1), query (2) | — |
| getSiteSleHistogram | GET | 200 | object | Example + schema | path (1), query (2) | — |
| getSiteSleImpactSummary | GET | 200 | object | Example + schema | path (1), query (3) | — |
| getSiteSleSummary | GET | 200 | object | Example + schema | query (2) | — |
| getSiteSleSummaryTrend | GET | 200 | object | Example + schema | query (2) | — |
| getSiteSleThreshold | GET | 200 | object | Example + schema | path (1) | — |
| getSiteSsrUpgrade | GET | 200 | object | Example + schema | path (1) | — |
| getSiteStats | GET | 200 | object | Example + schema | path (1) | — |
| getSiteSwitchesMetrics | GET | 200 | object | Example + schema | Static | — |
| getSiteUiSetting | GET | 200 | object | Example + schema | path (2) | — |
| getSiteVBeacon | GET | 200 | object | Example + schema | path (2) | — |
| getSiteWebhook | GET | 200 | object | Example + schema | path (2) | — |
| getSiteWirelessClientsStatsByMap | GET | 200 | array | Example + schema | path (2), query (2) | — |
| getSiteWirelessClientStats | GET | 200 | object | Example + schema | path (1) | — |
| getSiteWlan | GET | 200 | object | Example + schema | path (2) | — |
| getSiteWxRule | GET | 200 | object | Example + schema | path (2) | — |
| getSiteWxRulesUsage | GET | 200 | array | Example + schema | Static | — |
| getSiteWxTag | GET | 200 | object | Example + schema | path (2) | — |
| getSiteWxTunnel | GET | 200 | object | Example + schema | path (2) | — |
| getSiteZone | GET | 200 | object | Example + schema | path (2) | — |
| getSiteZoneStats | GET | 200 | object | Example + schema | path (1) | — |
| grantOauthAuthorization | POST | 302 | auto | Status only | Static | — |
| importInstallerMap | POST | 200 | object | Example + schema | Static | — |
| importOrgAssets | POST | 200 | auto | Status only | Static | — |
| importOrgMaps | POST | 200 | object | Example + schema | Static | — |
| importOrgMapToSite | POST | 200 | object | Example + schema | Static | — |
| importOrgNacCrl | POST | 200 | object | Schema | Static | — |
| importOrgPsks | POST | 200 | array | Example + schema | path (1) | — |
| importOrgUserMacs | POST | 200 | object | Example + schema | Static | — |
| importSiteAssets | POST | 200 | auto | Status only | Static | — |
| importSiteDevices | POST | 200 | array | Schema | path (1) | — |
| importSiteMaps | POST | 200 | object | Example + schema | path (1) | — |
| importSitePsks | POST | 200 | array | Example + schema | path (1) | — |
| importSiteWayfindings | POST | 200 | auto | Status only | Static | — |
| initiateSiteAnalyzeSpectrum | POST | 200 | object | Schema | body (4) | — |
| inviteMspAdmin | POST | 200 | object | Example + schema | body (5) | — |
| inviteOrgAdmin | POST | 200 | auto | Status only | Static | — |
| kickSiteDeviceZigbeeClients | POST | 200 | auto | Status only | Static | — |
| linkOauth2MistAccount | POST | 200 | object | Example + schema | Static | — |
| linkOrgToJuniperJuniperAccount | POST | 200 | object | Example + schema | Static | — |
| listAlarmDefinitions | GET | 200 | array | Example + schema | Static | — |
| listAlarmSubscriptions | GET | 200 | array | Schema | Static | — |
| listApChannels | GET | 200 | object | Example + schema | Static | — |
| listApiTokens | GET | 200 | array | Example + schema | Static | — |
| listApLedDefinition | GET | 200 | array | Example + schema | Static | — |
| listApLEslVersions | GET | 200 | array | Example + schema | Static | — |
| listAppCategoryDefinitions | GET | 200 | array | Example + schema | Static | — |
| listApplications | GET | 200 | array | Example + schema | Static | — |
| listAppSubCategoryDefinitions | GET | 200 | array | Example + schema | Static | — |
| listClientEventsDefinitions | GET | 200 | array | Example + schema | Static | — |
| listCountryCodes | GET | 200 | array | Example + schema | Static | — |
| listDeviceEventsDefinitions | GET | 200 | array | Example + schema | Static | — |
| listDeviceModels | GET | 200 | array | Example + schema | Static | — |
| listFingerprintTypes | GET | 200 | object | Example + schema | Static | — |
| listGatewayApplications | GET | 200 | array | Example + schema | Static | — |
| listInsightMetrics | GET | 200 | object | Example + schema | Static | — |
| listInstallerAlarmTemplates | GET | 200 | array | Example + schema | Static | — |
| listInstallerDeviceProfiles | GET | 200 | array | Example + schema | Static | — |
| listInstallerListOfRecentlyClaimedDevices | GET | 200 | array | Example + schema | query (3) | — |
| listInstallerMaps | GET | 200 | array | Example + schema | path (1) | — |
| listInstallerRfTemplatesNames | GET | 200 | array | Example + schema | Static | — |
| listInstallerSiteGroups | GET | 200 | array | Example + schema | Static | — |
| listInstallerSites | GET | 200 | array | Example + schema | Static | — |
| listLicenseTypes | GET | 200 | array | Example + schema | Static | — |
| listMarvisClientEventsDefinitions | GET | 200 | array | Example + schema | Static | — |
| listMarvisClientVersions | GET | 200 | array | Example + schema | Static | — |
| listMspAdmins | GET | 200 | array | Example + schema | path (1) | Bind only a matching synthetic privilege scope. Listing alone never establishes a grant. |
| listMspAuditLogs | GET | 200 | results | Example + schema | query (4) | — |
| listMspLicenses | GET | 200 | object | Example + schema | Static | — |
| listMspOrgGroups | GET | 200 | array | Example + schema | path (1) | — |
| listMspOrgLicenses | GET | 200 | object | Example + schema | Static | — |
| listMspOrgs | GET | 200 | array | Example + schema | path (1) | — |
| listMspOrgStats | GET | 200 | array | Schema | path (1), query (2) | — |
| listMspSsoLatestFailures | GET | 200 | results | Example + schema | Static | — |
| listMspSsoRoles | GET | 200 | array | Schema | path (1) | — |
| listMspSsos | GET | 200 | array | Example + schema | path (1) | — |
| listMspTickets | GET | 200 | array | Example + schema | query (3) | Filter synthetic tickets by creation time in epoch seconds, with a fixed sample clock. |
| listMxEdgeEventsDefinitions | GET | 200 | array | Example + schema | Static | — |
| listMxEdgeModels | GET | 200 | array | Example + schema | Static | — |
| listNacEventsDefinitions | GET | 200 | array | Example + schema | Static | — |
| listOrgAAMWProfiles | GET | 200 | array | Example + schema | path (1) | — |
| listOrgAdmins | GET | 200 | array | Example + schema | path (1) | Bind only a matching synthetic privilege scope. Listing alone never establishes a grant. |
| listOrgAlarmTemplates | GET | 200 | array | Schema | path (1), query (2) | — |
| listOrgAntivirusProfiles | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgApiTokens | GET | 200 | array | Example + schema | path (1) | — |
| listOrgApsMacs | GET | 200 | array | Example + schema | query (2) | — |
| listOrgAptemplates | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgAssetFilters | GET | 200 | array | Schema | path (1), query (2) | — |
| listOrgAssets | GET | 200 | array | Schema | path (1), query (2) | — |
| listOrgAssetsStats | GET | 200 | array | Example + schema | query (2) | — |
| listOrgAsyncClaims | GET | 200 | object | Example + schema | path (1), query (1) | — |
| listOrgAuditLogs | GET | 200 | results | Example + schema | path (1), query (4) | — |
| listOrgAuditLogsLegacy | GET | 200 | results | Example + schema | path (1), query (4) | — |
| listOrgAvailableDeviceVersions | GET | 200 | array | Example + schema | query (1) | — |
| listOrgAvailableSsrVersions | GET | 200 | array | Example + schema | Static | — |
| listOrgCertificates | GET | 200 | object | Example + schema | Static | — |
| listOrgDeviceProfiles | GET | 200 | array | Example + schema | path (1), query (3) | — |
| listOrgDevices | GET | 200 | results | Example + schema | Static | — |
| listOrgDevicesStats | GET | 200 | array | Example + schema | path (1), query (6) | — |
| listOrgDevicesSummary | GET | 200 | object | Example + schema | Static | — |
| listOrgDeviceUpgrades | GET | 200 | array | Example + schema | Static | — |
| listOrgEvpnTopologies | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgGatewayTemplates | GET | 200 | array | Schema | path (1), query (2) | — |
| listOrgGuestAuthorizations | GET | 200 | array | Example + schema | Static | — |
| listOrgIdpProfiles | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgIssuedClientCertificates | GET | 200 | results | Example + schema | query (2) | — |
| listOrgJsiDevices | GET | 200 | array | Example + schema | query (4) | — |
| listOrgJsiPastPurchases | GET | 200 | array | Example + schema | path (1), query (3) | — |
| listOrgMarvisClientInvites | GET | 200 | array | Example + schema | Static | — |
| listOrgMxEdgeClusters | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgMxEdges | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgMxEdgesStats | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgMxEdgeUpgrades | GET | 200 | array | Schema | Static | — |
| listOrgMxTunnels | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgNacPortals | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgNacPortalSsoLatestFailures | GET | 200 | results | Example + schema | query (1) | — |
| listOrgNacRules | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgNacTags | GET | 200 | array | Schema | path (1), query (4) | — |
| listOrgNetworks | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgNetworkTemplates | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgOtherDevices | GET | 200 | array | Example + schema | path (1), query (5) | — |
| listOrgPacketCaptures | GET | 200 | results | Example + schema | path (1), query (3) | — |
| listOrgPmaDashboards | GET | 200 | array | Example + schema | query (2) | — |
| listOrgPskPortalLogs | GET | 200 | results | Example + schema | path (1), query (3) | — |
| listOrgPskPortals | GET | 200 | array | Schema | path (1), query (2) | — |
| listOrgPsks | GET | 200 | array | Example + schema | path (1), query (4) | — |
| listOrgRfTemplates | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgSecIntelProfiles | GET | 200 | array | Example + schema | query (2) | — |
| listOrgSecPolicies | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgSecurityZones | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgServicePolicies | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgServices | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgSiteGroups | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgSites | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgSiteStats | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgSiteTemplates | GET | 200 | array | Example + schema | query (2) | — |
| listOrgSsoLatestFailures | GET | 200 | results | Example + schema | query (1) | — |
| listOrgSsoRoles | GET | 200 | array | Schema | path (1), query (2) | — |
| listOrgSsos | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgSsrUpgrades | GET | 200 | array | Example + schema | Static | — |
| listOrgSuppressedAlarms | GET | 200 | results | Example + schema | query (1) | — |
| listOrgTemplates | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgTickets | GET | 200 | array | Example + schema | query (3) | Filter synthetic tickets by creation time in epoch seconds, with a fixed sample clock. |
| listOrgUiSettings | GET | 200 | array | Example + schema | path (1) | — |
| listOrgVpns | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgWebhooks | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgWlans | GET | 200 | array | Schema | path (1), query (2) | — |
| listOrgWxRules | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgWxTags | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgWxTunnels | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOrgZonePolicies | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listOtherDeviceEventsDefinitions | GET | 200 | array | Example + schema | Static | — |
| listSdkInvites | GET | 200 | array | Example + schema | path (1) | — |
| listSdkTemplates | GET | 200 | array | Example + schema | path (1) | — |
| listSelfAuditLogs | GET | 200 | results | Example + schema | query (3) | — |
| listSiteAAMWProfilesDerived | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listSiteAllGuestAuthorizations | GET | 200 | array | Example + schema | query (1) | — |
| listSiteAllGuestAuthorizationsDerived | GET | 200 | array | Example + schema | query (1) | — |
| listSiteAnomalyEvents | GET | 200 | results | Schema | Static | — |
| listSiteAntivirusProfilesDerived | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listSiteApps | GET | 200 | array | Example + schema | Static | — |
| listSiteApTemplatesDerived | GET | 200 | array | Example + schema | path (1) | — |
| listSiteAssetFilters | GET | 200 | array | Schema | path (1), query (2) | — |
| listSiteAssets | GET | 200 | array | Schema | path (1), query (2) | — |
| listSiteAssetsStats | GET | 200 | array | Example + schema | query (2) | — |
| listSiteAvailableDeviceVersions | GET | 200 | array | Example + schema | query (1) | — |
| listSiteBeacons | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listSiteBeaconsStats | GET | 200 | array | Schema | query (2) | — |
| listSiteCurrentRrmNeighbors | GET | 200 | results | Example + schema | query (1) | — |
| listSiteDeviceProfilesDerived | GET | 200 | array | Example + schema | path (1) | Model AP and switch examples as local and the gateway example as inherited. |
| listSiteDeviceRadioChannels | GET | 200 | object | Example + schema | Static | — |
| listSiteDevices | GET | 200 | array | Schema | path (1), query (4) | — |
| listSiteDevicesStats | GET | 200 | array | Example + schema | path (1), query (4) | — |
| listSiteDeviceUpgrades | GET | 200 | array | Example + schema | query (1) | — |
| listSiteDiscoveredAssets | GET | 200 | array | Schema | path (1), query (2) | — |
| listSiteDiscoveredSwitchesMetrics | GET | 200 | object | Example + schema | query (1) | — |
| listSiteEvpnTopologies | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listSiteGatewayTemplatesDerived | GET | 200 | array | Schema | Static | — |
| listSiteIdpProfilesDerived | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listSiteLanguages | GET | 200 | array | Example + schema | Static | — |
| listSiteMaps | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listSiteMapStacks | GET | 200 | array | Example + schema | path (1), query (3) | — |
| listSiteMxEdges | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listSiteMxEdgesStats | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listSiteMxEdgeUpgrades | GET | 200 | array | Schema | Static | — |
| listSiteNetworksDerived | GET | 200 | array | Example + schema | Static | — |
| listSiteNetworkTemplatesDerived | GET | 200 | object | Example + schema | Static | — |
| listSiteOtherDevices | GET | 200 | array | Example + schema | path (1), query (5) | — |
| listSitePacketCaptures | GET | 200 | results | Example + schema | path (1), query (3) | — |
| listSitePsks | GET | 200 | array | Example + schema | path (1), query (4) | — |
| listSiteRfTemplatesDerived | GET | 200 | array | Example + schema | Static | — |
| listSiteRoamingEvents | GET | 200 | results | Example + schema | query (4) | — |
| listSiteRogueAPs | GET | 200 | results | Example + schema | query (3) | — |
| listSiteRogueClients | GET | 200 | results | Example + schema | query (3) | — |
| listSiteRrmEvents | GET | 200 | results | Example + schema | query (3) | — |
| listSiteRssiZones | GET | 200 | array | Schema | path (1), query (2) | — |
| listSiteRssiZonesStats | GET | 200 | array | Example + schema | path (1) | — |
| listSiteSecIntelProfilesDerived | GET | 200 | array | Example + schema | Static | — |
| listSiteSecurityZonesDerived | GET | 200 | array | Example + schema | Static | — |
| listSiteServicePoliciesDerived | GET | 200 | array | Example + schema | Static | — |
| listSiteServicesDerived | GET | 200 | array | Example + schema | Static | — |
| listSiteSiteTemplatesDerived | GET | 200 | array | Example + schema | Static | — |
| listSiteSleImpactedApplications | GET | 200 | object | Example + schema | path (1), query (3) | — |
| listSiteSleImpactedAps | GET | 200 | object | Example + schema | path (1), query (3) | — |
| listSiteSleImpactedChassis | GET | 200 | object | Example + schema | path (1), query (3) | — |
| listSiteSleImpactedGateways | GET | 200 | object | Example + schema | path (1), query (3) | — |
| listSiteSleImpactedInterfaces | GET | 200 | object | Example + schema | path (1), query (3) | — |
| listSiteSleImpactedSwitches | GET | 200 | object | Example + schema | path (1), query (3) | — |
| listSiteSleImpactedWiredClients | GET | 200 | object | Example + schema | path (1), query (3) | — |
| listSiteSleImpactedWirelessClients | GET | 200 | object | Example + schema | path (1), query (3) | — |
| listSiteSleMetricClassifiers | GET | 200 | array | Example + schema | Static | — |
| listSiteSlesMetrics | GET | 200 | object | Example + schema | Static | — |
| listSiteSpectrumAnalysis | GET | 200 | results | Example + schema | query (3) | — |
| listSiteTroubleshootCalls | GET | 200 | results | Example + schema | query (1) | — |
| listSiteUiSettingDerived | GET | 200 | object | Example + schema | path (1) | — |
| listSiteUiSettings | GET | 200 | array | Example + schema | path (1) | — |
| listSiteUnconnectedClientStats | GET | 200 | array | Example + schema | path (1) | — |
| listSiteVBeacons | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listSiteVpnsDerived | GET | 200 | array | Example + schema | Static | — |
| listSiteWebhooks | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listSiteWirelessClientsStats | GET | 200 | array | Example + schema | path (1), query (1) | — |
| listSiteWlans | GET | 200 | array | Schema | path (1), query (2) | — |
| listSiteWlansDerived | GET | 200 | array | Schema | path (1) | — |
| listSiteWxRules | GET | 200 | array | Example + schema | path (1), query (2) | — |
| ListSiteWxRulesDerived | GET | 200 | array | Example + schema | path (1) | — |
| listSiteWxTags | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listSiteWxTunnels | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listSiteZonePoliciesDerived | GET | 200 | array | Example + schema | Static | — |
| listSiteZones | GET | 200 | array | Example + schema | path (1), query (2) | — |
| listSiteZonesStats | GET | 200 | array | Example + schema | path (1) | — |
| listStates | GET | 200 | array | Example + schema | Static | — |
| listSupportedOtherDeviceModels | GET | 200 | array | Example + schema | Static | — |
| listSystemEventsDefinitions | GET | 200 | array | Example + schema | Static | — |
| listTrafficTypes | GET | 200 | array | Example + schema | Static | — |
| listWebhookTopics | GET | 200 | array | Example + schema | Static | — |
| login | POST | 200 | object | Example + schema | Static | — |
| loginOauth2 | POST | 200 | auto | Status only | Static | — |
| logout | POST | 200 | object | Example + schema | Static | — |
| lookup | POST | 200 | object | Example + schema | Static | — |
| manageMspOrgs | PUT | 200 | auto | Status only | Static | — |
| monitorSiteDeviceTraffic | POST | 200 | object | Schema | Static | — |
| moveOrDeleteMspLicenseToAnotherOrg | PUT | 200 | auto | Status only | Static | — |
| moveOrDeleteOrgLicenseToAnotherOrg | PUT | 200 | auto | Status only | Static | — |
| optimizeInstallerRrm | GET | 200 | auto | Status only | Static | — |
| optimizeSiteRrm | POST | 200 | auto | Status only | Static | — |
| overwriteSiteMlForDevice | PUT | 200 | array | Example + schema | Static | — |
| overwriteSiteMlForMap | PUT | 200 | array | Example + schema | Static | — |
| pingFromDevice | POST | 200 | object | Schema | Static | — |
| pingOrgWebhook | POST | 200 | auto | Status only | Static | — |
| pingSiteWebhook | POST | 200 | auto | Status only | Static | — |
| pollSiteSwitchStats | POST | 200 | auto | Status only | Static | — |
| postMspLogo | POST | 200 | auto | Status only | Static | — |
| preemptSitesMxTunnel | POST | 200 | object | Schema | Static | — |
| provisionInstallerDevices | PUT | 200 | auto | Status only | Static | — |
| readoptSiteOctermDevice | POST | 200 | auto | Status only | Static | — |
| reauthOrgDot1xWiredClient | POST | 200 | object | Example + schema | Static | — |
| reauthOrgDot1xWirelessClient | POST | 200 | auto | Status only | Static | — |
| reauthSiteDot1xWiredClient | POST | 200 | object | Example + schema | Static | — |
| reauthSiteDot1xWirelessClient | POST | 200 | auto | Status only | Static | — |
| rebootOrgOtherDevice | POST | 200 | auto | Status only | Static | — |
| recoverPassword | POST | 200 | auto | Status only | Static | — |
| reevaluateOrgAutoAssignment | POST | 200 | auto | Status only | Static | — |
| registerNewAdmin | POST | 200 | auto | Status only | Static | — |
| rejoinSiteIotEndpointZigbee | POST | 200 | auto | Status only | Static | — |
| releaseSiteDeviceDhcpLease | POST | 200 | auto | Status only | Static | — |
| releaseSiteSsrDhcpLease | POST | 200 | object | Schema | Static | — |
| removeSiteDeviceGbpTag | POST | 200 | object | Example + schema | Static | — |
| replaceOrgDevices | POST | 200 | object | Example + schema | Static | — |
| replaceSiteMapImage | POST | 200 | auto | Status only | Static | — |
| replaceSiteSleThreshold | POST | 200 | object | Example + schema | body (2) | — |
| reprovisionSiteAllDevices | POST | 200 | auto | Status only | Static | — |
| reprovisionSiteOctermDevice | POST | 200 | auto | Status only | Static | — |
| resetSiteAllApsToUseRrm | POST | 200 | auto | Status only | Static | — |
| resetSiteMlStatsByMap | POST | 200 | auto | Status only | Static | — |
| restartOrgMxEdge | POST | 200 | auto | Status only | Static | — |
| restartSiteDevice | POST | 200 | auto | Status only | Static | — |
| restartSiteMultipleDevices | POST | 200 | auto | Status only | Static | — |
| restoreSiteDeviceBackupVersion | POST | 200 | auto | Status only | Static | — |
| restoreSiteMultipleDeviceBackupVersion | POST | 200 | auto | Status only | Static | — |
| revokeMspAdmin | DELETE | 200 | auto | Status only | Static | — |
| revokeOrgAdmin | DELETE | 200 | auto | Status only | Static | — |
| revokeOrgIssuedClientCertificates | POST | 200 | auto | Status only | Static | — |
| revokeSdkInvite | DELETE | 200 | auto | Status only | Static | — |
| rotateOrgCertificate | POST | 200 | auto | Status only | Static | — |
| runSiteApAutoplacement | POST | 200 | object | Example + schema | body (2) | Simulate validation without starting a dry run. Key per-device results by validated AP MACs. |
| runSiteSrxTopCommand | POST | 200 | object | Schema | Static | — |
| searchMspOrgGroup | GET | 200 | results | Example + schema | query (1) | — |
| searchMspOrgs | GET | 200 | results | Example + schema | path (1), query (3) | — |
| searchOrgAlarms | GET | 200 | results | Schema | path (1), query (5) | — |
| searchOrgAssets | GET | 200 | results | Example + schema | query (5) | — |
| searchOrgBgpStats | GET | 200 | results | Example + schema | path (1), query (3) | — |
| searchOrgClientFingerprints | GET | 200 | results | Example + schema | path (1), query (5) | — |
| searchOrgDeviceEvents | GET | 200 | results | Example + schema | path (1), query (6) | — |
| searchOrgDeviceLastConfigs | GET | 200 | results | Example + schema | query (3) | — |
| searchOrgDevices | GET | 200 | results | Example + schema | path (1), query (6) | — |
| searchOrgEvents | GET | 200 | results | Schema | path (1), query (4) | — |
| searchOrgGuestAuthorization | GET | 200 | results | Example + schema | query (4) | — |
| searchOrgInventory | GET | 200 | results | Example + schema | path (1), query (7) | — |
| searchOrgJsiAssetsAndContracts | GET | 200 | results | Example + schema | path (1), query (3) | — |
| searchOrgJsiPbn | GET | 200 | results | Example + schema | query (3) | — |
| searchOrgJsiSirt | GET | 200 | results | Example + schema | query (3) | — |
| searchOrgMarvisClientEvents | GET | 200 | results | Example + schema | path (1), query (5) | — |
| searchOrgMarvisClientsStats | GET | 200 | results | Example + schema | path (1), query (4) | — |
| searchOrgMistEdgeEvents | GET | 200 | results | Example + schema | path (1), query (4) | — |
| searchOrgMxEdges | GET | 200 | results | Example + schema | path (1), query (5) | — |
| searchOrgNacClientEvents | GET | 200 | results | Example + schema | path (1), query (7) | — |
| searchOrgNacClients | GET | 200 | results | Example + schema | path (1), query (6) | — |
| searchOrgOspfStats | GET | 200 | results | Schema | path (1), query (5) | — |
| searchOrgOtherDeviceEvents | GET | 200 | results | Example + schema | path (1), query (6) | — |
| searchOrgPeerPathStats | GET | 200 | results | Example + schema | path (1), query (4) | — |
| searchOrgPskPortalLogs | GET | 200 | results | Example + schema | path (1), query (3) | — |
| searchOrgScepEvents | GET | 200 | results | Example + schema | path (1), query (3) | — |
| searchOrgSites | GET | 200 | results | Example + schema | path (1), query (4) | — |
| searchOrgSwOrGwPorts | GET | 200 | results | Schema | path (1), query (2) | — |
| searchOrgSystemEvents | GET | 200 | results | Example + schema | path (1), query (3) | — |
| searchOrgTunnelsStats | GET | 200 | results | Example + schema | path (1), query (4) | — |
| searchOrgUserMacs | GET | 200 | array | Example + schema | query (3) | — |
| searchOrgVars | GET | 200 | results | Example + schema | path (1), query (2) | — |
| searchOrgVtepStats | GET | 200 | results | Example + schema | path (1), query (3) | — |
| searchOrgWanClientEvents | GET | 200 | results | Example + schema | path (1), query (3) | — |
| searchOrgWanClients | GET | 200 | results | Example + schema | path (1), query (4) | — |
| searchOrgWebhooksDeliveries | GET | 200 | results | Example + schema | path (2), query (4) | — |
| searchOrgWiredClients | GET | 200 | results | Example + schema | path (1), query (3) | — |
| searchOrgWirelessClientEvents | GET | 200 | results | Example + schema | query (6) | — |
| searchOrgWirelessClients | GET | 200 | results | Example + schema | path (1), query (4) | — |
| searchOrgWirelessClientSessions | GET | 200 | results | Example + schema | path (1), query (3) | — |
| searchSiteAlarms | GET | 200 | results | Schema | path (1), query (4) | — |
| searchSiteAssets | GET | 200 | results | Example + schema | query (5) | — |
| searchSiteBgpStats | GET | 200 | results | Example + schema | path (1), query (2) | — |
| searchSiteCalls | GET | 200 | results | Schema | path (1), query (2) | — |
| searchSiteDeviceConfigHistory | GET | 200 | results | Example + schema | query (3) | — |
| searchSiteDeviceEvents | GET | 200 | results | Example + schema | path (1), query (6) | — |
| searchSiteDeviceFlows | GET | 200 | results | Example + schema | path (1), query (3) | — |
| searchSiteDeviceLastConfigs | GET | 200 | results | Example + schema | query (3) | — |
| searchSiteDevices | GET | 200 | results | Example + schema | path (1), query (5) | — |
| searchSiteDiscoveredSwitches | GET | 200 | results | Example + schema | path (1), query (3) | — |
| searchSiteDiscoveredSwitchesMetrics | GET | 200 | results | Example + schema | path (1), query (2) | — |
| searchSiteFlows | GET | 200 | results | Example + schema | path (1), query (3) | — |
| searchSiteGuestAuthorization | GET | 200 | results | Example + schema | query (4) | — |
| searchSiteIotEndpoints | GET | 200 | results | Example + schema | query (3) | — |
| searchSiteMarvisConfigActions | GET | 200 | results | Example + schema | path (1), query (5) | — |
| searchSiteMistEdgeEvents | GET | 200 | results | Example + schema | query (4) | — |
| searchSiteNacClientEvents | GET | 200 | results | Example + schema | path (1), query (6) | — |
| searchSiteNacClients | GET | 200 | results | Example + schema | path (1), query (5) | — |
| searchSiteOspfStats | GET | 200 | results | Schema | path (1), query (4) | — |
| searchSiteOtherDeviceEvents | GET | 200 | results | Example + schema | path (1), query (5) | — |
| searchSiteRogueEvents | GET | 200 | results | Example + schema | query (4) | — |
| searchSiteServicePathEvents | GET | 200 | results | Example + schema | path (1), query (6) | — |
| searchSiteSkyatpEvents | GET | 200 | results | Example + schema | path (1), query (5) | — |
| searchSiteSwOrGwPorts | GET | 200 | results | Example + schema | path (1), query (2) | — |
| searchSiteSyntheticTest | GET | 200 | results | Example + schema | query (5) | — |
| searchSiteSystemEvents | GET | 200 | results | Example + schema | path (1), query (4) | — |
| searchSiteVtepStats | GET | 200 | results | Example + schema | path (1), query (2) | — |
| searchSiteWanClientEvents | GET | 200 | results | Example + schema | path (1), query (3) | — |
| searchSiteWanClients | GET | 200 | results | Example + schema | path (1), query (3) | — |
| searchSiteWanUsage | GET | 200 | results | Schema | query (2) | — |
| searchSiteWebhooksDeliveries | GET | 200 | results | Example + schema | path (2), query (4) | — |
| searchSiteWiredClients | GET | 200 | results | Example + schema | path (1), query (2) | — |
| searchSiteWirelessClientEvents | GET | 200 | results | Example + schema | query (6) | — |
| searchSiteWirelessClients | GET | 200 | results | Example + schema | path (1), query (3) | — |
| searchSiteWirelessClientSessions | GET | 200 | results | Example + schema | path (1), query (5) | — |
| searchSiteZoneSessions | GET | 200 | results | Example + schema | query (1) | — |
| sendOrgNacClientCoA | POST | 200 | object | Schema | Static | — |
| sendSdkInviteEmail | POST | 200 | auto | Status only | Static | — |
| sendSdkInviteSms | POST | 200 | auto | Status only | Static | — |
| sendSiteDevicesArbitraryBleBeacon | POST | 200 | auto | Status only | Static | — |
| sendSiteNacClientCoA | POST | 200 | object | Schema | Static | — |
| servicePingFromSsr | POST | 200 | object | Schema | Static | — |
| setOrgCustomBucket | POST | 200 | object | Example + schema | body (1) | Project only the validated bucket or cloud hostname. Ignore account and credential fields. |
| setSiteDeviceIotPort | PUT | 200 | object | Example + schema | body (5) | Allow only documented output pins with integer states zero or one. |
| setSiteDevicesGbpTag | POST | 200 | auto | Status only | Static | — |
| setSiteVcPort | POST | 200 | auto | Status only | Static | — |
| setupOrgAtpIntegration | POST | 200 | object | Example + schema | Static | — |
| setupOrgCradlepointConnectionToMist | POST | 200 | auto | Status only | Static | — |
| setupOrgJseIntegration | POST | 200 | object | Schema | body (1) | Project only the validated bucket or cloud hostname. Ignore account and credential fields. |
| setupOrgZscalerIntegration | POST | 200 | auto | Status only | Static | — |
| showSiteDeviceArpTable | POST | 200 | object | Schema | Static | — |
| showSiteDeviceBgpSummary | POST | 200 | object | Schema | Static | — |
| showSiteDeviceDhcpLeases | POST | 200 | object | Schema | Static | — |
| showSiteDeviceDot1xTable | POST | 200 | object | Schema | Static | — |
| showSiteDeviceEvpnDatabase | POST | 200 | object | Schema | Static | — |
| showSiteDeviceForwardingTable | POST | 200 | object | Schema | Static | — |
| showSiteDeviceMacTable | POST | 200 | object | Schema | Static | — |
| showSiteGatewayOspfDatabase | POST | 200 | object | Schema | Static | — |
| showSiteGatewayOspfInterfaces | POST | 200 | object | Schema | Static | — |
| showSiteGatewayOspfNeighbors | POST | 200 | object | Schema | Static | — |
| showSiteGatewayOspfSummary | POST | 200 | object | Schema | Static | — |
| showSiteSsrAndSrxRoutes | POST | 200 | object | Schema | Static | — |
| showSiteSsrAndSrxSessions | POST | 200 | object | Schema | Static | — |
| showSiteSsrServicePath | POST | 200 | object | Schema | Static | — |
| startInstallerLocateDevice | POST | 200 | auto | Status only | Static | — |
| startOrgPacketCapture | POST | 200 | object | Example + schema | path (1), body (2) | — |
| startSiteApAutoOrientation | POST | 200 | object | Example + schema | body (2) | Simulate validation without starting a dry run. Key per-device results by validated AP MACs. |
| startSiteAutoMapAssignment | POST | 200 | object | Example + schema | body (1) | Simulate validation without starting a dry run. Key per-device results by validated AP MACs. |
| startSiteDeviceZigbeeEventTrail | POST | 200 | object | Example + schema | Static | — |
| startSiteDeviceZigbeePacketTrail | POST | 200 | object | Example + schema | Static | — |
| startSiteFlowCapture | POST | 200 | object | Schema | path (1), body (1) | — |
| startSiteLocateDevice | POST | 200 | auto | Status only | Static | — |
| startSiteMapAutoGeofence | POST | 200 | auto | Status only | Static | — |
| startSiteMapAutoZone | POST | 200 | auto | Status only | Static | — |
| startSiteMapsAutoGeofence | POST | 200 | auto | Status only | Static | — |
| startSitePacketCapture | POST | 200 | object | Example + schema | body (2) | — |
| startSiteRecording | POST | 200 | array | Example + schema | path (1), body (5) | One recording per response. Use the response duration cap of 120 seconds despite the 180-second request maximum. |
| startSiteSwitchRadiusSyntheticTest | POST | 200 | object | Schema | Static | — |
| stopInstallerLocateDevice | POST | 200 | auto | Status only | Static | — |
| stopOrgPacketCapture | DELETE | 200 | auto | Status only | Static | — |
| stopSiteDeviceZigbeeJoin | DELETE | 200 | auto | Status only | Static | — |
| stopSiteFlowCapture | DELETE | 200 | auto | Status only | Static | — |
| stopSiteLocateDevice | POST | 200 | auto | Status only | Static | — |
| stopSitePacketCapture | DELETE | 200 | auto | Status only | Static | — |
| stopSiteRfdiagRecording | POST | 200 | auto | Status only | Static | — |
| submitSiteMarvisConfigFeedback | POST | 200 | object | Example + schema | body (1) | Project only the enum type into feedback_type. Ignore the submitted note. |
| subscribeOrgAlarmsReports | POST | 200 | auto | Status only | Static | — |
| SubscribeSiteAlarms | POST | 200 | auto | Status only | Static | — |
| suppressOrgAlarm | POST | 200 | auto | Status only | Static | — |
| syncOrgCradlepointRouters | POST | 200 | auto | Status only | Static | — |
| testOrgCradlepointConnection | GET | 200 | object | Example + schema | Static | — |
| testSiteSsrDnsResolution | POST | 200 | object | Schema | Static | — |
| testSiteWlanSmsGlobal | POST | 200 | auto | Status only | Static | — |
| testSiteWlanTelstraSetup | POST | 200 | auto | Status only | Static | — |
| testSiteWlanTwilioSetup | POST | 200 | auto | Status only | Static | — |
| toogleSiteDeviceVcRoutingEnginesRole | POST | 200 | auto | Status only | Static | — |
| tracerouteFromDevice | POST | 200 | object | Schema | Static | — |
| triggerSiteDeviceSyntheticTest | POST | 200 | auto | Status only | Static | — |
| triggerSiteSyntheticTest | POST | 200 | object | Example + schema | Static | — |
| troubleshootOrg | GET | 200 | results | Example + schema | query (2) | — |
| troubleshootSiteCall | GET | 200 | results | Example + schema | query (1) | — |
| truncateOrgCrlFile | POST | 200 | auto | Status only | Static | — |
| twoFactor | POST | 200 | auto | Status only | Static | — |
| udpateOrgAtpAllowedList | PUT | 200 | object | Example + schema | body (2) | Return validated network values only, excluding comments and unknown fields. |
| udpateOrgAtpBlockedList | PUT | 200 | object | Example + schema | body (2) | Return validated network values only, excluding comments and unknown fields. |
| udpateOrgAtpIntegration | PUT | 200 | object | Schema | Static | — |
| unackOrgAllAlarms | POST | 200 | auto | Status only | Static | — |
| unackOrgMultipleAlarms | POST | 200 | auto | Status only | Static | — |
| unackSiteAlarm | POST | 200 | auto | Status only | Static | — |
| unackSiteAllAlarms | POST | 200 | auto | Status only | Static | — |
| unackSiteMultipleAlarms | POST | 200 | auto | Status only | Static | — |
| unassignInstallerRecentlyClaimedDevice | DELETE | 200 | auto | Status only | Static | — |
| unassignOrgDeviceProfile | POST | 200 | object | Example + schema | Static | — |
| unassignOrgMxEdgeFromSite | POST | 200 | object | Example + schema | Static | — |
| unauthorizeSiteMultipleClients | POST | 200 | auto | Status only | Static | — |
| unauthorizeSiteWirelessClient | POST | 200 | auto | Status only | Static | — |
| uninviteMspAdmin | DELETE | 200 | auto | Status only | Static | — |
| uninviteOrgAdmin | DELETE | 200 | auto | Status only | Static | — |
| unlinkOauth2Provider | DELETE | 200 | auto | Status only | Static | — |
| unlinkOrgFromJuniperCustomerId | DELETE | 200 | auto | Status only | Static | — |
| unregisterOrgMxEdge | POST | 200 | auto | Status only | Static | — |
| unsubscribeOrgAlarmsReports | DELETE | 200 | auto | Status only | Static | — |
| UnsubscribeSiteAlarms | DELETE | 200 | auto | Status only | Static | — |
| unsuppressOrgSuppressedAlarms | DELETE | 200 | auto | Status only | Static | — |
| updateApiToken | PUT | 200 | object | Example + schema | body (1) | — |
| updateInstallerMap | PUT | 200 | object | Schema | path (2), body (17) | — |
| updateInstallerVirtualChassisMember | PUT | 200 | object | Example + schema | path (1) | — |
| updateMsp | PUT | 200 | object | Example + schema | path (1), body (3) | — |
| updateMspAdmin | PUT | 200 | object | Example + schema | path (1), body (5) | — |
| updateMspAdminInvite | PUT | 200 | object | Example + schema | body (5) | — |
| updateMspOrg | PUT | 200 | object | Example + schema | path (2), body (4) | — |
| updateMspOrgGroup | PUT | 200 | object | Example + schema | path (2), body (1) | — |
| updateMspSso | PUT | 200 | object | Example + schema | path (2), body (12) | — |
| updateMspSsoRole | PUT | 200 | object | Example + schema | path (2), body (1) | — |
| updateOrg | PUT | 200 | object | Example + schema | path (1), body (4) | — |
| updateOrgAAMWProfile | PUT | 200 | object | Example + schema | path (2), body (4) | — |
| updateOrgAdmin | PUT | 200 | object | Example + schema | path (1), body (5) | — |
| updateOrgAdminInvite | PUT | 200 | auto | Status only | Static | — |
| updateOrgAlarmTemplate | PUT | 200 | object | Schema | path (2), body (4) | — |
| updateOrgAntivirusProfile | PUT | 200 | object | Example + schema | path (2), body (3) | — |
| updateOrgApiToken | PUT | 200 | auto | Status only | Static | — |
| updateOrgAptemplate | PUT | 200 | object | Example + schema | path (2), body (13) | — |
| updateOrgAsset | PUT | 200 | object | Example + schema | path (2), body (3) | — |
| updateOrgAssetFilter | PUT | 200 | object | Example + schema | path (2), body (8) | — |
| updateOrgCradlepointConnectionToMist | PUT | 200 | auto | Status only | Static | — |
| updateOrgDeviceProfile | PUT | 200 | object | Example + schema | path (2), body (1) | — |
| updateOrgEvpnTopology | PUT | 200 | object | Example + schema | path (2), body (11) | — |
| updateOrgGatewayTemplate | PUT | 200 | object | Schema | path (2), body (46) | — |
| updateOrgGuestAuthorization | PUT | 200 | object | Example + schema | body (2) | — |
| updateOrgIdpProfile | PUT | 200 | object | Example + schema | path (2), body (2) | — |
| updateOrgInventoryAssignment | PUT | 200 | object | Example + schema | body (1) | — |
| updateOrgInventoryModel | POST | 200 | object | Example + schema | Static | — |
| updateOrgMarvisClientInvite | PUT | 200 | object | Example + schema | path (1), body (5) | — |
| updateOrgMistScep | PUT | 200 | object | Example + schema | body (1) | — |
| updateOrgMultiplePsks | PUT | 200 | array | Example + schema | path (1) | — |
| updateOrgMultipleUserMacs | PUT | 200 | object | Example + schema | body (1) | Use the synchronous success shape. The operation explicitly requires each user MAC ID despite its read-only schema. |
| updateOrgMxEdge | PUT | 200 | object | Example + schema | path (2), body (23) | — |
| updateOrgMxEdgeCluster | PUT | 200 | object | Example + schema | path (2), body (19) | — |
| updateOrgMxEdgeUpgrade | PUT | 200 | object | Schema | path (1) | — |
| updateOrgMxTunnel | PUT | 200 | object | Example + schema | path (2), body (10) | — |
| updateOrgNacPortal | PUT | 200 | object | Example + schema | path (2), body (17) | — |
| updateOrgNacPortalTemplate | PUT | 200 | auto | Status only | Static | — |
| updateOrgNacRule | PUT | 200 | object | Schema | path (2), body (5) | — |
| updateOrgNacTag | PUT | 200 | object | Example + schema | path (2), body (8) | — |
| updateOrgNetwork | PUT | 200 | object | Example + schema | path (2), body (11) | — |
| updateOrgNetworkTemplate | PUT | 200 | object | Example + schema | path (2), body (40) | — |
| updateOrgOauthAppAccount | PUT | 200 | object | Example + schema | path (1) | — |
| updateOrgOtherDevice | PUT | 200 | auto | Status only | Static | — |
| updateOrgOtherDevices | PUT | 200 | auto | Status only | Static | — |
| updateOrgPsk | PUT | 200 | object | Schema | path (1), body (9) | — |
| updateOrgPskPortal | PUT | 200 | object | Example + schema | path (2), body (11) | — |
| updateOrgPskPortalTemplate | PUT | 200 | auto | Status only | Static | — |
| updateOrgRfTemplate | PUT | 200 | object | Example + schema | path (2), body (45) | — |
| updateOrgSecIntelProfile | PUT | 200 | object | Example + schema | body (1) | — |
| updateOrgSecPolicy | PUT | 200 | object | Example + schema | path (2), body (1) | — |
| updateOrgSecurityZone | PUT | 200 | object | Example + schema | path (2), body (1) | — |
| updateOrgService | PUT | 200 | object | Example + schema | path (2), body (10) | — |
| updateOrgServicePolicy | PUT | 200 | object | Schema | path (2), body (16) | — |
| updateOrgSettings | PUT | 200 | object | Example + schema | path (1), body (93) | — |
| updateOrgSiteGroup | PUT | 200 | object | Example + schema | path (2), body (1) | — |
| updateOrgSiteTemplate | PUT | 200 | object | Example + schema | body (10) | — |
| updateOrgSso | PUT | 200 | object | Example + schema | path (2), body (12) | — |
| updateOrgSsoRole | PUT | 200 | object | Example + schema | path (2), body (2) | — |
| updateOrgTemplate | PUT | 200 | object | Example + schema | path (2), body (3) | — |
| updateOrgTicket | PUT | 200 | object | Example + schema | path (1), body (1) | — |
| updateOrgUiSetting | POST | 200 | object | Example + schema | path (2), body (3) | — |
| updateOrgUserMac | PUT | 200 | object | Example + schema | path (1), body (1) | — |
| updateOrgVpn | PUT | 200 | object | Example + schema | path (2), body (3) | — |
| updateOrgWebhook | PUT | 200 | object | Example + schema | path (2), body (7) | — |
| updateOrgWlan | PUT | 200 | object | Example + schema | path (2), body (115) | — |
| updateOrgWlanPortalTemplate | PUT | 200 | object | Example + schema | body (59) | — |
| updateOrgWxRule | PUT | 200 | object | Example + schema | path (2), body (4) | — |
| updateOrgWxTag | PUT | 200 | object | Example + schema | path (2), body (5) | — |
| updateOrgWxTunnel | PUT | 200 | object | Example + schema | path (2), body (12) | — |
| updateOrgZonePolicy | PUT | 200 | object | Example + schema | path (2), body (2) | — |
| updateSdkClient | PUT | 200 | auto | Status only | Static | — |
| updateSdkInvite | PUT | 200 | object | Example + schema | path (2), body (5) | — |
| updateSdkTemplate | PUT | 200 | object | Example + schema | path (2), body (2) | — |
| updateSelf | PUT | 200 | object | Example + schema | body (5) | — |
| updateSelfEmail | POST | 200 | auto | Status only | Static | — |
| updateSiteAsset | PUT | 200 | object | Example + schema | path (2), body (3) | — |
| updateSiteAssetFilter | PUT | 200 | object | Example + schema | path (2), body (8) | — |
| updateSiteBeacon | PUT | 200 | object | Example + schema | path (2), body (8) | — |
| updateSiteDevice | PUT | 200 | object | Example + schema | path (2), body (4) | — |
| updateSiteEvpnTopology | PUT | 200 | object | Example + schema | path (2), body (11) | — |
| updateSiteGuestAuthorization | PUT | 200 | object | Example + schema | body (2) | — |
| updateSiteInfo | PUT | 200 | object | Example + schema | path (1), body (14) | — |
| updateSiteLocalSwitchPortConfig | PUT | 200 | auto | Status only | Static | — |
| updateSiteMap | PUT | 200 | object | Schema | path (2), body (17) | — |
| updateSiteMapStack | PUT | 200 | object | Schema | path (2), body (1) | — |
| updateSiteMultiplePsks | PUT | 200 | array | Example + schema | path (1) | — |
| updateSiteMxEdge | PUT | 200 | object | Example + schema | path (2), body (23) | — |
| updateSiteMxEdgeUpgrade | PUT | 200 | object | Schema | path (1) | — |
| updateSitePacketCapture | PUT | 200 | auto | Status only | Static | — |
| updateSitePsk | PUT | 200 | object | Schema | path (1), body (9) | — |
| updateSiteRfdiagRecording | PUT | 200 | array | Example + schema | path (1), body (5) | One recording per response. Use the response duration cap of 120 seconds despite the 180-second request maximum. |
| updateSiteRssiZone | PUT | 200 | object | Example + schema | path (2), body (1) | — |
| updateSiteSettings | PUT | 200 | object | Example + schema | path (1), body (360) | — |
| updateSiteSleThreshold | PUT | 200 | object | Example + schema | body (2) | — |
| updateSiteUiSetting | POST | 200 | object | Example + schema | path (2), body (8) | — |
| updateSiteVBeacon | PUT | 200 | object | Example + schema | path (2), body (8) | — |
| updateSiteVirtualChassisMember | PUT | 200 | auto | Status only | Static | — |
| updateSiteWebhook | PUT | 200 | object | Example + schema | path (2), body (7) | — |
| updateSiteWlan | PUT | 200 | object | Example + schema | path (2), body (115) | — |
| updateSiteWlanPortalTemplate | PUT | 200 | object | Example + schema | body (59) | — |
| updateSiteWxRule | PUT | 200 | object | Example + schema | path (2), body (4) | — |
| updateSiteWxTag | PUT | 200 | object | Example + schema | path (2), body (5) | — |
| updateSiteWxTunnel | PUT | 200 | object | Example + schema | path (2), body (12) | — |
| updateSiteZone | PUT | 200 | object | Example + schema | path (2), body (1) | — |
| upgradeDevice | POST | 200 | object | Example + schema | Static | — |
| upgradeDeviceBios | POST | 200 | object | Example + schema | Static | — |
| upgradeDeviceFPGA | POST | 200 | object | Example + schema | Static | — |
| upgradeOrgDevices | POST | 200 | object | Example + schema | body (2) | — |
| upgradeOrgJsiDevice | POST | 200 | auto | Status only | Static | — |
| upgradeOrgMxEdges | POST | 200 | auto | Status only | Static | — |
| upgradeOrgSsrs | POST | 200 | object | Example + schema | body (1) | — |
| upgradeSiteDevices | POST | 200 | object | Example + schema | Static | — |
| upgradeSiteDevicesBios | POST | 200 | auto | Status only | Static | — |
| upgradeSiteDevicesFpga | POST | 200 | auto | Status only | Static | — |
| upgradeSiteMxEdges | POST | 200 | auto | Status only | Static | — |
| upgradeSsr | POST | 200 | object | Example + schema | body (1) | — |
| uploadOrgMxEdgeSupportFiles | POST | 200 | auto | Status only | Static | — |
| uploadOrgNacPortalImage | POST | 200 | auto | Status only | Static | — |
| uploadOrgPskPortalImage | POST | 200 | auto | Status only | Static | — |
| UploadOrgTicketAttachment | POST | 200 | auto | Status only | Static | — |
| uploadOrgWlanPortalImage | POST | 200 | auto | Status only | Static | — |
| uploadSiteDeviceSupportFile | POST | 200 | auto | Status only | Static | — |
| uploadSiteMxEdgeSupportFiles | POST | 200 | auto | Status only | Static | — |
| uploadSiteWlanPortalImage | POST | 200 | auto | Status only | Static | — |
| validateOrgIdpCredential | POST | 200 | object | Schema | Static | — |
| verifyAdminInvite | POST | 200 | auto | Status only | Static | — |
| verifyOrgCustomBucket | POST | 200 | auto | Status only | Static | — |
| verifyRecoverPassword | POST | 200 | auto | Status only | Static | — |
| verifyRegistration | POST | 200 | object | Example + schema | Static | — |
| verifySelfEmail | GET | 200 | auto | Status only | Static | — |
| verifyTwoFactor | POST | 200 | auto | Status only | Static | — |
| zeroizeSiteFipsAllAps | POST | 200 | auto | Status only | Static | — |
