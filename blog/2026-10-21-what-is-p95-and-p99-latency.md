---
slug: what-is-p95-and-p99-latency
title: "API Latency Explained: What Are p50, p95, and p99 Response Times?"
description: "Learn what API latency is, why average response time hides slow requests, and how p50, p95, and p99 show how an API really performs under load."
authors: [loadcurl]
tags:
  - "Metrics & SLOs"
  - latency
  - p95
  - p99
  - SLOs
keywords:
  - API latency explained
  - p50 p95 p99 response times
  - what is p95 and p99 latency
  - API response time percentiles
  - tail latency
  - API load testing
date: 2026-10-21
---

An API can look fast when you check it once. A single call returns in about 100 milliseconds, the status is 200, and the endpoint seems ready. Then a load test, or real traffic, shows that some users wait several seconds for the same call.

Average response time often hides that split. Most requests can be quick while a smaller group is slow, and the average still looks acceptable. Percentile metrics such as p50, p95, and p99 show how those groups actually experience the API.

This guide explains API latency, how response-time percentiles work, and how to use them when you measure performance under load.

{/* truncate */}

## What is API latency?

API latency is the time from sending a request to receiving its response.

A single call usually includes several steps:

1. The client sends an HTTP request.
2. The server receives and processes it.
3. The server may call a database or another service.
4. The server builds a response.
5. The response travels back to the client.

The time spent in that path is the response time you measure. Lower latency generally means faster responses and a better experience.

Latency is not a fixed property of an endpoint. It changes with network conditions, server resources, database performance, request complexity, and how much traffic arrives at once.

## Why average response time is not enough

Suppose a load test sends 1,000 requests. Most finish in about 100 milliseconds. A small number take several seconds.

The average can still look fine, because the fast majority pulls it down. The users who hit the slow requests still wait.

That is why performance work looks past the average and reads latency percentiles. Percentiles describe slices of the request set, so a slow group stays visible instead of disappearing into one number. [How to read an API load test report](/blog/how-to-read-an-api-load-test-report) is a practical walkthrough of where those numbers show up.

## Understanding p50, p95, and p99

### What is p50 latency?

p50 is the median response time. Half of the requests completed at or below this time, and half took longer.

If p50 is 100 milliseconds, half of the measured requests finished within 100 milliseconds. p50 describes typical performance.

### What is p95 latency?

p95 is the response time at or below which 95% of requests completed. Only the slowest 5% took longer.

If p95 is 500 milliseconds, 95% of requests finished within 500 milliseconds. p95 is useful when you care about slowness that affects a meaningful share of users, not only rare outliers. Many teams set latency targets on p95. [How to set latency SLOs](/blog/how-to-set-latency-slos-for-an-http-api) covers how to turn that into a pass criterion.

### What is p99 latency?

p99 is the response time at or below which 99% of requests completed. Only the slowest 1% took longer.

If p99 is 2 seconds, 99% of requests finished within 2 seconds, and the slowest 1% took more than that. p99 surfaces occasional but large delays that an average, and sometimes even p95, can soften. When p99 climbs while p50 stays flat, [what causes high p99 latency](/blog/what-causes-high-p99-latency-in-apis) is the usual next read.

## p50 vs p95 vs p99

| Metric | Meaning | What it helps identify |
| --- | --- | --- |
| p50 | 50% of requests completed within this time | Typical performance |
| p95 | 95% of requests completed within this time | Slow requests that affect a larger group |
| p99 | 99% of requests completed within this time | Extreme latency and tail performance |

An illustrative set of measurements:

| Metric | Response time |
| --- | --- |
| p50 | 100 ms |
| p95 | 450 ms |
| p99 | 1,800 ms |

These are example measurements, not universal benchmarks. In this case most requests are relatively fast, and the slowest requests take much longer. An average alone would miss that gap.

## What causes high API latency?

Several common limits push response times up.

### Database bottlenecks

Slow queries, missing indexes, and inefficient data retrieval add time on the request path. Under load, those queries also wait on connections and locks.

### Server resource limitations

When CPU, memory, or connection capacity is tight, the API spends more time waiting to process work that would otherwise be quick.

### Network delays

Congestion, geographic distance, and unstable connectivity add time before the server even starts, and again on the way back.

### Third-party API dependencies

If the handler waits on an external service, that service's delay becomes part of your response time. A fast application in front of a slow dependency still looks slow to the caller.

### High concurrent traffic

When too many requests arrive together, queues form. Processing times grow, and timeouts become more common. The same endpoint can look healthy at a low rate and slow once the rate climbs. [How to identify API bottlenecks](/blog/how-to-identify-api-bottlenecks) is a checklist for separating those causes in a report.

## How to measure API latency during load testing

One manual request shows what the endpoint does when it is idle. It does not show how latency changes as traffic increases.

### Step 1: Choose the endpoint

Pick the endpoint you want to evaluate. Include the headers, authentication, and payload the real call uses. Test only systems you are authorized to test.

### Step 2: Establish a baseline

Run at a relatively low request rate and record response times, including p50, p95, and p99. Later steps are compared with that baseline.

### Step 3: Increase traffic gradually

Raise the request rate in steps. The question is how latency moves as more requests reach the API, not whether a single large burst produces errors. [How to calculate RPS](/blog/how-to-calculate-rps-for-api-load-testing) helps choose the rates, and [ramp-up](/blog/what-is-ramp-up-in-load-testing) controls how quickly each step arrives.

### Step 4: Analyze percentiles

Read p50, p95, and p99 at each level. A widening gap between p50 and p99 means the slow tail is growing even when typical requests still look fine.

### Step 5: Identify bottlenecks

Compare latency across traffic levels, then check server resources, database queries, and external dependencies. Latency in the report points at the symptom. Infrastructure metrics point at the cause.

### Step 6: Optimize and retest

Change one thing, then run the same profile again. The retest is what shows whether p95 and p99 actually improved.

## How Loadcurl helps you read API latency

Checking one response in a terminal shows a single sample. A load test shows the distribution.

[Loadcurl](https://loadcurl.com) is a dashboard for HTTP API load tests. You start from a request you already have, set the workload, and read latency across the run.

| What you configure | What it does |
| --- | --- |
| Request | Import an existing cURL or Postman request |
| RPS | Set the request rate |
| Ramp-up and duration | Control how traffic increases and how long the run lasts |
| Report | Review latency, throughput, and errors, including p50, p95, and p99 |

Run the same request at a low rate and again at higher rates, then compare the percentiles. The [getting started docs](/docs/tutorial/getting-started) cover domain verification, RPS, and reports.

## Best practices for improving API latency

- Optimize slow database queries
- Cache where the data and freshness rules allow it
- Remove API calls that the request does not need
- Tighten application work on the hot path
- Watch server resources while the test runs
- Review third-party dependencies the handler waits on
- Load test regularly, not only before a launch
- Track p95 and p99 alongside the average

Base the change on a measurement. A faster average with a worse p99 is not an improvement for the users in that tail.

## Conclusion

API latency is one of the clearest signals of how an application feels in use. Average response time is a summary. p50, p95, and p99 show how different groups of requests experience the same API.

Measure those percentiles as traffic increases, find the slow operations they point to, and retest after the change.

To run these measurements from an existing API request, [start with Loadcurl](https://app.loadcurl.com/auth/register).

## Frequently asked questions

### What is a good p95 latency for an API?

There is no universal benchmark. An acceptable p95 depends on what the API does, what the application requires, and what users expect from that call. Set the target per endpoint, then check it under a realistic request rate.

### Is p99 latency more important than average latency?

Both are useful. The average is a broad summary. p99 shows slow requests that the average can hide. Which one you treat as the goal depends on the performance objective. Most user-facing APIs need both.

### What is the difference between API latency and response time?

Latency often refers to delay in communication or in processing. Response time usually means the full duration from sending the request to receiving the response. Monitoring tools do not all use the words the same way, so check which clock the report is using.

### Why does API latency increase under load?

More traffic creates contention for CPU, memory, connections, and database capacity. Queues grow, dependencies slow down, and the network gets busier. Those delays show up first in the tail, then in the average.

### How can I reduce p95 and p99 latency?

Find the slow operations with profiling and with load-test percentiles. Then optimize the queries, allocation, and dependencies those requests wait on, and run the same test again to confirm the tail moved.

## Related guides

- [What Causes High p99 Latency in APIs?](/blog/what-causes-high-p99-latency-in-apis)
- [How to Set Latency SLOs for an HTTP API](/blog/how-to-set-latency-slos-for-an-http-api)
- [How to Read an API Load Test Report](/blog/how-to-read-an-api-load-test-report)
- [How to Identify API Bottlenecks](/blog/how-to-identify-api-bottlenecks)
- [How to Calculate RPS for API Load Testing](/blog/how-to-calculate-rps-for-api-load-testing)
- [Getting started with Loadcurl](/docs/tutorial/getting-started)
