---
slug: api-capacity-testing
title: "API Capacity Testing: How Many Requests Per Second Can Your API Handle?"
description: "Learn how to measure API capacity, test requests per second (RPS), identify performance bottlenecks, and improve API scalability."
authors: [loadcurl]
tags:
  - "How-to guides"
  - RPS
  - "API load testing"
  - capacity
keywords:
  - API capacity testing
  - API RPS testing
  - requests per second
  - API performance testing
  - API scalability testing
  - maximum API requests per second
date: 2026-11-17
---

A launch can look healthy at first. The servers are up, the endpoints answer, and the dashboards stay quiet. Then traffic climbs. Responses slow down, requests fail, and users feel it before the status page does.

The question that matters is how much traffic the API can actually handle. API capacity testing answers it: the highest request rate the service can sustain while latency and reliability still meet your targets.

This guide explains what requests per second (RPS) means, how to measure API capacity, and how to find the point where the API starts to struggle.

{/* truncate */}

## What is RPS in API performance testing?

RPS (requests per second) is how many HTTP requests an API receives or processes each second.

- 10 RPS is 10 requests every second
- 100 RPS is 100 requests every second
- 1,000 RPS is 1,000 requests every second

RPS is a core metric for API performance because it shows how the application behaves as traffic changes. Read it with response time, throughput, and error rate. A high request rate that arrives with timeouts is a capacity problem, even if the generator reports a large number. If you are still choosing the rate to aim for, start with [how to calculate RPS for API load testing](/blog/how-to-calculate-rps-for-api-load-testing).

## Why is API capacity testing important?

API capacity testing shows how much traffic your infrastructure can take before performance degrades.

### Identify performance bottlenecks

An API can look fine under everyday traffic and fall apart once requests pile up. A capacity run shows whether the limit is application code, database queries, server resources, or an external dependency. After the run, the [bottleneck checklist](/blog/how-to-identify-api-bottlenecks) is a practical way to read those signals.

### Prevent unexpected downtime

A spike can overwhelm infrastructure that was never exercised at that rate. Stepping through traffic levels exposes failure points in a test, while you can still change the system.

### Plan infrastructure

A measured capacity number is a better input for server size, scaling, and cost than a guess. You can see the rate you can hold today and the gap to the rate you expect next.

### Keep the experience responsive

Slow APIs add delay to every client that calls them. Finding that early keeps the application responsive as traffic grows.

### Prepare for traffic spikes

Launches, seasonal campaigns, and announcements create sudden jumps in API traffic. Capacity testing shows whether the infrastructure is ready for that jump, or only for an average day.

## How to measure your API's RPS capacity

Finding a maximum sustainable RPS takes a structured test. The useful number is the highest rate the API can hold while it still meets your targets.

### Step 1: Establish a baseline

Send a small number of requests and record normal performance:

- Average response time
- p95 and p99 latency
- Successful requests
- Error rate
- Current throughput

Later steps are compared with that baseline. If percentiles are new, [what p95 and p99 latency mean](/blog/what-is-p95-and-p99-latency) covers why the average hides the requests users actually wait on.

### Step 2: Increase traffic gradually

Start low and step the rate up. An illustrative ladder:

| Test | Target RPS |
| --- | --- |
| Test 1 | 10 |
| Test 2 | 25 |
| Test 3 | 50 |
| Test 4 | 100 |
| Test 5 | 250 |
| Test 6 | 500 |

These levels are examples. The ladder should follow the traffic you expect. Hold each step long enough for latency to settle. [How many requests make a load test meaningful](/blog/how-many-requests-for-a-meaningful-load-test) covers duration and sample size.

### Step 3: Monitor response times

As RPS rises, watch how fast the API responds. Pay particular attention to p95 and p99.

If 95% of requests finish within 200 milliseconds and the rest take several seconds, the average can still look acceptable. The tail is the performance problem. [High p99 latency](/blog/what-causes-high-p99-latency-in-apis) usually comes from queues, pools, locks, or a slow dependency.

### Step 4: Track failed requests

Watch HTTP errors, timeouts, and failed requests. When the error rate climbs as traffic grows, the API is near its capacity limit. Typical signals include HTTP 429 rate limits, HTTP 500 responses, and HTTP 503 responses.

### Step 5: Identify the breaking point

Practical capacity is the highest sustainable rate at which the API still meets your performance and reliability targets. A brief peak above that rate is a spike, and it is a poor number to plan on.

A load test at a known target asks whether you can hold that rate. Capacity testing keeps raising the rate until latency or errors leave your targets. [Load testing vs stress testing vs performance testing](/blog/load-testing-vs-stress-testing-vs-performance-testing) separates those questions.

## What happens when your API reaches its capacity?

When traffic exceeds what the infrastructure can handle, several problems show up:

- Response times increase
- HTTP 429 rate-limit responses appear
- HTTP 500 and 503 errors increase
- Database connections run out
- Requests time out
- Server resource use climbs

The exact symptoms depend on the architecture. Capacity testing is how you see those warning signs before they become a production incident.

## How Loadcurl helps with API capacity testing

Measuring capacity needs controlled traffic and a report you can compare across steps.

[Loadcurl](https://loadcurl.com) is a dashboard for HTTP API load tests. You start from a request you already have, set the workload, and read latency, throughput, and errors.

| What you configure | What it does |
| --- | --- |
| Request | Import an existing cURL or Postman request |
| RPS | Set the request rate for that step |
| Ramp-up | Control how traffic increases |
| Duration | Set how long the step runs |
| Report | Review latency, throughput, and errors |

Run the same request at each step of the ladder and compare the reports. The last rate where p95, p99, and the error rate still meet your targets is your practical capacity. The [cURL load testing guide](/blog/curl-load-testing) walks through starting from a request, and the [getting started docs](/docs/tutorial/getting-started) cover domain verification, RPS, and reports.

Test only systems you are authorized to test.

## Best practices for API capacity testing

- Test in a controlled environment whenever you can
- Start from realistic traffic
- Increase RPS gradually
- Monitor server and database resources alongside the report
- Track p95 and p99 latency along with the average
- Cover the endpoints and request types that carry real traffic
- Repeat the test after significant code or infrastructure changes
- Confirm you are authorized to test the target system

## Conclusion

Knowing how many requests per second an API can handle is part of keeping it reliable as traffic grows. API capacity testing shows the limit, the bottleneck in front of that limit, and whether the infrastructure is ready for the next spike.

Measure that limit before production traffic finds it.

To run these steps from an existing API request, [start with Loadcurl](https://app.loadcurl.com/auth/register).

## Frequently asked questions

### What is a good RPS for an API?

There is no universal ideal RPS. It depends on what the API does, the infrastructure under it, how expensive each request is, and the traffic you expect. A useful target is the peak you need to sustain, with headroom, while p95, p99, and the error rate stay inside your limits.

### How do I calculate API RPS?

Divide the number of requests processed by the number of seconds in the window. 6,000 requests over 60 seconds is 100 RPS. For targets based on daily traffic, users, or concurrency, use [how to calculate RPS for API load testing](/blog/how-to-calculate-rps-for-api-load-testing).

### What is the difference between RPS and throughput?

RPS is the request rate: how many requests arrive or are sent each second. Throughput is how much work the system successfully completes over time. They move together until the API saturates. Past that point, a higher send rate can sit next to flat throughput, rising latency, and more errors.

### How can I increase API capacity?

The usual levers are faster database queries, less work on the request path, caching, more infrastructure, and cutting processing that does not belong on the hot path. Confirm the bottleneck first, so you scale the part that is actually full.

### How often should I perform API capacity testing?

Before major launches, after significant infrastructure or code changes, and again as traffic and requirements change. A capacity number goes stale as soon as the system does.

## Related guides

- [How to Calculate RPS for API Load Testing](/blog/how-to-calculate-rps-for-api-load-testing)
- [What Is p95 and p99 Latency?](/blog/what-is-p95-and-p99-latency)
- [What Causes High p99 Latency in APIs?](/blog/what-causes-high-p99-latency-in-apis)
- [How to Identify API Bottlenecks](/blog/how-to-identify-api-bottlenecks)
- [How Many Requests Do I Need for a Meaningful Load Test?](/blog/how-many-requests-for-a-meaningful-load-test)
- [Load Testing vs Stress Testing vs Performance Testing](/blog/load-testing-vs-stress-testing-vs-performance-testing)
- [Getting started with Loadcurl](/docs/tutorial/getting-started)
