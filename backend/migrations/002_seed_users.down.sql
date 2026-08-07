-- Migration 002: Suppression des utilisateurs par défaut
-- Down

DELETE FROM users WHERE email IN ('admin@entreprise.ml', 'staff@entreprise.ml');
