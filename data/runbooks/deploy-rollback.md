# Runbook: Deploy and rollback

**Owner:** Platform team
**Last reviewed:** 11 August 2026

## Deploying

Every merge to the main branch is deployed to staging automatically. Production deployments are started from the deploy dashboard by the engineer who owns the change, after the staging checks are green.

## Deploy freeze

No production deployments on Fridays after 15:00 CET, on weekends, or on public holidays in North Macedonia, Germany and Portugal. During the last 3 working days of each quarter, only fixes for SEV1 and SEV2 incidents may be deployed. Exceptions are approved by the on-call lead.

## Rolling back a service

```bash
./scripts/rollback.sh <service> <version>
```

Example:

```bash
./scripts/rollback.sh payments-api v2026.36.2
```

Without a version, the script rolls back to the previous successful deployment. A rollback takes around 4 minutes. Watch the rollout:

```bash
kubectl rollout status deployment/<service> -n <namespace>
```

## Rollbacks that involve database migrations

A rollback does not undo database migrations. If the release you are rolling back contained a migration, you need the approval of the on-call lead before rolling back, because the old code may not work with the new schema. Migrations must be backwards compatible for one release for exactly this reason.

## After a rollback

Open a ticket that links the failed release and block the release in the deploy dashboard so that it is not deployed again by accident. Announce the rollback in #deployments.
