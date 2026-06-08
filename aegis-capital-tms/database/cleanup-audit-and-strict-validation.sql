USE aegis_tms;

DROP TABLE IF EXISTS audit_logs;

ALTER TABLE users
  MODIFY mobile_number VARCHAR(10) NOT NULL;

ALTER TABLE accounts
  MODIFY account_number VARCHAR(10) NOT NULL;
