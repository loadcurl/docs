---
id: mcp-tools
title: Run a test with MCP
sidebar_label: MCP tools
sidebar_position: 8
description: Call Loadcurl MCP tools to check limits, start a load test, poll it, and read the report.
---

# Run a test with MCP

After a client is connected with an [MCP key](./mcp.md), it can run the same load test as **New test** in the dashboard. You do not call HTTP yourself. You ask the client, and it calls one of the five tools on the `loadcurl` server.

A full run is four calls:

1. `get_test_limits` — see what this workspace is allowed to run.
2. `run_test` — start the test. Save the scenario id.
3. `get_test_status` — poll until `status_label` is `COMPLETED` or `FAILED`.
4. `get_test_report` — read the report. If `report_status` is `processing`, wait and call it again.

`list_tests` is for history. There is no stop tool. A test runs until it completes or fails.

The key acts as the member who created it, in that member’s active workspace. Plan caps, request quota, the free-plan limit of one active test, and the unverified-domain cap all apply.

---

## What to say to the client

Paste a prompt like this after the connector is on:

```text
Use the loadcurl tools.
1. Call get_test_limits.
2. If email_verified is true and tests_remaining_this_period is not 0, call run_test:
   url https://api.example.com/health
   method GET
   duration_seconds 30
   requests_per_second 5
   ramp_up_seconds 0
3. Poll get_test_status with the scenario id until status_label is COMPLETED or FAILED.
4. Call get_test_report with the same id. If report_status is processing, wait and call it again.
5. Summarize success rate, total requests, average latency, and average RPS.
```

Stay inside the numbers from `get_test_limits`. For a host this workspace has not verified, keep duration at or below `unverified_domain_max_duration_seconds` (60) and RPS at or below `unverified_domain_max_rps` (250), and also inside `max_duration_seconds` and `max_rps` when those are not null.

---

## How results come back

Each tool returns JSON as text. A failed tool is not an HTTP error from the client’s point of view: the text is the same message the API would return, such as `Verify your email before running a load test.` Unexpected failures say `The request failed.`

Status numbers on a scenario:

| `status` | `status_label` | Meaning |
| --- | --- | --- |
| 0 | `PENDING` | Accepted, not sending yet |
| 1 | `PROVISIONED` | Workers are ready |
| 2 | `RUNNING` | Sending traffic |
| 3 | `COMPLETED` | Finished |
| 4 | `FAILED` | Did not finish successfully |

`initiated_via` is `mcp` on tests started this way. The dashboard shows the same run.

---

## `get_test_limits`

Read this before choosing a load. It takes no arguments.

It returns the workspace counts and the current plan caps. Null on a cap means unlimited.

| Field | Meaning |
| --- | --- |
| `email_verified` | Must be true before `run_test` will start |
| `running` | Pending + provisioned + running right now |
| `tests_used_this_period` | Tests created in the current billing period |
| `tests_remaining_this_period` | How many more you can create. Null means no count cap |
| `tests_allowed_this_period` | Cap for this period. Null means no count cap |
| `current_period_end` | When the period resets |
| `max_rps` | Plan cap for requests per second. Null means unlimited |
| `max_duration_seconds` | Plan cap for duration. Null means unlimited |
| `unverified_domain_max_rps` | Cap when the target host is not a verified domain (250) |
| `unverified_domain_max_duration_seconds` | Cap when the target host is not verified (60) |
| `total`, `completed`, `failed` | All-time counts for this workspace |
| `last_test_at` | When the newest test was created, or null |

On the free plan, `running` must be 0 before another test can start.

---

## `run_test`

Starts a load test and returns `{ "scenario": { ... } }`. Use `scenario.id` as `scenario_id` on the later tools.

| Argument | Required | Default | Notes |
| --- | --- | --- | --- |
| `url` | Yes | | `http` or `https`. No username or password in the URL. A DNS hostname, not an IP, and not a private or reserved address |
| `method` | Yes | | `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD`, or `OPTIONS` |
| `name` | No | | Display name, up to 255 characters |
| `headers` | No | `{}` | JSON object. Not an array |
| `query` | No | `{}` | Query parameters as a JSON object |
| `body` | No | `{}` | JSON object. The API sends it as JSON |
| `duration_seconds` | No | 10 | At least 1. Cannot exceed the plan cap, or 60 when the host is not verified |
| `requests_per_second` | No | 1 | At least 1. Cannot exceed the plan cap, or 250 when the host is not verified |
| `ramp_up_seconds` | No | 0 | 0 or greater |

Example arguments:

```json
{
  "name": "Health check",
  "url": "https://api.example.com/health",
  "method": "GET",
  "duration_seconds": 30,
  "requests_per_second": 5,
  "ramp_up_seconds": 0
}
```

POST with a JSON body:

```json
{
  "url": "https://api.example.com/v1/orders",
  "method": "POST",
  "headers": { "Authorization": "Bearer <staging-token>" },
  "body": { "sku": "demo" },
  "duration_seconds": 20,
  "requests_per_second": 2
}
```

The response scenario includes `id`, `method`, `url`, `load_config` (`duration_seconds`, `requests_per_second`, `ramp_up_seconds`), `status`, `status_label`, `initiated_via`, and `mcp_api_key_id`.

Estimated requests held for the run are about `duration_seconds × requests_per_second` (ramp-up lowers that). The hold comes out of this period’s request quota.

### When `run_test` fails

| Message | What to do |
| --- | --- |
| `Verify your email before running a load test.` | Verify the email of the member who created the key, then try again |
| `The free plan allows one active test at a time...` | Wait until the current test completes or fails. Check `get_test_limits` → `running` |
| `This plan allows N tests in the current billing period...` | Wait for `current_period_end`, or upgrade |
| `Not enough requests remaining this period (need X, available Y).` | Shorten the test, lower RPS, or add quota |
| `Without a verified domain, load_config.duration_seconds must be between 1 and 60...` | Lower the duration, or verify the host. See [Verify a domain](./domains.md) |
| `Without a verified domain, load_config.requests_per_second must be between 1 and 250...` | Lower RPS, or verify the host |
| `load_config.duration_seconds must be between 1 and N for your plan.` | Lower the duration to the plan cap |
| `load_config.requests_per_second must be between 1 and N for your plan.` | Lower RPS to the plan cap |
| `url must be an HTTP or HTTPS URL.` | Fix the URL scheme |
| `url must use a DNS hostname, not an IP address.` | Use a hostname |
| `url must not target a private or reserved IP address.` | Do not test localhost, link-local, or private IPs |
| `Domain resolves to a private or reserved IP address.` | The hostname points at a private address. Use a public host |

---

## `get_test_status`

Poll this with the scenario id from `run_test`.

| Argument | Required | Notes |
| --- | --- | --- |
| `scenario_id` | Yes | `scenario.id` from `run_test` |

It returns:

- `scenario` — same shape as `run_test`, with the current `status` and `status_label`
- `recent_status_history` — up to 20 rows, oldest first. Each row has `status`, `message`, `meta`, and `created_at`

Wait a few seconds between calls. Stop when `scenario.status_label` is `COMPLETED` or `FAILED`.

`Test scenario not found.` means the id is wrong, or the test is not in the workspace of the key’s creator.

---

## `get_test_report`

Call this after the test has finished.

| Argument | Required | Notes |
| --- | --- | --- |
| `scenario_id` | Yes | Same id as `get_test_status` |

| `report_status` | Meaning |
| --- | --- |
| `processing` | The test is finished and the report is still being written. Call again shortly. This is a successful tool result, not a failure |
| `ready` | Metrics below are filled in |
| `failed` | Report generation failed. Read `generation_error` |

While it is processing, `request_summary`, `throughput`, and the latency objects are null.

When it is ready:

- `request_summary` — `total_requests`, `successful_requests`, `failed_requests`, `success_rate`, plus 2xx/3xx/4xx/5xx counts and timeout counts
- `throughput` — `average_rps`, `peak_rps`, `target_rps`, bytes
- `latency` — `all`, `completed`, and `successful`. Each has `average_ms`, `p50_ms`, `p95_ms`, `p99_ms`, and the other percentiles
- `share` — public link state (`is_public`, `share_url`). Sharing is still changed from the dashboard

`Report is available after the test completes.` means you called this while the run was still pending, provisioned, or running. Go back to `get_test_status`.

How to read the numbers: [Tests and reports](./report-card.md).

---

## `list_tests`

Newest tests in the workspace first. All arguments are optional.

| Argument | Notes |
| --- | --- |
| `page` | Starts at 1. Default 1 |
| `limit` | 1–100. Default 20 |
| `status` | `pending`, `provisioned`, `running`, `completed`, or `failed`. `running` also includes pending and provisioned |
| `search` | Matches the test name or URL, up to 255 characters |

The result is `{ "items", "total", "page", "limit" }`. Each item has `id`, `name`, `url`, `method`, `status`, `status_label`, `initiated_via`, `created_at`, `duration_seconds`, and a short `summary` (`total_requests`, `success_rate`). Use `id` as `scenario_id` to open status or the report.

---

## After the test

Open the same run in the dashboard from **Tests** or the Dashboard. The source is **MCP**. You can read the live timeline and download the PDF from that page.

The run uses the request quota of the workspace. A hold is reserved when the test starts and settled when it finishes. Unused requests go back to available. See [Plan and usage](./billing.md).
