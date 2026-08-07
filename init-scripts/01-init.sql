-- ============================================================
-- Initialisation de la base de données
-- ============================================================

-- Création des tables (au cas où InitSchema n'aurait pas tourné)
-- Ces requêtes sont idempotentes (peuvent être relancées sans erreur)

-- Admin par défaut
-- Email: admin@entreprise.ml
-- Mot de passe: admin123
INSERT INTO users (id, email, password_hash, name, role, active)
VALUES (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'admin@entreprise.ml',
    '$2b$10$FNso34LevTX/gfiw9HoZVeQZYxb.UHQjcgEVERT/kkKgCzoTLGnBq',
    'Administrateur',
    'admin',
    true
)
ON CONFLICT (email) DO NOTHING;

-- Staff par défaut
-- Email: staff@entreprise.ml
-- Mot de passe: staff123
INSERT INTO users (id, email, password_hash, name, role, active)
VALUES (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
    'staff@entreprise.ml',
    '$2b$10$Vqu8GHICfUxlfJKdJ/zgSudxMV7i1Km6lt4o0TKHPOzrVz9Gv.IVC',
    'Personnel',
    'staff',
    true
)
ON CONFLICT (email) DO NOTHING;
