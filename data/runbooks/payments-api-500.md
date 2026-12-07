# Runbook: Payments API returns HTTP 500

**Service:** payments-api
**Owner:** Payments team
**Last reviewed:** 2 September 2026

## Symptoms

- Alert `PaymentsApi5xxRateHigh` fires.
- Customers report failed checkouts.
- Grafana dashboard "Payments Overview" shows the 5xx rate above 1 percent.

## Severity

If checkout is blocked for any customer, declare SEV1 immediately. If only a single endpoint is degraded and checkout still works, start at SEV2.

## Step 1: Confirm the scope

Open the "Payments Overview" dashboard and check which endpoints return errors and since when. Then look at the most recent deployment:

```bash
kubectl rollout history deployment/payments-api -n payments
```

If a deployment happened in the 30 minutes before the errors started, go directly to Step 4.

## Step 2: Check database connections

The most common cause is connection pool exhaustion on the payments database. The pool limit is 200 connections.

```bash
kubectl exec -n payments deploy/payments-api -- ./bin/pool-stats
```

If active connections are at or near 200, continue with Step 3. If they are well below the limit, skip to Step 5.

## Step 3: Restart the API pods

A rolling restart releases stuck connections without downtime:

```bash
kubectl rollout restart deployment/payments-api -n payments
kubectl rollout status deployment/payments-api -n payments
```

Wait 5 minutes and check the 5xx rate. If it is back below 1 percent, the incident is mitigated; continue to "After the incident". Do not restart more than twice. A second exhaustion within one hour means something is leaking connections, and a restart only hides it.

## Step 4: Roll back

If the error rate stays above 5 percent for 10 minutes, or the errors started right after a deployment, roll back to the previous version using the deploy rollback runbook.

## Step 5: Check upstream providers

Check the status pages of the card processor and the bank transfer provider. If a provider is down, enable the degraded mode feature flag `payments.queue_on_provider_error`, which queues payments instead of failing them. Queued payments are retried for up to 24 hours.

## Escalation

Page the Payments on-call engineer first. If there is no mitigation after 30 minutes, page the Engineering Manager for Payments. For SEV1, the incident commander also informs Customer Success within 15 minutes so that the status page can be updated.

## After the incident

Write the incident summary within 2 working days. For SEV1 and SEV2 a blameless review meeting is mandatory within 5 working days.
