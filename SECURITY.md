# Security

Report suspected vulnerabilities privately through the repository's **Security → Report a vulnerability** option when enabled. If it is unavailable, request a private contact channel without posting sensitive details. Include versions, a minimal synthetic reproduction and the expected behavior. Do not attach real credentials, workflow exports, webhook URLs, raw deliveries or customer records.

Use a separate least-privilege token for each environment. Use a unique signing secret per registration, require HTTPS and restrict access to saved execution data. Revoke exposed credentials immediately. After an ambiguous write, inspect the remote state before retrying. Unpublish managed triggers before changing credentials.

Use a supported n8n host with current security updates. The pinned 2.x test image runs only in an isolated compatibility test. Its host HTTP dependencies fail the deployment profile check. The package uses the host HTTP helper, so upgrading this package alone cannot patch the host.

API Request masks recognized JSON secrets by default in both output modes. Include Secrets in Output permits downstream use of sensitive values and can persist them in execution history. The configured API token remains masked. Redaction cannot guarantee coverage of free text, unknown properties, binary files, workflow inputs or trigger events. Use synthetic data for debugging.

Webhook duplicate suppression is optional and process-local. A valid signature alone does not establish freshness. Use idempotent downstream actions and persistent controls when duplicate processing has consequences.
