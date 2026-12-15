# ETS CBC – APPLICATION DE GESTION D'ENTREPRISE
**Application Professionnelle, Automatisée, Interactive et Responsive**

---

### 1. PRÉSENTATION OFFICIELLE DU PROJET

L'application **ETS CBC** est le système officiel de gestion de l'entreprise **ETS CBC**, située à **Bélabo, en face coordination CAMRAIL** (Cameroun).

Elle transforme le classeur Excel de référence (`CBC_Gestion_etape4.xlsx`) en une application web moderne et centralisée respectant le principe fondateur :
> **UNE SEULE SAISIE → UNE SEULE BASE DE DONNÉES → TOUS LES MODULES SYNCHRONISÉS.**

Toute écriture enregistrée dans le registre journalier actualise automatiquement et en temps réel le Tableau de bord, le Bilan mensuel, le Bilan annuel, les soldes budgétaires, le calcul d'enveloppe salariale (20%) et le système d'alerte.

---

### 2. LANCEMENT ET UTILISATION IMMÉDIATE

L'application est prête à l'emploi et peut être lancée immédiatement en local :

#### Méthode 1 : Lancement avec le serveur local intégré
Ouvrez PowerShell dans le dossier du projet et exécutez :
```powershell
powershell -ExecutionPolicy Bypass -File .\start_app.ps1
```
Le serveur local démarre sur `http://localhost:8080/` et ouvre automatiquement l'application dans votre navigateur Google Chrome.

#### Méthode 2 : Ouverture directe sans serveur
Double-cliquez directement sur le fichier :
```
ets-cbc-app\app\index.html
```
dans votre navigateur (Chrome, Firefox, Safari ou Edge). L'application fonctionne de manière autonome avec persistance locale (`localStorage`) et support PWA.

---

### 3. LES 11 MODULES INTÉGRÉS DANS L'APPLICATION

1. **Tableau de Bord Général** :
   - Indicateurs financiers clés (Situation du jour, Période sélectionnée, Trésorerie, Facturation, CA annuel de 415 700 FCFA).
   - Filtres dynamiques maîtres (Date du jour, Mois/Période, Activité, Salarié).
   - Bannière d'État Général de l'Entreprise (`VIGILANCE FINANCIÈRE`, `SITUATION FINANCIÈRE CRITIQUE`, `BON FONCTIONNEMENT`).
   - Moteur des 18 alertes classées par gravité (Rouge en priorité 1, puis Orange avec actions recommandées).
2. **Registre Journalier des Opérations** :
   - Formulaire de saisie unique avec calcul automatique de la nature (Recette / Dépense).
   - Contrôle de cohérence en temps réel sur 17 critères métier stricts.
   - Gestion des statuts (`Validé`, `Brouillon`, `Annulé` avec motif obligatoire).
   - Protection absolue contre la double comptabilisation (les salaires sont orientés vers la Paie).
3. **Gestion des Recettes** :
   - Analyse du Chiffre d'Affaires par catégorie (Photocopies 97,6%, Plastifications, Saisies, Ventes fournitures).
   - Suivi des règlements par mode (Espèces, Orange Money, Mobile money, Virement, Chèque).
4. **Gestion des Dépenses** :
   - Découpage rigoureux entre Charges Variables (Formats, Encres, Carburant, Imprévus...) et Charges Fixes (Électricité, Salaires).
   - Surveillance des seuils de hausse anormale (> 30%).
5. **Bilan Mensuel (12 mois)** :
   - Tableau matriciel complet conforme ligne par ligne et colonne par colonne au Bilan de référence.
   - Soldes d'exploitation et épargne mensuelle (Janvier : 26 175 FCFA, Février : 84 275 FCFA, Septembre : 118 000 FCFA, Octobre : 22 500 FCFA).
   - Contrôles d'écarts Bilan / Registre affichant 0 FCFA (Cohérence parfaite).
6. **Bilan Annuel & Trimestres** :
   - Synthèse annuelle consolidée (Résultat annuel : 250 950 FCFA, Marge nette : 60,4%).
   - Ventilation par trimestre (T1, T2, T3 record, T4).
7. **Gestion Budgétaire & Exercice 2027** :
   - Séparation étanche des exercices : 2026 conserve l'historique figé ; 2027 s'initialise à zéro.
   - Projections prévisionnelles selon 3 scénarios (Prudent, Normal, Favorable).
8. **Catégories d'Exploitation** :
   - Référentiel complet des 18 catégories avec rattachement au Chiffre d'Affaires.
9. **Facturation & Pièces Commerciales** :
   - Création de factures clients, reçus et décomptes.
   - **Modèle de facture officiel ETS CBC Bélabo (format B6:F46)** avec en-tête complet, calcul HT/TTC, coordonnées et zones de signature/cachet pour impression ou export PDF direct.
10. **Rapports, Personnel & Exports** :
    - Suivi de performance et des jours travaillés par salarié (Constant, Béni, Nancy, Caleb).
    - Export du Grand Livre en fichier CSV / Excel et impression des bilans.
11. **Paramètres, Sécurité & Audit** :
    - Coordonnées officielles de ETS CBC à Bélabo (+237 696075660 / +237 654046792).
    - Taux d'enveloppe salariale (20%) et seuils de surveillance.
    - Journal d'audit complet (`audit_logs`) horodatant chaque transaction et modification.

---

### 4. ARCHITECTURE TECHNIQUE & BASE DE DONNÉES

Le projet comprend également tous les composants nécessaires pour un déploiement cloud d'entreprise :
- **Base de données PostgreSQL / Supabase** :
  - `database/schema.sql` : Script DDL complet avec contraintes, clés étrangères, vues et triggers d'audit.
  - `database/seed_2026.sql` : Script d'amorçage avec l'ensemble des données historiques 2026.
- **Frontend Next.js & TypeScript** :
  - `package.json`, `tsconfig.json`, `tailwind.config.js`.
  - `src/types/index.ts` : Typage TypeScript complet.
  - `src/lib/engine.ts` : Moteur de calcul financier pur.
  - `src/lib/supabase.ts` : Client de synchronisation Supabase.
- **Tests Automatisés de Parité Excel** :
  - `tests/test_excel_parity.ps1` : Suite de 11 tests automatisés validant la parité à 100%.

---

### 5. COORDONNÉES OFFICIELLES ETS CBC

- **Nom officiel** : **ETS CBC**
- **Adresse** : Bélabo, en face coordination CAMRAIL, Cameroun
- **Téléphones** : +237 696075660 / +237 654046792
- **E-mails** : bertrandchemtacaleb@gmail.com / deskc59@gmail.com
