# On-call and escalation

**Owner:** Engineering leadership
**Last reviewed:** 1 October 2026

## Severity levels

| Severity | Definition | Acknowledge within | Status updates | Who is paged |
|---|---|---|---|---|
| SEV1 | Checkout or billing is down or data is at risk | 5 minutes | Every 30 minutes | On-call engineer, on-call lead, incident commander |
| SEV2 | Major feature degraded, workaround exists | 15 minutes | Every 2 hours | On-call engineer |
| SEV3 | Minor issue, no customer impact yet | 4 hours, working hours only | Daily | Owning team, no page |
| SEV4 | Cosmetic or internal only | Next cycle planning | None | Owning team, no page |

## Escalation path

1. On-call engineer of the owning team.
2. On-call lead, if not acknowledged within the time above or not mitigated within 30 minutes.
3. Engineering Manager of the owning team.
4. VP of Engineering, for SEV1 incidents longer than 2 hours.

## Incident commander

Every SEV1 has an incident commander, who does not debug. The commander coordinates, keeps the timeline, and makes sure that Customer Success is informed within 15 minutes so that the public status page is updated.

## Handover

On-call weeks run from Monday 10:00 to the next Monday 10:00. The outgoing engineer writes a handover note that lists open incidents, silenced alerts and anything unusual.

## Compensation

On-call is compensated as described in the New Joiner Handbook.
