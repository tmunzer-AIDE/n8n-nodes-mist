# Mist output sensitivity review

OAS 2611.1.5. This inventory includes possible matches in documented variants and errors. Missing evidence does not establish safety. The REST node masks recognized JSON secrets by default. This broader review also includes personal data, unstructured text and binary output. See [field paths](../generated/response-sensitivity.json) and [handling guidance](../SECURITY.md).

| Surface | Contracts | Flagged | Paths |
|---|---:|---:|---:|
| rest | 1093 | 646 | 13855 |
| errors | 1093 | 1093 | 8713 |
| webhooks | 30 | 27 | 86 |
| streams | 14 | 13 | 55 |
