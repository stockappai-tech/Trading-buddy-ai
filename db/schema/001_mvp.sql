create extension if not exists pgcrypto;

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique,
  display_name text,
  timezone text not null default 'America/New_York',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists trades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  ticker text not null,
  side text check (side in ('long', 'short') or side is null),
  strategy text,
  setup_name text,
  planned_entry numeric(14, 4),
  actual_entry numeric(14, 4),
  stop_loss numeric(14, 4) check (stop_loss is null or stop_loss >= 0),
  take_profit numeric(14, 4) check (take_profit is null or take_profit >= 0),
  shares_planned numeric(18, 8),
  shares_filled numeric(18, 8),
  dollar_risk numeric(14, 2),
  account_size_if_stated numeric(14, 2),
  confidence_level text,
  reason_for_trade text,
  market_condition text,
  status text not null default 'planned' check (
    status in ('planned', 'open', 'closed', 'canceled')
  ),
  opened_at timestamptz,
  closed_at timestamptz,
  exit_price numeric(14, 4),
  exit_reason text,
  realized_pnl numeric(14, 2),
  outcome text check (outcome in ('win', 'loss', 'breakeven') or outcome is null),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists trade_events (
  id uuid primary key default gen_random_uuid(),
  trade_id uuid not null references trades(id) on delete cascade,
  event_type text not null check (
    event_type in (
      'create_trade',
      'update_trade',
      'partial_exit',
      'close_trade',
      'status_change',
      'system_note'
    )
  ),
  event_label text,
  event_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists trade_notes (
  id uuid primary key default gen_random_uuid(),
  trade_id uuid not null references trades(id) on delete cascade,
  note_type text not null check (
    note_type in (
      'pre_trade_note',
      'live_trade_note',
      'post_trade_note',
      'market_note',
      'discipline_note',
      'setup_note'
    )
  ),
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists emotion_logs (
  id uuid primary key default gen_random_uuid(),
  trade_id uuid not null references trades(id) on delete cascade,
  emotion_stage text not null check (emotion_stage in ('pre', 'during', 'post')),
  emotion_label text not null,
  emotion_intensity text,
  source_text text,
  created_at timestamptz not null default now()
);

create table if not exists daily_summaries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  summary_date date not null,
  total_trades integer,
  total_winners integer,
  total_losers integer,
  total_breakeven integer,
  gross_profit numeric(14, 2),
  gross_loss numeric(14, 2),
  net_pnl numeric(14, 2),
  win_rate numeric(6, 3),
  average_winner numeric(14, 2),
  average_loser numeric(14, 2),
  best_trade_id uuid references trades(id) on delete set null,
  worst_trade_id uuid references trades(id) on delete set null,
  strongest_strategy text,
  weakest_strategy text,
  discipline_score numeric(5, 2),
  emotional_pattern_summary text,
  key_mistake text,
  key_strength text,
  ai_summary_text text,
  created_at timestamptz not null default now(),
  unique (user_id, summary_date)
);

create index if not exists idx_trades_user_status on trades(user_id, status);
create index if not exists idx_trades_user_ticker on trades(user_id, ticker);
create index if not exists idx_trades_opened_at on trades(opened_at desc);
create index if not exists idx_trade_events_trade_id on trade_events(trade_id, created_at desc);
create index if not exists idx_trade_notes_trade_id on trade_notes(trade_id, created_at desc);
create index if not exists idx_emotion_logs_trade_id on emotion_logs(trade_id, created_at desc);
create index if not exists idx_daily_summaries_user_date on daily_summaries(user_id, summary_date desc);
