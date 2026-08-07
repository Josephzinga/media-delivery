-- Ajout de la colonne attempts pour le compteur de tentatives
ALTER TABLE verification_code ADD COLUMN IF NOT EXISTS attempts INT NOT NULL DEFAULT 0;

-- Index pour accélérer les recherches par user + type + non utilisé
CREATE INDEX IF NOT EXISTS idx_verification_code_user_type_unused 
ON verification_code(user_id, type, used) WHERE used = false;

CREATE INDEX IF NOT EXISTS idx_verification_code_user ON verification_code(user_id)
