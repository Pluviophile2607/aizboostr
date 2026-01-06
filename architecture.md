# WhatsApp Status View Marketplace - Architecture

## System Overview
The system is a marketplace connecting **Businesses** (who want WhatsApp Status views) with **Agents** (who post ads on their status). The core challenge is managing a First-Come-First-Served (FCFS) inventory of "views" with strict concurrency controls and financial integrity.

## Core Components

### 1. API Service (Node.js / Express or NestJS)
-   **Role**: Handles all HTTP requests, business logic, and database orchestration.
-   **Key Constraints**: Stateless, scalable.
-   **Auth**: JWT-based authentication for Agents and Business users.

### 2. Database (PostgreSQL)
-   **Role**: Single source of truth.
-   **Concurrency**: Uses **Row-Level Locking (`FOR UPDATE`)** to manage Campaign view inventory.
-   **Integrity**: Foreign keys ensure data consistency (e.g., wallet tied to user, commitment tied to campaign).

### 3. Worker Service (Background Jobs)
-   **Role**: Handles asynchronous tasks that don't need to block the API response.
-   **Tasks**:
    -   **Expiry Monitor**: Scans `view_commitments` for expired deadlines.
        -   Logic: If `deadline < NOW()` and `status == 'active'`, mark as `expired` and refund `detected_views` back to `campaign.remaining_views`.
    -   **Payout Processor**: Handles batch payouts or wallet updates after verification.

### 4. Storage (Object Store)
-   **Role**: Stores screenshot proofs uploaded by Agents.
-   **Security**: Pre-signed URLs for uploads (security best practice) or proxied view.

### 5. Verification Service (OCR/AI)
-   **Role**: Analyzes uploaded screenshots.
-   **Inputs**: Image URL.
-   **Outputs**: `view_count` (int), `timestamp` (datetime), `fraud_score` (0-1).

---

## Key Workflows & Transaction Locking

### 1. View Commitment (The "Grab")
This is the most critical critical-section. We must prevent over-selling views.

**SQL Logic**:
```sql
BEGIN;

-- 1. Lock the campaign row to prevent race conditions
SELECT id, remaining_views, total_views
FROM campaigns
WHERE id = $CAMPAIGN_ID
FOR UPDATE;

-- 2. Application Logic Check
-- if (row.remaining_views < requested_views) throw Error("Not enough views");

-- 3. Deduct views
UPDATE campaigns
SET remaining_views = remaining_views - $REQUESTED_VIEWS
WHERE id = $CAMPAIGN_ID;

-- 4. Create Commitment Record
INSERT INTO view_commitments (campaign_id, agent_id, committed_views, deadline_timestamp)
VALUES ($CAMPAIGN_ID, $AGENT_ID, $REQUESTED_VIEWS, NOW() + INTERVAL '24 hours');

COMMIT;
```

### 2. Proof Verification & Payout
**Flow**:
1.  Agent uploads image -> `uploads` table.
2.  System calls OCR -> Updates `uploads.detected_views`.
3.  **Verification Logic**:
    -   Check `detected_views >= committed_views`.
    -   Check `detected_timestamp` is within valid range.
4.  **Transaction**:
    ```sql
    BEGIN;
    -- Mark commitment as fulfilled
    UPDATE view_commitments SET status = 'fulfilled' WHERE id = $ID;

    -- Credit Agent Wallet
    UPDATE wallets SET balance = balance + $PAYOUT_AMOUNT WHERE user_id = $AGENT_ID;

    -- Log Transaction
    INSERT INTO transactions (wallet_id, amount, type, reference_id) ...;
    COMMIT;
    ```

## Auto-Close Logic
-   Campaigns have an `auto_close` flag.
-   When `remaining_views` hits 0, the campaign is technically "Sold Out".
-   However, if commitments expire, views return to the pool, re-opening the campaign automatically (unless explicitly `closed` by Business).

## Leaderboards & Trust Score
-   **Trust Score**: Calculated based on logic: successful_commitments / total_commitments.
-   Updated via trigger or scheduled job after each commitment closes (fulfill or expire).

## Security & Fraud
-   **Duplicate Image Detection**: Hash image bytes (SHA-256) and store in `uploads` to prevent re-using screenshots.
-   **Metadata Checks**: Verify EXIF data matches the claim time.
