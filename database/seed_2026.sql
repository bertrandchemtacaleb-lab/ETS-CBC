-- =====================================================================
-- PROJET ETS CBC : DONNÉES INITIALES ET REPRISE HISTORIQUE (2026)
-- SCRIPT D'AMORÇAGE (SEED DATA)
-- =====================================================================

-- 1. Configuration officielle de l'entreprise
INSERT INTO company_settings (
    company_name, address, phone1, phone2, email1, email2,
    currency, payroll_envelope_rate, vat_rate, min_months_for_forecast
) VALUES (
    'ETS CBC',
    'Bélabo, en face coordination CAMRAIL',
    '+237 696075660',
    '+237 654046792',
    'bertrandchemtacaleb@gmail.com',
    'deskc59@gmail.com',
    'FCFA',
    0.2000,
    0.0000,
    6
) ON CONFLICT DO NOTHING;

-- 2. Exercices financiers (Vierge à 0 FCFA pour 2026 et 2027)
INSERT INTO fiscal_years (id, year, status, historical_revenue, historical_expense, register_start_date)
VALUES 
    ('11111111-1111-1111-1111-111111112026', 2026, 'open', 0.00, 0.00, '2026-01-01'),
    ('22222222-2222-2222-2222-222222222027', 2027, 'open', 0.00, 0.00, '2027-01-01')
ON CONFLICT (year) DO NOTHING;

-- 3. Catégories officielles
INSERT INTO categories (id, name, type, expense_group, is_in_turnover, display_order) VALUES
-- Recettes
('a0000001-0000-0000-0000-000000000001', 'Photocopies/impressions ', 'Recette', NULL, TRUE, 1),
('a0000001-0000-0000-0000-000000000002', 'Plastifications', 'Recette', NULL, TRUE, 2),
('a0000001-0000-0000-0000-000000000003', 'Saisies', 'Recette', NULL, TRUE, 3),
('a0000001-0000-0000-0000-000000000004', 'Ventes fournitures de bureau', 'Recette', NULL, TRUE, 4),
('a0000001-0000-0000-0000-000000000005', 'Formations', 'Recette', NULL, TRUE, 5),
('a0000001-0000-0000-0000-000000000006', 'Autres revenus', 'Recette', NULL, FALSE, 6),
-- Dépenses Variables
('b0000001-0000-0000-0000-000000000001', 'Entretiens machines', 'Dépense', 'Variable', FALSE, 7),
('b0000001-0000-0000-0000-000000000002', 'Achats formats', 'Dépense', 'Variable', FALSE, 8),
('b0000001-0000-0000-0000-000000000003', 'Achats carburants', 'Dépense', 'Variable', FALSE, 9),
('b0000001-0000-0000-0000-000000000004', 'Videnge generateur', 'Dépense', 'Variable', FALSE, 10),
('b0000001-0000-0000-0000-000000000005', 'Achats encres pour imprimantes', 'Dépense', 'Variable', FALSE, 11),
('b0000001-0000-0000-0000-000000000006', 'Impôts', 'Dépense', 'Variable', FALSE, 12),
('b0000001-0000-0000-0000-000000000007', 'Achats accessoirs pour bureau', 'Dépense', 'Variable', FALSE, 13),
('b0000001-0000-0000-0000-000000000008', 'Depenses imprevues', 'Dépense', 'Variable', FALSE, 14),
-- Dépenses Fixes
('c0000001-0000-0000-0000-000000000001', 'électricite', 'Dépense', 'Fixe', FALSE, 15),
('c0000001-0000-0000-0000-000000000002', 'Internet', 'Dépense', 'Fixe', FALSE, 16),
('c0000001-0000-0000-0000-000000000003', 'Salaire employés', 'Dépense', 'Fixe', FALSE, 17),
('c0000001-0000-0000-0000-000000000004', 'Charge sociale', 'Dépense', 'Fixe', FALSE, 18)
ON CONFLICT (name) DO NOTHING;

-- 4. Salariés actifs
INSERT INTO employees (id, full_name, position, status) VALUES
('SAL-001', 'Constant', 'Opérateur principal', 'Actif'),
('SAL-002', 'Béni', 'Opérateur bureautique', 'Actif'),
('SAL-003', 'Nancy', 'Secrétaire bureautique', 'Actif'),
('SAL-004', 'Caleb', 'Gérant / Opérateur', 'Actif')
ON CONFLICT (id) DO NOTHING;

-- 5. Enveloppes salariales de l'exercice 2026 (Vierge à 0 FCFA)
INSERT INTO payroll_envelopes (
    fiscal_year_id, month_number, month_name, eligible_balance, rate, theoretical_envelope,
    effective_envelope, historical_salary, remaining_amount, alert_status
) VALUES
('11111111-1111-1111-1111-111111112026', 1, 'Janvier', 0, 0.20, 0, 0, 0, 0, 'Aucune enveloppe (solde nul ou négatif)'),
('11111111-1111-1111-1111-111111112026', 2, 'Février', 0, 0.20, 0, 0, 0, 0, 'Aucune enveloppe (solde nul ou négatif)'),
('11111111-1111-1111-1111-111111112026', 3, 'Mars', 0, 0.20, 0, 0, 0, 0, 'Aucune enveloppe (solde nul ou négatif)'),
('11111111-1111-1111-1111-111111112026', 4, 'Avril', 0, 0.20, 0, 0, 0, 0, 'Aucune enveloppe (solde nul ou négatif)'),
('11111111-1111-1111-1111-111111112026', 5, 'Mai', 0, 0.20, 0, 0, 0, 0, 'Aucune enveloppe (solde nul ou négatif)'),
('11111111-1111-1111-1111-111111112026', 6, 'Juin', 0, 0.20, 0, 0, 0, 0, 'Aucune enveloppe (solde nul ou négatif)'),
('11111111-1111-1111-1111-111111112026', 7, 'Juillet', 0, 0.20, 0, 0, 0, 0, 'Aucune enveloppe (solde nul ou négatif)'),
('11111111-1111-1111-1111-111111112026', 8, 'Août', 0, 0.20, 0, 0, 0, 0, 'Aucune enveloppe (solde nul ou négatif)'),
('11111111-1111-1111-1111-111111112026', 9, 'Septembre', 0, 0.20, 0, 0, 0, 0, 'Aucune enveloppe (solde nul ou négatif)'),
('11111111-1111-1111-1111-111111112026', 10, 'Octobre', 0, 0.20, 0, 0, 0, 0, 'Aucune enveloppe (solde nul ou négatif)'),
('11111111-1111-1111-1111-111111112026', 11, 'Novembre', 0, 0.20, 0, 0, 0, 0, 'Aucune enveloppe (solde nul ou négatif)'),
('11111111-1111-1111-1111-111111112026', 12, 'Décembre', 0, 0.20, 0, 0, 0, 0, 'Aucune enveloppe (solde nul ou négatif)')
ON CONFLICT (fiscal_year_id, month_number) DO NOTHING;
