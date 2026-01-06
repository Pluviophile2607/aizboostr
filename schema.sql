-- WhatsApp Status View Marketplace Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ENUM Types
CREATE TYPE user_role AS ENUM ('business', 'agent', 'admin');
CREATE TYPE campaign_status AS ENUM ('active', 'paused', 'closed', 'completed');
CREATE TYPE commitment_status AS ENUM ('active', 'fulfilled', 'failed', 'expired');
CREATE TYPE verification_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE transaction_type AS ENUM ('deposit', 'withdrawal', 'job_payout', 'job_fee', 'refund');
CREATE TYPE transaction_ref_type AS ENUM ('campaign', 'commitment', 'manual');

-- 1. Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL, -- Assumes basic auth for now
    role user_role NOT NULL DEFAULT 'agent',
    full_name VARCHAR(100),
    phone_number VARCHAR(20),
    trust_score INT DEFAULT 100 CHECK (trust_score BETWEEN 0 AND 100), -- Agent Trust Score
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Wallets Table
CREATE TABLE wallets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    balance DECIMAL(15, 2) DEFAULT 0.00 CHECK (balance >= 0),
    currency VARCHAR(3) DEFAULT 'USD',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_user_wallet UNIQUE (user_id, currency)
);

-- 3. Campaigns Table
CREATE TABLE campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    business_id UUID NOT NULL REFERENCES users(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    media_url TEXT NOT NULL,
    total_views INT NOT NULL CHECK (total_views > 0),
    remaining_views INT NOT NULL CHECK (remaining_views >= 0),
    price_per_view DECIMAL(10, 4) NOT NULL CHECK (price_per_view > 0), -- Micro-transactions possible
    status campaign_status DEFAULT 'active',
    auto_close BOOLEAN DEFAULT TRUE,
    start_date TIMESTAMPTZ DEFAULT NOW(),
    end_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT check_remaining_le_total CHECK (remaining_views <= total_views)
);

-- Index for finding active campaigns quickly
CREATE INDEX idx_campaigns_status_remaining ON campaigns(status, remaining_views) WHERE status = 'active' AND remaining_views > 0;

-- 4. View Commitments (The "Grab")
CREATE TABLE view_commitments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id),
    agent_id UUID NOT NULL REFERENCES users(id),
    committed_views INT NOT NULL CHECK (committed_views > 0),
    committed_at TIMESTAMPTZ DEFAULT NOW(),
    deadline_timestamp TIMESTAMPTZ NOT NULL,
    status commitment_status DEFAULT 'active',
    attempt_count INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for finding expired commitments
CREATE INDEX idx_commitments_active_deadline ON view_commitments(status, deadline_timestamp) WHERE status = 'active';
-- Index for agent history
CREATE INDEX idx_commitments_agent ON view_commitments(agent_id);

-- 5. Uploads (Proof Verification)
CREATE TABLE uploads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    commitment_id UUID NOT NULL REFERENCES view_commitments(id),
    agent_id UUID NOT NULL REFERENCES users(id),
    image_url TEXT NOT NULL,
    detected_views INT, -- Populated by OCR
    detected_timestamp TIMESTAMPTZ, -- Populated by OCR
    verification_status verification_status DEFAULT 'pending',
    rejection_reason TEXT,
    manual_override BOOLEAN DEFAULT FALSE,
    processed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Transactions Ledger
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wallet_id UUID NOT NULL REFERENCES wallets(id),
    amount DECIMAL(15, 2) NOT NULL, -- Can be negative for debits, positive for credits? Or use Type.
                                    -- Convention: Always positive magnitude, Type determines direction.
                                    -- OR: Signed values. Let's use Signed Values for simpler sum() but Type for clarity.
                                    -- Let's stick to: Amount is magnitude, verify logic in app.
    type transaction_type NOT NULL,
    reference_type transaction_ref_type NOT NULL,
    reference_id UUID, -- Can be campaign_id or commitment_id
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for wallet history
CREATE INDEX idx_transactions_wallet ON transactions(wallet_id, created_at DESC);


-- FUNCTIONS & TRIGGERS

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers
CREATE TRIGGER update_users_timestamp BEFORE UPDATE ON users FOR EACH ROW EXECUTE PROCEDURE update_timestamp();
CREATE TRIGGER update_wallets_timestamp BEFORE UPDATE ON wallets FOR EACH ROW EXECUTE PROCEDURE update_timestamp();
CREATE TRIGGER update_campaigns_timestamp BEFORE UPDATE ON campaigns FOR EACH ROW EXECUTE PROCEDURE update_timestamp();
CREATE TRIGGER update_commitments_timestamp BEFORE UPDATE ON view_commitments FOR EACH ROW EXECUTE PROCEDURE update_timestamp();

-- Transaction Locking Notes (to be implemented in Application Logic / SQL Queries):
-- When creating a commitment:
-- BEGIN;
-- SELECT remaining_views FROM campaigns WHERE id = '...' FOR UPDATE;
-- IF remaining_views >= requested_views THEN
--    UPDATE campaigns SET remaining_views = remaining_views - requested_views WHERE id = '...';
--    INSERT INTO view_commitments ...;
--    COMMIT;
-- ELSE
--    ROLLBACK; -- or return error
-- END IF;
