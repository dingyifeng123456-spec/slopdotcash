-- GitHub can withdraw a published advisory; record that state instead of
-- dropping the exact read or leaving the case showing its previous state.
CREATE TABLE security_advisory_states_holding AS
  SELECT repository, ghsa, state, changed_at FROM security_advisory_states;
DROP TABLE security_advisory_states;
CREATE TABLE security_advisory_states (
  repository TEXT NOT NULL,
  ghsa TEXT NOT NULL,
  state TEXT NOT NULL CHECK (state IN ('triage', 'draft', 'published', 'closed', 'withdrawn')),
  changed_at TEXT NOT NULL,
  PRIMARY KEY (repository, ghsa)
);
INSERT INTO security_advisory_states (repository, ghsa, state, changed_at)
  SELECT repository, ghsa, state, changed_at FROM security_advisory_states_holding;
DROP TABLE security_advisory_states_holding;
