# Atesen Company and Jobs Data (MCP server)

French company registry data, US SEC filings, trademark phrase checks, website contacts and public job postings.

The [MCP Registry entry](https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.pabsamuel%2Fatesen-company-data-mcp&limit=10) uses Apify's hosted **Streamable HTTP** server, with eight Actors selected by the URL in `server.json`. This repository also contains an optional, dependency-free local stdio wrapper. These are two different connection methods.

Each Actor invocation runs on **your Apify account** and is billed by Apify at that Actor's published price. An Apify account and your own authentication are required for these Actor tools. Check the Actor's current price and your account's spending controls before running it.

## Install: hosted Streamable HTTP

1. Make your own Apify API token available to your MCP client as `APIFY_TOKEN`, using your local environment or credential manager. Obtain it through your own Apify Console > Settings > Integrations. Do not put it in a URL, commit it, or share it in a support message.
2. In **Cursor desktop**, add the following to your user or project MCP configuration. `${env:APIFY_TOKEN}` is a variable reference, not a token value. Cursor must inherit that environment variable; remote connections do not load an `envFile`.

```json
{
  "mcpServers": {
    "atesen-company-data-mcp": {
      "url": "https://mcp.apify.com?tools=atesen-software/french-company-enrichment-sirene,atesen-software/french-company-financials-ratios,atesen-software/french-website-siren-mentions-legales,atesen-software/sec-edgar-company-data,atesen-software/trademark-phrase-risk-check,atesen-software/website-email-contact-finder,atesen-software/career-site-jobs-api,atesen-software/workday-jobs-scraper",
      "headers": {
        "Authorization": "Bearer ${env:APIFY_TOKEN}"
      }
    }
  }
}
```

The URL above matches the published `server.json`; its query selects Actors and contains no credentials. The `Authorization` header is required. For other MCP clients, select Streamable HTTP and configure this same URL and Bearer header through that client's environment or secret settings; configuration formats differ.

Setup is complete when your client successfully initializes the server and lists the selected Actor tools. Keep automatic Actor execution disabled while checking the connection. A listed tool is not evidence that an Actor run succeeded. A `401 invalid_token` response means authentication is missing or rejected; it does not by itself show a runtime outage. Glama's test-profile credentials are separate from a customer's own connection.

`ATESEN_MAX_CHARGE_USD` and `ATESEN_TIMEOUT_SECS` belong to the local wrapper below; they do **not** configure the hosted Apify server. Review the hosted tool's schema and Apify spending controls before authorizing a run.

Sources: [Apify connection and authentication](https://docs.apify.com/mcp), [Cursor configuration interpolation](https://cursor.com/docs/mcp#config-interpolation).

## Optional: run the checked-in stdio source locally

With Node.js 18 or newer and a checkout of this repository, point your client at the actual `servers/company-data/server.mjs` file. No npm package or dependency installation is needed. Replace the absolute path below with your checkout path and keep the token in your own environment:

```json
{
  "mcpServers": {
    "atesen-company-data-mcp-local": {
      "command": "node",
      "args": [
        "/absolute/path/to/atesen-mcp/servers/company-data/server.mjs"
      ],
      "env": {
        "APIFY_TOKEN": "${env:APIFY_TOKEN}",
        "ATESEN_MAX_CHARGE_USD": "0.25"
      }
    }
  }
}
```

For this local wrapper only, `ATESEN_MAX_CHARGE_USD` caps a tool call using Apify's `maxTotalChargeUsd` parameter (default 0.25 USD). `ATESEN_TIMEOUT_SECS` defaults to 120 and is limited to 300 seconds. Local `initialize`, `ping` and `tools/list` do not run Actors and work without a token; an Actor invocation requires one.

## Tools

The names below are the checked-in stdio wrapper aliases. The hosted server assigns its own tool names; use the names and schemas returned by your MCP client. The Actor links identify the same eight underlying tools.

| Tool | What it does | Apify price | Actor |
|---|---|---|---|
| `french_company_enrichment_sirene` | Look up French company data by business identifiers using SIRENE. | up to $0.004 / result | [Apify](https://apify.com/atesen-software/french-company-enrichment-sirene) |
| `french_company_financials_ratios` | Retrieve French company financial statements and ratios by SIREN. | up to $0.01 / result | [Apify](https://apify.com/atesen-software/french-company-financials-ratios) |
| `french_website_siren_mentions_legales` | Find French business identifiers in website legal notices. | up to $0.005 / result | [Apify](https://apify.com/atesen-software/french-website-siren-mentions-legales) |
| `sec_edgar_company_data` | Retrieve official SEC filing metadata and selected US-GAAP fact observations for a company by CIK or ticker. The request supplies a User-Agent with an organization name and contact email for the SEC. Each saved result is charged by the Actor; status and error rows are free. | up to $0.0015 / result | [Apify](https://apify.com/atesen-software/sec-edgar-company-data) |
| `trademark_phrase_risk_check` | Check slogans and brand ideas against live USPTO trademarks. Returns a clear, low, medium or high risk verdict per phrase with the conflicting marks, classes and status. Screening aid, not legal advice. Each checked phrase is charged by the Actor; phrases that could not be checked are free. | up to $0.05 / result | [Apify](https://apify.com/atesen-software/trademark-phrase-risk-check) |
| `website_email_contact_finder` | Extract published business contact details from websites. | up to $0.005 / result | [Apify](https://apify.com/atesen-software/website-email-contact-finder) |
| `career_site_jobs_api` | Retrieve job postings from public company career sites and ATS boards. | up to $0.005 / result | [Apify](https://apify.com/atesen-software/career-site-jobs-api) |
| `workday_jobs_scraper` | Retrieve job postings from public Workday career boards. | up to $0.001 / result | [Apify](https://apify.com/atesen-software/workday-jobs-scraper) |

Start with a small result limit (for example 3 items) to see the output before a larger run. The local wrapper truncates tool results at 60,000 characters; the hosted service has its own response limits.

## Privacy and limits

- The hosted connection sends your authorization header and requests to `mcp.apify.com`; Apify operates that endpoint and runs the Actors on its platform.
- The optional local wrapper reads your token from its environment and, by default, sends it only to `api.apify.com`. It has no Atesen-hosted backend and stores no tool results locally.
- Public data only. Source websites can change or block requests; availability is not guaranteed.
- Not affiliated with or endorsed by Apify or the websites the Actors read.
- Support: support@atesensoftware.com. License: MIT.
