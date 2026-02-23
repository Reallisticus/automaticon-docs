# Dynamics 365 CRM

AUTOMATICON integrates with Microsoft Dynamics 365 CRM to maintain a local client database used for phone number lookups, client identification, and operational workflows.

## Connection Details

| Property | Value |
|---|---|
| **CRM URL** | `https://vireosolutions.tradingcrm.com/` |
| **ADFS URL** | `https://adfs365.stg-tradingcrm.com` |
| **Web API** | `/api/data/v9.1/` |
| **Auth User** | `claw@tradingcrm.com` (Antonio Rossi) |
| **Role** | Leverate - Retention Person |
| **Business Unit** | English Retention Wealth Growth |

## Authentication

CRM uses ADFS (Active Directory Federation Services) for authentication. There are no standalone API keys — authentication requires a browser-based ADFS login flow:

```
1. Navigate to CRM URL
2. Redirected to ADFS login page
3. Submit credentials via Playwright
4. Session cookie established
5. Use page.evaluate(fetch(...)) for API calls
```

The export script uses Playwright with Chromium at:
```
/home/openclaw/.cache/ms-playwright/chromium-1208/chrome-linux64/chrome
```

## Web API

### Endpoint

```
GET /api/data/v9.1/accounts?$select=field1,field2&$filter=...
```

### Pagination

Results are paginated using `@odata.nextLink` with cookie-based `$skiptoken`:

```javascript
let url = '/api/data/v9.1/accounts?$select=...';
while (url) {
  const response = await page.evaluate(async (u) => {
    const res = await fetch(u);
    return await res.json();
  }, url);

  // Process response.value (array of records)
  url = response['@odata.nextLink'] || null;
}
```

### Key Fields

| CRM Field | DB Column | Notes |
|---|---|---|
| `name` | First Name / Last Name | Full names; `lv_firstname`/`lv_lastname` null for most |
| `lv_maintpaccount` | Main TP Account | **UNIQUE** identifier (TPID) |
| `lv_phone1phone` | Phone 1: Phone | ⚠️ Masked as `*****` for claw@ user |
| `lv_flatphone` | Flat Phone | ⚠️ Masked as `*****` for claw@ user |
| `telephone1` | — | ⚠️ Masked as `*****` for claw@ user |
| `statuscode` | Account Status | Active/Inactive |
| `ownerid` | Owner | Assigned agent name |

## Local Database

### SQLite Database

| Property | Value |
|---|---|
| **Location** | `automation/operator/clients.db` |
| **Records** | 28,586 unique records |
| **Unique Key** | Main TP Account (TPID) |
| **Phone Data** | 28,332 with real phones, 237 with masked `*****` |

### Database Schema

| Column | Description |
|---|---|
| Created On | Account creation date |
| Main TP Account | TPID (unique identifier) |
| Phone 1: Phone | Primary phone number |
| First Name | Client first name |
| Last Name | Client last name |
| Account Status | Active/Inactive |
| Owner | Assigned WV agent name |
| Tag | Client tag |
| Tag1 | Secondary tag |
| Lead Status | Lead status |
| Account Number | Account number |
| Sum of Deposits | Total deposits |
| Last Deposit Date | Most recent deposit |
| Flat Phone | Alternative phone |
| Email | Client email |
| Country | Client country |
| Retention Owner | Retention agent |
| Conversion Owner | Conversion agent |

### Lookup Script

```bash
# Look up a client by TPID
./automation/operator/lookup.sh <TPID>

# SQLite direct query
sqlite3 automation/operator/clients.db \
  "SELECT * FROM clients WHERE \"Main TP Account\" = '123456'"
```

## Export Pipeline

### Schedule

The CRM export runs every **4 hours** via cron:

| Time (UTC) | |
|---|---|
| 08:00 | Morning sync |
| 12:00 | Midday sync |
| 16:00 | Afternoon sync |
| 20:00 | Evening sync |

**Cron Job ID:** `0c72a5dd-55a8-4206-b40d-31948ff9d904`

### Export Script

```
automation/voiso/webhook-relay/crm-export.js
```

The script:
1. Launches Playwright with Chromium
2. Authenticates via ADFS
3. Fetches all records via Web API with pagination
4. Upserts into SQLite DB (UNIQUE on Main TP Account)

### Phone Field Masking Issue

::: warning Critical
The `claw@tradingcrm.com` user has field-level security that masks all phone fields as `*****`. The export script **never overwrites real phone data** with masked values.
:::

The database has **28,332 records** with real phone numbers from a prior admin export. The cron job preserves these by checking:

```javascript
// Never overwrite real phone with masked value
if (existingPhone && newPhone === '*****') {
  newPhone = existingPhone; // Keep the real number
}
```

## CRM Users

| User | Domain Account | System User ID | Role |
|---|---|---|---|
| Antonio Rossi | `claw@tradingcrm.com` | `3f919aea-4208-f111-...` | Retention |
| Max Reindhart | `maxreindhart@tradingcrm.com` | `7859d432-810b-f111-...` | Retention |
| Tomaz Kurac | `tomazkurac@tradingcrm.com` | `eb5a7037-810b-f111-...` | Retention |
| Alex Woźniak | `alexwozniak@tradingcrm.com` | `95ab3f3f-810b-f111-...` | Retention |
| Luca Nowak | `lucanowak@tradingcrm.com` | `7b776f3f-810b-f111-...` | Retention |

All users are in the "English Retention Wealth Growth" BU with "Leverate - Retention Person" role.

## Related Documentation

| Document | Location |
|---|---|
| CRM Analysis | `automation/voiso/CRM-ANALYSIS.md` |
| CRM Integration Skill | `skills/crm-integration/` |
| Client DB Skill | `skills/client-db/` |
