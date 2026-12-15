-- =====================================================================
-- PROJET ETS CBC : APPLICATION DE GESTION PROFESSIONNELLE
-- SCRIPT DDL POSTGRESQL / SUPABASE COMPLET
-- =====================================================================

-- Extensions requises
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ---------------------------------------------------------------------
-- 1. TABLE DES INFORMATIONS DE L'ENTREPRISE (SINGLETON CONFIG)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS company_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_name VARCHAR(100) NOT NULL DEFAULT 'ETS CBC',
    address TEXT NOT NULL DEFAULT 'Bélabo, en face coordination CAMRAIL',
    phone1 VARCHAR(30) NOT NULL DEFAULT '+237 696075660',
    phone2 VARCHAR(30) NOT NULL DEFAULT '+237 654046792',
    email1 VARCHAR(100) NOT NULL DEFAULT 'bertrandchemtacaleb@gmail.com',
    email2 VARCHAR(100) NOT NULL DEFAULT 'deskc59@gmail.com',
    rccm VARCHAR(50) DEFAULT NULL,
    niu VARCHAR(50) DEFAULT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'FCFA',
    payroll_envelope_rate NUMERIC(5, 4) NOT NULL DEFAULT 0.2000, -- 20%
    vat_rate NUMERIC(5, 4) NOT NULL DEFAULT 0.0000,              -- 0%
    min_months_for_forecast INT NOT NULL DEFAULT 6,
    alert_revenue_drop_threshold NUMERIC(5, 4) NOT NULL DEFAULT 0.3000, -- 30%
    alert_expense_hike_threshold NUMERIC(5, 4) NOT NULL DEFAULT 0.3000,  -- 30%
    alert_consecutive_negative_months INT NOT NULL DEFAULT 2,
    alert_debt_to_monthly_revenue_ratio NUMERIC(5, 2) NOT NULL DEFAULT 1.00,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------------
-- 2. TABLE DES EXERCICES FINANCIERS (2026, 2027...)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS fiscal_years (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    year INT NOT NULL UNIQUE,
    status VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed', 'archived')),
    opening_cash NUMERIC(15, 2) DEFAULT NULL,
    historical_revenue NUMERIC(15, 2) NOT NULL DEFAULT 0,
    historical_expense NUMERIC(15, 2) NOT NULL DEFAULT 0,
    register_start_date DATE NOT NULL DEFAULT '2026-11-01',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    closed_at TIMESTAMP WITH TIME ZONE DEFAULT NULL
);

-- ---------------------------------------------------------------------
-- 3. TABLE DES SALARIÉS
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS employees (
    id VARCHAR(20) PRIMARY KEY, -- ex: SAL-001
    full_name VARCHAR(100) NOT NULL,
    position VARCHAR(100) DEFAULT 'Opérateur',
    hire_date DATE DEFAULT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Actif' CHECK (status IN ('Actif', 'Inactif')),
    phone VARCHAR(30) DEFAULT NULL,
    email VARCHAR(100) DEFAULT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------------
-- 4. TABLE DES CATÉGORIES DE RECETTES ET DÉPENSES
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('Recette', 'Dépense')),
    expense_group VARCHAR(20) DEFAULT NULL CHECK (expense_group IN ('Variable', 'Fixe') OR expense_group IS NULL),
    is_in_turnover BOOLEAN NOT NULL DEFAULT TRUE,
    display_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------------
-- 5. TABLE DU REGISTRE JOURNALIER (TABLE SOURCE PRINCIPALE)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS operations (
    id VARCHAR(30) PRIMARY KEY, -- ex: OP-0001
    fiscal_year_id UUID NOT NULL REFERENCES fiscal_years(id) ON DELETE RESTRICT,
    date DATE NOT NULL,
    employee_id VARCHAR(20) REFERENCES employees(id) ON DELETE SET NULL,
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    nature VARCHAR(20) NOT NULL CHECK (nature IN ('Recette', 'Dépense')),
    designation TEXT NOT NULL,
    quantity NUMERIC(10, 2) DEFAULT NULL,
    unit_price NUMERIC(15, 2) DEFAULT NULL,
    income NUMERIC(15, 2) NOT NULL DEFAULT 0 CHECK (income >= 0),
    expense NUMERIC(15, 2) NOT NULL DEFAULT 0 CHECK (expense >= 0),
    balance NUMERIC(15, 2) GENERATED ALWAYS AS (income - expense) STORED,
    payment_method VARCHAR(50) NOT NULL CHECK (payment_method IN ('Espèces', 'Orange Money', 'Mobile money', 'Virement bancaire', 'Chèque')),
    proof_reference VARCHAR(100) DEFAULT NULL,
    observation TEXT DEFAULT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Validé' CHECK (status IN ('Brouillon', 'Validé', 'Annulé')),
    corrected_op_id VARCHAR(30) REFERENCES operations(id) ON DELETE SET NULL,
    control_status VARCHAR(50) NOT NULL DEFAULT 'OK',
    is_accounted BOOLEAN NOT NULL DEFAULT TRUE,
    created_by VARCHAR(50) DEFAULT 'admin',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_operations_fiscal_year ON operations(fiscal_year_id);
CREATE INDEX idx_operations_date ON operations(date);
CREATE INDEX idx_operations_category ON operations(category_id);
CREATE INDEX idx_operations_employee ON operations(employee_id);

-- ---------------------------------------------------------------------
-- 6. GESTION DE LA PAIE DU PERSONNEL
-- ---------------------------------------------------------------------
-- 6.1. Enveloppe mensuelle
CREATE TABLE IF NOT EXISTS payroll_envelopes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fiscal_year_id UUID NOT NULL REFERENCES fiscal_years(id) ON DELETE CASCADE,
    month_number INT NOT NULL CHECK (month_number BETWEEN 1 AND 12),
    month_name VARCHAR(20) NOT NULL,
    eligible_balance NUMERIC(15, 2) NOT NULL DEFAULT 0,
    rate NUMERIC(5, 4) NOT NULL DEFAULT 0.2000,
    theoretical_envelope NUMERIC(15, 2) NOT NULL DEFAULT 0,
    is_closed BOOLEAN NOT NULL DEFAULT FALSE,
    frozen_envelope NUMERIC(15, 2) DEFAULT NULL,
    effective_envelope NUMERIC(15, 2) NOT NULL DEFAULT 0,
    historical_salary NUMERIC(15, 2) NOT NULL DEFAULT 0,
    total_distributed NUMERIC(15, 2) NOT NULL DEFAULT 0,
    remaining_amount NUMERIC(15, 2) NOT NULL DEFAULT 0,
    alert_status VARCHAR(50) NOT NULL DEFAULT 'OK',
    UNIQUE (fiscal_year_id, month_number)
);

-- 6.2. Bulletins de paie mensuels par salarié
CREATE TABLE IF NOT EXISTS payroll_slips (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    envelope_id UUID NOT NULL REFERENCES payroll_envelopes(id) ON DELETE CASCADE,
    employee_id VARCHAR(20) NOT NULL REFERENCES employees(id) ON DELETE RESTRICT,
    days_worked NUMERIC(6, 2) NOT NULL DEFAULT 0 CHECK (days_worked >= 0),
    advances_deducted NUMERIC(15, 2) NOT NULL DEFAULT 0 CHECK (advances_deducted >= 0),
    other_deductions NUMERIC(15, 2) NOT NULL DEFAULT 0 CHECK (other_deductions >= 0),
    gross_salary NUMERIC(15, 2) NOT NULL DEFAULT 0,
    net_salary NUMERIC(15, 2) NOT NULL DEFAULT 0,
    amount_paid NUMERIC(15, 2) NOT NULL DEFAULT 0 CHECK (amount_paid >= 0),
    payment_date DATE DEFAULT NULL,
    receipt_reference VARCHAR(100) DEFAULT NULL,
    payment_status VARCHAR(30) NOT NULL DEFAULT 'À payer' CHECK (payment_status IN ('À payer', 'Partiellement payé', 'Payé', 'Rien à payer', 'Net négatif')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (envelope_id, employee_id)
);

-- ---------------------------------------------------------------------
-- 7. DETTES, CRÉANCES ET REMBOURSEMENTS
-- ---------------------------------------------------------------------
-- 7.1. Registre des dettes et créances
CREATE TABLE IF NOT EXISTS debts_loans (
    id VARCHAR(30) PRIMARY KEY, -- ex: DET-0001
    fiscal_year_id UUID NOT NULL REFERENCES fiscal_years(id) ON DELETE RESTRICT,
    date DATE DEFAULT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN (
        'Dette envers un fournisseur',
        'Dette envers une personne',
        'Prêt du propriétaire à l'entreprise',
        'Avance accordée à un salarié',
        'Somme due par un salarié',
        'Créance envers un tiers',
        'Non classé'
    )),
    third_party_name VARCHAR(100) DEFAULT NULL,
    employee_id VARCHAR(20) REFERENCES employees(id) ON DELETE SET NULL,
    initial_amount NUMERIC(15, 2) NOT NULL CHECK (initial_amount >= 0),
    repaid_amount NUMERIC(15, 2) NOT NULL DEFAULT 0 CHECK (repaid_amount >= 0),
    remaining_balance NUMERIC(15, 2) GENERATED ALWAYS AS (initial_amount - repaid_amount) STORED,
    due_date DATE DEFAULT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'En cours' CHECK (status IN ('En cours', 'Partiellement remboursé', 'Soldé', 'En retard', 'Erreur : sur-remboursement')),
    proof_reference VARCHAR(100) DEFAULT NULL,
    observations TEXT DEFAULT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7.2. Table des remboursements (avec lien paie)
CREATE TABLE IF NOT EXISTS debt_repayments (
    id VARCHAR(30) PRIMARY KEY, -- ex: RMB-0001
    debt_id VARCHAR(30) NOT NULL REFERENCES debts_loans(id) ON DELETE CASCADE,
    payroll_slip_id UUID REFERENCES payroll_slips(id) ON DELETE SET NULL,
    date DATE NOT NULL,
    direction VARCHAR(30) NOT NULL CHECK (direction IN ('CBC rembourse', 'CBC encaisse')),
    amount NUMERIC(15, 2) NOT NULL CHECK (amount > 0),
    payment_method VARCHAR(50) NOT NULL CHECK (payment_method IN ('Espèces', 'Orange Money', 'Mobile money', 'Virement bancaire', 'Chèque', 'Retenue sur salaire')),
    proof_reference VARCHAR(100) DEFAULT NULL,
    observations TEXT DEFAULT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------------
-- 8. FACTURATION ET PIÈCES COMMERCIALES
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS documents (
    id VARCHAR(30) PRIMARY KEY, -- ex: FAC-2026-0001
    fiscal_year_id UUID NOT NULL REFERENCES fiscal_years(id) ON DELETE RESTRICT,
    type VARCHAR(50) NOT NULL CHECK (type IN (
        'Facture client',
        'Facture fournisseur',
        'Reçu de paiement',
        'Reçu de remboursement',
        'Reçu d''avance',
        'Reconnaissance de dette',
        'Bulletin de paie',
        'Suivi des règlements'
    )),
    issue_date DATE NOT NULL,
    recipient_name VARCHAR(100) NOT NULL,
    related_reference VARCHAR(100) DEFAULT NULL,
    total_ht NUMERIC(15, 2) NOT NULL DEFAULT 0,
    vat_rate NUMERIC(5, 4) NOT NULL DEFAULT 0,
    vat_amount NUMERIC(15, 2) NOT NULL DEFAULT 0,
    total_ttc NUMERIC(15, 2) NOT NULL DEFAULT 0,
    amount_paid NUMERIC(15, 2) NOT NULL DEFAULT 0 CHECK (amount_paid >= 0),
    remaining_balance NUMERIC(15, 2) GENERATED ALWAYS AS (total_ttc - amount_paid) STORED,
    payment_method VARCHAR(50) DEFAULT NULL,
    validation_status VARCHAR(20) NOT NULL DEFAULT 'Brouillon' CHECK (validation_status IN ('Brouillon', 'Validé', 'Annulé')),
    status VARCHAR(30) NOT NULL DEFAULT 'En attente' CHECK (status IN ('En attente', 'Partiellement payé', 'Payé', 'Annulé')),
    due_date DATE DEFAULT NULL,
    observations TEXT DEFAULT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS document_lines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    document_id VARCHAR(30) NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    line_order INT NOT NULL,
    designation TEXT NOT NULL,
    quantity NUMERIC(10, 2) NOT NULL DEFAULT 1 CHECK (quantity > 0),
    unit_price NUMERIC(15, 2) NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
    total_price NUMERIC(15, 2) GENERATED ALWAYS AS (quantity * unit_price) STORED
);

-- ---------------------------------------------------------------------
-- 9. GESTION BUDGÉTAIRE ET PRÉVISIONS
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS budget_allocations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fiscal_year_id UUID NOT NULL REFERENCES fiscal_years(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    month_number INT NOT NULL CHECK (month_number BETWEEN 1 AND 12),
    budgeted_amount NUMERIC(15, 2) NOT NULL DEFAULT 0,
    notes TEXT DEFAULT NULL,
    UNIQUE (fiscal_year_id, category_id, month_number)
);

-- ---------------------------------------------------------------------
-- 10. JOURNAL D'AUDIT COMPLET (HISTORIQUE ET SÉCURITÉ)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id VARCHAR(50) NOT NULL DEFAULT 'admin',
    action VARCHAR(20) NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
    table_name VARCHAR(50) NOT NULL,
    record_id VARCHAR(100) NOT NULL,
    old_data JSONB DEFAULT NULL,
    new_data JSONB DEFAULT NULL,
    reason TEXT DEFAULT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------------
-- 11. VUES MÉTIER : BILAN FINANCIER & STATISTIQUES SYNCHRONISÉES
-- ---------------------------------------------------------------------

-- Vue des opérations réelles agrégées par mois et catégorie
CREATE OR REPLACE VIEW view_monthly_actuals AS
SELECT
    o.fiscal_year_id,
    EXTRACT(MONTH FROM o.date)::INT AS month_number,
    o.category_id,
    c.name AS category_name,
    c.type AS category_type,
    c.expense_group,
    c.is_in_turnover,
    SUM(o.income) AS total_income,
    SUM(o.expense) AS total_expense
FROM operations o
JOIN categories c ON o.category_id = c.id
WHERE o.status = 'Validé' AND o.is_accounted = TRUE
GROUP BY o.fiscal_year_id, EXTRACT(MONTH FROM o.date), o.category_id, c.name, c.type, c.expense_group, c.is_in_turnover;

-- ---------------------------------------------------------------------
-- 12. TRIGGER AUTOMATIQUE DE JOURNALISATION DES MODIFICATIONS
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_audit_log_trigger()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'INSERT') THEN
        INSERT INTO audit_logs (user_id, action, table_name, record_id, new_data)
        VALUES (COALESCE(current_setting('app.current_user', true), 'admin'), 'INSERT', TG_TABLE_NAME, NEW.id::TEXT, to_jsonb(NEW));
        RETURN NEW;
    ELSIF (TG_OP = 'UPDATE') THEN
        INSERT INTO audit_logs (user_id, action, table_name, record_id, old_data, new_data)
        VALUES (COALESCE(current_setting('app.current_user', true), 'admin'), 'UPDATE', TG_TABLE_NAME, NEW.id::TEXT, to_jsonb(OLD), to_jsonb(NEW));
        RETURN NEW;
    ELSIF (TG_OP = 'DELETE') THEN
        INSERT INTO audit_logs (user_id, action, table_name, record_id, old_data)
        VALUES (COALESCE(current_setting('app.current_user', true), 'admin'), 'DELETE', TG_TABLE_NAME, OLD.id::TEXT, to_jsonb(OLD));
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_audit_operations AFTER INSERT OR UPDATE OR DELETE ON operations FOR EACH ROW EXECUTE FUNCTION fn_audit_log_trigger();
CREATE TRIGGER trg_audit_debts AFTER INSERT OR UPDATE OR DELETE ON debts_loans FOR EACH ROW EXECUTE FUNCTION fn_audit_log_trigger();
CREATE TRIGGER trg_audit_documents AFTER INSERT OR UPDATE OR DELETE ON documents FOR EACH ROW EXECUTE FUNCTION fn_audit_log_trigger();

-- =====================================================================
-- 13. EXTENSIONS RH, PRÉSENCES, RÉPARTITION 20%, PAIEMENTS & MESSAGERIE
-- =====================================================================

-- 13.1. Extension des fiches salariés (responsabilités, entrée/sortie)
ALTER TABLE employees ADD COLUMN IF NOT EXISTS responsibilities TEXT DEFAULT NULL;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS skills TEXT DEFAULT NULL;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS entry_date DATE DEFAULT NULL;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS exit_date DATE DEFAULT NULL;

-- 13.2. Répartition multi-salariés par opération (1 à 4 participants, somme <= 100%)
CREATE TABLE IF NOT EXISTS operation_participants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    operation_id VARCHAR(30) NOT NULL REFERENCES operations(id) ON DELETE CASCADE,
    employee_id VARCHAR(20) NOT NULL REFERENCES employees(id) ON DELETE RESTRICT,
    share_pct NUMERIC(5, 2) NOT NULL CHECK (share_pct > 0 AND share_pct <= 100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (operation_id, employee_id)
);

CREATE OR REPLACE FUNCTION fn_check_operation_participants_sum()
RETURNS TRIGGER AS $$
DECLARE
    total_pct NUMERIC(6, 2);
BEGIN
    SELECT COALESCE(SUM(share_pct), 0) INTO total_pct
    FROM operation_participants
    WHERE operation_id = COALESCE(NEW.operation_id, OLD.operation_id);
    IF total_pct > 100.00 THEN
        RAISE EXCEPTION 'La somme des contributions sur une opération (%) ne peut jamais dépasser 100%%.', total_pct;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_check_op_participants
AFTER INSERT OR UPDATE ON operation_participants
FOR EACH ROW EXECUTE FUNCTION fn_check_operation_participants_sum();

-- 13.3. Suivi quotidien des présences, absences et retards (unicité stricte par salarié et par jour)
CREATE TABLE IF NOT EXISTS attendance_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fiscal_year_id UUID NOT NULL REFERENCES fiscal_years(id) ON DELETE CASCADE,
    employee_id VARCHAR(20) NOT NULL REFERENCES employees(id) ON DELETE RESTRICT,
    attendance_date DATE NOT NULL,
    status VARCHAR(30) NOT NULL CHECK (status IN ('Présent', 'Absent justifié', 'Absent non justifié', 'Retard')),
    delay_minutes INT NOT NULL DEFAULT 0 CHECK (delay_minutes >= 0),
    justification TEXT DEFAULT NULL,
    worked_units NUMERIC(3, 2) NOT NULL DEFAULT 1.00 CHECK (worked_units >= 0 AND worked_units <= 1.00),
    recorded_by VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (employee_id, attendance_date)
);

CREATE INDEX IF NOT EXISTS idx_attendance_emp_date ON attendance_records(employee_id, attendance_date);

-- 13.4. Configuration des coefficients de répartition des 20% (Somme = 100%)
CREATE TABLE IF NOT EXISTS payroll_config (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    envelope_rate NUMERIC(5, 4) NOT NULL DEFAULT 0.2000 CHECK (envelope_rate = 0.2000),
    envelope_basis VARCHAR(40) NOT NULL DEFAULT 'collected_eligible_revenue' CHECK (envelope_basis IN ('collected_eligible_revenue', 'net_operating_balance')),
    weight_days_worked INT NOT NULL DEFAULT 50 CHECK (weight_days_worked >= 0 AND weight_days_worked <= 100),
    weight_attendance_rate INT NOT NULL DEFAULT 10 CHECK (weight_attendance_rate >= 0 AND weight_attendance_rate <= 100),
    weight_revenue_contribution INT NOT NULL DEFAULT 20 CHECK (weight_revenue_contribution >= 0 AND weight_revenue_contribution <= 100),
    weight_operations_participation INT NOT NULL DEFAULT 10 CHECK (weight_operations_participation >= 0 AND weight_operations_participation <= 100),
    weight_responsibility_quality INT NOT NULL DEFAULT 10 CHECK (weight_responsibility_quality >= 0 AND weight_responsibility_quality <= 100),
    allow_employee_dm BOOLEAN NOT NULL DEFAULT TRUE,
    updated_by VARCHAR(50) NOT NULL DEFAULT 'admin',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_weights_sum_100 CHECK (
        weight_days_worked + weight_attendance_rate + weight_revenue_contribution +
        weight_operations_participation + weight_responsibility_quality = 100
    )
);

-- 13.5. Évaluations mensuelles validées par l'administrateur
CREATE TABLE IF NOT EXISTS employee_evaluations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fiscal_year_id UUID NOT NULL REFERENCES fiscal_years(id) ON DELETE CASCADE,
    month_number INT NOT NULL CHECK (month_number BETWEEN 1 AND 12),
    employee_id VARCHAR(20) NOT NULL REFERENCES employees(id) ON DELETE RESTRICT,
    responsibility_score NUMERIC(5, 2) NOT NULL DEFAULT 0 CHECK (responsibility_score >= 0 AND responsibility_score <= 100),
    quality_score NUMERIC(5, 2) NOT NULL DEFAULT 0 CHECK (quality_score >= 0 AND quality_score <= 100),
    productivity_notes TEXT DEFAULT NULL,
    validated_by VARCHAR(50) NOT NULL,
    validated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (fiscal_year_id, month_number, employee_id)
);

-- 13.6. Historique sécurisé des paiements salariaux (anti-double paiement & immuabilité après validation)
CREATE TABLE IF NOT EXISTS salary_payments (
    id VARCHAR(40) PRIMARY KEY,
    fiscal_year_id UUID NOT NULL REFERENCES fiscal_years(id) ON DELETE RESTRICT,
    month_number INT NOT NULL CHECK (month_number BETWEEN 1 AND 12),
    employee_id VARCHAR(20) NOT NULL REFERENCES employees(id) ON DELETE RESTRICT,
    calculated_amount NUMERIC(15, 2) NOT NULL CHECK (calculated_amount >= 0),
    amount_paid NUMERIC(15, 2) NOT NULL DEFAULT 0 CHECK (amount_paid >= 0),
    payment_date DATE DEFAULT NULL,
    payment_method VARCHAR(50) DEFAULT NULL CHECK (payment_method IN ('Espèces', 'Orange Money', 'Mobile money', 'Virement bancaire', 'Chèque') OR payment_method IS NULL),
    transaction_ref VARCHAR(100) DEFAULT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'Calculé' CHECK (status IN (
        'En attente de calcul', 'Calculé', 'En attente de validation',
        'Validé', 'Partiellement payé', 'Payé', 'Annulé'
    )),
    validated_by VARCHAR(50) DEFAULT NULL,
    validated_at TIMESTAMP WITH TIME ZONE DEFAULT NULL,
    audit_notes TEXT DEFAULT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE OR REPLACE FUNCTION fn_guard_salary_payment_integrity()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'DELETE') THEN
        IF OLD.status IN ('Validé', 'Partiellement payé', 'Payé') THEN
            RAISE EXCEPTION 'Un paiement validé ou payé (%) ne peut jamais être supprimé.', OLD.id;
        END IF;
        RETURN OLD;
    END IF;
    IF (TG_OP = 'UPDATE') THEN
        IF OLD.status = 'Payé' AND (NEW.amount_paid <> OLD.amount_paid OR NEW.employee_id <> OLD.employee_id) THEN
            RAISE EXCEPTION 'Un paiement déjà réglé (%) ne peut être modifié silencieusement.', OLD.id;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_guard_salary_payments
BEFORE UPDATE OR DELETE ON salary_payments
FOR EACH ROW EXECUTE FUNCTION fn_guard_salary_payment_integrity();

-- 13.7. Messagerie interne (conversations individuelles & discussion collective)
CREATE TABLE IF NOT EXISTS team_messages (
    id VARCHAR(40) PRIMARY KEY,
    channel_type VARCHAR(20) NOT NULL CHECK (channel_type IN ('direct', 'team', 'directive')),
    sender_username VARCHAR(50) NOT NULL,
    recipient_username VARCHAR(50) DEFAULT NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'Normale' CHECK (priority IN ('Normale', 'Haute', 'Urgente')),
    body TEXT NOT NULL,
    read_by JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 13.8. Journalisation d'audit automatique sur les nouvelles tables sensibles
CREATE TRIGGER trg_audit_attendance AFTER INSERT OR UPDATE OR DELETE ON attendance_records FOR EACH ROW EXECUTE FUNCTION fn_audit_log_trigger();
CREATE TRIGGER trg_audit_salary_payments AFTER INSERT OR UPDATE OR DELETE ON salary_payments FOR EACH ROW EXECUTE FUNCTION fn_audit_log_trigger();
CREATE TRIGGER trg_audit_payroll_config AFTER INSERT OR UPDATE OR DELETE ON payroll_config FOR EACH ROW EXECUTE FUNCTION fn_audit_log_trigger();

-- 13.8b. Blocages administratifs des rémunérations en cas d'anomalie ou de données incomplètes
CREATE TABLE IF NOT EXISTS blocked_salaries (
    id VARCHAR(40) PRIMARY KEY,
    fiscal_year_id UUID NOT NULL REFERENCES fiscal_years(id) ON DELETE CASCADE,
    month_number INT NOT NULL CHECK (month_number BETWEEN 1 AND 12),
    employee_id VARCHAR(20) NOT NULL REFERENCES employees(id) ON DELETE RESTRICT,
    reason TEXT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    blocked_by VARCHAR(50) NOT NULL,
    blocked_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    resolved_by VARCHAR(50) DEFAULT NULL,
    resolved_at TIMESTAMP WITH TIME ZONE DEFAULT NULL,
    UNIQUE (fiscal_year_id, month_number, employee_id, active)
);
CREATE TRIGGER trg_audit_blocked_salaries AFTER INSERT OR UPDATE OR DELETE ON blocked_salaries FOR EACH ROW EXECUTE FUNCTION fn_audit_log_trigger();

-- 13.9. Politiques RLS de référence (à activer lors du déploiement Supabase Auth)
ALTER TABLE payroll_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE salary_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY IF NOT EXISTS p_admin_all_payroll_config ON payroll_config
    FOR ALL USING (COALESCE(current_setting('app.current_role', true), '') = 'Super Administrateur');

CREATE POLICY IF NOT EXISTS p_read_own_salary_payments ON salary_payments
    FOR SELECT USING (
        COALESCE(current_setting('app.current_role', true), '') = 'Super Administrateur'
        OR employee_id = current_setting('app.current_employee_id', true)
    );

CREATE POLICY IF NOT EXISTS p_admin_write_salary_payments ON salary_payments
    FOR ALL USING (COALESCE(current_setting('app.current_role', true), '') = 'Super Administrateur');

CREATE POLICY IF NOT EXISTS p_team_messages_confidentiality ON team_messages
    FOR SELECT USING (
        channel_type IN ('team', 'directive')
        OR sender_username = current_setting('app.current_user', true)
        OR recipient_username = current_setting('app.current_user', true)
        OR COALESCE(current_setting('app.current_role', true), '') = 'Super Administrateur'
    );
