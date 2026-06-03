CREATE DATABASE IF NOT EXISTS aegis_tms
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE aegis_tms;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT NOT NULL AUTO_INCREMENT,
  first_name VARCHAR(80) NOT NULL,
  last_name VARCHAR(80) NOT NULL,
  email VARCHAR(160) NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  mobile_number VARCHAR(20) NOT NULL,
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT uk_users_email UNIQUE (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS accounts (
  id BIGINT NOT NULL AUTO_INCREMENT,
  account_number VARCHAR(10) NOT NULL,
  account_type VARCHAR(20) NOT NULL,
  status VARCHAR(20) NOT NULL,
  balance DECIMAL(15,2) NOT NULL,
  transaction_pin_hash VARCHAR(100) NOT NULL,
  version BIGINT NOT NULL DEFAULT 0,
  user_id BIGINT NOT NULL,
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT uk_accounts_account_number UNIQUE (account_number),
  CONSTRAINT fk_accounts_user FOREIGN KEY (user_id) REFERENCES users (id),
  INDEX idx_accounts_user_id (user_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS transactions (
  id BIGINT NOT NULL AUTO_INCREMENT,
  transaction_reference VARCHAR(64) NOT NULL,
  type VARCHAR(20) NOT NULL,
  status VARCHAR(20) NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  sender_account_id BIGINT NULL,
  receiver_account_id BIGINT NULL,
  sender_name VARCHAR(180) NULL,
  receiver_name VARCHAR(180) NULL,
  failure_reason VARCHAR(500) NULL,
  description VARCHAR(500) NULL,
  created_at DATETIME(6) NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT uk_transactions_reference UNIQUE (transaction_reference),
  CONSTRAINT fk_transactions_sender FOREIGN KEY (sender_account_id) REFERENCES accounts (id),
  CONSTRAINT fk_transactions_receiver FOREIGN KEY (receiver_account_id) REFERENCES accounts (id),
  INDEX idx_transactions_sender (sender_account_id),
  INDEX idx_transactions_receiver (receiver_account_id),
  INDEX idx_transactions_created_at (created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT NOT NULL AUTO_INCREMENT,
  event_type VARCHAR(40) NOT NULL,
  message VARCHAR(700) NOT NULL,
  user_id BIGINT NULL,
  ip_address VARCHAR(64) NULL,
  created_at DATETIME(6) NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_audit_logs_user FOREIGN KEY (user_id) REFERENCES users (id),
  INDEX idx_audit_logs_user_id (user_id),
  INDEX idx_audit_logs_event_type (event_type),
  INDEX idx_audit_logs_created_at (created_at)
) ENGINE=InnoDB;
