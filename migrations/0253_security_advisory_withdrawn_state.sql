-- GitHub can withdraw a published advisory; record that state instead of
-- dropping the exact read or leaving the case showing its previous state.
CREATE TABLE security_advisory_states_holding AS
  SELECT case_id, advisory_id, state, observed_at FROM security_advisory_states;
DROP TABLE security_advisory_states;
CREATE TABLE security_advisory_states (
  case_id TEXT NOT NULL REFERENCES security_cases(id),
  advisory_id TEXT NOT NULL,
  state TEXT NOT NULL CHECK (state IN ('triage', 'draft', 'published', 'closed', 'withdrawn')),
  observed_at TEXT NOT NULL,
  PRIMARY KEY (case_id, advisory_id)
);
INSERT INTO security_advisory_states (case_id, advisory_id, state, observed_at)
  SELECT case_id, advisory_id, state, observed_at FROM security_advisory_states_holding;
DROP TABLE security_advisory_states_holding;
CREATE INDEX security_advisory_states_advisory_idx
  ON security_advisory_states(advisory_id);
