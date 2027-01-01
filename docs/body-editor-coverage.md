# Generated POST and PUT form coverage

Generated from the pinned OAS. Do not hand-edit. Raw JSON remains the default. Simplified editors cover 365 of 366 actions with bodies. File-only actions use the binary input. Variant forms require one selection. Counts include alternatives and JSON fallbacks at any depth. Dictionary editors count as repeatable rows and retain their JSON alternative.

| Operation | Form | Required inputs | Root inputs | Nested objects | Repeatable objects | JSON fields |
| --- | --- | --- | --- | --- | --- | --- |
| acceptSiteApLocalizationData | object | — | 2 | 0 | 0 | 0 |
| ackOrgAlarm | object | — | 1 | 0 | 0 | 0 |
| ackOrgAllAlarms | object | — | 1 | 0 | 0 | 0 |
| ackOrgMultipleAlarms | object | alarm_ids | 2 | 0 | 0 | 0 |
| ackSiteAlarm | object | — | 1 | 0 | 0 | 0 |
| ackSiteAllAlarms | object | — | 1 | 0 | 0 | 0 |
| AckSiteMultipleAlarms | object | alarm_ids | 2 | 0 | 0 | 0 |
| activateSdkInvite | object | device_id | 1 | 0 | 0 | 0 |
| addInstallerDeviceImage | multipart | — | 3 | 1 | 0 | 0 |
| addOrgInventory | array | items | 1 | 0 | 0 | 0 |
| addOrgMxEdgeImage | multipart | — | 1 | 0 | 0 | 0 |
| addOrgOauthAppAccounts | variant | — | 8 | 8 | 0 | 0 |
| addOrgTicketComment | object | comment | 1 | 0 | 0 | 0 |
| addSiteDeviceGbpTag | map | entries | 1 | 0 | 1 | 0 |
| addSiteDeviceImage | multipart | — | 1 | 0 | 0 | 0 |
| addSiteMapImage | multipart | — | 1 | 0 | 0 | 0 |
| applySiteAutoMapAssignment | object | — | 1 | 0 | 0 | 0 |
| arpFromDevice | object | — | 1 | 0 | 0 | 0 |
| assignOrgDeviceProfile | object | macs | 1 | 0 | 0 | 0 |
| assignOrgMxEdgeToSite | object | mxedge_ids, site_id | 2 | 0 | 0 | 0 |
| attachSiteAssetImage | multipart | — | 1 | 0 | 0 | 0 |
| bounceDevicePort | object | — | 1 | 0 | 0 | 0 |
| bounceOrgMxEdgeDataPorts | object | ports | 2 | 0 | 0 | 0 |
| bulkAssignSiteApsToMap | object | macs | 1 | 0 | 0 | 0 |
| cableTestFromSwitch | object | port | 1 | 0 | 0 | 0 |
| cancelOrgDeviceUpgrade | No body | — | 0 | 0 | 0 | 0 |
| cancelOrgMxEdgeUpgrade | No body | — | 0 | 0 | 0 | 0 |
| cancelOrgSsrUpgrade | No body | — | 0 | 0 | 0 | 0 |
| cancelSiteDeviceUpgrade | No body | — | 0 | 0 | 0 | 0 |
| cancelSiteMxEdgeUpgrade | No body | — | 0 | 0 | 0 | 0 |
| changeSiteSwitchVcPortMode | object | — | 1 | 0 | 0 | 0 |
| claimInstallerDevices | array | items | 1 | 0 | 0 | 0 |
| claimMspLicense | object | code | 1 | 0 | 0 | 0 |
| claimOrgLicense | object | code, type | 3 | 0 | 0 | 0 |
| claimOrgMxEdge | array | items | 1 | 0 | 0 | 0 |
| clearAllLearnedMacsFromPortOnSwitch | object | — | 1 | 0 | 0 | 0 |
| clearBpduErrorsFromPortsOnSwitch | object | — | 1 | 0 | 0 | 0 |
| clearOrgCertificates | No body | — | 0 | 0 | 0 | 0 |
| clearSiteApAutoOrient | object | macs | 1 | 0 | 0 | 0 |
| clearSiteApAutoplacement | object | — | 2 | 0 | 0 | 0 |
| clearSiteAutoMapAssignment | object | — | 1 | 0 | 0 | 0 |
| clearSiteDeviceDot1xSession | object | — | 1 | 0 | 0 | 0 |
| clearSiteDeviceMacTable | object | — | 3 | 0 | 0 | 0 |
| clearSiteDevicePendingVersion | No body | — | 0 | 0 | 0 | 0 |
| clearSiteDevicePolicyHitCount | object | policy_name | 1 | 0 | 0 | 0 |
| clearSiteDeviceSession | object | — | 3 | 0 | 0 | 0 |
| clearSiteMultipleDevicePendingVersion | object | device_ids | 1 | 0 | 0 | 0 |
| clearSiteSsrArpCache | object | — | 5 | 0 | 0 | 0 |
| clearSiteSsrBgpRoutes | object | neighbor, type | 4 | 0 | 0 | 0 |
| cloneOrg | object | — | 1 | 0 | 0 | 0 |
| cloneOrgTemplate | object | — | 1 | 0 | 0 | 0 |
| confirmSiteApLocalizationData | object | — | 3 | 0 | 0 | 0 |
| controlOrgMxEdgeServices | No body | — | 0 | 0 | 0 | 0 |
| convertSiteVirtualChassisToVirtualMac | No body | — | 0 | 0 | 0 | 0 |
| createApiToken | object | — | 1 | 0 | 0 | 0 |
| createInstallerMap | object | — | 22 | 9 | 6 | 3 |
| createInstallerVirtualChassis | object | — | 2 | 0 | 1 | 0 |
| createMsp | object | — | 5 | 0 | 0 | 0 |
| createMspOrg | object | name | 5 | 0 | 0 | 0 |
| createMspOrgGroup | object | name | 2 | 0 | 0 | 0 |
| createMspSso | object | name | 41 | 1 | 2 | 0 |
| createMspSsoRole | object | name, privileges | 2 | 0 | 1 | 0 |
| createOrg | object | name | 5 | 0 | 0 | 0 |
| createOrgAAMWProfile | object | — | 5 | 0 | 1 | 0 |
| createOrgAlarmTemplate | object | delivery, rules | 3 | 1 | 0 | 1 |
| createOrgAntivirusProfile | object | name | 6 | 0 | 0 | 0 |
| createOrgApiToken | object | name | 7 | 0 | 1 | 0 |
| createOrgAptemplate | object | ap_matching | 2 | 2 | 1 | 1 |
| createOrgAsset | object | mac, name | 4 | 0 | 0 | 0 |
| createOrgAssetFilter | object | name | 15 | 0 | 0 | 0 |
| createOrgAsyncClaim | object | code, type | 3 | 0 | 0 | 0 |
| createOrgDeviceProfile | variant | — | 3 | 75 | 15 | 70 |
| createOrgEvpnTopology | object | switches | 6 | 6 | 1 | 7 |
| createOrgGatewayHaCluster | object | — | 5 | 0 | 1 | 0 |
| createOrgGatewayTemplate | object | name | 31 | 32 | 16 | 25 |
| createOrgIdpProfile | object | — | 3 | 1 | 1 | 0 |
| createOrgJsiDeviceShellSession | No body | — | 0 | 0 | 0 | 0 |
| createOrgMarvisClientInvite | object | — | 5 | 3 | 0 | 0 |
| createOrgMxEdge | object | model, name | 18 | 12 | 0 | 6 |
| createOrgMxEdgeCluster | object | — | 16 | 8 | 3 | 3 |
| createOrgMxTunnel | object | — | 10 | 2 | 1 | 0 |
| createOrgNacPortal | object | — | 17 | 2 | 1 | 0 |
| createOrgNacRule | object | action, name | 9 | 2 | 0 | 0 |
| createOrgNacTag | object | name, type | 15 | 0 | 0 | 1 |
| createOrgNetwork | object | name | 15 | 3 | 0 | 6 |
| createOrgNetworkTemplate | object | — | 27 | 21 | 25 | 30 |
| createOrgPsk | object | name, passphrase, ssid | 18 | 0 | 0 | 1 |
| createOrgPskPortal | object | name, ssid | 22 | 2 | 0 | 2 |
| createOrgRfTemplate | object | name | 13 | 4 | 0 | 1 |
| createOrgSecIntelProfile | object | — | 2 | 0 | 1 | 0 |
| createOrgSecPolicy | object | — | 2 | 17 | 7 | 26 |
| createOrgSecurityZone | object | name | 1 | 0 | 0 | 0 |
| createOrgService | object | — | 23 | 0 | 1 | 4 |
| createOrgServicePolicy | object | — | 13 | 6 | 1 | 0 |
| createOrgSite | object | name | 16 | 0 | 0 | 1 |
| createOrgSiteGroup | object | name | 2 | 0 | 0 | 0 |
| createOrgSiteTemplate | object | — | 11 | 1 | 0 | 1 |
| createOrgSso | object | name | 41 | 1 | 2 | 0 |
| createOrgSsoRole | object | name, privileges | 3 | 0 | 1 | 0 |
| createOrgTemplate | object | name | 5 | 2 | 0 | 0 |
| createOrgTicket | object | subject, type | 5 | 0 | 1 | 0 |
| createOrgUiSettings | object | — | 5 | 1 | 1 | 0 |
| createOrgUserMac | object | mac | 7 | 0 | 0 | 0 |
| createOrgVpn | object | name, paths | 4 | 1 | 0 | 1 |
| createOrgWebhook | object | — | 20 | 0 | 0 | 2 |
| createOrgWirelessClientsBlocklist | object | macs | 1 | 0 | 0 | 0 |
| createOrgWlan | object | ssid | 97 | 17 | 6 | 26 |
| createOrgWxRule | object | order, src_wxtags | 10 | 0 | 0 | 0 |
| createOrgWxTag | object | name, type | 12 | 0 | 1 | 1 |
| createOrgWxTunnel | object | name | 15 | 2 | 0 | 1 |
| createOrgZonePolicy | object | from_zones, name, services, to_zones | 6 | 0 | 0 | 0 |
| createOrUpdateInstallerSites | object | address, country_code, latlng, name | 7 | 1 | 0 | 0 |
| createSdkInvite | object | name | 5 | 0 | 0 | 0 |
| createSdkTemplate | object | name | 7 | 0 | 0 | 0 |
| createSiteAsset | object | mac, name | 4 | 0 | 0 | 0 |
| createSiteAssetFilter | object | name | 15 | 0 | 0 | 0 |
| createSiteBeacon | object | — | 13 | 0 | 0 | 0 |
| createSiteDeviceHaCluster | object | nodes | 1 | 0 | 1 | 0 |
| createSiteDeviceShellSession | object | — | 1 | 0 | 0 | 0 |
| createSiteDeviceSnapshot | No body | — | 0 | 0 | 0 | 0 |
| createSiteEvpnTopology | object | switches | 6 | 6 | 1 | 7 |
| createSiteMap | object | — | 22 | 9 | 6 | 3 |
| createSiteMapStack | object | — | 1 | 0 | 0 | 0 |
| createSitePsk | object | name, passphrase, ssid | 18 | 0 | 0 | 1 |
| createSiteRssiZone | object | devices | 2 | 0 | 1 | 0 |
| createSiteUiSettings | object | description, purpose | 10 | 3 | 1 | 0 |
| createSiteVBeacon | object | — | 12 | 0 | 0 | 0 |
| createSiteVirtualChassis | object | — | 2 | 0 | 1 | 0 |
| createSiteWatchedStations | object | macs | 1 | 0 | 0 | 0 |
| createSiteWebhook | object | — | 20 | 0 | 0 | 2 |
| createSiteWirelessClientsAllowlist | object | macs | 1 | 0 | 0 | 0 |
| createSiteWirelessClientsBlocklist | object | macs | 1 | 0 | 0 | 0 |
| createSiteWlan | object | ssid | 97 | 17 | 6 | 26 |
| createSiteWxRule | object | order, src_wxtags | 10 | 0 | 0 | 0 |
| createSiteWxTag | object | name, type | 12 | 0 | 1 | 1 |
| createSiteWxTunnel | object | name | 15 | 2 | 0 | 1 |
| createSiteZone | object | — | 3 | 0 | 1 | 0 |
| deauthSiteWirelessClientsConnectedToARogue | No body | — | 0 | 0 | 0 | 0 |
| deleteMspSsoAdmins | object | emails | 1 | 0 | 0 | 0 |
| deleteOrgGatewayHaCluster | object | — | 1 | 0 | 0 | 0 |
| deleteOrgMultipleUserMacs | object | — | 1 | 0 | 0 | 0 |
| deleteOrgPskList | object | — | 1 | 0 | 0 | 0 |
| deleteOrgPskOldPassphrase | No body | — | 0 | 0 | 0 | 0 |
| deleteOrgSsoAdmins | object | emails | 1 | 0 | 0 | 0 |
| disconnectOrgMxEdgeTuntermAps | object | macs | 1 | 0 | 0 | 0 |
| disconnectSiteMultipleClients | array | items | 1 | 0 | 0 | 0 |
| disconnectSiteWirelessClient | No body | — | 0 | 0 | 0 | 0 |
| enableOrgE911Report | No body | — | 0 | 0 | 0 | 0 |
| enableSiteDeviceZigbeeJoin | object | — | 1 | 0 | 0 | 0 |
| exchangeOauthToken | variant | — | 2 | 2 | 0 | 0 |
| exportOrgSsrIdTokens | object | macs | 1 | 0 | 0 | 0 |
| getSiteDeviceZtpPassword | No body | — | 0 | 0 | 0 | 0 |
| grantOauthAuthorization | object | client_id, redirect_uri, state | 4 | 0 | 0 | 0 |
| importInstallerMap | multipart | — | 3 | 1 | 0 | 0 |
| importOrgAssets | array | items | 1 | 0 | 1 | 0 |
| importOrgMaps | multipart | — | 3 | 1 | 0 | 0 |
| importOrgMapToSite | multipart | — | 3 | 1 | 0 | 0 |
| importOrgNacCrl | multipart | — | 1 | 0 | 0 | 0 |
| importOrgPsks | array | items | 1 | 0 | 1 | 1 |
| importOrgUserMacs | array | items | 1 | 0 | 1 | 0 |
| importSiteAssets | array | items | 1 | 0 | 1 | 0 |
| importSiteDevices | array | items | 1 | 31 | 1 | 3 |
| importSiteMaps | multipart | — | 3 | 1 | 0 | 0 |
| importSitePsks | array | items | 1 | 0 | 1 | 1 |
| importSiteWayfindings | variant | — | 3 | 3 | 0 | 0 |
| initiateSiteAnalyzeSpectrum | object | band | 6 | 0 | 0 | 0 |
| inviteMspAdmin | object | — | 12 | 0 | 1 | 0 |
| inviteOrgAdmin | object | — | 12 | 0 | 1 | 0 |
| kickSiteDeviceZigbeeClients | object | macs | 1 | 0 | 0 | 0 |
| linkOauth2MistAccount | object | code | 1 | 0 | 0 | 0 |
| linkOrgToJuniperJuniperAccount | object | password, username | 2 | 0 | 0 | 0 |
| login | object | email, password | 3 | 0 | 0 | 0 |
| loginOauth2 | object | code | 1 | 0 | 0 | 0 |
| logout | No body | — | 0 | 0 | 0 | 0 |
| lookup | object | email | 1 | 0 | 0 | 0 |
| manageMspOrgs | object | op, org_ids | 2 | 0 | 0 | 0 |
| monitorSiteDeviceTraffic | object | — | 1 | 0 | 0 | 0 |
| moveOrDeleteMspLicenseToAnotherOrg | object | op | 6 | 0 | 0 | 0 |
| moveOrDeleteOrgLicenseToAnotherOrg | object | op | 6 | 0 | 0 | 0 |
| optimizeSiteRrm | object | bands | 3 | 0 | 0 | 0 |
| overwriteSiteMlForDevice | map | entries | 1 | 1 | 1 | 0 |
| overwriteSiteMlForMap | map | entries | 1 | 1 | 1 | 0 |
| pingFromDevice | object | host | 7 | 0 | 0 | 0 |
| pingOrgWebhook | No body | — | 0 | 0 | 0 | 0 |
| pingSiteWebhook | No body | — | 0 | 0 | 0 | 0 |
| pollSiteSwitchStats | No body | — | 0 | 0 | 0 | 0 |
| postMspLogo | object | — | 1 | 0 | 0 | 0 |
| preemptSitesMxTunnel | No body | — | 0 | 0 | 0 | 0 |
| provisionInstallerDevices | object | name | 11 | 0 | 0 | 0 |
| readoptSiteOctermDevice | No body | — | 0 | 0 | 0 | 0 |
| reauthOrgDot1xWiredClient | No body | — | 0 | 0 | 0 | 0 |
| reauthOrgDot1xWirelessClient | No body | — | 0 | 0 | 0 | 0 |
| reauthSiteDot1xWiredClient | No body | — | 0 | 0 | 0 | 0 |
| reauthSiteDot1xWirelessClient | No body | — | 0 | 0 | 0 | 0 |
| rebootOrgOtherDevice | No body | — | 0 | 0 | 0 | 0 |
| recoverPassword | object | email | 3 | 0 | 0 | 0 |
| reevaluateOrgAutoAssignment | No body | — | 0 | 0 | 0 | 0 |
| registerNewAdmin | object | email, first_name, last_name, org_name, password, recaptcha | 19 | 0 | 0 | 0 |
| rejoinSiteIotEndpointZigbee | No body | — | 0 | 0 | 0 | 0 |
| releaseSiteDeviceDhcpLease | object | port_id | 4 | 0 | 0 | 0 |
| releaseSiteSsrDhcpLease | object | port_id | 2 | 0 | 0 | 0 |
| removeSiteDeviceGbpTag | map | entries | 1 | 0 | 1 | 1 |
| replaceOrgDevices | object | — | 5 | 1 | 0 | 1 |
| replaceSiteMapImage | multipart | — | 1 | 2 | 0 | 0 |
| replaceSiteSleThreshold | object | — | 2 | 0 | 0 | 0 |
| reprovisionSiteAllDevices | No body | — | 0 | 0 | 0 | 0 |
| reprovisionSiteOctermDevice | No body | — | 0 | 0 | 0 | 0 |
| resetSiteAllApsToUseRrm | object | bands | 2 | 0 | 0 | 0 |
| resetSiteMlStatsByMap | No body | — | 0 | 0 | 0 | 0 |
| restartOrgMxEdge | No body | — | 0 | 0 | 0 | 0 |
| restartSiteDevice | object | — | 2 | 0 | 0 | 0 |
| restartSiteMultipleDevices | object | device_ids | 2 | 0 | 0 | 0 |
| restoreSiteDeviceBackupVersion | No body | — | 0 | 0 | 0 | 0 |
| restoreSiteMultipleDeviceBackupVersion | object | device_ids | 1 | 0 | 0 | 0 |
| revokeOrgIssuedClientCertificates | object | — | 1 | 0 | 0 | 0 |
| rotateOrgCertificate | No body | — | 0 | 0 | 0 | 0 |
| runSiteApAutoplacement | object | — | 4 | 0 | 0 | 0 |
| runSiteSrxTopCommand | No body | — | 0 | 0 | 0 | 0 |
| sendOrgNacClientCoA | object | — | 1 | 0 | 0 | 0 |
| sendSdkInviteEmail | object | email | 1 | 0 | 0 | 0 |
| sendSdkInviteSms | object | number | 1 | 0 | 0 | 0 |
| sendSiteDevicesArbitraryBleBeacon | object | — | 5 | 0 | 0 | 0 |
| sendSiteNacClientCoA | object | — | 1 | 0 | 0 | 0 |
| servicePingFromSsr | object | host, service | 6 | 0 | 0 | 0 |
| setOrgCustomBucket | object | bucket | 1 | 0 | 0 | 0 |
| setSiteDeviceIotPort | map | entries | 1 | 0 | 1 | 0 |
| setSiteDevicesGbpTag | object | gbp_tag, macs | 2 | 0 | 0 | 0 |
| setSiteVcPort | object | members, op | 2 | 0 | 1 | 0 |
| setupOrgAtpIntegration | object | password, realm, username | 4 | 0 | 0 | 0 |
| setupOrgCradlepointConnectionToMist | object | — | 5 | 0 | 0 | 0 |
| setupOrgJseIntegration | object | password, username | 3 | 0 | 0 | 0 |
| setupOrgZscalerIntegration | object | cloud_name, partner_key, password, username | 4 | 0 | 0 | 0 |
| showSiteDeviceArpTable | object | — | 6 | 0 | 0 | 0 |
| showSiteDeviceBgpSummary | object | — | 1 | 0 | 0 | 0 |
| showSiteDeviceDhcpLeases | object | network | 2 | 0 | 0 | 0 |
| showSiteDeviceDot1xTable | object | — | 3 | 0 | 0 | 0 |
| showSiteDeviceEvpnDatabase | object | — | 4 | 0 | 0 | 0 |
| showSiteDeviceForwardingTable | object | — | 8 | 0 | 0 | 0 |
| showSiteDeviceMacTable | object | — | 3 | 0 | 0 | 0 |
| showSiteGatewayOspfDatabase | object | — | 3 | 0 | 0 | 0 |
| showSiteGatewayOspfInterfaces | object | — | 3 | 0 | 0 | 0 |
| showSiteGatewayOspfNeighbors | object | — | 4 | 0 | 0 | 0 |
| showSiteGatewayOspfSummary | object | — | 2 | 0 | 0 | 0 |
| showSiteSsrAndSrxRoutes | object | — | 8 | 1 | 0 | 0 |
| showSiteSsrAndSrxSessions | object | — | 3 | 0 | 0 | 0 |
| showSiteSsrServicePath | object | — | 2 | 0 | 0 | 0 |
| startInstallerLocateDevice | No body | — | 0 | 0 | 0 | 0 |
| startOrgPacketCapture | variant | — | 1 | 1 | 0 | 1 |
| startSiteApAutoOrientation | object | — | 4 | 0 | 0 | 0 |
| startSiteAutoMapAssignment | object | — | 2 | 0 | 0 | 0 |
| startSiteDeviceZigbeeEventTrail | No body | — | 0 | 0 | 0 | 0 |
| startSiteDeviceZigbeePacketTrail | No body | — | 0 | 0 | 0 | 0 |
| startSiteFlowCapture | object | switches | 7 | 0 | 0 | 0 |
| startSiteLocateDevice | object | — | 2 | 0 | 0 | 0 |
| startSiteMapAutoGeofence | No body | — | 0 | 0 | 0 | 0 |
| startSiteMapAutoZone | No body | — | 0 | 0 | 0 | 0 |
| startSiteMapsAutoGeofence | No body | — | 0 | 0 | 0 | 0 |
| startSitePacketCapture | variant | — | 9 | 9 | 0 | 5 |
| startSiteRecording | object | name, type | 5 | 0 | 0 | 0 |
| startSiteSwitchRadiusSyntheticTest | object | password, user | 3 | 0 | 0 | 0 |
| stopInstallerLocateDevice | No body | — | 0 | 0 | 0 | 0 |
| stopSiteLocateDevice | No body | — | 0 | 0 | 0 | 0 |
| stopSiteRfdiagRecording | No body | — | 0 | 0 | 0 | 0 |
| submitSiteMarvisConfigFeedback | object | — | 2 | 0 | 0 | 0 |
| subscribeOrgAlarmsReports | No body | — | 0 | 0 | 0 | 0 |
| SubscribeSiteAlarms | No body | — | 0 | 0 | 0 | 0 |
| suppressOrgAlarm | object | — | 4 | 1 | 0 | 0 |
| syncOrgCradlepointRouters | No body | — | 0 | 0 | 0 | 0 |
| testSiteSsrDnsResolution | No body | — | 0 | 0 | 0 | 0 |
| testSiteWlanSmsGlobal | object | smsglobal_api_key, smsglobal_api_secret, to | 4 | 0 | 0 | 0 |
| testSiteWlanTelstraSetup | object | telstra_client_id, telstra_client_secret, to | 3 | 0 | 0 | 0 |
| testSiteWlanTwilioSetup | object | from, to, twilio_auth_token, twilio_sid | 4 | 0 | 0 | 0 |
| toogleSiteDeviceVcRoutingEnginesRole | No body | — | 0 | 0 | 0 | 0 |
| tracerouteFromDevice | object | — | 8 | 0 | 0 | 0 |
| triggerSiteDeviceSyntheticTest | object | type | 16 | 0 | 0 | 1 |
| triggerSiteSyntheticTest | object | — | 1 | 0 | 0 | 0 |
| truncateOrgCrlFile | object | — | 1 | 0 | 0 | 0 |
| twoFactor | object | two_factor | 1 | 0 | 0 | 0 |
| udpateOrgAtpAllowedList | object | — | 2 | 0 | 2 | 0 |
| udpateOrgAtpBlockedList | object | — | 2 | 0 | 2 | 0 |
| udpateOrgAtpIntegration | object | — | 1 | 1 | 0 | 0 |
| unackOrgAllAlarms | object | — | 1 | 0 | 0 | 0 |
| unackOrgMultipleAlarms | object | alarm_ids | 2 | 0 | 0 | 0 |
| unackSiteAlarm | object | — | 1 | 0 | 0 | 0 |
| unackSiteAllAlarms | object | — | 1 | 0 | 0 | 0 |
| unackSiteMultipleAlarms | object | alarm_ids | 2 | 0 | 0 | 0 |
| unassignOrgDeviceProfile | object | macs | 1 | 0 | 0 | 0 |
| unassignOrgMxEdgeFromSite | object | mxedge_ids | 1 | 0 | 0 | 0 |
| unauthorizeSiteMultipleClients | object | macs | 1 | 0 | 0 | 0 |
| unauthorizeSiteWirelessClient | No body | — | 0 | 0 | 0 | 0 |
| unregisterOrgMxEdge | No body | — | 0 | 0 | 0 | 0 |
| updateApiToken | object | — | 1 | 0 | 0 | 0 |
| updateInstallerMap | object | — | 22 | 9 | 6 | 3 |
| updateInstallerVirtualChassisMember | object | — | 5 | 0 | 1 | 0 |
| updateMsp | object | — | 5 | 0 | 0 | 0 |
| updateMspAdmin | object | — | 12 | 0 | 1 | 0 |
| updateMspAdminInvite | object | — | 12 | 0 | 1 | 0 |
| updateMspOrg | object | name | 5 | 0 | 0 | 0 |
| updateMspOrgGroup | object | name | 2 | 0 | 0 | 0 |
| updateMspSso | object | name | 41 | 1 | 2 | 0 |
| updateMspSsoRole | object | name, privileges | 2 | 0 | 1 | 0 |
| updateOrg | object | name | 5 | 0 | 0 | 0 |
| updateOrgAAMWProfile | object | — | 5 | 0 | 1 | 0 |
| updateOrgAdmin | object | — | 12 | 0 | 1 | 0 |
| updateOrgAdminInvite | object | — | 12 | 0 | 1 | 0 |
| updateOrgAlarmTemplate | object | delivery, rules | 3 | 1 | 0 | 1 |
| updateOrgAntivirusProfile | object | name | 6 | 0 | 0 | 0 |
| updateOrgApiToken | object | name | 7 | 0 | 1 | 0 |
| updateOrgAptemplate | object | ap_matching | 2 | 2 | 1 | 1 |
| updateOrgAsset | object | mac, name | 4 | 0 | 0 | 0 |
| updateOrgAssetFilter | object | name | 15 | 0 | 0 | 0 |
| updateOrgCradlepointConnectionToMist | object | — | 5 | 0 | 0 | 0 |
| updateOrgDeviceProfile | variant | — | 3 | 75 | 15 | 70 |
| updateOrgEvpnTopology | object | switches | 6 | 6 | 1 | 7 |
| updateOrgGatewayTemplate | object | name | 31 | 32 | 16 | 25 |
| updateOrgGuestAuthorization | object | wlan_id | 11 | 0 | 0 | 0 |
| updateOrgIdpProfile | object | — | 3 | 1 | 1 | 0 |
| updateOrgInventoryAssignment | object | op | 8 | 0 | 0 | 0 |
| updateOrgInventoryModel | array | items | 1 | 0 | 1 | 0 |
| updateOrgMarvisClientInvite | object | — | 5 | 3 | 0 | 0 |
| updateOrgMistScep | object | — | 3 | 0 | 0 | 0 |
| updateOrgMultiplePsks | array | items | 1 | 0 | 1 | 1 |
| updateOrgMultipleUserMacs | array | items | 1 | 0 | 1 | 0 |
| updateOrgMxEdge | object | model, name | 18 | 12 | 0 | 6 |
| updateOrgMxEdgeCluster | object | — | 16 | 8 | 3 | 3 |
| updateOrgMxEdgeUpgrade | object | mxedge_ids | 9 | 2 | 0 | 0 |
| updateOrgMxTunnel | object | — | 10 | 2 | 1 | 0 |
| updateOrgNacPortal | object | — | 17 | 2 | 1 | 0 |
| updateOrgNacPortalTemplate | object | — | 4 | 0 | 0 | 0 |
| updateOrgNacRule | object | action, name | 9 | 2 | 0 | 0 |
| updateOrgNacTag | object | name, type | 15 | 0 | 0 | 1 |
| updateOrgNetwork | object | name | 15 | 3 | 0 | 6 |
| updateOrgNetworkTemplate | object | — | 27 | 21 | 25 | 30 |
| updateOrgOauthAppAccount | object | account_id | 3 | 0 | 0 | 0 |
| updateOrgOtherDevice | object | — | 2 | 0 | 0 | 0 |
| updateOrgOtherDevices | object | op | 3 | 0 | 0 | 0 |
| updateOrgPsk | object | name, passphrase, ssid | 18 | 0 | 0 | 1 |
| updateOrgPskPortal | object | name, ssid | 22 | 2 | 0 | 2 |
| updateOrgPskPortalTemplate | object | — | 1 | 1 | 0 | 0 |
| updateOrgRfTemplate | object | name | 13 | 4 | 0 | 1 |
| updateOrgSecIntelProfile | object | — | 2 | 0 | 1 | 0 |
| updateOrgSecPolicy | object | — | 2 | 17 | 7 | 26 |
| updateOrgSecurityZone | object | name | 1 | 0 | 0 | 0 |
| updateOrgService | object | — | 23 | 0 | 1 | 4 |
| updateOrgServicePolicy | object | — | 13 | 6 | 1 | 0 |
| updateOrgSettings | object | — | 45 | 58 | 11 | 12 |
| updateOrgSiteGroup | object | — | 1 | 0 | 0 | 0 |
| updateOrgSiteTemplate | object | — | 11 | 1 | 0 | 1 |
| updateOrgSso | object | name | 41 | 1 | 2 | 0 |
| updateOrgSsoRole | object | name, privileges | 3 | 0 | 1 | 0 |
| updateOrgTemplate | object | name | 5 | 2 | 0 | 0 |
| updateOrgTicket | object | subject, type | 5 | 0 | 1 | 0 |
| updateOrgUiSetting | object | — | 5 | 1 | 1 | 0 |
| updateOrgUserMac | object | mac | 7 | 0 | 0 | 0 |
| updateOrgVpn | object | name, paths | 4 | 1 | 0 | 1 |
| updateOrgWebhook | object | — | 20 | 0 | 0 | 2 |
| updateOrgWlan | object | ssid | 97 | 17 | 6 | 26 |
| updateOrgWlanPortalTemplate | object | — | 1 | 0 | 0 | 1 |
| updateOrgWxRule | object | order, src_wxtags | 10 | 0 | 0 | 0 |
| updateOrgWxTag | object | name, type | 12 | 0 | 1 | 1 |
| updateOrgWxTunnel | object | name | 15 | 2 | 0 | 1 |
| updateOrgZonePolicy | object | from_zones, name, services, to_zones | 6 | 0 | 0 | 0 |
| updateSdkClient | object | — | 1 | 0 | 0 | 0 |
| updateSdkInvite | object | name | 5 | 0 | 0 | 0 |
| updateSdkTemplate | object | name | 7 | 0 | 0 | 0 |
| updateSelf | object | — | 12 | 0 | 1 | 0 |
| updateSelfEmail | object | email | 1 | 0 | 0 | 0 |
| updateSiteAsset | object | mac, name | 4 | 0 | 0 | 0 |
| updateSiteAssetFilter | object | name | 15 | 0 | 0 | 0 |
| updateSiteBeacon | object | — | 13 | 0 | 0 | 0 |
| updateSiteDevice | variant | — | 3 | 81 | 15 | 74 |
| updateSiteEvpnTopology | object | switches | 6 | 6 | 1 | 7 |
| updateSiteGuestAuthorization | object | — | 8 | 0 | 0 | 0 |
| updateSiteInfo | object | name | 16 | 0 | 0 | 1 |
| updateSiteLocalSwitchPortConfig | map | entries | 1 | 2 | 1 | 1 |
| updateSiteMap | object | — | 22 | 9 | 6 | 3 |
| updateSiteMapStack | object | — | 1 | 0 | 0 | 0 |
| updateSiteMultiplePsks | array | items | 1 | 0 | 1 | 1 |
| updateSiteMxEdge | object | model, name | 18 | 12 | 0 | 6 |
| updateSiteMxEdgeUpgrade | object | mxedge_ids | 9 | 2 | 0 | 0 |
| updateSitePacketCapture | object | — | 1 | 0 | 0 | 0 |
| updateSitePsk | object | name, passphrase, ssid | 18 | 0 | 0 | 1 |
| updateSiteRfdiagRecording | object | name, type | 5 | 0 | 0 | 0 |
| updateSiteRssiZone | object | devices | 2 | 0 | 1 | 0 |
| updateSiteSettings | object | — | 94 | 124 | 48 | 86 |
| updateSiteSleThreshold | object | — | 2 | 0 | 0 | 0 |
| updateSiteUiSetting | object | description, purpose | 10 | 3 | 1 | 0 |
| updateSiteVBeacon | object | — | 12 | 0 | 0 | 0 |
| updateSiteVirtualChassisMember | object | — | 5 | 0 | 1 | 0 |
| updateSiteWebhook | object | — | 20 | 0 | 0 | 2 |
| updateSiteWlan | object | ssid | 97 | 17 | 6 | 26 |
| updateSiteWlanPortalTemplate | object | — | 1 | 0 | 0 | 1 |
| updateSiteWxRule | object | order, src_wxtags | 10 | 0 | 0 | 0 |
| updateSiteWxTag | object | name, type | 12 | 0 | 1 | 1 |
| updateSiteWxTunnel | object | name | 15 | 2 | 0 | 1 |
| updateSiteZone | object | — | 2 | 0 | 1 | 0 |
| upgradeDevice | object | version | 5 | 0 | 0 | 0 |
| upgradeDeviceBios | object | — | 2 | 0 | 0 | 0 |
| upgradeDeviceFPGA | object | — | 2 | 0 | 0 | 0 |
| upgradeOrgDevices | object | — | 26 | 0 | 1 | 3 |
| upgradeOrgJsiDevice | object | — | 1 | 0 | 0 | 0 |
| upgradeOrgMxEdges | object | mxedge_ids | 9 | 2 | 0 | 0 |
| upgradeOrgSsrs | object | device_ids | 7 | 0 | 0 | 0 |
| upgradeSiteDevices | object | — | 21 | 0 | 0 | 1 |
| upgradeSiteDevicesBios | object | — | 4 | 0 | 0 | 0 |
| upgradeSiteDevicesFpga | object | — | 4 | 0 | 0 | 0 |
| upgradeSiteMxEdges | object | mxedge_ids | 9 | 2 | 0 | 0 |
| upgradeSsr | object | version | 5 | 0 | 0 | 0 |
| uploadOrgMxEdgeSupportFiles | No body | — | 0 | 0 | 0 | 0 |
| uploadOrgNacPortalImage | multipart | — | 1 | 0 | 0 | 0 |
| uploadOrgPskPortalImage | multipart | — | 1 | 0 | 0 | 0 |
| UploadOrgTicketAttachment | File only | — | 0 | 0 | 0 | 0 |
| uploadOrgWlanPortalImage | multipart | — | 1 | 0 | 0 | 0 |
| uploadSiteDeviceSupportFile | object | — | 3 | 0 | 0 | 0 |
| uploadSiteMxEdgeSupportFiles | No body | — | 0 | 0 | 0 | 0 |
| uploadSiteWlanPortalImage | multipart | — | 1 | 0 | 0 | 0 |
| validateOrgIdpCredential | object | — | 2 | 0 | 0 | 0 |
| verifyAdminInvite | No body | — | 0 | 0 | 0 | 0 |
| verifyOrgCustomBucket | object | bucket, verify_token | 2 | 0 | 0 | 0 |
| verifyRecoverPassword | No body | — | 0 | 0 | 0 | 0 |
| verifyRegistration | No body | — | 0 | 0 | 0 | 0 |
| verifyTwoFactor | object | two_factor | 1 | 0 | 0 | 0 |
| zeroizeSiteFipsAllAps | object | password | 1 | 0 | 0 | 0 |
