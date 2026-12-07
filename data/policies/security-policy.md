# Information Security Policy

**Status:** Current
**Effective from:** 15 April 2026
**Owner:** Security

## 1. Accounts and passwords

Passwords must be at least 14 characters long. We no longer require periodic password rotation; a password must be changed only when a compromise is suspected or confirmed. Multi-factor authentication is mandatory for every company system. Use the company password manager; do not store passwords in documents, chat messages or browser notes.

Accounts are locked after 5 failed login attempts. The lock lasts 30 minutes or until the user resets the password through the self-service portal.

## 2. Devices

Company laptops lock automatically after 5 minutes of inactivity. Disk encryption is enforced and must not be disabled. Operating system updates must be installed within 7 days of release, and critical security patches within 48 hours.

A lost or stolen device must be reported to security@northwind.example within 1 hour of discovery, at any time of day. Security will lock and wipe the device remotely.

Personal devices may be used only for email, calendar and chat, and only with the device management profile installed.

## 3. Network

The company VPN (NorthGate) is required for access to internal systems from outside the office network. Split tunnelling is disabled. Public Wi-Fi may be used only with the VPN connected.

## 4. Data classification

| Class | Examples | Handling |
|---|---|---|
| Public | Marketing site, job ads | No restrictions |
| Internal | Policies, runbooks, org chart | Company accounts only |
| Confidential | Customer data, contracts, source code | Need-to-know, encrypted at rest and in transit |
| Restricted | Credentials, payment data, security findings | Named individuals only, access logged and reviewed quarterly |

Customer data must never be pasted into external AI tools that are not on the approved tools list.

## 5. Incident reporting

Report suspected security incidents in #security-incidents or to security@northwind.example. Do not investigate on your own, and do not delete anything. Phishing emails are reported with the Report Phishing button in the mail client.

## 6. Access reviews

Managers review their team's access rights every quarter. Access to production systems is granted for a maximum of 90 days and must then be renewed.
