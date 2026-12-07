# Runbook: Database failover (PostgreSQL)

**Service:** payments-db, billing-db
**Owner:** Platform team
**Last reviewed:** 20 July 2026

## When to use this

Use this runbook when the primary database instance is unreachable or badly degraded and is not expected to recover within 10 minutes. A failover is a SEV1 action and needs the approval of the Platform on-call lead, except when the primary is completely down, in which case proceed and inform afterwards.

## Targets

The recovery time objective (RTO) is 15 minutes. The recovery point objective (RPO) is 5 minutes. Replication lag above 60 seconds triggers the alert `PgReplicationLagHigh`.

## Before you fail over

1. Confirm that the primary is really down, from two different network locations.
2. Check replication lag on the replica. If lag is above 5 minutes, failing over will lose data; escalate to the Platform on-call lead before continuing.
3. Announce the failover in #incidents.

```bash
./scripts/pg-status.sh payments-db
```

## Failover procedure

1. Put the affected service into maintenance mode:

```bash
./scripts/maintenance.sh payments-api on
```

2. Promote the replica:

```bash
./scripts/pg-promote.sh payments-db eu-replica-1
```

3. Update the connection endpoint. This takes up to 2 minutes to propagate:

```bash
./scripts/pg-switch-endpoint.sh payments-db eu-replica-1
```

4. Turn maintenance mode off and watch the error rate for 10 minutes:

```bash
./scripts/maintenance.sh payments-api off
```

## After failover

The old primary must not be started again as a primary. Rebuild it as a replica within 24 hours so that redundancy is restored. Until then the database runs without a standby, which must be noted in the incident channel.

## Common mistakes

- Promoting the replica while the old primary is still accepting writes. This causes a split brain. Always fence the old primary first when it is reachable.
- Forgetting billing-db. Billing Core and Payments API use separate databases; failing over one does not fail over the other.
