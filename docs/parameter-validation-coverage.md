# Mist path and query validation coverage

Generated from Mist 2611.1.5. [Per-annotation JSON](../generated/parameter-validation-coverage.json) lists the operation, location, parameter, constraint, evidence and compiled check or exclusion.

## Scope

1523 top-level format and pattern annotations across 1028 operations. Each keyword counts once per effective parameter after resolving references and operation-level replacements. Action counts overlap. Body fields, unannotated strings, array items and cross-parameter dependencies are outside this review.

| Location | Keyword | Compiled check | Occurrences | Actions |
| --- | --- | --- | ---: | ---: |
| path | format | Single UUID | 1446 | 1027 |
| path | pattern | 12 hexadecimal MAC digits | 39 | 39 |
| query | format | IPv4 address | 5 | 5 |
| query | format | Manual review | 1 | 1 |
| query | format | Single UUID | 26 | 22 |
| query | format | UUID per CSV element | 4 | 4 |
| query | pattern | Ratings 1–5, including CSV | 1 | 1 |
| query | pattern | Two ASCII letters | 1 | 1 |

Generic validation covers 1522 annotations, including 1518 direct checks and 4 UUID list checks. Reviewed exclusions leave 1 annotation manual.

## Serialization and conflicting evidence

| Operation | Query field | Handling | Evidence |
| --- | --- | --- | --- |
| searchOrgDevices | mxedge_id | UUID per CSV element | Description, example and selector agree on CSV |
| searchOrgInventory | site_id | UUID per CSV element | Description, example and selector agree on CSV |
| searchOrgNacClientEvents | nacrule_id | UUID per CSV element | Description, example and selector agree on CSV |
| searchOrgPskPortalLogs | name_id | Manual | Same-name response item example conflicts with the parameter syntax |
| searchOrgWirelessClientEvents | nacrule_id | UUID per CSV element | Description, example and selector agree on CSV |

For UUID lists, accept a single UUID or check every comma-separated element. Reject empty elements. Preserve the submitted wire value. A negative statement about CSV, as in getOrgInventory.site_id, does not enable lists.

The PSK portal log search describes SSO NameID and returns an email-style example in results[].name_id despite the UUID filter annotation. Leave that query as text pending clarification. Do not infer an email requirement. Its separate id filter remains a UUID.

## Implementation guidance

- Check resolved values in Preview and API Request, including selectors, manual values, expressions and credential fallbacks. Preserve omission. Do not rewrite values.
- Reuse the body validator's UUID syntax without restricting UUID version or variant. Check IPv4 syntax only. The three reviewed patterns require compact MACs, ratings or two letters. They do not prove device identity or country validity.
- Review new patterns before use. The assessment checks parameter examples and same-name result item examples where available. It cannot establish undocumented server behavior.
- Saved workflows with placeholder IDs need valid replacements. Diagnostics never echo submitted values.
