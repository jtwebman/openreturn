CREATE TABLE schema_migrations (
  version INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  applied_at TEXT NOT NULL
);

CREATE TABLE workspace_metadata (
  workspace_id TEXT PRIMARY KEY,
  schema_version INTEGER NOT NULL,
  app_version TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  encryption_version TEXT,
  default_tax_year INTEGER
);

CREATE TABLE people (
  person_id TEXT PRIMARY KEY,
  legal_name TEXT NOT NULL,
  preferred_name TEXT,
  date_of_birth TEXT,
  ssn_or_tin_last4 TEXT,
  email TEXT,
  phone TEXT,
  notes TEXT,
  data_json TEXT NOT NULL
);

CREATE TABLE relationships (
  relationship_id TEXT PRIMARY KEY,
  person_a_id TEXT NOT NULL,
  person_b_id TEXT NOT NULL,
  relationship_type TEXT NOT NULL,
  start_date TEXT,
  end_date TEXT,
  notes TEXT
);

CREATE TABLE businesses (
  business_id TEXT PRIMARY KEY,
  legal_name TEXT NOT NULL,
  doing_business_as TEXT,
  ein_last4 TEXT,
  business_type TEXT NOT NULL,
  notes TEXT,
  data_json TEXT NOT NULL
);

CREATE TABLE tax_returns (
  return_id TEXT PRIMARY KEY,
  tax_year INTEGER NOT NULL,
  filing_status TEXT NOT NULL,
  residency_status TEXT NOT NULL,
  support_status TEXT NOT NULL,
  data_json TEXT NOT NULL
);

CREATE TABLE documents (
  document_id TEXT PRIMARY KEY,
  return_id TEXT,
  document_type TEXT NOT NULL,
  source_entity_id TEXT,
  local_file_path TEXT NOT NULL,
  sha256 TEXT,
  page_count INTEGER,
  imported_at TEXT NOT NULL,
  parse_status TEXT NOT NULL
);

CREATE TABLE tax_facts (
  fact_id TEXT PRIMARY KEY,
  return_id TEXT NOT NULL,
  topic TEXT NOT NULL,
  category TEXT NOT NULL,
  value_type TEXT NOT NULL,
  value TEXT NOT NULL,
  status TEXT NOT NULL,
  source_strategy TEXT NOT NULL,
  confidence REAL NOT NULL,
  data_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE observations (
  observation_id TEXT PRIMARY KEY,
  fact_id TEXT NOT NULL,
  document_id TEXT,
  kind TEXT NOT NULL,
  raw_value TEXT NOT NULL,
  confidence REAL NOT NULL,
  data_json TEXT NOT NULL,
  captured_at TEXT NOT NULL
);

CREATE TABLE issues (
  issue_id TEXT PRIMARY KEY,
  return_id TEXT NOT NULL,
  severity TEXT NOT NULL,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  blocking INTEGER NOT NULL,
  data_json TEXT NOT NULL
);

CREATE TABLE artifacts (
  artifact_id TEXT PRIMARY KEY,
  return_id TEXT NOT NULL,
  artifact_type TEXT NOT NULL,
  local_file_path TEXT NOT NULL,
  generated_at TEXT NOT NULL,
  data_json TEXT NOT NULL
);

CREATE TABLE installed_packs (
  pack_id TEXT PRIMARY KEY,
  version TEXT NOT NULL,
  kind TEXT NOT NULL,
  trust_level TEXT NOT NULL,
  data_json TEXT NOT NULL
);
