# Zoho Mail

AUTOMATICON manages business email for the wealthgrowth.net domain through Zoho Mail's EU datacenter.

## Admin Access

| Property | Value |
|---|---|
| **Admin Panel** | `https://mailadmin.zoho.eu/` |
| **Admin Account** | `sebastianburn674@gmail.com` |
| **Datacenter** | EU (zoho.eu) |
| **Domain** | `wealthgrowth.net` |
| **Plan** | Mail Lite |
| **Licenses** | 20 total, 14 active users |
| **Credentials** | `vps/security/zoho-mail-creds.md` |

## User Accounts

### Agent Email Accounts

| User | Email | Zoho User ID |
|---|---|---|
| Victor Kovac | `victor.kovac@wealthgrowth.net` | `20112499035` |
| Daniel Bjorn | `daniel.bjorn@wealthgrowth.net` | `20112498947` |
| Jamie Olah | `jamie.olah@wealthgrowth.net` | `20112498949` |
| Antonio Rossi | `antonio.rossi@wealthgrowth.net` | `20112498688` |
| Alex Wozniak | `alex.wozniak@wealthgrowth.net` | `20112499236` |
| Max Reindhart | `max.reindhart@wealthgrowth.net` | `20112498863` |
| Tomaz Kurac | `tomaz.kurac@wealthgrowth.net` | `20112499203` |
| Luca Nowak | `luca.nowak@wealthgrowth.net` | `20112499828` |

### System Accounts

| Account | Email | Zoho User ID | Purpose |
|---|---|---|---|
| Support | `support@wealthgrowth.net` | `20110085603` | Client support inbox |
| Compliance | `compliance@wealthgrowth.net` | `20108615803` | Compliance communications |
| Meet | `meet@wealthgrowth.net` | `20112534283` | Meeting coordination, calendar |
| QA | `qa@wealthgrowth.net` | — | Quality assurance |
| Office | `office@wealthgrowth.net` | — | General office |

## Email Delegation

All 8 agent accounts have **Read delegation** configured to:
- `qa@wealthgrowth.net`
- `office@wealthgrowth.net`

This allows QA and office accounts to read emails from any agent mailbox for oversight and compliance.

## Email Signatures

### Status

| Agent | Signature Status |
|---|---|
| Victor Kovac | ✅ Configured |
| Daniel Bjorn | ✅ Configured |
| Jamie Olah | ✅ Configured |
| Max Reindhart | ✅ Configured |
| Support | ✅ Configured |
| Compliance | ✅ Configured |
| Tomaz Kurac | ❌ Pending |
| Luca Nowak | ❌ Pending |

### Office Signatures

10 professional signature variants created for `office@wealthgrowth.net`:
- Professional (3 variants)
- Compact (2 variants)
- Branded, Elegant, Modern, Simple, Corporate

Banner image: `engineering/wg-brand/office-banner.jpg`

## Send As Delegation

The `meet@wealthgrowth.net` account has **Send As** delegation configured for `office@wealthgrowth.net`, allowing meeting invitations to be sent from the office address.

## Management

### Accessing Admin Panel

1. Navigate to `https://mailadmin.zoho.eu/`
2. Login with the admin Google account
3. Manage users, groups, policies from the admin dashboard

### Common Tasks

| Task | Path |
|---|---|
| Add user | Admin Panel → Users → Add User |
| Reset password | Admin Panel → Users → Select User → Reset Password |
| Configure delegation | Admin Panel → Users → Select User → Mail Settings → Delegation |
| Manage signatures | User's Zoho Mail → Settings → Signatures |
| Domain settings | Admin Panel → Domains → wealthgrowth.net |

## Related Documentation

| Document | Location |
|---|---|
| Zoho Mail skill | `skills/zoho-mail/SKILL.md` |
| Office signatures guide | `engineering/zoho/office-signatures-guide.md` |
| Credentials | `vps/security/zoho-mail-creds.md` |
