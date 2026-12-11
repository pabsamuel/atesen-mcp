# Atesen Accounting

Count a month of receipts before you export them. Check which invoices a correction would affect before you change anything. The plugin connects Cursor to [Atesen Software](https://mcp.atesensoftware.com/) over Streamable HTTP.

A QuickBooks Online or Xero sign-in is required. Previews show the available scope. Full exports can require an Attachment Bundler or Unapprove plan or pass. Check the allowance in the preview or on the download page before proceeding.

## Connect

1. Review [mcp.json](mcp.json) and the two skills. From the repository root, run `grok plugin validate ./plugins/atesen-accounting`, then `grok plugin install ./plugins/atesen-accounting` in the Grok Build CLI. If the CLI requires explicit trust, inspect the files before repeating the install command with `--trust`. Keep individual tool approvals enabled.
2. Run `grok mcp doctor atesen-accounting` to check that the plugin exposes one server. Before sign-in, an authentication challenge is expected. Enable the **atesen-accounting** server in your client. Complete OAuth in your browser and choose only the product you need. Never paste passwords, tokens or customer files into chat.
3. Ask “List my connected companies. Do nothing else.” Check the company and ledger before proceeding. If the company is missing, disconnect and reconnect the server with the relevant product selected.

For a manual connection without the skills, merge the `mcpServers` entry from [mcp.json](mcp.json) into your existing [Cursor MCP configuration](https://cursor.com/docs/context/mcp). Use one connection method to avoid duplicate tools. No local server, Apify token or package installation is needed.

## Try a narrow request

| Request | Expected result |
| --- | --- |
| “Count QuickBooks bill attachments for Example Ltd from 2026-01-01 to 2026-01-31. Stop at the count.” | File count and available allowance. No ZIP request. |
| “Prepare a ZIP of paid QuickBooks sales invoice PDFs for that company and period. Ask before creating it.” | A preview, then a download link after approval if covered. |
| “Count Xero credit note attachments for Example Ltd in January 2026 and show the download page.” | A background count and a link to the Xero export page when ready. |
| “Preview returning sales invoices INV-001 and INV-002 to draft in Example Ltd. Do not change them.” | An eligibility review and skipped reasons. No changes. |

Replace the example company, dates and document numbers with your own. Open downloads in the browser as the same user. A missing link or unfinished count does not mean a file was downloaded.

## Access and safety

- [Accounting export](skills/accounting-export/SKILL.md) covers QuickBooks attachments and invoice PDFs, plus Xero attachment and PDF counts. Files stay in the product download flow.
- [Xero review](skills/xero-review/SKILL.md) stops at a preview. **The connected server also exposes a separate write tool, `run_unapprove`.** Skills guide the agent and do not restrict server permissions. Keep that tool disabled in your client for review-only use. Both correction actions permanently void originals when run. Unapprove first makes draft copies, while void makes none.
- Company names, document numbers, counts, statuses and links can appear in the conversation. Review the [privacy notice](https://mcp.atesensoftware.com/privacy) and your client's data policy before connecting. To remove access, disconnect the server and revoke the relevant product connection.

[Tool reference and product links](https://mcp.atesensoftware.com/) · [Support](mailto:support@atesensoftware.com)

Atesen Software is independent and is not affiliated with Xero or Intuit. The [MIT license](LICENSE) covers the plugin files. Hosted services have their own access terms.
