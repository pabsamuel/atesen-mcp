import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";

const root = new URL("../", import.meta.url);
const read = (file, base = root) => readFileSync(new URL(file, base), "utf8");
const market = JSON.parse(read(".cursor-plugin/marketplace.json"));
const name = "atesen-accounting";
const plugin = new URL("plugins/" + name + "/", root);
const manifest = JSON.parse(read(".cursor-plugin/plugin.json", plugin));
const skill = (id) => read("skills/" + id + "/SKILL.md", plugin);
const endpoint = "https://mcp.atesensoftware.com/mcp";

test("the catalog resolves one accounting plugin with its own logo and license", () => {
  const entries = market.plugins.filter((p) => p.name === name);
  assert.equal(entries.length, 1);
  assert.equal(new URL(entries[0].source + "/", root).href, plugin.href);
  assert.equal(manifest.name, name);
  assert.equal(entries[0].description, manifest.description);
  assert.match(manifest.description, /paid/);
  assert.equal(manifest.author.name, market.owner.name);
  const png = readFileSync(new URL(manifest.logo, plugin));
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(png.readUInt32BE(16), png.readUInt32BE(20));
  assert.ok(png.readUInt32BE(16) >= 400);
  assert.ok(read("LICENSE", plugin).startsWith(manifest.license + " License"));
});

test("only the hosted OAuth endpoint is configured, without commands or credentials", () => {
  assert.equal(manifest.mcpServers, "mcp.json");
  assert.deepEqual(JSON.parse(read(manifest.mcpServers, plugin)), {
    mcpServers: { [name]: { url: endpoint } }
  });
  assert.ok(!("hooks" in manifest));
  assert.ok(!readdirSync(plugin).includes("hooks"));
});

test("skill metadata matches the directories and all local guide links resolve", () => {
  for (const id of ["accounting-export", "xero-review"]) {
    assert.ok(skill(id).replaceAll("\r\n", "\n").startsWith("---\nname: " + id + "\ndescription: "));
  }
  const guide = read("README.md", plugin);
  for (const [, path] of guide.matchAll(/\]\((?!https:|mailto:)([^)]+)\)/g)) {
    assert.ok(read(path, plugin).length > 0, path);
  }
  assert.match(guide, /https:\/\/mcp\.atesensoftware\.com\/privacy/);
  assert.match(guide, /run_unapprove/);
});

test("export instructions distinguish all four previews and require approval for ZIPs", () => {
  const text = skill("accounting-export");
  for (const tool of ["list_connections", "preview_attachment_bundle", "preview_invoice_pdfs",
    "preview_xero_attachment_export", "preview_xero_invoice_pdfs", "get_job_status",
    "create_attachment_bundle", "create_invoice_pdf_bundle"]) {
    assert.ok(text.includes("`" + tool + "`"), tool);
  }
  assert.match(text, /preview_id` as `job_id/);
  assert.match(text, /count-only request, stop/);
  assert.match(text, /explicit approval/);
  assert.doesNotMatch(text, /run_unapprove/);
});

test("Xero review discloses irreversible voids and stops before a write", () => {
  const text = skill("xero-review");
  assert.match(text, /Never call `run_unapprove`/);
  assert.match(text, /permanently void originals/);
  assert.match(text, /exact document numbers or a bounded date range/);
  assert.match(text, /Never paste the returned confirmation phrase/);
});
