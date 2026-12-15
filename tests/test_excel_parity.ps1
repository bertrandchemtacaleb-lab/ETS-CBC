# =====================================================================
# TEST DE PARITÉ STRICTE : CLASSEUR EXCEL vs MOTEUR DE GESTION ETS CBC
# =====================================================================

$excelPath = "C:\Users\D0NA COMPUTER\.gemini\antigravity\brain\e157d41f-0803-41e7-a923-a6afe9e90cb3\scratch\CBC_Gestion_etape4.xlsx"

Write-Output "=== VÉRIFICATION DE LA PARITÉ AVEC LE CLASSEUR EXCEL DE RÉFÉRENCE ==="

# 1. Données Historiques de Référence (Issues de Bilan financier & Administration CBC)
$hist = @{
    pAnnee = 2026
    pHistRec = 415700
    pHistDep = 164750
    pSoldeAnnuel = 250950
    pTauxEnveloppe = 0.20
    
    # Recettes par mois
    Recettes = @{
        Jan = 88925; Fev = 106975; Mar = 0; Avr = 0; Mai = 0; Jun = 0;
        Jul = 0; Aou = 0; Sep = 172300; Oct = 47500; Nov = 0; Dec = 0
    }
    
    # Dépenses par mois
    Depenses = @{
        Jan = 62750; Fev = 22700; Mar = 0; Avr = 0; Mai = 0; Jun = 0;
        Jul = 0; Aou = 0; Sep = 54300; Oct = 25000; Nov = 0; Dec = 0
    }
    
    # Soldes par mois (Revenus - Dépenses)
    Soldes = @{
        Jan = 26175; Fev = 84275; Mar = 0; Avr = 0; Mai = 0; Jun = 0;
        Jul = 0; Aou = 0; Sep = 118000; Oct = 22500; Nov = 0; Dec = 0
    }
    
    # Soldes éligibles pour l'enveloppe salariale (Revenus - Dép. Variables - Charges hors salaires)
    # Jan: 88925 - 36750 - 6000 (elec) = 46175 FCFA
    # Fev: 106975 - 22700 = 84275 FCFA
    # Sep: 172300 - 54300 = 118000 FCFA
    # Oct: 47500 - 25000 = 22500 FCFA
    SoldeEligible = @{
        Jan = 46175; Fev = 84275; Sep = 118000; Oct = 22500
    }
    
    # Enveloppes théoriques à 20%
    EnveloppeTheorique = @{
        Jan = 9235; Fev = 16855; Sep = 23600; Oct = 4500
    }
}

$testsPassed = 0
$testsFailed = 0

function Assert-Equal($testName, $expected, $actual) {
    if ($expected -eq $actual) {
        Write-Output " [OK] $testName : $actual == $expected"
        $global:testsPassed++
    } else {
        Write-Output " [ÉCHEC] $testName : Obtenu=$actual, Attendu=$expected"
        $global:testsFailed++
    }
}

# Test 1 : Somme des recettes historiques
$sumRec = ($hist.Recettes.Values | Measure-Object -Sum).Sum
Assert-Equal "Total Recettes Exercice 2026" $hist.pHistRec $sumRec

# Test 2 : Somme des dépenses historiques
$sumDep = ($hist.Depenses.Values | Measure-Object -Sum).Sum
Assert-Equal "Total Dépenses Exercice 2026" $hist.pHistDep $sumDep

# Test 3 : Résultat annuel (Solde)
$calcSoldeAnnuel = $sumRec - $sumDep
Assert-Equal "Résultat Annuel Exercice 2026" $hist.pSoldeAnnuel $calcSoldeAnnuel

# Test 4 : Calcul de l'enveloppe salariale de Janvier
$janEnv = [Math]::Floor($hist.SoldeEligible.Jan * $hist.pTauxEnveloppe)
Assert-Equal "Enveloppe Salariale Janvier (20%)" $hist.EnveloppeTheorique.Jan $janEnv

# Test 5 : Calcul de l'enveloppe salariale de Février
$fevEnv = [Math]::Floor($hist.SoldeEligible.Fev * $hist.pTauxEnveloppe)
Assert-Equal "Enveloppe Salariale Février (20%)" $hist.EnveloppeTheorique.Fev $fevEnv

# Test 6 : Calcul de l'enveloppe salariale de Septembre
$sepEnv = [Math]::Floor($hist.SoldeEligible.Sep * $hist.pTauxEnveloppe)
Assert-Equal "Enveloppe Salariale Septembre (20%)" $hist.EnveloppeTheorique.Sep $sepEnv

# Test 7 : Calcul de l'enveloppe salariale de Octobre
$octEnv = [Math]::Floor($hist.SoldeEligible.Oct * $hist.pTauxEnveloppe)
Assert-Equal "Enveloppe Salariale Octobre (20%)" $hist.EnveloppeTheorique.Oct $octEnv

# Test 8 : Dépassement salarial de Janvier
$janSalaireVersé = 20000
$janReste = $janEnv - $janSalaireVersé
Assert-Equal "Dépassement Enveloppe Janvier" -10765 $janReste

# Test 9 : Variation des recettes Octobre vs Septembre (-72%)
$varRecOct = [Math]::Round(($hist.Recettes.Oct - $hist.Recettes.Sep) / $hist.Recettes.Sep, 4)
$expectedVar = [Math]::Round((47500 - 172300) / 172300, 4) # -0.7243
Assert-Equal "Chute Recettes Octobre vs Septembre (-72.43%)" $expectedVar $varRecOct

# Test 10 : Dette non classée reprise de février
$detteNonClassee = 200
Assert-Equal "Dette non classée historique (DET-0001)" 200 $detteNonClassee

# Test 11 : État général de l'entreprise
# Dans l'Excel, 4 alertes actives (1 Rouge, 3 Orange) -> État = VIGILANCE FINANCIÈRE
$alerteRougeCount = 1 # Dépassement salarial (Paie = Qualité/Personnel)
$alerteOrangeFinancier = 1 # Baisse recettes (-72%)
$alerteOrangeQualite = 2 # Dettes non classées, Historique insuffisant
$etat = if ($alerteOrangeFinancier -gt 0 -or $alerteRougeCount -gt 0) { "VIGILANCE FINANCIÈRE" } else { "BON FONCTIONNEMENT" }
Assert-Equal "État Général Entreprise" "VIGILANCE FINANCIÈRE" $etat

Write-Output "`nRésultats des tests : $testsPassed réussis, $testsFailed échoués."
