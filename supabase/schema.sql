-- AuraHealth PostgreSQL Schema (Supabase)
-- Run this SQL in your Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- Patient Requests Table
create table if not exists patient_requests (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  email       text,
  phone       text,
  issue       text not null,
  urgency     text not null check (urgency in ('low', 'medium', 'high', 'critical')) default 'medium',
  ai_summary  text,
  status      text not null check (status in ('pending', 'matched', 'active', 'resolved', 'closed')) default 'pending',
  created_at  timestamptz not null default now()
);

-- Volunteers Table
create table if not exists volunteers (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  email        text not null unique,
  location     text not null,
  skills       text[] not null default '{}',
  availability text[] not null default '{}',
  created_at   timestamptz not null default now()
);

-- Activity Logs Table (Audit trail / event sourcing)
create table if not exists activity_logs (
  id         uuid primary key default gen_random_uuid(),
  action     text not null,
  metadata   jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- Indexes for common queries
create index if not exists idx_patient_requests_status   on patient_requests (status);
create index if not exists idx_patient_requests_urgency  on patient_requests (urgency);
create index if not exists idx_patient_requests_created  on patient_requests (created_at desc);
create index if not exists idx_activity_logs_created     on activity_logs (created_at desc);

-- Row Level Security (enable for production)
-- alter table patient_requests enable row level security;
-- alter table volunteers enable row level security;
-- alter table activity_logs enable row level security;

-- Seed mock data for dashboard (optional)
insert into patient_requests (name, email, issue, urgency, ai_summary, status) values
  ('Sarah M.',  'sarah@example.com',  'Chest pain, labored breathing',           'critical', 'Critical cardiac symptom. Immediate medical attention required.', 'active'),
  ('James L.',  'james@example.com',  'High fever persistent since 3 days',      'high',     'High fever requiring urgent evaluation for possible infection.', 'matched'),
  ('Ananya R.', 'ananya@example.com', 'Fracture follow-up, pain management',     'medium',   'Post-fracture pain management consultation needed.',              'active'),
  ('David K.',  'david@example.com',  'Prescription renewal, routine check',     'low',      'Routine prescription renewal. Low urgency.',                     'resolved'),
  ('Maria S.',  'maria@example.com',  'Mental health support, anxiety episodes', 'medium',   'Anxiety management support. Therapy referral recommended.',      'resolved');

insert into volunteers (name, email, location, skills, availability) values
  ('Dr. Sarah Jenkins', 'sarah.jenkins@med.org', 'New York, EST',    ARRAY['General Medicine', 'Nursing'], ARRAY['Weekdays AM', 'On-Call Emergency']),
  ('Michael Chang',     'mchang@clinic.io',      'Los Angeles, PST', ARRAY['Nursing', 'Therapy'],          ARRAY['Weekdays PM', 'Weekends']),
  ('Dr. Priya Nair',   'priya@health.in',        'Mumbai, IST',      ARRAY['Psychology', 'Therapy'],       ARRAY['Weekdays AM', 'Weekdays PM']);

insert into activity_logs (action, metadata) values
  ('patient_request_submitted', '{"patient": "Sarah M.", "urgency": "critical"}'::jsonb),
  ('ai_triage_complete',        '{"caseId": "C-8821", "urgency": "critical"}'::jsonb),
  ('volunteer_matched',         '{"volunteer": "Dr. Sarah Jenkins", "caseId": "C-8821"}'::jsonb),
  ('volunteer_registered',      '{"volunteer": "Michael Chang"}'::jsonb),
  ('patient_request_submitted', '{"patient": "James L.", "urgency": "high"}'::jsonb);
