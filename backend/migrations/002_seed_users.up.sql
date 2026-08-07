-- Migration 002: Utilisateurs par défaut
-- Up

INSERT INTO users (id, email, password, full_name, role, active)
VALUES (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'admin@entreprise.ml',
    '$2b$10$qd/KrbDWY1xDteNhIzdw9.C4q6HKRslEANrbS2icXtm3ZRRO.na4K',
    'Administrateur',
    'admin',
    true
)
ON CONFLICT (email) DO NOTHING;

INSERT INTO users (id, email, password, full_name, role, active)
VALUES (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
    'staff@entreprise.ml',
    '$2b$10$4BzRIhFSPoBgt2Oig3F9C.YIUC9lDsTpwISzU7mkbPZAdrLb7ZdKe',
    'Personnel',
    'staff',
    true
)
ON CONFLICT (email) DO NOTHING;
