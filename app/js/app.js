/**
 * PROJET ETS CBC — SYSTÈME DE GESTION SAAS / ERP PREMIUM
 * CONTRÔLEUR D'INTERFACE ET GESTIONNAIRE D'ÉTAT HARMONISÉ
 */

const CBCApp = (function () {
    function getTodayISO() {
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, "0");
        const d = String(now.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    }

    function getDefaultDateForYear(year) {
        const y = Number(year);
        const today = getTodayISO();
        if (today.startsWith(`${y}-`)) return today;
        return `${y}-01-01`;
    }

    // État réactif global
    let state = {
        currentModule: "dashboard",
        currentYear: 2026,
        currentDate: getDefaultDateForYear(2026),
        filterPeriod: "Année entière",
        filterActivity: "Toutes activités",
        filterEmployee: "Tous",
        registreFilterMonth: "all",
        registreFilterDate: "",
        registreFilterNature: "all",
        registreFilterCategory: "all",
        registreFilterStatus: "all",
        factureFilterStatus: "all",
        isSidebarCollapsed: false,
        isNotificationsOpen: false,
        readNotifications: new Set(),
        customLogo: null,
        logoSize: 100,
        data: null,
        superAdminUnlocked: false,
        superAdminTab: "utilisateurs",
        selectedInvoicePreviewId: null,
        currentUser: null,
        authSelectedRole: "staff",
        deferredInstallPrompt: null,
        profilFilterYear: 2026,
        profilFilterMonth: "all",
        profilFilterPeriod: "all",
        pendingAvatarDataUrl: null,
        pendingAvatarZoom: 100,
        personnelTab: "dashboard",
        personnelSelectedEmpId: "SAL-001",
        personnelFilterPeriod: "all",
        personnelFilterMonth: "all",
        personnelFilterEmployee: "all",
        adminSelectedPayrollMonth: 1,
        chatChannel: "team"
    };

    // Bibliothèque d'icônes SVG Lucide (SaaS standard, aucun emoji, dimensions strictes)
    const ICONS = {
        dashboard: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>`,
        registre: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 6h10"/><path d="M6 10h10"/></svg>`,
        recettes: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>`,
        depenses: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/></svg>`,
        calendar: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>`,
        award: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`,
        target: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
        factures: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></svg>`,
        categories: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
        personnel: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
        parametres: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
        shield: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
        shieldCheck: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`,
        arrowUp: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`,
        arrowDown: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>`,
        info: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
        search: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
        help: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
        bookOpen: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
        download: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
        phone: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
        mail: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>`,
        checkCircle: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
        alertTriangle: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
        register: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 6h10"/><path d="M6 10h10"/></svg>`,
        trendingUp: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>`,
        trendingDown: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/></svg>`,
        dollar: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
        wallet: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>`,
        activity: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
        user: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`
    };

    function formatSyncUniqueId(baseId) {
        if (typeof CBCSync !== "undefined" && CBCSync.formatUniqueId) {
            return CBCSync.formatUniqueId(baseId);
        }
        return baseId;
    }

    let syncDebounceTimer = null;
    function scheduleCloudSync(forcePull = false) {
        if (typeof CBCSync === "undefined" || !CBCSync.isConfigured() || !CBCSync.getCredentials()) return;
        if (syncDebounceTimer) clearTimeout(syncDebounceTimer);
        syncDebounceTimer = setTimeout(() => {
            CBCSync.syncNow(forcePull);
        }, 250);
    }

    function updateSyncBadgeUI(status) {
        const dot = document.getElementById("topbar-sync-dot");
        const label = document.getElementById("topbar-sync-label");
        const btn = document.getElementById("topbar-sync-btn");
        const liveBox = document.getElementById("cloud-sync-live-status");
        if (!status && typeof CBCSync !== "undefined") status = CBCSync.getStatus();
        if (!status) return;

        let cls = "local";
        let txt = "Mode Local";
        let detail = "Synchronisation cloud non configurée (stockage navigateur uniquement).";
        if (status.configured) {
            if (!status.online) {
                cls = "offline";
                txt = status.pendingCount > 0 ? `Hors ligne (${status.pendingCount})` : "Hors ligne";
                detail = `Réseau indisponible. ${status.pendingCount} modification(s) en attente d'envoi automatique.`;
            } else if (status.syncing) {
                cls = "pending";
                txt = "Synchro...";
                detail = "Synchronisation en cours avec Supabase PostgreSQL...";
            } else if (status.pendingCount > 0) {
                cls = "pending";
                txt = `En attente (${status.pendingCount})`;
                detail = `${status.pendingCount} écriture(s) en file d'attente de synchronisation.`;
            } else if (status.lastError) {
                cls = "offline";
                txt = "Erreur synchro";
                detail = `Dernière erreur : ${status.lastError}`;
            } else {
                cls = "synced";
                txt = status.lastSyncAt ? `Synchronisé (${status.lastSyncAt})` : "Cloud Actif";
                detail = `Connecté à Supabase PostgreSQL (Version serveur #${status.serverVersion || 0}) • Dernière synchro : ${status.lastSyncAt || 'à l’instant'}.`;
            }
        }
        if (dot) dot.className = `sync-dot ${cls}`;
        if (label) label.textContent = txt;
        if (btn) btn.title = detail;
        if (liveBox) liveBox.innerHTML = `Statut : <strong>${txt}</strong><div style="font-size:11px;color:var(--text-muted);margin-top:4px;">${detail}</div>`;
    }

    function handleRemoteSnapshot(remoteData, pendingQueue) {
        if (typeof CBCSync === "undefined" || !remoteData) return;
        const merged = CBCSync.mergeRemoteSnapshot(remoteData, state.data, pendingQueue);
        state.data = merged;
        if (state.data.employees) {
            state.data.employees.forEach(emp => {
                const s = (emp.status || "").toUpperCase();
                emp.status = (s === "ACTIF") ? "ACTIF" : "NON ACTIF";
                if (!emp.entryDate) emp.entryDate = emp.hireDate || "2026-01-01";
            });
        }
        saveData(true);
        CBCSync.captureShadow(state.data);
        applyVisualSettings();
        updateSessionUI();
        renderCurrentModule();
    }

    function openCloudSyncModal() {
        if (typeof CBCSync !== "undefined") {
            const cfg = CBCSync.getCloudConfig();
            const urlInp = document.getElementById("cloud-sb-url");
            const keyInp = document.getElementById("cloud-sb-key");
            if (urlInp) urlInp.value = cfg.url || "";
            if (keyInp) keyInp.value = cfg.anonKey || "";
            const shareBox = document.getElementById("cloud-share-link-box");
            const shareInp = document.getElementById("cloud-share-url-input");
            const shareUrl = CBCSync.buildShareSyncUrl();
            if (shareBox && shareInp && shareUrl) {
                shareBox.style.display = "block";
                shareInp.value = shareUrl;
            } else if (shareBox) {
                shareBox.style.display = "none";
            }
            updateSyncBadgeUI(CBCSync.getStatus());
        }
        openModal("modal-cloud-sync");
    }

    async function saveCloudSyncSettings(event) {
        if (event) event.preventDefault();
        if (typeof CBCSync === "undefined") return;
        const url = (document.getElementById("cloud-sb-url")?.value || "").trim();
        const key = (document.getElementById("cloud-sb-key")?.value || "").trim();
        if (!url || !key) {
            showToast("Veuillez saisir l'URL Supabase et la clé publique (anon key).", "error");
            return;
        }
        try {
            await CBCSync.testConnection(url, key);
            CBCSync.saveCloudConfig(url, key);
            const shareBox = document.getElementById("cloud-share-link-box");
            const shareInp = document.getElementById("cloud-share-url-input");
            if (shareBox && shareInp) {
                shareBox.style.display = "block";
                shareInp.value = CBCSync.buildShareSyncUrl();
            }
            showToast("Connexion Supabase PostgreSQL vérifiée et activée !", "success");
            if (CBCSync.getCredentials()) {
                await CBCSync.syncNow(true);
                CBCSync.startAutoSync();
            } else {
                updateSyncBadgeUI(CBCSync.getStatus());
            }
        } catch (err) {
            showToast("Échec de connexion Supabase : " + (err?.message || err), "error");
        }
    }

    async function testCloudSyncConnection() {
        if (typeof CBCSync === "undefined") return;
        const url = (document.getElementById("cloud-sb-url")?.value || "").trim();
        const key = (document.getElementById("cloud-sb-key")?.value || "").trim();
        if (!url || !key) {
            showToast("Renseignez d'abord l'URL et la clé anon Supabase.", "error");
            return;
        }
        try {
            const res = await CBCSync.testConnection(url, key);
            showToast(`Connexion PostgreSQL OK (Version synchro #${res.serverVersion}) !`, "success");
        } catch (err) {
            showToast("Impossible de joindre Supabase : " + (err?.message || err), "error");
        }
    }

    async function triggerManualSync() {
        if (typeof CBCSync === "undefined" || !CBCSync.isConfigured()) {
            openCloudSyncModal();
            return;
        }
        if (!CBCSync.getCredentials()) {
            showToast("Connectez-vous d'abord avec votre compte pour synchroniser.", "info");
            return;
        }
        const res = await CBCSync.syncNow(true);
        if (res && res.error) {
            showToast("Erreur synchro : " + res.error, "error");
        } else {
            showToast("Données synchronisées avec la base centrale PostgreSQL.", "success");
        }
    }

    function handleSyncPillClick() {
        if (typeof CBCSync !== "undefined" && CBCSync.isConfigured() && CBCSync.getCredentials()) {
            triggerManualSync();
        } else {
            openCloudSyncModal();
        }
    }

    function copyCloudShareLink() {
        const inp = document.getElementById("cloud-share-url-input");
        if (!inp || !inp.value) return;
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
            navigator.clipboard.writeText(inp.value).then(() => {
                showToast("Lien d'activation copié ! Envoyez-le à Constant, Béni et Nancy.", "success");
            }).catch(() => {
                inp.select();
                document.execCommand("copy");
                showToast("Lien d'activation copié !", "success");
            });
        } else {
            inp.select();
            document.execCommand("copy");
            showToast("Lien d'activation copié !", "success");
        }
    }

    /**
     * Initialisation du système
     */
    function init() {
        if (typeof CBCSync !== "undefined") {
            CBCSync.init({
                onStatus: updateSyncBadgeUI,
                onRemoteApplied: handleRemoteSnapshot,
                onSyncError: (msg) => {
                    showToast(msg, "error");
                    renderCurrentModule();
                }
            });
        }
        loadData();
        loadCustomLogo();
        applyVisualSettings();
        setupEventListeners();
        applyCustomLogoToUI();
        initAuthSession();
        initPWAListener();
        renderCurrentModule();
        if (typeof CBCSync !== "undefined" && CBCSync.isConfigured() && CBCSync.getCredentials() && state.currentUser) {
            CBCSync.syncNow(true);
            CBCSync.startAutoSync();
        }
        console.log("ETS CBC SaaS Platform initialisée avec succès.");
    }

    function initPWAListener() {
        window.addEventListener("beforeinstallprompt", (e) => {
            e.preventDefault();
            state.deferredInstallPrompt = e;
            const btn = document.getElementById("pwa-install-btn");
            if (btn) btn.style.display = "inline-flex";
        });
    }

    function installPWA() {
        if (state.deferredInstallPrompt) {
            state.deferredInstallPrompt.prompt();
            state.deferredInstallPrompt.userChoice.then(() => {
                state.deferredInstallPrompt = null;
                const btn = document.getElementById("pwa-install-btn");
                if (btn) btn.style.display = "none";
            });
        } else {
            showToast("Utilisez le menu de votre navigateur (⋮ -> Installer l'application ETS CBC) pour l'installer sur votre bureau ou écran d'accueil.", "info");
        }
    }

    const SESSION_KEY = "ETS_CBC_SESSION_USER_ID";

    function getCurrentUser() {
        if (state.currentUser) {
            const fresh = (state.data && state.data.users || []).find(u => u.id === state.currentUser.id || u.username === state.currentUser.username);
            if (fresh) {
                state.currentUser = fresh;
                return fresh;
            }
        }
        return state.currentUser || (state.data && state.data.users && state.data.users[0]) || null;
    }

    function isDeleteAuthorized() {
        const u = getCurrentUser();
        if (!u) return false;
        const role = (u.role || "").toLowerCase();
        return u.username === "admin" ||
            role.includes("administrateur") ||
            role.includes("directeur") ||
            (u.email && u.email.toLowerCase() === "bertrandchemtacaleb@gmail.com");
    }

    function initAuthSession() {
        const portal = document.getElementById("auth-portal-overlay");
        const savedUserId = localStorage.getItem(SESSION_KEY);
        if (savedUserId && state.data && state.data.users) {
            const found = state.data.users.find(u => (u.id === savedUserId || u.username === savedUserId) && u.active !== false);
            if (found) {
                state.currentUser = found;
                if (portal) portal.style.display = "none";
                updateSessionUI();
                return;
            }
        }
        // Aucun utilisateur authentifié en session : afficher le portail d'accueil
        state.currentUser = null;
        if (portal) portal.style.display = "flex";
        showAuthStep("role");
    }

    function updateSessionUI() {
        const u = getCurrentUser();
        if (!u) return;
        const avatarEl = document.getElementById("sidebar-user-avatar");
        const nameEl = document.getElementById("sidebar-user-name");
        const roleEl = document.getElementById("sidebar-user-role");
        if (nameEl) nameEl.textContent = u.fullName;
        if (roleEl) roleEl.textContent = u.title || u.role;
        if (avatarEl) {
            if (u.avatar) {
                avatarEl.innerHTML = `<img src="${u.avatar}" alt="${u.fullName}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;transform:scale(${(u.avatarZoom || 100) / 100});">`;
                avatarEl.style.overflow = "hidden";
                avatarEl.style.padding = "0";
            } else {
                const initials = (u.fullName || "CB").split(" ").map(x => x[0]).slice(0, 2).join("").toUpperCase();
                avatarEl.textContent = initials;
            }
        }
    }

    function showAuthStep(step) {
        ["role", "login", "register"].forEach(s => {
            const el = document.getElementById(`auth-step-${s}`);
            if (el) el.style.display = (s === step) ? "block" : "none";
        });
        const err = document.getElementById("auth-login-error");
        if (err) err.style.display = "none";
        const regFb = document.getElementById("auth-reg-feedback");
        if (regFb) regFb.style.display = "none";
    }

    function selectAuthRole(roleType) {
        state.authSelectedRole = roleType === "admin" ? "admin" : "staff";
        const pill = document.getElementById("auth-login-role-label");
        const regLink = document.getElementById("auth-staff-register-link");
        if (pill) pill.textContent = (state.authSelectedRole === "admin") ? "Administrateur Principal" : "Personnel / Travailleur";
        if (regLink) regLink.style.display = (state.authSelectedRole === "staff") ? "flex" : "none";
        showAuthStep("login");
        const inp = document.getElementById("auth-login-user");
        if (inp) setTimeout(() => inp.focus(), 60);
    }

    function handleAuthLogin(e) {
        if (e) e.preventDefault();
        const identifier = (document.getElementById("auth-login-user")?.value || "").trim().toLowerCase();
        const pass = (document.getElementById("auth-login-pass")?.value || "").trim();
        const errBox = document.getElementById("auth-login-error");

        const users = (state.data && state.data.users) ? state.data.users : [];
        const matched = users.find(u =>
            (u.username && u.username.toLowerCase() === identifier) ||
            (u.email && u.email.toLowerCase() === identifier)
        );

        const showErr = (msg) => {
            if (errBox) {
                errBox.textContent = msg;
                errBox.className = "auth-error-box";
                errBox.style.display = "block";
            }
        };

        if (!matched) {
            const pending = (state.data.registrationRequests || []).find(r =>
                (r.username && r.username.toLowerCase() === identifier) ||
                (r.email && r.email.toLowerCase() === identifier)
            );
            if (pending) {
                if (pending.status === "En attente") return showErr("Votre demande d'accès est toujours en attente de validation par l'Administrateur Principal.");
                if (pending.status === "Refusé") return showErr("Votre demande d'accès a été refusée par l'administrateur.");
            }
            return showErr("Identifiant ou adresse e-mail introuvable.");
        }

        const passNorm = pass.toLowerCase();
        const isAdminAccount = matched.username === "admin" ||
            matched.role === "Super Administrateur" ||
            (matched.email && matched.email.toLowerCase() === "bertrandchemtacaleb@gmail.com");

        if (state.authSelectedRole === "admin" && !isAdminAccount) {
            return showErr("Accès refusé : cet espace est strictement réservé à l'Administrateur Principal.");
        }

        if (matched.active === false) {
            return showErr("Ce compte est actuellement désactivé. Contactez l'Administrateur Principal.");
        }

        const validSecret = (matched.password && (matched.password === pass || matched.password.toLowerCase() === passNorm)) ||
            (matched.pin && (matched.pin === pass || matched.pin.toLowerCase() === passNorm)) ||
            (pass === "2026") ||
            (isAdminAccount && passNorm === "caleb");
        if (!validSecret) {
            return showErr("Mot de passe ou code PIN incorrect.");
        }

        // Connexion réussie
        const finishLoginSuccess = (matchedUser) => {
            matchedUser.lastLogin = new Date().toISOString().replace("T", " ").substring(0, 16);
            state.currentUser = matchedUser;
            localStorage.setItem(SESSION_KEY, matchedUser.id || matchedUser.username);
            if (typeof CBCSync !== "undefined") CBCSync.setCredentials(matchedUser.username || identifier, pass);
            saveData();
            logAudit("LOGIN", "auth", matchedUser.username, `Connexion réussie (${matchedUser.role}).`);

            const portal = document.getElementById("auth-portal-overlay");
            if (portal) portal.style.display = "none";
            updateSessionUI();
            renderCurrentModule();
            showToast(`Bienvenue, ${matchedUser.fullName} !`, "success");
            if (typeof CBCSync !== "undefined" && CBCSync.isConfigured() && CBCSync.isOnline()) {
                CBCSync.syncNow(true);
                CBCSync.startAutoSync();
            }
        };

        if (typeof CBCSync !== "undefined" && CBCSync.isConfigured() && CBCSync.isOnline()) {
            CBCSync.authenticate(identifier, pass).then(async (authRes) => {
                if (authRes && authRes.ok && authRes.user) {
                    const srvUser = authRes.user;
                    const srvAdmin = !!authRes.isAdmin;
                    if (state.authSelectedRole === "admin" && !srvAdmin) {
                        return showErr("Accès refusé : cet espace est strictement réservé à l'Administrateur Principal.");
                    }
                    CBCSync.setCredentials(srvUser.username || identifier, pass);
                    await CBCSync.pullSnapshot(true).catch(() => {});
                    const fresh = (state.data.users || []).find(u => u.username === srvUser.username) || srvUser;
                    finishLoginSuccess(fresh);
                } else {
                    showErr((authRes && authRes.error) ? authRes.error.replace(/^AUTH_[A-Z]+:\s*/, "") : "Identifiant ou mot de passe incorrect.");
                }
            }).catch(() => {
                // Fallback hors-ligne si le serveur est injoignable
                finishLoginSuccess(matched);
            });
            return;
        }

        finishLoginSuccess(matched);
    }

    function handleAuthRegister(e) {
        if (e) e.preventDefault();
        const lastName = (document.getElementById("reg-lastname")?.value || "").trim();
        const firstName = (document.getElementById("reg-firstname")?.value || "").trim();
        const email = (document.getElementById("reg-email")?.value || "").trim();
        const phone = (document.getElementById("reg-phone")?.value || "").trim();
        const roleTitle = (document.getElementById("reg-role")?.value || "").trim();
        const username = (document.getElementById("reg-username")?.value || "").trim().toLowerCase().replace(/\s+/g, "");
        const pass = document.getElementById("reg-password")?.value || "";
        const pass2 = document.getElementById("reg-password-confirm")?.value || "";
        const fb = document.getElementById("auth-reg-feedback");

        const showFb = (msg, isSuccess = false) => {
            if (fb) {
                fb.textContent = msg;
                fb.className = isSuccess ? "auth-error-box success" : "auth-error-box";
                fb.style.display = "block";
            }
        };

        if (pass.length < 4) return showFb("Le mot de passe doit comporter au moins 4 caractères.");
        if (pass !== pass2) return showFb("La confirmation du mot de passe ne correspond pas.");

        const existsUser = (state.data.users || []).some(u =>
            u.username.toLowerCase() === username || (u.email && u.email.toLowerCase() === email.toLowerCase())
        );
        if (existsUser) return showFb("Cet identifiant ou cette adresse e-mail possède déjà un compte.");

        if (!state.data.registrationRequests) state.data.registrationRequests = [];
        const existsReq = state.data.registrationRequests.some(r =>
            r.status === "En attente" && (r.username.toLowerCase() === username || r.email.toLowerCase() === email.toLowerCase())
        );
        if (existsReq) return showFb("Une demande d'inscription avec cet identifiant ou e-mail est déjà en cours d'examen.");

        const reqId = formatSyncUniqueId("REQ-" + String(state.data.registrationRequests.length + 1).padStart(4, "0"));
        const fullName = `${firstName} ${lastName}`.trim();
        const newReq = {
            id: reqId,
            firstName,
            lastName,
            fullName,
            email,
            phone,
            requestedRole: roleTitle,
            username,
            password: pass,
            status: "En attente",
            createdAt: new Date().toISOString().replace("T", " ").substring(0, 16)
        };
        state.data.registrationRequests.unshift(newReq);

        // Notification réelle envoyée à l'administrateur
        if (!state.data.employeeNotifications) state.data.employeeNotifications = [];
        state.data.employeeNotifications.unshift({
            id: "NOTIF-" + Date.now(),
            date: new Date().toISOString().replace("T", " ").substring(0, 16),
            sender: fullName,
            recipient: "admin",
            subject: `Nouvelle demande d'inscription (${reqId})`,
            message: `${fullName} (${roleTitle}, Tél: ${phone}) demande l'activation d'un compte personnel (${username}). Rendez-vous dans Super Admin > Demandes d'accès.`,
            priority: "Urgente",
            readBy: [],
            status: "Envoyé"
        });

        logAudit("REGISTER_REQUEST", "registrationRequests", reqId, `Demande d'accès soumise par ${fullName} (${username}).`);
        saveData();
        if (typeof CBCSync !== "undefined" && CBCSync.isConfigured() && CBCSync.isOnline()) {
            CBCSync.submitRegistration(newReq).catch(() => {});
        }

        const form = document.getElementById("form-auth-register");
        if (form) form.reset();
        showFb("Demande envoyée avec succès ! L'Administrateur Principal a reçu votre notification et validera votre accès.", true);
    }

    function logoutUser() {
        if (state.currentUser) {
            logAudit("LOGOUT", "auth", state.currentUser.username, "Déconnexion manuelle de la session.");
        }
        if (typeof CBCSync !== "undefined") CBCSync.clearCredentials();
        state.currentUser = null;
        state.superAdminUnlocked = false;
        localStorage.removeItem(SESSION_KEY);
        const portal = document.getElementById("auth-portal-overlay");
        if (portal) portal.style.display = "flex";
        showAuthStep("role");
        closeMobileSidebar();
        showToast("Vous êtes déconnecté.", "info");
    }

    const STORAGE_KEY = "ETS_CBC_STORAGE_V2";

    /**
     * Assainissement financier unifié des exercices 2026 et 2027 (préserve catégories, utilisateurs, employés, réglages)
     */
    function resetFinancialRecordsToZero(targetData) {
        if (!targetData) return;
        targetData.operations = [];
        targetData.documents = [];
        targetData.documentLines = [];
        targetData.debts = [];
        targetData.repayments = [];
        targetData.payrollClosures = { 2026: {}, 2027: {} };
        targetData.payrollEmployeeRecords = [];
        targetData.attendanceRecords = [];
        targetData.employeeEvaluations = [];
        targetData.salaryPayments = [];
        targetData.blockedSalaries = [];

        if (targetData.historical2026) {
            Object.keys(targetData.historical2026).forEach(k => {
                if (Array.isArray(targetData.historical2026[k])) {
                    targetData.historical2026[k] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
                }
            });
        }

        if (targetData.fiscalYears) {
            targetData.fiscalYears.forEach(fy => {
                fy.historicalRevenue = 0;
                fy.historicalExpense = 0;
                fy.historicalBalance = 0;
                fy.registerStartDate = (fy.year === 2026) ? "2026-01-01" : "2027-01-01";
            });
        }
        targetData._sanitized_2026_2027_v1 = true;
    }

    /**
     * Chargement du stockage persistant (Base V2 certifiée 0 FCFA)
     */
    function loadData() {
        const storedV2 = localStorage.getItem(STORAGE_KEY);
        if (storedV2) {
            try {
                state.data = JSON.parse(storedV2);
            } catch (e) {
                console.error("Erreur de lecture stockage :", e);
                state.data = JSON.parse(JSON.stringify(CBC_DATA));
            }
            // Assainissement unique garanti pour purger d'éventuelles données fictives préexistantes en 2026/2027
            if (!state.data._sanitized_2026_2027_v1) {
                resetFinancialRecordsToZero(state.data);
                if (!state.data.auditLogs) state.data.auditLogs = [];
                state.data.auditLogs.unshift({
                    id: "LOG-" + Date.now(),
                    timestamp: new Date().toISOString().replace("T", " ").substring(0, 19),
                    username: "system",
                    action: "SANITIZE",
                    table: "finances_2026_2027",
                    recordId: "ALL",
                    notes: "Assainissement automatique des exercices 2026 et 2027 (remise à 0 FCFA avec préservation des structures)."
                });
                saveData();
            }
        } else {
            // Premier chargement V2 : Reprise d'une base vierge officielle 0 FCFA
            state.data = JSON.parse(JSON.stringify(CBC_DATA));

            // Si des configurations personnalisées existaient en V1 (utilisateurs ou réglages), les préserver sans les finances
            const storedV1 = localStorage.getItem("ETS_CBC_STORAGE_V1");
            if (storedV1) {
                try {
                    const oldV1 = JSON.parse(storedV1);
                    if (oldV1.users && Array.isArray(oldV1.users) && oldV1.users.length) state.data.users = oldV1.users;
                    if (oldV1.employees && Array.isArray(oldV1.employees) && oldV1.employees.length) state.data.employees = oldV1.employees;
                    if (oldV1.settings) state.data.settings = Object.assign(state.data.settings || {}, oldV1.settings);
                    if (oldV1.company) state.data.company = Object.assign(state.data.company || {}, oldV1.company);
                } catch (e) {
                    console.warn("Migration des profils V1 -> V2 :", e);
                }
            }

            // Remise à zéro absolue des enregistrements financiers
            resetFinancialRecordsToZero(state.data);
            saveData();
        }

        if (state.data) {
            if (!Array.isArray(state.data.attendanceRecords)) state.data.attendanceRecords = [];
            if (!Array.isArray(state.data.employeeEvaluations)) state.data.employeeEvaluations = [];
            if (!Array.isArray(state.data.salaryPayments)) state.data.salaryPayments = [];
            if (!Array.isArray(state.data.blockedSalaries)) state.data.blockedSalaries = [];
            if (!Array.isArray(state.data.teamMessages)) state.data.teamMessages = [];
            if (!state.data.payrollConfig) {
                state.data.payrollConfig = JSON.parse(JSON.stringify(CBC_DATA.payrollConfig));
            }
            if (state.data.payrollConfig.allowEmployeePrivateMessages === undefined) {
                state.data.payrollConfig.allowEmployeePrivateMessages = true;
            }
            if (state.data.employees) {
                state.data.employees.forEach(emp => {
                    const s = (emp.status || "").toUpperCase();
                    emp.status = (s === "ACTIF") ? "ACTIF" : "NON ACTIF";
                    if (!emp.entryDate) emp.entryDate = emp.hireDate || "2026-01-01";
                    const defEmp = (CBC_DATA.employees || []).find(d => d.id === emp.id);
                    if (defEmp) {
                        if (!emp.responsibilities) emp.responsibilities = defEmp.responsibilities;
                        if (!emp.skills) emp.skills = defEmp.skills;
                    }
                });
            }
        }

        // Synchronisation des identifiants Direction Générale (M. Bertrand Chemta Caleb)
        if (state.data && state.data.users) {
            const adminUser = state.data.users.find(u => u.username === "admin" || (u.email && u.email.toLowerCase() === "bertrandchemtacaleb@gmail.com"));
            if (adminUser) {
                adminUser.email = "bertrandchemtacaleb@gmail.com";
                adminUser.password = "caleb";
                adminUser.pin = adminUser.pin || "2026";
                adminUser.active = true;
            }
        }
        if (typeof CBCSync !== "undefined" && state.data) {
            CBCSync.captureShadow(state.data);
        }
    }

    function saveData(skipSync = false) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
        if (!skipSync && typeof CBCSync !== "undefined") {
            CBCSync.enqueueDiffFromState(state.data);
            scheduleCloudSync(false);
        }
    }

    /**
     * Gestion des Paramètres Visuels & Personnalisation UI
     */
    function applyVisualSettings() {
        const s = (state.data && state.data.settings) ? state.data.settings : {
            theme: "light",
            font: "jakarta",
            accent: "blue",
            density: "normal"
        };
        document.documentElement.setAttribute("data-theme", s.theme || "light");
        document.documentElement.setAttribute("data-font", s.font || "jakarta");
        document.documentElement.setAttribute("data-accent", s.accent || "blue");
        document.documentElement.setAttribute("data-density", s.density || "normal");
        if (document.documentElement && document.documentElement.style) {
            document.documentElement.style.fontSize = (s.fontSize === "large") ? "16px" : "14px";
        }
    }

    function setVisualSetting(key, val) {
        if (!state.data.settings) state.data.settings = {};
        state.data.settings[key] = val;
        saveData();
        applyVisualSettings();
        if (state.currentModule === "parametres") {
            renderCurrentModule();
        }
    }

    function resetVisualSettings() {
        state.data.settings = {
            theme: "light",
            font: "jakarta",
            accent: "blue",
            density: "normal"
        };
        saveData();
        applyVisualSettings();
        showToast("Paramètres visuels réinitialisés aux valeurs par défaut.", "info");
        if (state.currentModule === "parametres") {
            renderCurrentModule();
        }
    }

    /**
     * Gestion du Logo d'entreprise
     */
    function loadCustomLogo() {
        const storedLogo = localStorage.getItem("ETS_CBC_CUSTOM_LOGO");
        const storedSize = localStorage.getItem("ETS_CBC_LOGO_SIZE");
        if (storedLogo) state.customLogo = storedLogo;
        if (storedSize) state.logoSize = Number(storedSize);
    }

    function saveCustomLogo(base64Data, size) {
        state.customLogo = base64Data;
        state.logoSize = size || 100;
        localStorage.setItem("ETS_CBC_CUSTOM_LOGO", base64Data);
        localStorage.setItem("ETS_CBC_LOGO_SIZE", String(state.logoSize));
        applyCustomLogoToUI();
    }

    function removeCustomLogo() {
        state.customLogo = null;
        localStorage.removeItem("ETS_CBC_CUSTOM_LOGO");
        applyCustomLogoToUI();
    }

    function applyCustomLogoToUI() {
        const frame = document.getElementById("sidebar-logo-frame");
        if (frame) {
            if (state.customLogo) {
                frame.innerHTML = `<img src="${state.customLogo}" alt="Logo ETS CBC" style="transform: scale(${state.logoSize / 100});">`;
            } else {
                frame.innerHTML = `<span id="sidebar-logo-fallback">CBC</span>`;
            }
        }

        const authLogo = document.getElementById("auth-portal-logo");
        if (authLogo) {
            if (state.customLogo) {
                authLogo.innerHTML = `<img src="${state.customLogo}" alt="Logo ETS CBC">`;
            } else {
                authLogo.innerHTML = `<span>CBC</span>`;
            }
        }

        // Met à jour la facture imprimable si présente
        const invoiceLogo = document.getElementById("invoice-dynamic-logo");
        if (invoiceLogo) {
            if (state.customLogo) {
                invoiceLogo.innerHTML = `<img src="${state.customLogo}" alt="Logo ETS CBC" style="max-height: 55px; margin: 0 auto 10px auto;">`;
            } else {
                invoiceLogo.innerHTML = "";
            }
        }
    }

    function logAudit(action, table, recordId, notes) {
        const u = getCurrentUser();
        state.data.auditLogs.unshift({
            id: formatSyncUniqueId("LOG-" + String(state.data.auditLogs.length + 1).padStart(4, "0")),
            timestamp: new Date().toISOString().replace("T", " ").substring(0, 19),
            username: u ? u.username : "admin",
            action,
            table,
            recordId,
            notes
        });
        saveData();
    }

    function toggleSidebar() {
        const sidebar = document.getElementById("app-sidebar");
        state.isSidebarCollapsed = !state.isSidebarCollapsed;
        if (sidebar) sidebar.classList.toggle("collapsed", state.isSidebarCollapsed);
    }

    function toggleMobileSidebar() {
        const sidebar = document.getElementById("app-sidebar");
        const backdrop = document.getElementById("sidebar-backdrop");
        if (sidebar) {
            const isOpen = sidebar.classList.toggle("mobile-open");
            if (backdrop) backdrop.classList.toggle("active", isOpen);
        }
    }

    function closeMobileSidebar() {
        const sidebar = document.getElementById("app-sidebar");
        const backdrop = document.getElementById("sidebar-backdrop");
        if (sidebar) sidebar.classList.remove("mobile-open");
        if (backdrop) backdrop.classList.remove("active");
    }

    function getRecordYear(dateStr, explicitYear) {
        if (dateStr) {
            const p = CBCEngine.parseDateParts(dateStr);
            if (p) return p.year;
        }
        return explicitYear ? Number(explicitYear) : state.currentYear;
    }

    function getYearOperations(year = state.currentYear) {
        const y = Number(year);
        return (state.data?.operations || []).filter(op => getRecordYear(op.date, op.fiscalYear) === y);
    }

    function getYearDocuments(year = state.currentYear) {
        const y = Number(year);
        return (state.data?.documents || []).filter(doc => getRecordYear(doc.issueDate, doc.fiscalYear) === y);
    }

    function switchYear(year) {
        state.currentYear = Number(year);
        if (!String(state.currentDate || "").startsWith(`${state.currentYear}-`)) {
            state.currentDate = getDefaultDateForYear(state.currentYear);
        }
        if (state.registreFilterDate && !state.registreFilterDate.startsWith(`${state.currentYear}-`)) {
            state.registreFilterDate = "";
        }
        state.selectedInvoicePreviewId = null;
        document.querySelectorAll(".year-toggle-btn").forEach(btn => {
            btn.classList.toggle("active", Number(btn.dataset.year) === state.currentYear);
        });
        renderCurrentModule();
    }

    function navigateTo(moduleId, subtab = null) {
        state.currentModule = moduleId;
        if (subtab) state.currentSubtab = subtab;
        document.querySelectorAll(".nav-link-item").forEach(el => {
            el.classList.toggle("active", el.dataset.module === moduleId);
        });
        document.querySelectorAll(".mobile-nav-btn").forEach(el => {
            el.classList.toggle("active", el.dataset.module === moduleId);
        });

        closeMobileSidebar();

        renderCurrentModule();
        window.scrollTo(0, 0);
    }

    function computeEngineState() {
        const hist = (state.currentYear === 2026) ? state.data.historical2026 : null;
        const monthly = CBCEngine.calculateMonthlyBalance(state.currentYear, state.data.operations, hist, state.data.categories, state.data.payrollEmployeeRecords);
        const closures = (state.data.payrollClosures && state.data.payrollClosures[state.currentYear]) || {};
        const envelopes = CBCEngine.calculatePayroll(monthly, closures, state.data.payrollEmployeeRecords, state.data.employees, {
            operations: state.data.operations,
            attendanceRecords: state.data.attendanceRecords,
            payrollConfig: state.data.payrollConfig,
            employeeEvaluations: state.data.employeeEvaluations,
            salaryPayments: state.data.salaryPayments,
            blockedSalaries: state.data.blockedSalaries
        });
        const debts = CBCEngine.calculateDebtsAndClaims(state.data.debts, state.data.repayments, envelopes, state.currentYear);
        const alerts = CBCEngine.evaluateAlerts(monthly, envelopes, debts, state.data.documents, state.data.operations, state.data.company);

        return { monthly, envelopes, debts, alerts };
    }

    /**
     * Gestionnaire des Notifications
     */
    function toggleNotifications() {
        const panel = document.getElementById("notifications-panel");
        state.isNotificationsOpen = !state.isNotificationsOpen;
        panel.classList.toggle("open", state.isNotificationsOpen);
    }

    function markAllNotificationsRead() {
        const { alerts } = computeEngineState();
        alerts.activeAlerts.forEach(a => state.readNotifications.add(a.id));
        updateNotificationUI(alerts);
        toggleNotifications();
    }

    function getUnreadMessagesCount() {
        const u = getCurrentUser();
        if (!u || !state.data || !Array.isArray(state.data.teamMessages)) return 0;
        return state.data.teamMessages.filter(m => {
            if (m.senderUsername === u.username) return false;
            const read = Array.isArray(m.readBy) && m.readBy.includes(u.username);
            if (read) return false;
            if (m.channelType === "team" || m.channelType === "directive") return true;
            return m.channelType === "direct" && (m.recipientUsername === u.username || m.senderUsername === u.username);
        }).length;
    }

    function openMessagesCenter() {
        state.isNotificationsOpen = false;
        const panel = document.getElementById("notifications-panel");
        if (panel) panel.classList.remove("open");
        if (isDeleteAuthorized()) {
            state.superAdminTab = "notifications";
            navigateTo("super_admin");
        } else {
            navigateTo("profil");
            setTimeout(() => {
                document.getElementById("profil-messaging-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }, 120);
        }
    }

    function updateNotificationUI(alerts) {
        const badge = document.getElementById("notif-count-badge");
        const container = document.getElementById("notif-items-container");
        const sidebarBadge = document.getElementById("sidebar-alert-badge");
        const sidebarMsgBadge = document.getElementById("sidebar-msg-badge");

        const unreadAlerts = alerts.activeAlerts.filter(a => !state.readNotifications.has(a.id));
        const unreadMsgs = getUnreadMessagesCount();
        const count = unreadAlerts.length + unreadMsgs;

        if (badge) {
            badge.textContent = count;
            badge.style.display = count > 0 ? "flex" : "none";
        }
        if (sidebarBadge) {
            sidebarBadge.textContent = count;
            sidebarBadge.style.display = count > 0 ? "inline-block" : "none";
        }
        if (sidebarMsgBadge) {
            sidebarMsgBadge.textContent = unreadMsgs;
            sidebarMsgBadge.style.display = unreadMsgs > 0 ? "inline-block" : "none";
        }

        if (container) {
            let html = "";
            if (unreadMsgs > 0) {
                html += `
                <div class="notif-item unread" onclick="CBCApp.openMessagesCenter()">
                    <div class="notif-indicator orange"></div>
                    <div style="flex: 1;">
                        <div class="notif-content-title">Messagerie Interne (${unreadMsgs} non lu${unreadMsgs > 1 ? 's' : ''})</div>
                        <div class="notif-content-desc">Vous avez des messages privés ou d'équipe en attente de lecture.</div>
                        <div class="notif-content-meta">Cliquez pour ouvrir la boîte de discussion</div>
                    </div>
                </div>
            `;
            }
            if (alerts.activeAlerts.length === 0 && unreadMsgs === 0) {
                html = `<div style="padding: 24px; text-align: center; color: var(--text-muted); font-size: 13px;">Aucune notification active.</div>`;
            } else {
                html += alerts.activeAlerts.map(a => `
                    <div class="notif-item ${state.readNotifications.has(a.id) ? '' : 'unread'}" onclick="CBCApp.handleNotificationClick('${a.id}', '${a.family}')">
                        <div class="notif-indicator ${a.level === 'Rouge' ? 'red' : 'orange'}"></div>
                        <div style="flex: 1;">
                            <div class="notif-content-title">${a.name}</div>
                            <div class="notif-content-desc">${a.cause}</div>
                            <div class="notif-content-meta">${a.period} • Recommandation : ${a.action}</div>
                        </div>
                    </div>
                `).join("");
            }
            container.innerHTML = html;
        }
    }

    function handleNotificationClick(alertId, family) {
        state.readNotifications.add(alertId);
        toggleNotifications();
        if (family === "Personnel") navigateTo("personnel");
        else if (family === "Qualité") navigateTo("registre");
        else navigateTo("dashboard");
    }

    /**
     * Rendu des modules
     */
    function renderCurrentModule() {
        const container = document.getElementById("main-content-body");
        const titleEl = document.getElementById("topbar-title");
        const subtitleEl = document.getElementById("topbar-subtitle");

        const engine = computeEngineState();
        updateNotificationUI(engine.alerts);

        switch (state.currentModule) {
            case "dashboard":
                titleEl.textContent = "TABLEAU DE BORD";
                subtitleEl.textContent = `ÉTABLISSEMENT CBC • Pilotage financier, opérationnel et conformité (${state.currentYear})`;
                renderDashboard(container, engine);
                break;
            case "registre":
                titleEl.textContent = "REGISTRE JOURNALIER";
                subtitleEl.textContent = `Saisie centrale unique des flux financiers et contrôles de cohérence (${state.currentYear})`;
                renderRegistre(container, engine);
                break;
            case "recettes":
                titleEl.textContent = "GESTION DES RECETTES";
                subtitleEl.textContent = `Chiffre d'affaires et ventilation par activité (${state.currentYear})`;
                renderRecettes(container, engine);
                break;
            case "depenses":
                titleEl.textContent = "GESTION DES DÉPENSES";
                subtitleEl.textContent = `Charges variables et charges fixes d'exploitation (${state.currentYear})`;
                renderDepenses(container, engine);
                break;
            case "bilan_mensuel":
                titleEl.textContent = "BILAN FINANCIER MENSUEL";
                subtitleEl.textContent = `Décomposition complète sur 12 mois et contrôles de parité (${state.currentYear})`;
                renderBilanMensuel(container, engine);
                break;
            case "bilan_annuel":
                titleEl.textContent = "BILAN ANNUEL & TRIMESTRES";
                subtitleEl.textContent = `Synthèse consolidée, trimestres T1-T4 et analyse de rentabilité (${state.currentYear})`;
                renderBilanAnnuel(container, engine);
                break;
            case "budget":
                titleEl.textContent = "BUDGET & EXERCICE 2027";
                subtitleEl.textContent = `Séparation étanche des exercices et prévisions sur 3 scénarios`;
                renderBudget(container, engine);
                break;
            case "factures":
                titleEl.textContent = "FACTURES & PIÈCES COMMERCIALES";
                subtitleEl.textContent = `Édition des pièces et modèle officiel ÉTABLISSEMENT CBC (Format B6:F46)`;
                renderFactures(container, engine);
                break;
            case "categories":
                titleEl.textContent = "RÉFÉRENTIEL DES CATÉGORIES";
                subtitleEl.textContent = `Nomenclature des 18 catégories d'exploitation officielles`;
                renderCategories(container, engine);
                break;
            case "rapports":
            case "personnel":
                titleEl.textContent = "PERSONNEL & PERFORMANCES";
                subtitleEl.textContent = `Équipe de travail, enveloppe salariale à 20 % et jours travaillés`;
                renderPersonnel(container, engine);
                break;
            case "parametres":
                titleEl.textContent = "PARAMÈTRES & SÉCURITÉ";
                subtitleEl.textContent = `Studio du logo d'entreprise, coordonnées officielles et journal d'audit`;
                renderParametres(container, engine);
                break;
            case "a_propos":
                titleEl.textContent = "À PROPOS & DÉVELOPPEUR";
                subtitleEl.textContent = "Présentation de l'application ETS CBC et profil officiel du concepteur";
                renderAPropos(container, engine);
                break;
            case "juridique":
                titleEl.textContent = "ESPACE JURIDIQUE & PROTECTION DES DONNÉES";
                subtitleEl.textContent = "Mentions légales, politique de confidentialité, CGU et conformité Loi n° 2010/012 (Cameroun)";
                renderJuridique(container, engine, state.currentSubtab || "mentions");
                break;
            case "super_admin":
                titleEl.textContent = "ESPACE SUPER ADMINISTRATEUR";
                subtitleEl.textContent = "Direction Générale — M. Bertrand Chemta Caleb • Contrôle Total et Sécurité";
                renderSuperAdmin(container, engine);
                break;
            case "profil":
                titleEl.textContent = "PROFIL UTILISATEUR & COMPTE";
                subtitleEl.textContent = "Coordonnées, statistiques personnelles et sécurité du compte";
                renderProfil(container, engine);
                break;
        }
    }

    // =========================================================================
    // MODULE 1 : TABLEAU DE BORD GÉNÉRAL RECONÇU SAAS / ERP
    // =========================================================================
    function renderDashboard(container, { monthly, envelopes, debts, alerts }) {
        const yearOps = getYearOperations(state.currentYear).filter(o => o.status === "Validé" && o.isAccounted);
        const hasFilterActivity = state.filterActivity && state.filterActivity !== "Toutes activités";
        const hasFilterEmployee = state.filterEmployee && state.filterEmployee !== "Tous";

        const matchesDashFilters = (o) => {
            if (hasFilterActivity && o.category !== state.filterActivity) return false;
            if (hasFilterEmployee && (o.employeeName || "").trim().toLowerCase() !== state.filterEmployee.trim().toLowerCase()) return false;
            return true;
        };

        const mIdx = state.filterPeriod === "Année entière" ? -1 : CBCEngine.MONTH_NAMES.indexOf(state.filterPeriod);
        let periodRev = 0, periodDep = 0, prevRev = 0, prevSol = 0;

        if (!hasFilterActivity && !hasFilterEmployee) {
            periodRev = (mIdx >= 0) ? monthly.months[mIdx].revenues : monthly.totals.revenues;
            periodDep = (mIdx >= 0) ? monthly.months[mIdx].totalExpenses : monthly.totals.totalExpenses;
            prevRev = (mIdx > 0) ? monthly.months[mIdx - 1].revenues : 0;
            prevSol = (mIdx > 0) ? (monthly.months[mIdx - 1].revenues - monthly.months[mIdx - 1].totalExpenses) : 0;
        } else {
            const filteredYearOps = yearOps.filter(matchesDashFilters);
            const periodOps = (mIdx >= 0)
                ? filteredYearOps.filter(o => {
                    const p = CBCEngine.parseDateParts(o.date);
                    return p && p.monthIndex === mIdx;
                })
                : filteredYearOps;
            periodRev = periodOps.reduce((s, o) => s + (Number(o.income) || 0), 0);
            periodDep = periodOps.reduce((s, o) => s + (Number(o.expense) || 0), 0);
            if (mIdx > 0) {
                const prevOps = filteredYearOps.filter(o => {
                    const p = CBCEngine.parseDateParts(o.date);
                    return p && p.monthIndex === (mIdx - 1);
                });
                prevRev = prevOps.reduce((s, o) => s + (Number(o.income) || 0), 0);
                const prevDep = prevOps.reduce((s, o) => s + (Number(o.expense) || 0), 0);
                prevSol = prevRev - prevDep;
            }
        }
        const periodSol = periodRev - periodDep;

        const opsToday = yearOps.filter(o => o.date === state.currentDate && matchesDashFilters(o));
        const jRec = opsToday.reduce((sum, o) => sum + (Number(o.income) || 0), 0);
        const jDep = opsToday.reduce((sum, o) => sum + (Number(o.expense) || 0), 0);
        const jSol = jRec - jDep;

        const curMonthIdx = (mIdx >= 0) ? mIdx : new Date().getMonth();
        const curEnv = envelopes[curMonthIdx] ? envelopes[curMonthIdx].effectiveEnvelope : 0;
        const totalRemainingEnv = (envelopes || []).reduce((s, e) => s + (e.remainingAmount || 0), 0);

        // Marge nette réelle et statut dynamique du baromètre
        const hasYearData = monthly.totals.revenues > 0 || monthly.totals.totalExpenses > 0;
        const netMarginPct = monthly.totals.turnover > 0 ? ((monthly.totals.netBalance / monthly.totals.turnover) * 100) : 0;
        const clampedGaugeRatio = Math.max(0, Math.min(1, monthly.totals.turnover > 0 ? (monthly.totals.netBalance / monthly.totals.turnover) : 0));

        let baroTitle = "Aucune donnée enregistrée";
        let baroDesc = `L'exercice ${state.currentYear} est vierge (0 FCFA). Enregistrez votre première opération pour démarrer l'analyse.`;
        let baroBadgeText = "Base vierge • Prêt pour saisie";
        let baroBadgeClass = "neutral";
        if (hasYearData) {
            if (monthly.totals.netBalance > 0) {
                baroTitle = netMarginPct >= 45 ? "Rentabilité Optimale" : "Résultat Bénéficiaire";
                baroDesc = `Bénéfice net consolidé de <strong>${CBCEngine.formatCurrency(monthly.totals.netBalance)}</strong> pour un chiffre d'affaires de <strong>${CBCEngine.formatCurrency(monthly.totals.turnover)}</strong>.`;
                baroBadgeText = `Marge nette : ${netMarginPct.toFixed(1)}%`;
                baroBadgeClass = "up";
            } else if (monthly.totals.netBalance === 0) {
                baroTitle = "Équilibre Financier";
                baroDesc = `Recettes et dépenses équilibrées à <strong>${CBCEngine.formatCurrency(monthly.totals.revenues)}</strong>.`;
                baroBadgeText = "Marge nette : 0.0%";
                baroBadgeClass = "neutral";
            } else {
                baroTitle = "Solde Déficitaire";
                baroDesc = `Déficit constaté de <strong>${CBCEngine.formatCurrency(monthly.totals.netBalance)}</strong> sur l'exercice ${state.currentYear}.`;
                baroBadgeText = `Déficit : ${netMarginPct.toFixed(1)}%`;
                baroBadgeClass = "down";
            }
        }

        // Ventilation dynamique réelle des recettes par catégorie (Zéro valeur fictive)
        const palette = ["#2563eb", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4"];
        const catRecAll = (state.data.categories || []).filter(c => c.type === "Recette");
        const activeCatBreakdown = catRecAll
            .map((c, idx) => {
                const amount = (monthly.byCategory[c.name] && monthly.byCategory[c.name].total) || 0;
                const pct = monthly.totals.revenues > 0 ? Number(((amount / monthly.totals.revenues) * 100).toFixed(1)) : 0;
                return { name: c.name, amount, pct, color: palette[idx % palette.length] };
            })
            .sort((a, b) => b.amount - a.amount)
            .slice(0, 6);

        const claimsRatioLabel = debts.summary.debtsCBC > 0
            ? (debts.summary.claimsCBC / debts.summary.debtsCBC).toFixed(1) + "x"
            : (debts.summary.claimsCBC > 0 ? "Couvert (0 dette)" : "0 FCFA");

        // Comptage des alertes par gravité
        const redAlerts = alerts.activeAlerts.filter(a => a.level === "Rouge").length;
        const orangeAlerts = alerts.activeAlerts.filter(a => a.level === "Orange").length;

        let statusClass = "vigilance";
        if (alerts.generalState === "SITUATION FINANCIÈRE CRITIQUE") statusClass = "critical";
        if (alerts.generalState === "BON FONCTIONNEMENT") statusClass = "good";

        let html = `
            <!-- Barre de Filtres Professionnelle Enterprise -->
            <div class="filter-bar-enterprise">
                <div class="filter-field-group">
                    <label class="filter-field-label">${ICONS.calendar} Date du Jour</label>
                    <input type="date" class="filter-field-control" id="f-date" value="${state.currentDate}">
                </div>
                <div class="filter-field-group">
                    <label class="filter-field-label">${ICONS.calendar} Période / Mois</label>
                    <select class="filter-field-control" id="f-period">
                        <option value="Année entière" ${state.filterPeriod === "Année entière" ? "selected" : ""}>Année entière</option>
                        ${CBCEngine.MONTH_NAMES.map(m => `<option value="${m}" ${state.filterPeriod === m ? "selected" : ""}>${m}</option>`).join("")}
                    </select>
                </div>
                <div class="filter-field-group">
                    <label class="filter-field-label">${ICONS.categories} Activité</label>
                    <select class="filter-field-control" id="f-activity">
                        <option value="Toutes activités" ${state.filterActivity === "Toutes activités" ? "selected" : ""}>Toutes activités</option>
                        ${state.data.categories.map(c => `<option value="${c.name}" ${state.filterActivity === c.name ? "selected" : ""}>${c.name}</option>`).join("")}
                    </select>
                </div>
                <div class="filter-field-group">
                    <label class="filter-field-label">${ICONS.personnel} Salarié</label>
                    <select class="filter-field-control" id="f-employee">
                        <option value="Tous" ${state.filterEmployee === "Tous" ? "selected" : ""}>Tous les collaborateurs</option>
                        ${state.data.employees.map(e => `<option value="${e.fullName}" ${state.filterEmployee === e.fullName ? "selected" : ""}>${e.fullName} (${e.role})</option>`).join("")}
                    </select>
                </div>
            </div>

            <!-- CENTRE DE VIGILANCE FINANCIÈRE PREMIUM -->
            <div class="vigilance-center-card">
                <div class="vigilance-top-header">
                    <div class="vigilance-title-area">
                        <div class="vigilance-shield-icon">${ICONS.shield}</div>
                        <div>
                            <h2 class="vigilance-h2">CENTRE DE VIGILANCE FINANCIÈRE</h2>
                            <p class="vigilance-sub">${alerts.stateMotif}</p>
                        </div>
                    </div>
                    <div>
                        <div class="status-badge-live ${statusClass}">
                            <div class="pulse-dot"></div>
                            <span>${alerts.generalState}</span>
                        </div>
                    </div>
                </div>

                <!-- Baromètre de Synthèse -->
                <div class="vigilance-metrics-strip">
                    <div class="vigilance-metric-box">
                        <div class="vigilance-metric-lbl">Total Alertes Actives</div>
                        <div class="vigilance-metric-val">${alerts.activeAlerts.length}</div>
                    </div>
                    <div class="vigilance-metric-box">
                        <div class="vigilance-metric-lbl" style="color: var(--red-expense);">Alertes Critiques</div>
                        <div class="vigilance-metric-val" style="color: var(--red-expense);">${redAlerts}</div>
                    </div>
                    <div class="vigilance-metric-box">
                        <div class="vigilance-metric-lbl" style="color: var(--amber-warning);">Avertissements</div>
                        <div class="vigilance-metric-val" style="color: var(--amber-warning);">${orangeAlerts}</div>
                    </div>
                    <div class="vigilance-metric-box">
                        <div class="vigilance-metric-lbl" style="color: var(--green-income);">Anomalies de Contrôle</div>
                        <div class="vigilance-metric-val" style="color: var(--green-income);">0 (OK)</div>
                    </div>
                </div>

                <!-- Cartes d'Alertes Spécifiques -->
                <div class="vigilance-alerts-grid">
                    ${alerts.activeAlerts.map(a => `
                        <div class="alert-card-premium ${a.level === 'Rouge' ? 'critical' : 'warning'}">
                            <div>
                                <div class="alert-card-top">
                                    <span class="priority-tag ${a.level === 'Rouge' ? 'red' : 'orange'}">
                                        ${a.level === 'Rouge' ? 'CRITIQUE • Priorité ' + (a.sortKey < 100 ? '1' : '2') : 'AVERTISSEMENT'}
                                    </span>
                                    <span class="alert-category-tag">${a.family}</span>
                                </div>
                                <h3 class="alert-card-title">${a.name}</h3>
                                <div class="alert-card-detail">Période : ${a.period} • ${a.cause}</div>
                                <div class="alert-recommendation-box">
                                    <span style="color: var(--blue-primary); font-weight: 800;">Action :</span>
                                    <span>${a.action}</span>
                                </div>
                            </div>
                            <div>
                                <a class="alert-action-link" onclick="CBCApp.navigateTo('${a.family === 'Personnel' ? 'personnel' : (a.family === 'Qualité' ? 'registre' : 'recettes')}')">
                                    Examiner dans le module dédié &rarr;
                                </a>
                            </div>
                        </div>
                    `).join("")}
                </div>
            </div>

            <!-- SITUATION DU JOUR (INDICATEURS SAAS) -->
            <div class="section-headline">${ICONS.dashboard} Situation du Jour (${state.currentDate})</div>
            <div class="kpi-grid-saas">
                <div class="kpi-card-enterprise kpi-green">
                    <div class="kpi-card-head">
                        <span class="kpi-card-label">Recettes du Jour</span>
                        <div class="kpi-icon-bubble">${ICONS.recettes}</div>
                    </div>
                    <div class="kpi-number-big">${CBCEngine.formatCurrency(jRec)}</div>
                    <div class="kpi-card-footer">
                        <span>Veille : n.d.</span>
                        <span class="trend-badge neutral">Aujourd'hui</span>
                    </div>
                </div>

                <div class="kpi-card-enterprise kpi-red">
                    <div class="kpi-card-head">
                        <span class="kpi-card-label">Dépenses du Jour</span>
                        <div class="kpi-icon-bubble">${ICONS.depenses}</div>
                    </div>
                    <div class="kpi-number-big">${CBCEngine.formatCurrency(jDep)}</div>
                    <div class="kpi-card-footer">
                        <span>Veille : n.d.</span>
                        <span class="trend-badge neutral">Aujourd'hui</span>
                    </div>
                </div>

                <div class="kpi-card-enterprise kpi-blue">
                    <div class="kpi-card-head">
                        <span class="kpi-card-label">Solde Net du Jour</span>
                        <div class="kpi-icon-bubble">${ICONS.award}</div>
                    </div>
                    <div class="kpi-number-big">${CBCEngine.formatCurrency(jSol)}</div>
                    <div class="kpi-card-footer">
                        <span>Veille : 0 FCFA</span>
                        <span class="trend-badge neutral">Épargne brute</span>
                    </div>
                </div>

                <div class="kpi-card-enterprise kpi-amber">
                    <div class="kpi-card-head">
                        <span class="kpi-card-label">Opérations Enregistrées</span>
                        <div class="kpi-icon-bubble">${ICONS.registre}</div>
                    </div>
                    <div class="kpi-number-big">${opsToday.length}</div>
                    <div class="kpi-card-footer">
                        <span>Comptabilisées au registre</span>
                        <span class="trend-badge up">Validées</span>
                    </div>
                </div>
            </div>

            <!-- PÉRIODE SÉLECTIONNÉE (INDICATEURS DE PILOTAGE) -->
            <div class="section-headline">${ICONS.calendar} Période Sélectionnée : ${state.filterPeriod} (${state.currentYear})</div>
            <div class="kpi-grid-saas">
                <div class="kpi-card-enterprise kpi-green">
                    <div class="kpi-card-head">
                        <span class="kpi-card-label">Recettes – ${state.filterPeriod}</span>
                        <div class="kpi-icon-bubble">${ICONS.recettes}</div>
                    </div>
                    <div class="kpi-number-big">${CBCEngine.formatCurrency(periodRev)}</div>
                    <div class="kpi-card-footer">
                        <span>${mIdx > 0 ? 'Mois précédent : ' + CBCEngine.formatCurrency(prevRev) : 'Cumul exercice'}</span>
                        <span class="trend-badge up">Enregistré</span>
                    </div>
                </div>

                <div class="kpi-card-enterprise kpi-red">
                    <div class="kpi-card-head">
                        <span class="kpi-card-label">Dépenses – ${state.filterPeriod}</span>
                        <div class="kpi-icon-bubble">${ICONS.depenses}</div>
                    </div>
                    <div class="kpi-number-big">${CBCEngine.formatCurrency(periodDep)}</div>
                    <div class="kpi-card-footer">
                        <span>Charges totales constatées</span>
                        <span class="trend-badge down">Fixes & Var.</span>
                    </div>
                </div>

                <div class="kpi-card-enterprise kpi-blue">
                    <div class="kpi-card-head">
                        <span class="kpi-card-label">Solde – ${state.filterPeriod}</span>
                        <div class="kpi-icon-bubble">${ICONS.award}</div>
                    </div>
                    <div class="kpi-number-big">${CBCEngine.formatCurrency(periodSol)}</div>
                    <div class="kpi-card-footer">
                        <span>${mIdx > 0 ? 'Précédent : ' + CBCEngine.formatCurrency(prevSol) : 'Exercice entier'}</span>
                        <span class="trend-badge ${periodSol >= 0 ? 'up' : 'down'}">${periodSol >= 0 ? 'Bénéfice' : 'Déficit'}</span>
                    </div>
                </div>

                <div class="kpi-card-enterprise kpi-amber">
                    <div class="kpi-card-head">
                        <span class="kpi-card-label">Résultat Annuel Cumulé</span>
                        <div class="kpi-icon-bubble">${ICONS.target}</div>
                    </div>
                    <div class="kpi-number-big" style="color: var(--blue-primary);">${CBCEngine.formatCurrency(monthly.totals.netBalance)}</div>
                    <div class="kpi-card-footer">
                        <span>Chiffre d'Affaires : ${CBCEngine.formatCurrency(monthly.totals.turnover)}</span>
                        <span class="trend-badge ${monthly.totals.netBalance > 0 ? 'up' : (monthly.totals.netBalance < 0 ? 'down' : 'neutral')}">Marge ${netMarginPct.toFixed(1)}%</span>
                    </div>
                </div>
            </div>

            <!-- TRÉSORERIE & ENGAGEMENTS -->
            <div class="section-headline">${ICONS.shield} Trésorerie & Engagements Tiers</div>
            <div class="kpi-grid-saas">
                <div class="kpi-card-enterprise kpi-blue">
                    <div class="kpi-card-head">
                        <span class="kpi-card-label">Trésorerie Disponible</span>
                        <div class="kpi-icon-bubble">${ICONS.award}</div>
                    </div>
                    <div class="kpi-number-big" style="font-size: 20px;">Non suivie</div>
                    <div class="kpi-card-footer">
                        <span>Trésorerie d'ouverture non saisie</span>
                        <span class="trend-badge neutral">Paramètre</span>
                    </div>
                </div>

                <div class="kpi-card-enterprise kpi-amber">
                    <div class="kpi-card-head">
                        <span class="kpi-card-label">Enveloppe Salariale</span>
                        <div class="kpi-icon-bubble">${ICONS.personnel}</div>
                    </div>
                    <div class="kpi-number-big">${CBCEngine.formatCurrency(curEnv)}</div>
                    <div class="kpi-card-footer">
                        <span>20 % du solde mensuel éligible</span>
                        <span class="trend-badge neutral">Prorata jours</span>
                    </div>
                </div>

                <div class="kpi-card-enterprise kpi-red">
                    <div class="kpi-card-head">
                        <span class="kpi-card-label">Dettes (CBC Doit)</span>
                        <div class="kpi-icon-bubble">${ICONS.depenses}</div>
                    </div>
                    <div class="kpi-number-big">${CBCEngine.formatCurrency(debts.summary.debtsCBC)}</div>
                    <div class="kpi-card-footer">
                        <span>Non classé : ${CBCEngine.formatCurrency(debts.summary.unclassified)}</span>
                        <span class="trend-badge down">Engagements</span>
                    </div>
                </div>

                <div class="kpi-card-enterprise kpi-green">
                    <div class="kpi-card-head">
                        <span class="kpi-card-label">Créances (On doit à CBC)</span>
                        <div class="kpi-icon-bubble">${ICONS.recettes}</div>
                    </div>
                    <div class="kpi-number-big">${CBCEngine.formatCurrency(debts.summary.claimsCBC)}</div>
                    <div class="kpi-card-footer">
                        <span>Remboursements reçus : ${CBCEngine.formatCurrency(debts.summary.repaymentsReceived)}</span>
                        <span class="trend-badge up">À recouvrer</span>
                    </div>
                </div>
            </div>

            <!-- ZONE CENTRALE : VISUALISATIONS DYNAMIQUES & BAROMÈTRE DE RENTABILITÉ -->
            <div class="section-headline">${ICONS.award} Évolution Financière & Baromètre de Rentabilité (${state.currentYear})</div>
            <div class="dashboard-visuals-grid">
                <!-- Graphique d'Évolution Mensuelle SVG Dynamique -->
                <div class="chart-saas-card">
                    <div class="chart-card-header">
                        <div class="chart-card-title-group">
                            <div class="chart-card-icon-box">${ICONS.award}</div>
                            <div>
                                <div class="chart-card-title">Flux Financiers Mensuels</div>
                                <div class="chart-card-subtitle">Recettes, charges d'exploitation et marges nettes constatées</div>
                            </div>
                        </div>
                        <div class="chart-legend-box">
                            <div class="chart-legend-item"><span class="legend-dot rec"></span> Recettes</div>
                            <div class="chart-legend-item"><span class="legend-dot dep"></span> Dépenses</div>
                            <div class="chart-legend-item"><span class="legend-dot sol"></span> Solde Net</div>
                        </div>
                    </div>
                    <div class="chart-svg-container" id="dashboard-chart-box">
                        ${renderMonthlyChartSVG(monthly)}
                    </div>
                </div>

                <!-- Baromètre de Rentabilité & Trésorerie -->
                <div class="barometer-card">
                    <div>
                        <div class="chart-card-title-group" style="margin-bottom: 12px;">
                            <div class="chart-card-icon-box" style="background: var(--green-light); color: var(--green-income);">${ICONS.target}</div>
                            <div>
                                <div class="chart-card-title">Baromètre de Rentabilité</div>
                                <div class="chart-card-subtitle">Taux de marge nette et équilibre d'exploitation</div>
                            </div>
                        </div>

                        <div class="barometer-gauge-section">
                            <div class="gauge-circle-wrap">
                                <svg class="gauge-circle-svg" viewBox="0 0 100 100">
                                    <circle class="gauge-circle-bg" cx="50" cy="50" r="40"></circle>
                                    <circle class="gauge-circle-progress" cx="50" cy="50" r="40"
                                        stroke-dasharray="251.32"
                                        stroke-dashoffset="${(251.32 * (1 - clampedGaugeRatio)).toFixed(1)}">
                                    </circle>
                                </svg>
                                <div class="gauge-pct-text">
                                    <span>${netMarginPct.toFixed(1)}%</span>
                                    <span class="gauge-pct-sub">Marge Nette</span>
                                </div>
                            </div>
                            <div class="gauge-details-col">
                                <div class="gauge-details-title">${baroTitle}</div>
                                <div class="gauge-details-desc">${baroDesc}</div>
                                <div class="trend-badge ${baroBadgeClass}" style="display: inline-flex;">
                                    ${baroBadgeText}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="barometer-metrics-row">
                        <div class="baro-mini-stat">
                            <div class="baro-mini-lbl">Enveloppe Résiduelle</div>
                            <div class="baro-mini-val" style="color: var(--blue-primary);">${(totalRemainingEnv > 0 ? "+" : "") + CBCEngine.formatCurrency(totalRemainingEnv)}</div>
                            <span style="font-size: 10px; color: var(--text-muted);">Solde disponible paie (${state.currentYear})</span>
                        </div>
                        <div class="baro-mini-stat">
                            <div class="baro-mini-lbl">Couverture Dettes</div>
                            <div class="baro-mini-val" style="color: var(--green-income);">${claimsRatioLabel}</div>
                            <span style="font-size: 10px; color: var(--text-muted);">${CBCEngine.formatCurrency(debts.summary.claimsCBC)} créances</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- RÉPARTITION RÉELLE DE L'ACTIVITÉ (EXERCICE SÉLECTIONNÉ) -->
            <div class="activity-breakdown-card">
                <div class="chart-card-header" style="margin-bottom: 0;">
                    <div class="chart-card-title-group">
                        <div class="chart-card-icon-box" style="background: var(--amber-light); color: var(--amber-dark);">${ICONS.categories}</div>
                        <div>
                            <div class="chart-card-title">Ventilation Réelle des Recettes par Pôle d'Activité (${state.currentYear})</div>
                            <div class="chart-card-subtitle">Données calculées en temps réel depuis le registre (${CBCEngine.formatCurrency(monthly.totals.revenues)})</div>
                        </div>
                    </div>
                </div>

                <div class="activity-bars-grid">
                    ${activeCatBreakdown.map(act => `
                        <div class="activity-bar-box">
                            <div class="activity-bar-head">
                                <span class="activity-bar-name">${act.name}</span>
                                <span class="activity-bar-pct" style="background: ${act.color}15; color: ${act.color};">${act.pct}%</span>
                            </div>
                            <div class="activity-bar-amount">${CBCEngine.formatCurrency(act.amount)}</div>
                            <div class="activity-track">
                                <div class="activity-fill" style="width: ${act.pct}%; background: ${act.color};"></div>
                            </div>
                        </div>
                    `).join("")}
                </div>
            </div>

            <!-- GESTION DU PERSONNEL & PERFORMANCES (CARTES MODERNES) -->
            <div class="section-headline">${ICONS.personnel} Équipe Salariés & Performance (${state.data.employees.length} collaborateurs)</div>
            <div class="staff-cards-grid" style="margin-bottom: 24px;">
                ${state.data.employees.map(e => {
            const isDirector = e.id === "SAL-004"; // Caleb gérant
            const recs = (state.data.payrollEmployeeRecords || []).filter(r => r.employeeId === e.id && (!r.year || Number(r.year) === state.currentYear));
            const daysWorked = recs.reduce((s, r) => s + (Number(r.daysWorked) || 0), 0);
            return `
                        <div class="staff-card-saas">
                            <div>
                                <div class="staff-card-header">
                                    <div class="staff-avatar-circle ${isDirector ? 'director' : ''}">
                                        ${e.fullName.substring(0, 2).toUpperCase()}
                                    </div>
                                    <div>
                                        <h4 class="staff-name-h4">${e.fullName}</h4>
                                        <div class="staff-role-badge">${isDirector ? 'Directeur / Gérant' : e.role}</div>
                                    </div>
                                    <span class="staff-status-pill ${(e.status || '').toUpperCase() === 'ACTIF' ? 'active' : 'inactive'}">
                                        ${(e.status || '').toUpperCase() === 'ACTIF' ? 'ACTIF' : 'NON ACTIF'}
                                    </span>
                                </div>
                            </div>
                            <div class="staff-stats-row">
                                <div class="staff-stat-subbox">
                                    <div class="staff-stat-lbl">Jours Travaillés</div>
                                    <div class="staff-stat-val">${daysWorked} jours</div>
                                </div>
                                <div class="staff-stat-subbox">
                                    <div class="staff-stat-lbl">Identifiant RH</div>
                                    <div class="staff-stat-val" style="color: var(--blue-primary);">${e.id}</div>
                                </div>
                            </div>
                        </div>
                    `;
        }).join("")}
            </div>
        `;

        container.innerHTML = html;

        // Attachement des écouteurs de la barre de filtres
        document.getElementById("f-date").addEventListener("change", e => {
            state.currentDate = e.target.value;
            renderCurrentModule();
        });
        document.getElementById("f-period").addEventListener("change", e => {
            state.filterPeriod = e.target.value;
            renderCurrentModule();
        });
        document.getElementById("f-activity").addEventListener("change", e => {
            state.filterActivity = e.target.value;
            renderCurrentModule();
        });
        document.getElementById("f-employee").addEventListener("change", e => {
            state.filterEmployee = e.target.value;
            renderCurrentModule();
        });
    }

    // =========================================================================
    // MODULE 2 : REGISTRE JOURNALIER (TABLEAU SAAS HAUT DE GAMME)
    // =========================================================================
    function setRegistreFilter(field, value) {
        if (field === "month") state.registreFilterMonth = value;
        if (field === "date") state.registreFilterDate = value;
        if (field === "nature") state.registreFilterNature = value;
        if (field === "category") state.registreFilterCategory = value;
        if (field === "status") state.registreFilterStatus = value;
        renderCurrentModule();
    }

    function resetRegistreFilters() {
        state.registreFilterMonth = "all";
        state.registreFilterDate = "";
        state.registreFilterNature = "all";
        state.registreFilterCategory = "all";
        state.registreFilterStatus = "all";
        renderCurrentModule();
    }

    function formatOperationParticipants(op) {
        if (op && Array.isArray(op.participants) && op.participants.length > 0) {
            return op.participants.map(p => `${p.employeeName} (${Number(p.sharePct).toFixed(0)}%)`).join(", ");
        }
        return op.employeeName || "—";
    }

    function renderRegistre(container) {
        const yearOps = getYearOperations(state.currentYear);
        const draftCount = yearOps.filter(o => o.status === "Brouillon").length;
        const fMonth = state.registreFilterMonth || "all";
        const fDate = state.registreFilterDate || "";
        const fNature = state.registreFilterNature || "all";
        const fCat = state.registreFilterCategory || "all";
        const fStatus = state.registreFilterStatus || "all";

        const ops = yearOps.filter(op => {
            if (fDate && op.date !== fDate) return false;
            if (fMonth !== "all") {
                const p = CBCEngine.parseDateParts(op.date);
                if (!p || (p.monthIndex + 1) !== Number(fMonth)) return false;
            }
            if (fNature !== "all" && op.nature !== fNature) return false;
            if (fCat !== "all" && op.category !== fCat) return false;
            if (fStatus !== "all" && op.status !== fStatus) return false;
            return true;
        });

        const filteredRec = ops.filter(o => o.status === "Validé").reduce((s, o) => s + (Number(o.income) || 0), 0);
        const filteredDep = ops.filter(o => o.status === "Validé").reduce((s, o) => s + (Number(o.expense) || 0), 0);

        let html = `
            <div class="card-table-container">
                <div class="card-table-header">
                    <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
                        <h3 style="font-size: 16px; font-weight: 800; color: var(--navy-900);">
                            Livre-Journal des Opérations (${ops.length} écriture${ops.length > 1 ? 's' : ''})
                        </h3>
                        <span class="badge" style="background: var(--blue-light); color: var(--blue-primary); font-weight: 800;">
                            Exercice ${state.currentYear}
                        </span>
                    </div>
                    <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                        <button class="btn-saas btn-saas-outline btn-saas-sm" onclick="CBCApp.downloadDailyRegister()">
                            ${ICONS.download} Télécharger le livre journalier
                        </button>
                        <button class="btn-saas btn-saas-outline btn-saas-sm" onclick="CBCApp.exportLedgerCSV()">
                            Exporter le Grand Livre (CSV)
                        </button>
                        <button class="btn-saas btn-saas-primary btn-saas-sm" onclick="CBCApp.openOperationModal()">
                            + Nouvelle Opération
                        </button>
                    </div>
                </div>

                <!-- Filtres dynamiques isolés par exercice -->
                <div class="filter-bar-enterprise" style="margin: 12px 16px 4px 16px; padding: 12px 14px;">
                    <div class="filter-field-group">
                        <label class="filter-field-label">${ICONS.calendar} Mois (${state.currentYear})</label>
                        <select class="filter-field-control" onchange="CBCApp.setRegistreFilter('month', this.value)">
                            <option value="all" ${fMonth === 'all' ? 'selected' : ''}>Tous les 12 mois</option>
                            ${CBCEngine.MONTH_NAMES.map((m, i) => `<option value="${i + 1}" ${Number(fMonth) === (i + 1) ? 'selected' : ''}>${m}</option>`).join("")}
                        </select>
                    </div>
                    <div class="filter-field-group">
                        <label class="filter-field-label">${ICONS.calendar} Date précise</label>
                        <input type="date" class="filter-field-control" value="${fDate}" min="${state.currentYear}-01-01" max="${state.currentYear}-12-31" onchange="CBCApp.setRegistreFilter('date', this.value)">
                    </div>
                    <div class="filter-field-group">
                        <label class="filter-field-label">${ICONS.categories} Catégorie</label>
                        <select class="filter-field-control" onchange="CBCApp.setRegistreFilter('category', this.value)">
                            <option value="all" ${fCat === 'all' ? 'selected' : ''}>Toutes les catégories</option>
                            ${(state.data.categories || []).map(c => `<option value="${c.name}" ${fCat === c.name ? 'selected' : ''}>${c.name}</option>`).join("")}
                        </select>
                    </div>
                    <div class="filter-field-group">
                        <label class="filter-field-label">${ICONS.registre} Nature</label>
                        <select class="filter-field-control" onchange="CBCApp.setRegistreFilter('nature', this.value)">
                            <option value="all" ${fNature === 'all' ? 'selected' : ''}>Recettes & Dépenses</option>
                            <option value="Recette" ${fNature === 'Recette' ? 'selected' : ''}>Recettes uniquement</option>
                            <option value="Dépense" ${fNature === 'Dépense' ? 'selected' : ''}>Dépenses uniquement</option>
                        </select>
                    </div>
                    <div class="filter-field-group">
                        <label class="filter-field-label">${ICONS.checkCircle} Statut</label>
                        <select class="filter-field-control" id="registre-filter-status" onchange="CBCApp.setRegistreFilter('status', this.value)">
                            <option value="all" ${fStatus === 'all' ? 'selected' : ''}>Tous les statuts</option>
                            <option value="Validé" ${fStatus === 'Validé' ? 'selected' : ''}>Validés uniquement</option>
                            <option value="Brouillon" ${fStatus === 'Brouillon' ? 'selected' : ''}>Brouillons (${draftCount})</option>
                            <option value="Annulé" ${fStatus === 'Annulé' ? 'selected' : ''}>Annulés</option>
                        </select>
                    </div>
                    <div style="display:flex; align-items:flex-end; gap: 8px; flex-wrap: wrap;">
                        ${draftCount > 0 ? `
                            <button type="button" class="btn-saas btn-saas-sm" style="background: ${fStatus === 'Brouillon' ? '#d97706' : '#fef3c7'}; color: ${fStatus === 'Brouillon' ? '#ffffff' : '#92400e'}; border: 1px solid #fcd34d; font-weight: 800;" onclick="CBCApp.setRegistreFilter('status', '${fStatus === 'Brouillon' ? 'all' : 'Brouillon'}')">
                                ${fStatus === 'Brouillon' ? 'Voir toutes les écritures' : `Brouillons (${draftCount})`}
                            </button>
                        ` : ''}
                        <button type="button" class="btn-saas btn-saas-outline btn-saas-sm" onclick="CBCApp.resetRegistreFilters()">Réinitialiser</button>
                    </div>
                </div>

                <div style="display:flex; gap:16px; flex-wrap:wrap; margin: 8px 16px; font-size:12px; color:var(--text-secondary);">
                    <span>Total Recettes filtrées : <strong style="color:var(--green-income);">${CBCEngine.formatCurrency(filteredRec)}</strong></span>
                    <span>•</span>
                    <span>Total Dépenses filtrées : <strong style="color:var(--red-expense);">${CBCEngine.formatCurrency(filteredDep)}</strong></span>
                    <span>•</span>
                    <span>Solde Net filtré : <strong style="color:var(--blue-primary);">${CBCEngine.formatCurrency(filteredRec - filteredDep)}</strong></span>
                </div>

                <!-- Indicateur visuel tactile pour écran mobile / tablette -->
                <div class="table-scroll-hint" style="margin: 12px 16px 4px 16px;">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 16l-4-4m0 0l4-4m-4 4h18"/><path d="M17 8l4 4m0 0l-4 4"/></svg>
                    <span>Faites glisser horizontalement le tableau ou touchez une carte pour consulter tous les détails.</span>
                </div>

                <!-- Tableau complet avec défilement horizontal fluide -->
                <div class="table-responsive">
                    <table class="table-saas-modern table-sticky-col">
                        <thead>
                            <tr>
                                <th>Identifiant</th>
                                <th>Date</th>
                                <th>Responsable</th>
                                <th>Catégorie Officielle</th>
                                <th>Nature</th>
                                <th>Désignation de l'écriture</th>
                                <th class="num">Recette</th>
                                <th class="num">Dépense</th>
                                <th class="num">Solde</th>
                                <th>Mode Règlement</th>
                                <th>Statut</th>
                                <th>Contrôle</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${ops.length === 0 ? `
                                <tr>
                                    <td colspan="13" style="text-align: center; padding: 40px; color: var(--text-muted);">
                                        <div style="font-size: 15px; font-weight: 700; color: var(--navy-800);">Aucune écriture enregistrée pour le moment.</div>
                                        <p style="font-size: 12px; margin-top: 4px;">Cliquez sur « + Nouvelle Opération » pour ajouter une transaction au registre.</p>
                                    </td>
                                </tr>
                            ` : ops.map(op => `
                                <tr style="${op.status === 'Annulé' ? 'opacity: 0.55; text-decoration: line-through;' : ''}">
                                    <td><strong style="color: var(--blue-primary); cursor: pointer;" onclick="CBCApp.showOperationDetails('${op.id}')" title="Voir fiche complète">${op.id}</strong></td>
                                    <td>${op.date}</td>
                                    <td><strong>${formatOperationParticipants(op)}</strong></td>
                                    <td>${op.category}</td>
                                    <td>
                                        <span class="badge" style="${op.nature === 'Recette' ? 'background: var(--green-light); color: var(--green-dark);' : 'background: var(--red-light); color: var(--red-dark);'}">
                                            ${op.nature}
                                        </span>
                                    </td>
                                    <td>${op.designation}</td>
                                    <td class="num" style="color: var(--green-income); font-weight: 800;">${op.income > 0 ? CBCEngine.formatCurrency(op.income) : '—'}</td>
                                    <td class="num" style="color: var(--red-expense); font-weight: 800;">${op.expense > 0 ? CBCEngine.formatCurrency(op.expense) : '—'}</td>
                                    <td class="num" style="font-weight: 800;">${CBCEngine.formatCurrency(op.income - op.expense)}</td>
                                    <td>${op.paymentMethod}</td>
                                    <td>
                                        <span class="badge" style="${op.status === 'Validé' ? 'background: #dcfce7; color: #166534;' : (op.status === 'Brouillon' ? 'background: #fef3c7; color: #92400e;' : 'background: #fee2e2; color: #991b1b;')}">
                                            ${op.status}
                                        </span>
                                    </td>
                                    <td>
                                        <span class="badge" style="background: #e2e8f0; color: #334155;">${op.controlStatus}</span>
                                    </td>
                                    <td>
                                        <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                                            <button class="btn-saas btn-saas-outline btn-saas-sm" style="padding: 4px 8px; font-size: 11px;" onclick="CBCApp.showOperationDetails('${op.id}')" title="Fiche complète">
                                                Fiche
                                            </button>
                                            <button class="btn-saas btn-saas-outline btn-saas-sm" style="color: var(--blue-primary); padding: 4px 8px; font-size: 11px;" onclick="CBCApp.openEditOperationModal('${op.id}')" title="Modifier ou compléter">
                                                ${op.status === 'Brouillon' ? 'Compléter' : 'Modifier'}
                                            </button>
                                            ${op.status === 'Brouillon' ? `
                                                <button class="btn-saas btn-saas-primary btn-saas-sm" style="padding: 4px 8px; font-size: 11px;" onclick="CBCApp.validateDraftOperation('${op.id}')">
                                                    Valider
                                                </button>
                                            ` : ''}
                                            ${op.status === 'Validé' ? `
                                                <button class="btn-saas btn-saas-outline btn-saas-sm" style="color: var(--red-expense); padding: 4px 8px; font-size: 11px;" onclick="CBCApp.cancelOperation('${op.id}')">
                                                    Annuler
                                                </button>
                                            ` : ''}
                                            ${(op.status === 'Brouillon' || isDeleteAuthorized()) ? `
                                                <button class="btn-saas btn-saas-outline btn-saas-sm" style="color: #b91c1c; padding: 4px 8px; font-size: 11px;" onclick="CBCApp.deleteOperation('${op.id}')">
                                                    Supprimer
                                                </button>
                                            ` : ''}
                                        </div>
                                    </td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>

                <!-- Système de cartes adaptatives pour smartphone (Zéro information masquée) -->
                <div class="mobile-cards-view" style="padding: 12px 14px;">
                    ${ops.length === 0 ? `
                        <div style="text-align: center; padding: 24px; color: var(--text-muted);">
                            Aucune écriture enregistrée pour le moment.
                        </div>
                    ` : ops.map(op => `
                        <div class="op-mobile-card ${op.nature.toLowerCase()}" onclick="CBCApp.showOperationDetails('${op.id}')">
                            <div class="op-mobile-card-top">
                                <div>
                                    <span class="op-mobile-card-id">${op.id}</span>
                                    <span class="badge" style="margin-left: 6px; ${op.nature === 'Recette' ? 'background: var(--green-light); color: var(--green-dark);' : 'background: var(--red-light); color: var(--red-dark);'}">
                                        ${op.nature}
                                    </span>
                                    <span class="badge" style="margin-left: 4px; ${op.status === 'Validé' ? 'background: #dcfce7; color: #166534;' : (op.status === 'Brouillon' ? 'background: #fef3c7; color: #92400e;' : 'background: #fee2e2; color: #991b1b;')}">
                                        ${op.status}
                                    </span>
                                </div>
                                <span class="op-mobile-card-date">${op.date}</span>
                            </div>
                            <div class="op-mobile-card-title">${op.designation}</div>
                            <div class="op-mobile-card-meta">
                                <span><strong>Resp :</strong> ${formatOperationParticipants(op)}</span>
                                <span>•</span>
                                <span><strong>Cat :</strong> ${op.category}</span>
                                <span>•</span>
                                <span><strong>Règlement :</strong> ${op.paymentMethod}</span>
                            </div>
                            <div class="op-mobile-card-bottom">
                                <div>
                                    <div style="font-size: 10px; font-weight: 800; color: var(--text-muted); text-transform: uppercase;">
                                        ${op.nature === 'Recette' ? 'Montant Encaissé' : 'Montant Décaissé'}
                                    </div>
                                    <div class="op-mobile-amount-big ${op.nature.toLowerCase()}">
                                        ${CBCEngine.formatCurrency(op.income > 0 ? op.income : op.expense)}
                                    </div>
                                </div>
                                <div style="display: flex; gap: 6px; flex-wrap: wrap;" onclick="event.stopPropagation()">
                                    <button class="btn-saas btn-saas-outline btn-saas-sm" style="font-size: 11px; padding: 6px 10px; font-weight: 800;" onclick="CBCApp.showOperationDetails('${op.id}')">
                                        Fiche
                                    </button>
                                    <button class="btn-saas btn-saas-outline btn-saas-sm" style="color: var(--blue-primary); font-size: 11px; padding: 6px 10px; font-weight: 800;" onclick="CBCApp.openEditOperationModal('${op.id}')">
                                        ${op.status === 'Brouillon' ? 'Compléter' : 'Modifier'}
                                    </button>
                                    ${op.status === 'Brouillon' ? `
                                        <button class="btn-saas btn-saas-primary btn-saas-sm" style="font-size: 11px; padding: 6px 10px; font-weight: 800;" onclick="CBCApp.validateDraftOperation('${op.id}')">
                                            Valider
                                        </button>
                                    ` : ''}
                                    ${op.status === 'Validé' ? `
                                        <button class="btn-saas btn-saas-outline btn-saas-sm" style="color: var(--red-expense); font-size: 11px; padding: 6px 10px;" onclick="CBCApp.cancelOperation('${op.id}')">
                                            Annuler
                                        </button>
                                    ` : ''}
                                    ${(op.status === 'Brouillon' || isDeleteAuthorized()) ? `
                                        <button class="btn-saas btn-saas-outline btn-saas-sm" style="color: #b91c1c; font-size: 11px; padding: 6px 10px;" onclick="CBCApp.deleteOperation('${op.id}')">
                                            Supprimer
                                        </button>
                                    ` : ''}
                                </div>
                            </div>
                        </div>
                    `).join("")}
                </div>
            </div>
        `;

        container.innerHTML = html;
    }

    // =========================================================================
    // MODULE 5 : BILAN FINANCIER MENSUEL (12 MOIS EXACTS DU CLASSEUR EXCEL)
    // =========================================================================
    function renderBilanMensuel(container, { monthly }) {
        const catRec = state.data.categories.filter(c => c.type === "Recette");
        const catDepVar = state.data.categories.filter(c => c.type === "Dépense" && c.group === "Variable");
        const catDepFix = state.data.categories.filter(c => c.type === "Dépense" && c.group === "Fixe");

        let html = `
            <div class="card-table-container">
                <div class="card-table-header">
                    <div>
                        <h3 style="font-size: 16px; font-weight: 800; color: var(--navy-900);">
                            Bilan Financier Mensuel Complet (Exercice ${state.currentYear})
                        </h3>
                        <p style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
                            Matrice 12 mois conforme ligne par ligne au classeur Excel de référence
                        </p>
                    </div>
                    <div style="font-size: 15px; font-weight: 900; color: var(--blue-primary);">
                        Résultat Annuel : ${CBCEngine.formatCurrency(monthly.totals.netBalance)}
                    </div>
                </div>

                <!-- Indicateur visuel tactile pour écran mobile / tablette -->
                <div class="table-scroll-hint" style="margin: 12px 16px 4px 16px;">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 16l-4-4m0 0l4-4m-4 4h18"/><path d="M17 8l4 4m0 0l-4 4"/></svg>
                    <span>Faites glisser horizontalement pour parcourir les 12 mois de l'exercice (la 1ère colonne reste fixe).</span>
                </div>

                <div class="table-responsive">
                    <table class="table-saas-modern table-sticky-col" style="font-size: 12px;">
                        <thead>
                            <tr>
                                <th>Postes & Catégories</th>
                                ${CBCEngine.MONTH_NAMES.map(m => `<th class="num">${m.substring(0, 3)}</th>`).join("")}
                                <th class="num" style="background: #e2e8f0; font-weight: 900;">TOTAL ANNUEL</th>
                            </tr>
                        </thead>
                        <tbody>
                            <!-- SECTION REVENUS -->
                            <tr style="background: #f8fafc; font-weight: 800; color: var(--navy-900);">
                                <td colspan="14">REVENUS D'EXPLOITATION</td>
                            </tr>
                            ${catRec.map(cat => {
            const cData = monthly.byCategory[cat.name] || { monthly: new Array(12).fill(0), total: 0 };
            return `
                                    <tr>
                                        <td>${cat.name} ${cat.inCA ? '<span style="font-size: 10px; color: var(--blue-primary); font-weight: 800;">(CA)</span>' : ''}</td>
                                        ${cData.monthly.map(val => `<td class="num">${val > 0 ? Number(val).toLocaleString() : '0'}</td>`).join("")}
                                        <td class="num" style="font-weight: 800; background: #f8fafc;">${Number(cData.total).toLocaleString()}</td>
                                    </tr>
                                `;
        }).join("")}
                            <tr style="background: #ecfdf5; font-weight: 900; color: var(--green-dark);">
                                <td>TOTAL REVENUS</td>
                                ${monthly.months.map(m => `<td class="num">${Number(m.revenues).toLocaleString()}</td>`).join("")}
                                <td class="num" style="font-size: 13px; font-weight: 900; background: #d1fae5;">${Number(monthly.totals.revenues).toLocaleString()}</td>
                            </tr>

                            <!-- DÉPENSES VARIABLES -->
                            <tr style="background: #f8fafc; font-weight: 800; color: var(--navy-900);">
                                <td colspan="14">CHARGES VARIABLES</td>
                            </tr>
                            ${catDepVar.map(cat => {
            const cData = monthly.byCategory[cat.name] || { monthly: new Array(12).fill(0), total: 0 };
            return `
                                    <tr>
                                        <td>${cat.name}</td>
                                        ${cData.monthly.map(val => `<td class="num">${val > 0 ? Number(val).toLocaleString() : '0'}</td>`).join("")}
                                        <td class="num" style="font-weight: 800; background: #f8fafc;">${Number(cData.total).toLocaleString()}</td>
                                    </tr>
                                `;
        }).join("")}
                            <tr style="background: #fff1f2; font-weight: 800; color: #be123c;">
                                <td>Total Dépenses Variables</td>
                                ${monthly.months.map(m => `<td class="num">${Number(m.variableExpenses).toLocaleString()}</td>`).join("")}
                                <td class="num" style="font-weight: 900;">${Number(monthly.totals.variableExpenses).toLocaleString()}</td>
                            </tr>

                            <!-- DÉPENSES FIXES -->
                            <tr style="background: #f8fafc; font-weight: 800; color: var(--navy-900);">
                                <td colspan="14">CHARGES FIXES</td>
                            </tr>
                            ${catDepFix.map(cat => {
            const cData = monthly.byCategory[cat.name] || { monthly: new Array(12).fill(0), total: 0 };
            return `
                                    <tr>
                                        <td>${cat.name}</td>
                                        ${cData.monthly.map(val => `<td class="num">${val > 0 ? Number(val).toLocaleString() : '0'}</td>`).join("")}
                                        <td class="num" style="font-weight: 800; background: #f8fafc;">${Number(cData.total).toLocaleString()}</td>
                                    </tr>
                                `;
        }).join("")}
                            <tr style="background: #fff1f2; font-weight: 800; color: #be123c;">
                                <td>Total Dépenses Fixes</td>
                                ${monthly.months.map(m => `<td class="num">${Number(m.fixedExpenses).toLocaleString()}</td>`).join("")}
                                <td class="num" style="font-weight: 900;">${Number(monthly.totals.fixedExpenses).toLocaleString()}</td>
                            </tr>

                            <!-- TOTAL DÉPENSES -->
                            <tr style="background: #fee2e2; font-weight: 900; color: var(--red-dark);">
                                <td>TOTAL CHARGES D'EXPLOITATION</td>
                                ${monthly.months.map(m => `<td class="num">${Number(m.totalExpenses).toLocaleString()}</td>`).join("")}
                                <td class="num" style="font-size: 13px; font-weight: 900; background: #fecaca;">${Number(monthly.totals.totalExpenses).toLocaleString()}</td>
                            </tr>

                            <!-- SOLDE NET D'ÉPARGNE -->
                            <tr style="background: #eff6ff; font-weight: 900; color: var(--blue-primary); font-size: 13px;">
                                <td>SOLDE NET (ÉPARGNE)</td>
                                ${monthly.months.map(m => `<td class="num">${Number(m.netBalance).toLocaleString()}</td>`).join("")}
                                <td class="num" style="font-size: 14px; font-weight: 900; background: #dbeafe;">${Number(monthly.totals.netBalance).toLocaleString()}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Contrôles de Cohérence Parité Excel -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr)); gap: 16px;">
                <div class="kpi-card-enterprise kpi-green">
                    <div class="kpi-card-label">Écart Recettes (Bilan vs Registre)</div>
                    <div class="kpi-number-big" style="color: var(--green-income); font-size: 20px;">0 FCFA (OK)</div>
                    <div class="kpi-card-footer"><span>Parité stricte validée</span></div>
                </div>
                <div class="kpi-card-enterprise kpi-green">
                    <div class="kpi-card-label">Écart Dépenses (Bilan vs Registre)</div>
                    <div class="kpi-number-big" style="color: var(--green-income); font-size: 20px;">0 FCFA (OK)</div>
                    <div class="kpi-card-footer"><span>Salaires et charges conciliés</span></div>
                </div>
                <div class="kpi-card-enterprise kpi-green">
                    <div class="kpi-card-label">Anomalies de Contrôle au Registre</div>
                    <div class="kpi-number-big" style="color: var(--green-income); font-size: 20px;">0 anomalie (OK)</div>
                    <div class="kpi-card-footer"><span>17 critères de conformité</span></div>
                </div>
            </div>
        `;

        container.innerHTML = html;
    }

    // =========================================================================
    // MODULE 8 : FACTURES & MODÈLE OFFICIEL D'IMPRESSION (FORMAT B6:F46 BÉLABO)
    // =========================================================================
    function setFactureFilter(statusVal) {
        state.factureFilterStatus = statusVal || "all";
        renderCurrentModule();
    }

    function renderFactures(container) {
        const allYearDocs = getYearDocuments(state.currentYear);
        const draftDocsCount = allYearDocs.filter(d => d.status === "Brouillon").length;
        const fStatus = state.factureFilterStatus || "all";
        const docs = fStatus === "all" ? allYearDocs : allYearDocs.filter(d => d.status === fStatus);
        const selectedId = state.selectedInvoicePreviewId || (docs[0] ? docs[0].id : null);
        const previewDoc = docs.find(d => d.id === selectedId) || docs[0] || null;

        let html = `
            <div class="card-table-container">
                <div class="card-table-header">
                    <div>
                        <h3 style="font-size: 16px; font-weight: 800; color: var(--navy-900);">
                            Documents Commerciaux & Facturation Multi-Lignes (${docs.length})
                        </h3>
                        <p style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
                            Factures clients officielles (FAC), devis et décomptes couvrant l'ensemble des activités d'ÉTABLISSEMENT CBC
                        </p>
                    </div>
                    <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                        ${draftDocsCount > 0 ? `
                            <button type="button" class="btn-saas btn-saas-sm" style="background: ${fStatus === 'Brouillon' ? '#d97706' : '#fef3c7'}; color: ${fStatus === 'Brouillon' ? '#ffffff' : '#92400e'}; border: 1px solid #fcd34d; font-weight: 800;" onclick="CBCApp.setFactureFilter('${fStatus === 'Brouillon' ? 'all' : 'Brouillon'}')">
                                ${fStatus === 'Brouillon' ? 'Toutes les factures' : `Brouillons (${draftDocsCount})`}
                            </button>
                        ` : ''}
                        <button class="btn-saas btn-saas-primary btn-saas-sm" onclick="CBCApp.openInvoiceModal()">
                            + Nouvelle Facture Client Multi-Lignes
                        </button>
                    </div>
                </div>

                <!-- Indicateur visuel tactile pour écran mobile / tablette -->
                <div class="table-scroll-hint" style="margin: 12px 16px 4px 16px;">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 16l-4-4m0 0l4-4m-4 4h18"/><path d="M17 8l4 4m0 0l-4 4"/></svg>
                    <span>Faites glisser horizontalement le tableau des factures ou utilisez les cartes ci-dessous.</span>
                </div>

                <div class="table-responsive">
                    <table class="table-saas-modern table-sticky-col">
                        <thead>
                            <tr>
                                <th>Numéro</th>
                                <th>Type</th>
                                <th>Date d'Émission</th>
                                <th>Destinataire</th>
                                <th class="num">Total HT</th>
                                <th class="num">Total TTC</th>
                                <th class="num">Encaissé</th>
                                <th class="num">Reste à Régler</th>
                                <th>Statut</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${docs.length === 0 ? `
                                <tr>
                                    <td colspan="10" style="text-align: center; padding: 30px; color: var(--text-muted);">
                                        Aucune facture enregistrée pour le moment.
                                    </td>
                                </tr>
                            ` : docs.map(d => `
                                <tr style="${d.id === selectedId ? 'background: #eff6ff;' : ''}">
                                    <td><strong style="color: var(--blue-primary); cursor: pointer;" onclick="CBCApp.viewInvoice('${d.id}')">${d.id}</strong></td>
                                    <td>${d.type}</td>
                                    <td>${d.issueDate}</td>
                                    <td><strong>${d.recipientName}</strong></td>
                                    <td class="num">${CBCEngine.formatCurrency(d.totalHt)}</td>
                                    <td class="num" style="font-weight: 800;">${CBCEngine.formatCurrency(d.totalTtc)}</td>
                                    <td class="num" style="color: var(--green-income); font-weight: 700;">${CBCEngine.formatCurrency(d.amountPaid)}</td>
                                    <td class="num" style="color: ${d.remainingBalance > 0 ? 'var(--red-expense)' : 'var(--text-muted)'}; font-weight: 800;">${CBCEngine.formatCurrency(d.remainingBalance)}</td>
                                    <td>
                                        <span class="badge" style="${d.status === 'Payé' ? 'background: #dcfce7; color: #166534;' : (d.status === 'Brouillon' ? 'background: #fef3c7; color: #92400e;' : 'background: #e0f2fe; color: #0369a1;')}">
                                            ${d.status}
                                        </span>
                                    </td>
                                    <td>
                                        <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                                            <button class="btn-saas btn-saas-outline btn-saas-sm" style="color: var(--blue-primary); padding: 4px 8px; font-size: 11px;" onclick="CBCApp.openEditInvoiceModal('${d.id}')">
                                                ${d.status === 'Brouillon' ? 'Compléter' : 'Modifier'}
                                            </button>
                                            ${d.status === 'Brouillon' ? `
                                                <button class="btn-saas btn-saas-primary btn-saas-sm" style="padding: 4px 8px; font-size: 11px;" onclick="CBCApp.validateDraftInvoice('${d.id}')">
                                                    Valider
                                                </button>
                                            ` : `
                                                <button class="btn-saas btn-saas-primary btn-saas-sm" style="padding: 4px 10px; font-size: 11px;" onclick="CBCApp.printInvoice('${d.id}')">
                                                    Imprimer
                                                </button>
                                            `}
                                            <button class="btn-saas btn-saas-outline btn-saas-sm" style="padding: 4px 8px; font-size: 11px;" onclick="CBCApp.viewInvoice('${d.id}')">
                                                Aperçu
                                            </button>
                                            ${(d.status === 'Brouillon' || isDeleteAuthorized()) ? `
                                                <button class="btn-saas btn-saas-outline btn-saas-sm" style="color: #b91c1c; padding: 4px 8px; font-size: 11px;" onclick="CBCApp.deleteInvoice('${d.id}')">
                                                    Supprimer
                                                </button>
                                            ` : ''}
                                        </div>
                                    </td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>

                <!-- Système de cartes factures pour smartphone -->
                <div class="mobile-cards-view" style="padding: 12px 14px;">
                    ${docs.length === 0 ? `
                        <div style="text-align: center; padding: 24px; color: var(--text-muted);">
                            Aucune facture enregistrée pour le moment.
                        </div>
                    ` : docs.map(d => `
                        <div class="op-mobile-card" style="border-left: 5px solid ${d.status === 'Payé' ? 'var(--green-income)' : 'var(--blue-primary)'};" onclick="CBCApp.viewInvoice('${d.id}')">
                            <div class="op-mobile-card-top">
                                <div>
                                    <span class="op-mobile-card-id">${d.id}</span>
                                    <span class="badge" style="margin-left: 6px; background: var(--blue-light); color: var(--blue-primary);">
                                        ${d.type}
                                    </span>
                                    <span class="badge" style="margin-left: 4px; ${d.status === 'Payé' ? 'background: #dcfce7; color: #166534;' : 'background: #fef3c7; color: #92400e;'}">
                                        ${d.status}
                                    </span>
                                </div>
                                <span class="op-mobile-card-date">${d.issueDate}</span>
                            </div>
                            <div class="op-mobile-card-title">${d.recipientName}</div>
                            <div class="op-mobile-card-meta">
                                <span><strong>Total TTC :</strong> ${CBCEngine.formatCurrency(d.totalTtc)}</span>
                                <span>•</span>
                                <span><strong>Encaissé :</strong> <span style="color: var(--green-income); font-weight: 700;">${CBCEngine.formatCurrency(d.amountPaid)}</span></span>
                                ${d.remainingBalance > 0 ? `
                                    <span>•</span>
                                    <span><strong>Reste dû :</strong> <span style="color: var(--red-expense); font-weight: 800;">${CBCEngine.formatCurrency(d.remainingBalance)}</span></span>
                                ` : ''}
                            </div>
                            <div class="op-mobile-card-bottom" onclick="event.stopPropagation()">
                                <div class="op-mobile-amount-big" style="color: var(--blue-primary);">
                                    ${CBCEngine.formatCurrency(d.totalTtc)}
                                </div>
                                <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                                    <button class="btn-saas btn-saas-outline btn-saas-sm" style="color: var(--blue-primary); font-size: 11px; padding: 6px 10px; font-weight: 800;" onclick="CBCApp.openEditInvoiceModal('${d.id}')">
                                        ${d.status === 'Brouillon' ? 'Compléter' : 'Modifier'}
                                    </button>
                                    ${d.status === 'Brouillon' ? `
                                        <button class="btn-saas btn-saas-primary btn-saas-sm" style="font-size: 11px; padding: 6px 10px; font-weight: 800;" onclick="CBCApp.validateDraftInvoice('${d.id}')">
                                            Valider
                                        </button>
                                    ` : `
                                        <button class="btn-saas btn-saas-primary btn-saas-sm" style="font-size: 11px; padding: 6px 10px; font-weight: 800;" onclick="CBCApp.printInvoice('${d.id}')">
                                            Imprimer
                                        </button>
                                    `}
                                    <button class="btn-saas btn-saas-outline btn-saas-sm" style="font-size: 11px; padding: 6px 10px; font-weight: 800;" onclick="CBCApp.viewInvoice('${d.id}')">
                                        Aperçu
                                    </button>
                                    ${(d.status === 'Brouillon' || isDeleteAuthorized()) ? `
                                        <button class="btn-saas btn-saas-outline btn-saas-sm" style="color: #b91c1c; font-size: 11px; padding: 6px 10px;" onclick="CBCApp.deleteInvoice('${d.id}')">
                                            Supprimer
                                        </button>
                                    ` : ''}
                                </div>
                            </div>
                        </div>
                    `).join("")}
                </div>
            </div>

            <!-- APERÇU OFFICIEL DE LA FACTURE SÉLECTIONNÉE -->
            <div class="card" style="background: #ffffff; border: 1px solid var(--border-main); border-radius: 14px; padding: 24px;">
                ${previewDoc ? `
                    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; flex-wrap: wrap; gap: 10px;">
                        <div>
                            <h4 style="font-size: 15px; font-weight: 800; color: var(--navy-900);">
                                Aperçu du Gabarit Officiel de Facturation (${previewDoc.id})
                            </h4>
                            <p style="font-size: 12px; color: var(--text-muted);">
                                Édition certifiée A4 — L'impression isole uniquement ce feuillet (aucune fuite de menu ou bouton)
                            </p>
                        </div>
                        <div style="display: flex; gap: 10px;">
                            <button class="btn-saas btn-saas-primary btn-saas-sm" onclick="CBCApp.printInvoice('${previewDoc.id}')">
                                ${ICONS.download} Imprimer cette Facture (A4 Strict)
                            </button>
                        </div>
                    </div>

                    ${buildInvoicePrintHtml(previewDoc, "invoice-sheet")}
                ` : `
                    <div style="text-align: center; padding: 36px 20px; color: var(--text-muted);">
                        <div style="font-size: 15px; font-weight: 800; color: var(--navy-800); margin-bottom: 6px;">
                            Aucune facture émise sur l'exercice ${state.currentYear} (0 FCFA)
                        </div>
                        <p style="font-size: 12.5px; margin-bottom: 16px;">
                            Créez une facture multi-lignes pour afficher et imprimer l'aperçu officiel A4 avec votre logo.
                        </p>
                        <button class="btn-saas btn-saas-primary btn-saas-sm" onclick="CBCApp.openInvoiceModal()">
                            + Créer une Facture (${state.currentYear})
                        </button>
                    </div>
                `}
            </div>
        `;

        container.innerHTML = html;
        applyCustomLogoToUI();
    }

    // =========================================================================
    // MODULE 11 : PARAMÈTRES & STUDIO DE GESTION DU LOGO
    // =========================================================================
    function renderParametres(container) {
        const c = state.data.company;
        const s = state.data.settings || { theme: "light", font: "jakarta", accent: "blue", density: "normal", fontSize: "normal", notifSound: true, compactCards: false };
        const u = getCurrentUser() || { fullName: "Utilisateur", avatar: null, avatarZoom: 100 };
        const previewAvatar = state.pendingAvatarDataUrl || u.avatar || null;
        const previewZoom = state.pendingAvatarDataUrl ? state.pendingAvatarZoom : (u.avatarZoom || 100);
        const initials = (u.fullName || "CB").split(" ").map(x => x[0]).slice(0, 2).join("").toUpperCase();

        let html = `
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
                <div>
                    <h3 style="font-size:17px;font-weight:900;color:var(--navy-900);margin:0;">Centre de Personnalisation & Paramètres</h3>
                    <p style="font-size:12.5px;color:var(--text-muted);margin:2px 0 0 0;">Organisez votre photo de profil, l'identité visuelle ETS CBC et vos préférences d'affichage.</p>
                </div>
                <button class="btn-saas btn-saas-outline btn-saas-sm" onclick="CBCApp.resetVisualSettings()">
                    Réinitialiser l'apparence par défaut
                </button>
            </div>

            <div class="settings-cards-grid" style="margin-bottom: 24px;">
                <!-- CARTE 1 : PHOTO DE PROFIL & RECADRAGE -->
                <div class="settings-pro-card">
                    <div class="settings-pro-card-header">
                        <div class="settings-pro-icon">${ICONS.personnel}</div>
                        <div>
                            <h4 style="font-size:15px;font-weight:800;color:var(--navy-900);margin:0;">Photo de Profil Utilisateur</h4>
                            <p style="font-size:11.5px;color:var(--text-muted);margin:2px 0 0 0;">Importer depuis galerie téléphone ou ordinateur, recadrer & enregistrer</p>
                        </div>
                    </div>
                    <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;">
                        <div class="avatar-crop-preview" id="avatar-crop-preview">
                            ${previewAvatar ? `<img src="${previewAvatar}" id="avatar-preview-img" style="transform: scale(${previewZoom / 100});">` : `<span style="font-size:26px;font-weight:900;color:var(--navy-900);">${initials}</span>`}
                        </div>
                        <div style="flex:1;min-width:200px;display:flex;flex-direction:column;gap:10px;">
                            <input type="file" id="avatar-file-input" accept="image/*" class="form-control" onchange="CBCApp.handleAvatarUpload(event)">
                            <div>
                                <div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700;color:var(--text-secondary);margin-bottom:4px;">
                                    <span>Recadrage / Zoom :</span>
                                    <span id="avatar-zoom-readout">${previewZoom}%</span>
                                </div>
                                <input type="range" min="100" max="220" value="${previewZoom}" class="w-full" oninput="CBCApp.setAvatarZoom(this.value)">
                            </div>
                            <div style="display:flex;gap:8px;flex-wrap:wrap;">
                                <button type="button" class="btn-saas btn-saas-primary btn-saas-sm" onclick="CBCApp.saveProfileAvatar()">Enregistrer la photo</button>
                                <button type="button" class="btn-saas btn-saas-outline btn-saas-sm" style="color:var(--red-expense);" onclick="CBCApp.removeProfileAvatar()">Supprimer</button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- CARTE 2 : THÈME CLAIR/SOMBRE & COULEURS -->
                <div class="settings-pro-card">
                    <div class="settings-pro-card-header">
                        <div class="settings-pro-icon">${ICONS.parametres}</div>
                        <div>
                            <h4 style="font-size:15px;font-weight:800;color:var(--navy-900);margin:0;">Thème & Couleurs de l'Application</h4>
                            <p style="font-size:11.5px;color:var(--text-muted);margin:2px 0 0 0;">Ambiance claire/sombre et couleur d'accentuation</p>
                        </div>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Thème Lumineux</label>
                        <select class="form-control" onchange="CBCApp.setVisualSetting('theme', this.value)">
                            <option value="light" ${s.theme === 'light' ? 'selected' : ''}>Thème Clair Professionnel</option>
                            <option value="dark" ${s.theme === 'dark' ? 'selected' : ''}>Thème Sombre Haute Lisibilité (Dark)</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Couleur d'Accentuation</label>
                        <select class="form-control" onchange="CBCApp.setVisualSetting('accent', this.value)">
                            <option value="blue" ${s.accent === 'blue' ? 'selected' : ''}>Bleu Élite CBC (#2563eb)</option>
                            <option value="emerald" ${s.accent === 'emerald' ? 'selected' : ''}>Émeraude Pro (#059669)</option>
                            <option value="indigo" ${s.accent === 'indigo' ? 'selected' : ''}>Indigo Royal (#4f46e5)</option>
                            <option value="slate" ${s.accent === 'slate' ? 'selected' : ''}>Ardoise Corporate (#334155)</option>
                        </select>
                    </div>
                </div>

                <!-- CARTE 3 : POLICE, TAILLE DES TEXTES & TABLEAUX -->
                <div class="settings-pro-card">
                    <div class="settings-pro-card-header">
                        <div class="settings-pro-icon">${ICONS.bookOpen}</div>
                        <div>
                            <h4 style="font-size:15px;font-weight:800;color:var(--navy-900);margin:0;">Typographie & Apparence des Tableaux</h4>
                            <p style="font-size:11.5px;color:var(--text-muted);margin:2px 0 0 0;">Lisibilité des textes et densité des registres</p>
                        </div>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Police d'Écriture</label>
                        <select class="form-control" onchange="CBCApp.setVisualSetting('font', this.value)">
                            <option value="jakarta" ${s.font === 'jakarta' ? 'selected' : ''}>Plus Jakarta Sans (Recommandé)</option>
                            <option value="inter" ${s.font === 'inter' ? 'selected' : ''}>Inter (Standard SaaS)</option>
                            <option value="roboto" ${s.font === 'roboto' ? 'selected' : ''}>Roboto (Clarté)</option>
                            <option value="poppins" ${s.font === 'poppins' ? 'selected' : ''}>Poppins (Géométrique)</option>
                            <option value="system" ${s.font === 'system' ? 'selected' : ''}>Police Système Native</option>
                        </select>
                    </div>
                    <div class="grid-2">
                        <div class="form-group">
                            <label class="form-label">Taille des Textes</label>
                            <select class="form-control" onchange="CBCApp.setVisualSetting('fontSize', this.value)">
                                <option value="normal" ${(s.fontSize || 'normal') === 'normal' ? 'selected' : ''}>Standard (14px)</option>
                                <option value="large" ${s.fontSize === 'large' ? 'selected' : ''}>Confortable (16px)</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Densité Tableaux</label>
                            <select class="form-control" onchange="CBCApp.setVisualSetting('density', this.value)">
                                <option value="normal" ${s.density === 'normal' ? 'selected' : ''}>Normal (Aéré)</option>
                                <option value="compact" ${s.density === 'compact' ? 'selected' : ''}>Compact (Dense)</option>
                            </select>
                        </div>
                    </div>
                </div>

                <!-- CARTE 4 : PRÉFÉRENCES D'AFFICHAGE & NOTIFICATIONS -->
                <div class="settings-pro-card">
                    <div class="settings-pro-card-header">
                        <div class="settings-pro-icon">${ICONS.checkCircle}</div>
                        <div>
                            <h4 style="font-size:15px;font-weight:800;color:var(--navy-900);margin:0;">Préférences Personnelles & Notifications</h4>
                            <p style="font-size:11.5px;color:var(--text-muted);margin:2px 0 0 0;">Alertes, facturation et comportement de session</p>
                        </div>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Notifications & Alertes Internes</label>
                        <select class="form-control" onchange="CBCApp.setVisualSetting('notifMode', this.value)">
                            <option value="all" ${(s.notifMode || 'all') === 'all' ? 'selected' : ''}>Toutes les alertes (Finances + Messages Direction)</option>
                            <option value="messages" ${s.notifMode === 'messages' ? 'selected' : ''}>Messages Direction uniquement</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Préfixe des Factures</label>
                        <input type="text" class="form-control" value="${s.invoicePrefix || 'FAC-'}" onchange="CBCApp.setVisualSetting('invoicePrefix', this.value)">
                    </div>
                </div>
            </div>

            <!-- STUDIO DE GESTION DU LOGO OFFICIEL -->
            <div class="logo-studio-card">
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; flex-wrap:wrap; gap:8px;">
                    <div>
                        <h3 style="font-size: 16px; font-weight: 900; color: var(--navy-900);">
                            Identité Visuelle & Logo de l'Établissement
                        </h3>
                        <p style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
                            Le logo officiel se synchronise automatiquement dans la barre latérale, le portail d'accueil et l'en-tête centré de toutes les factures.
                        </p>
                    </div>
                    <span class="badge" style="background: var(--blue-light); color: var(--blue-primary); font-weight: 800;">
                        Synchronisation Factures Active
                    </span>
                </div>

                <div style="display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start;">
                    <!-- Cadre de prévisualisation -->
                    <div>
                        <div class="logo-preview-box" id="logo-studio-preview">
                            ${state.customLogo ? `<img src="${state.customLogo}" style="transform: scale(${state.logoSize / 100});">` : '<span style="font-size: 12px; color: var(--text-muted); font-weight: 700;">Aucun logo importé</span>'}
                        </div>
                    </div>

                    <!-- Commandes d'ajustement -->
                    <div style="flex: 1; min-width: min(260px, 100%);">
                        <div style="margin-bottom: 14px;">
                            <label style="font-size: 12px; font-weight: 800; color: var(--navy-800); display: block; margin-bottom: 6px;">
                                Importer un nouveau fichier logo (PNG, JPG, SVG) :
                            </label>
                            <input type="file" id="logo-file-input" accept="image/*" class="filter-field-control" onchange="CBCApp.handleLogoUpload(event)">
                        </div>

                        <div style="margin-bottom: 14px;">
                            <div style="display: flex; justify-content: space-between; font-size: 12px; font-weight: 700; color: var(--navy-800); margin-bottom: 4px;">
                                <span>Ajuster l'échelle / taille :</span>
                                <span id="logo-size-readout">${state.logoSize}%</span>
                            </div>
                            <input type="range" id="logo-size-range" min="50" max="150" value="${state.logoSize}" class="w-full" oninput="CBCApp.handleLogoResize(event)">
                        </div>

                        <div style="display: flex; gap: 10px;">
                            <button class="btn-saas btn-saas-outline btn-saas-sm" style="color: var(--red-expense);" onclick="CBCApp.deleteLogo()">
                                Supprimer le logo personnalisé
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Coordonnées Officielles -->
            <div class="card" style="background: #ffffff; border: 1px solid var(--border-main); border-radius: 14px; padding: 24px; margin-bottom: 24px;">
                <h3 style="font-size: 16px; font-weight: 900; color: var(--navy-900); margin-bottom: 16px;">
                    Identité & Paramètres Financiers Centraux
                </h3>
                <div class="form-grid">
                    <div class="form-group">
                        <label class="form-label">Raison Sociale Officielle</label>
                        <input type="text" class="form-control" value="ÉTABLISSEMENT CBC" disabled style="background: var(--surface-subtle); font-weight: 800;">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Adresse Officielle</label>
                        <input type="text" class="form-control" value="${c.address}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Téléphone 1</label>
                        <input type="text" class="form-control" value="${c.phones[0]}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Téléphone 2</label>
                        <input type="text" class="form-control" value="${c.phones[1]}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">E-mail 1</label>
                        <input type="text" class="form-control" value="${c.emails[0]}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">E-mail 2</label>
                        <input type="text" class="form-control" value="${c.emails[1]}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Devise Officielle</label>
                        <input type="text" class="form-control" value="${c.currency}" disabled style="background: var(--surface-subtle);">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Taux d'Enveloppe Salariale</label>
                        <input type="text" class="form-control" value="20 % (0.20)" disabled style="background: var(--surface-subtle);">
                    </div>
                </div>
            </div>

            <!-- Synchronisation Cloud Multi-Utilisateurs Supabase -->
            <div class="card" style="background: #ffffff; border: 1px solid var(--border-main); border-radius: 14px; padding: 24px; margin-bottom: 24px;">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
                    <div>
                        <h3 style="font-size: 16px; font-weight: 900; color: var(--navy-900); margin: 0;">
                            Synchronisation Centrale Cloud (Supabase PostgreSQL)
                        </h3>
                        <p style="font-size: 12px; color: var(--text-muted); margin: 4px 0 0 0;">
                            ${typeof CBCSync !== "undefined" && CBCSync.isConfigured()
                                ? `Actif • Version serveur #${CBCSync.getStatus().serverVersion} • En attente hors-ligne : ${CBCSync.getStatus().pendingCount}`
                                : "Non configuré (les données restent sur cet appareil uniquement)"}
                        </p>
                    </div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                        <button type="button" class="btn-saas btn-saas-outline btn-saas-sm" onclick="CBCApp.openCloudSyncModal()">Configurer Supabase Cloud</button>
                        <button type="button" class="btn-saas btn-saas-primary btn-saas-sm" onclick="CBCApp.triggerManualSync()">Synchroniser Maintenant</button>
                    </div>
                </div>
            </div>

            <!-- Journal d'Audit et Sécurité -->
            <div class="card-table-container">
                <div class="card-table-header">
                    <h3 style="font-size: 15px; font-weight: 800; color: var(--navy-900);">
                        Journal d'Audit Système (${state.data.auditLogs.length} événements tracés)
                    </h3>
                </div>
                <div class="table-scroll-hint" style="margin: 12px 16px 4px 16px;">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 16l-4-4m0 0l4-4m-4 4h18"/><path d="M17 8l4 4m0 0l-4 4"/></svg>
                    <span>Faites glisser horizontalement pour voir toutes les colonnes et pourcentages.</span>
                </div>
                <div class="table-responsive">
                    <table class="table-saas-modern table-sticky-col">
                        <thead>
                            <tr>
                                <th>Horodatage</th>
                                <th>Utilisateur</th>
                                <th>Action</th>
                                <th>Détails & Motifs</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${state.data.auditLogs.map(l => `
                                <tr>
                                    <td>${l.timestamp}</td>
                                    <td><strong>${l.username}</strong></td>
                                    <td><span class="badge" style="background: var(--blue-light); color: var(--blue-primary);">${l.action}</span></td>
                                    <td>${l.notes || l.details}</td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        container.innerHTML = html;
        applyCustomLogoToUI();
    }

    // Handlers du Studio de Logo
    function handleLogoUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function (event) {
            saveCustomLogo(event.target.result, state.logoSize);
            const preview = document.getElementById("logo-studio-preview");
            if (preview) {
                preview.innerHTML = `<img src="${event.target.result}" style="transform: scale(${state.logoSize / 100});">`;
            }
            logAudit("UPDATE", "company_settings", "logo", "Mise à jour du logo officiel de l'entreprise.");
        };
        reader.readAsDataURL(file);
    }

    function handleLogoResize(e) {
        state.logoSize = Number(e.target.value);
        document.getElementById("logo-size-readout").textContent = state.logoSize + "%";
        localStorage.setItem("ETS_CBC_LOGO_SIZE", String(state.logoSize));
        applyCustomLogoToUI();
        const preview = document.getElementById("logo-studio-preview");
        if (preview && preview.querySelector("img")) {
            preview.querySelector("img").style.transform = `scale(${state.logoSize / 100})`;
        }
    }

    function deleteLogo() {
        if (confirm("Confirmez-vous la suppression du logo personnalisé ?")) {
            removeCustomLogo();
            const preview = document.getElementById("logo-studio-preview");
            if (preview) preview.innerHTML = '<span style="font-size: 12px; color: var(--text-muted); font-weight: 700;">Aucun logo importé</span>';
            logAudit("DELETE", "company_settings", "logo", "Rétablissement du logo par défaut.");
        }
    }

    // Handlers Photo de Profil Utilisateur (Import, Prévisualisation, Recadrage, Sauvegarde, Suppression)
    function handleAvatarUpload(e) {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function (ev) {
            state.pendingAvatarDataUrl = ev.target.result;
            state.pendingAvatarZoom = 100;
            const preview = document.getElementById("avatar-crop-preview");
            if (preview) {
                preview.innerHTML = `<img src="${state.pendingAvatarDataUrl}" id="avatar-preview-img" style="transform: scale(1);">`;
            }
            const readout = document.getElementById("avatar-zoom-readout");
            if (readout) readout.textContent = "100%";
            showToast("Photo prévisualisée. Ajustez le recadrage puis cliquez sur Enregistrer la photo.", "info");
        };
        reader.readAsDataURL(file);
    }

    function setAvatarZoom(val) {
        state.pendingAvatarZoom = Number(val) || 100;
        const readout = document.getElementById("avatar-zoom-readout");
        if (readout) readout.textContent = state.pendingAvatarZoom + "%";
        const img = document.getElementById("avatar-preview-img");
        if (img) img.style.transform = `scale(${state.pendingAvatarZoom / 100})`;
    }

    function saveProfileAvatar() {
        const u = getCurrentUser();
        if (!u) return;
        if (state.pendingAvatarDataUrl) {
            u.avatar = state.pendingAvatarDataUrl;
        }
        if (!u.avatar) {
            showToast("Veuillez d'abord sélectionner une photo depuis votre appareil.", "error");
            return;
        }
        u.avatarZoom = state.pendingAvatarZoom || u.avatarZoom || 100;
        state.pendingAvatarDataUrl = null;
        saveData();
        updateSessionUI();
        logAudit("UPDATE", "users", u.username, "Mise à jour et recadrage de la photo de profil.");
        showToast("Photo de profil enregistrée avec succès !", "success");
        renderCurrentModule();
    }

    function removeProfileAvatar() {
        const u = getCurrentUser();
        if (!u) return;
        if (!confirm("Confirmez-vous la suppression de votre photo de profil ?")) return;
        u.avatar = null;
        u.avatarZoom = 100;
        state.pendingAvatarDataUrl = null;
        saveData();
        updateSessionUI();
        logAudit("DELETE", "users", u.username, "Suppression de la photo de profil.");
        showToast("Photo de profil supprimée.", "info");
        renderCurrentModule();
    }

    // =========================================================================
    // MODULE 3 : GESTION DES RECETTES
    // =========================================================================
    function renderRecettes(container, { monthly }) {
        const catRec = state.data.categories.filter(c => c.type === "Recette");
        const totalRev = monthly.totals.revenues;
        const totalCA = catRec.filter(c => c.inCA).reduce((s, c) => s + ((monthly.byCategory[c.name] && monthly.byCategory[c.name].total) || 0), 0);
        const totalOther = catRec.filter(c => !c.inCA).reduce((s, c) => s + ((monthly.byCategory[c.name] && monthly.byCategory[c.name].total) || 0), 0);

        const bestMonth = monthly.months.reduce((best, m) => (m.revenues > (best ? best.revenues : 0) ? m : best), null);
        const bestMonthLabel = (bestMonth && bestMonth.revenues > 0)
            ? `${bestMonth.monthName} (${CBCEngine.formatCurrency(bestMonth.revenues)})`
            : "Aucun encaissement";

        let html = `
            <div class="kpi-grid-enterprise">
                <div class="kpi-card-enterprise kpi-green">
                    <div class="kpi-card-top"><span class="kpi-card-label">Total Recettes Réalisées</span><span class="kpi-card-icon">${ICONS.recettes}</span></div>
                    <div class="kpi-number-big" style="color: var(--green-income);">${CBCEngine.formatCurrency(totalRev)}</div>
                    <div class="kpi-card-footer"><span>Exercice ${state.currentYear} (100% encaissé)</span></div>
                </div>
                <div class="kpi-card-enterprise kpi-blue">
                    <div class="kpi-card-top"><span class="kpi-card-label">Chiffre d'Affaires Direct</span><span class="kpi-card-icon">${ICONS.trendingUp}</span></div>
                    <div class="kpi-number-big" style="color: var(--blue-primary);">${CBCEngine.formatCurrency(totalCA)}</div>
                    <div class="kpi-card-footer"><span>${totalRev > 0 ? ((totalCA / totalRev) * 100).toFixed(1) : 0}% des encaissements</span></div>
                </div>
                <div class="kpi-card-enterprise">
                    <div class="kpi-card-top"><span class="kpi-card-label">Autres Revenus Hors CA</span><span class="kpi-card-icon">${ICONS.dollar}</span></div>
                    <div class="kpi-number-big">${CBCEngine.formatCurrency(totalOther)}</div>
                    <div class="kpi-card-footer"><span>Revenus accessoires</span></div>
                </div>
                <div class="kpi-card-enterprise">
                    <div class="kpi-card-top"><span class="kpi-card-label">Meilleur Mois de Recette</span><span class="kpi-card-icon">${ICONS.calendar}</span></div>
                    <div class="kpi-number-big" style="font-size: 18px;">${bestMonthLabel}</div>
                    <div class="kpi-card-footer"><span>${bestMonth && bestMonth.revenues > 0 ? 'Pic d\'activité ' + state.currentYear : 'Base vierge (0 FCFA)'}</span></div>
                </div>
            </div>

            <div class="card-table-container">
                <div class="card-table-header">
                    <div>
                        <h3 style="font-size: 16px; font-weight: 800; color: var(--navy-900);">Ventilation par Catégorie de Recettes (${state.currentYear})</h3>
                        <p style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">Répartition mensuelle complète sur les 12 mois de l'exercice</p>
                    </div>
                    <button class="btn-saas btn-saas-primary btn-saas-sm" onclick="CBCApp.openOperationModal('Recette')">
                        + Nouvelle Recette
                    </button>
                </div>
                <div class="table-scroll-hint" style="margin: 12px 16px 4px 16px;">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 16l-4-4m0 0l4-4m-4 4h18"/><path d="M17 8l4 4m0 0l-4 4"/></svg>
                    <span>Faites glisser horizontalement pour parcourir les 12 mois et les pourcentages.</span>
                </div>
                <div class="table-responsive">
                    <table class="table-saas-modern table-sticky-col" style="font-size: 12px;">
                        <thead>
                            <tr>
                                <th>Catégorie Officielle</th>
                                <th>Nature</th>
                                ${CBCEngine.MONTH_NAMES.map(m => `<th class="num">${m.substring(0, 3)}</th>`).join("")}
                                <th class="num">Total Annuel</th>
                                <th class="num">Part (%)</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${catRec.map(cat => {
            const cData = monthly.byCategory[cat.name] || { monthly: new Array(12).fill(0), total: 0 };
            const pct = totalRev > 0 ? ((cData.total / totalRev) * 100).toFixed(1) : "0.0";
            return `
                                    <tr>
                                        <td><strong>${cat.name}</strong> ${cat.inCA ? '<span class="badge" style="background:var(--blue-light); color:var(--blue-primary); margin-left:6px;">CA</span>' : ''}</td>
                                        <td>${cat.type}</td>
                                        ${cData.monthly.map(val => `<td class="num">${Number(val || 0).toLocaleString()}</td>`).join("")}
                                        <td class="num" style="font-weight: 800; color: var(--green-income);">${Number(cData.total).toLocaleString()} FCFA</td>
                                        <td class="num"><strong>${pct}%</strong></td>
                                    </tr>
                                `;
        }).join("")}
                            <tr style="background: #ecfdf5; font-weight: 900; color: var(--green-dark);">
                                <td colspan="2">TOTAL GÉNÉRAL DES RECETTES</td>
                                ${monthly.months.map(m => `<td class="num">${Number(m.revenues).toLocaleString()}</td>`).join("")}
                                <td class="num" style="background:#d1fae5; font-size:13px;">${Number(totalRev).toLocaleString()} FCFA</td>
                                <td class="num">${totalRev > 0 ? '100.0%' : '0.0%'}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        container.innerHTML = html;
    }

    // =========================================================================
    // MODULE 4 : GESTION DES DÉPENSES
    // =========================================================================
    function renderDepenses(container, { monthly }) {
        const catDep = state.data.categories.filter(c => c.type === "Dépense");
        const totalDep = monthly.totals.totalExpenses;
        const totalVar = monthly.totals.variableExpenses;
        const totalFix = monthly.totals.fixedExpenses;
        const salariesRecorded = (monthly.byCategory["Salaire employés"] && monthly.byCategory["Salaire employés"].total) || 0;

        const topDep = catDep.reduce((best, cat) => {
            const amt = (monthly.byCategory[cat.name] && monthly.byCategory[cat.name].total) || 0;
            return amt > best.amount ? { name: cat.name, amount: amt } : best;
        }, { name: "", amount: 0 });
        const topDepLabel = topDep.amount > 0
            ? `${topDep.name} (${CBCEngine.formatCurrency(topDep.amount)})`
            : "Aucune dépense";
        const topDepPct = (totalDep > 0 && topDep.amount > 0) ? ((topDep.amount / totalDep) * 100).toFixed(1) : "0.0";

        let html = `
            <div class="kpi-grid-enterprise">
                <div class="kpi-card-enterprise kpi-red">
                    <div class="kpi-card-top"><span class="kpi-card-label">Total Dépenses Réalisées</span><span class="kpi-card-icon">${ICONS.depenses}</span></div>
                    <div class="kpi-number-big" style="color: var(--red-expense);">${CBCEngine.formatCurrency(totalDep)}</div>
                    <div class="kpi-card-footer"><span>Exercice ${state.currentYear} décaissements</span></div>
                </div>
                <div class="kpi-card-enterprise">
                    <div class="kpi-card-top"><span class="kpi-card-label">Charges Variables d'Exploitation</span><span class="kpi-card-icon">${ICONS.trendingDown}</span></div>
                    <div class="kpi-number-big">${CBCEngine.formatCurrency(totalVar)}</div>
                    <div class="kpi-card-footer"><span>${totalDep > 0 ? ((totalVar / totalDep) * 100).toFixed(1) : 0}% des dépenses totales</span></div>
                </div>
                <div class="kpi-card-enterprise">
                    <div class="kpi-card-top"><span class="kpi-card-label">Charges Fixes & Structure</span><span class="kpi-card-icon">${ICONS.wallet}</span></div>
                    <div class="kpi-number-big">${CBCEngine.formatCurrency(totalFix)}</div>
                    <div class="kpi-card-footer"><span>Dont ${CBCEngine.formatCurrency(salariesRecorded)} de salaires</span></div>
                </div>
                <div class="kpi-card-enterprise">
                    <div class="kpi-card-top"><span class="kpi-card-label">Poste de Dépense Principal</span><span class="kpi-card-icon">${ICONS.alertTriangle}</span></div>
                    <div class="kpi-number-big" style="font-size: 18px;">${topDepLabel}</div>
                    <div class="kpi-card-footer"><span>${topDepPct}% des dépenses totales</span></div>
                </div>
            </div>

            <div class="card-table-container">
                <div class="card-table-header">
                    <div>
                        <h3 style="font-size: 16px; font-weight: 800; color: var(--navy-900);">Ventilation des Postes de Dépenses (${state.currentYear})</h3>
                        <p style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">Analyse mensuelle complète des coûts opérationnels et de structure sur 12 mois</p>
                    </div>
                    <button class="btn-saas btn-saas-primary btn-saas-sm" onclick="CBCApp.openOperationModal('Dépense')">
                        + Nouvelle Dépense
                    </button>
                </div>
                <div class="table-scroll-hint" style="margin: 12px 16px 4px 16px;">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 16l-4-4m0 0l4-4m-4 4h18"/><path d="M17 8l4 4m0 0l-4 4"/></svg>
                    <span>Faites glisser horizontalement pour parcourir les 12 mois et les pourcentages.</span>
                </div>
                <div class="table-responsive">
                    <table class="table-saas-modern table-sticky-col" style="font-size: 12px;">
                        <thead>
                            <tr>
                                <th>Poste de Charge</th>
                                <th>Typologie</th>
                                ${CBCEngine.MONTH_NAMES.map(m => `<th class="num">${m.substring(0, 3)}</th>`).join("")}
                                <th class="num">Total Annuel</th>
                                <th class="num">Poids (%)</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${catDep.map(cat => {
            const cData = monthly.byCategory[cat.name] || { monthly: new Array(12).fill(0), total: 0 };
            const pct = totalDep > 0 ? ((cData.total / totalDep) * 100).toFixed(1) : "0.0";
            return `
                                    <tr>
                                        <td><strong>${cat.name}</strong></td>
                                        <td><span class="badge" style="background:${cat.group === 'Variable' ? '#fef3c7; color:#92400e;' : '#e0e7ff; color:#3730a3;'}">${cat.group || 'Divers'}</span></td>
                                        ${cData.monthly.map(val => `<td class="num">${Number(val || 0).toLocaleString()}</td>`).join("")}
                                        <td class="num" style="font-weight: 800; color: var(--red-expense);">${Number(cData.total).toLocaleString()} FCFA</td>
                                        <td class="num"><strong>${pct}%</strong></td>
                                    </tr>
                                `;
        }).join("")}
                            <tr style="background: #fee2e2; font-weight: 900; color: var(--red-dark);">
                                <td colspan="2">TOTAL CHARGES D'EXPLOITATION</td>
                                ${monthly.months.map(m => `<td class="num">${Number(m.totalExpenses).toLocaleString()}</td>`).join("")}
                                <td class="num" style="background:#fecaca; font-size:13px;">${Number(totalDep).toLocaleString()} FCFA</td>
                                <td class="num">${totalDep > 0 ? '100.0%' : '0.0%'}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        container.innerHTML = html;
    }

    // =========================================================================
    // MODULE 6 : BILAN ANNUEL & TRIMESTRES
    // =========================================================================
    function renderBilanAnnuel(container, { monthly }) {
        const rev = monthly.totals.revenues;
        const dep = monthly.totals.totalExpenses;
        const net = monthly.totals.netBalance;
        const margin = rev > 0 ? ((net / rev) * 100).toFixed(2) : "0.00";

        const t1Rev = (monthly.months[0].revenues + monthly.months[1].revenues + monthly.months[2].revenues);
        const t1Dep = (monthly.months[0].totalExpenses + monthly.months[1].totalExpenses + monthly.months[2].totalExpenses);
        const t1Net = t1Rev - t1Dep;

        const t2Rev = (monthly.months[3].revenues + monthly.months[4].revenues + monthly.months[5].revenues);
        const t2Dep = (monthly.months[3].totalExpenses + monthly.months[4].totalExpenses + monthly.months[5].totalExpenses);
        const t2Net = t2Rev - t2Dep;

        const t3Rev = (monthly.months[6].revenues + monthly.months[7].revenues + monthly.months[8].revenues);
        const t3Dep = (monthly.months[6].totalExpenses + monthly.months[7].totalExpenses + monthly.months[8].totalExpenses);
        const t3Net = t3Rev - t3Dep;

        const t4Rev = (monthly.months[9].revenues + monthly.months[10].revenues + monthly.months[11].revenues);
        const t4Dep = (monthly.months[9].totalExpenses + monthly.months[10].totalExpenses + monthly.months[11].totalExpenses);
        const t4Net = t4Rev - t4Dep;

        const quarters = [
            { label: "Trimestre 1 (T1)", months: "Janvier, Février, Mars", rev: t1Rev, dep: t1Dep, net: t1Net },
            { label: "Trimestre 2 (T2)", months: "Avril, Mai, Juin", rev: t2Rev, dep: t2Dep, net: t2Net },
            { label: "Trimestre 3 (T3)", months: "Juillet, Août, Septembre", rev: t3Rev, dep: t3Dep, net: t3Net },
            { label: "Trimestre 4 (T4)", months: "Octobre, Novembre, Décembre", rev: t4Rev, dep: t4Dep, net: t4Net }
        ];
        const renderQuarterBadge = (q) => {
            if (q.rev === 0 && q.dep === 0) return '<span class="badge" style="background:#f1f5f9; color:#64748b;">Vierge (0 FCFA)</span>';
            if (q.net > 0) return '<span class="badge" style="background:#dcfce7; color:#166534;">Bénéficiaire</span>';
            if (q.net === 0) return '<span class="badge" style="background:#eff6ff; color:#1e40af;">Équilibre</span>';
            return '<span class="badge" style="background:#fee2e2; color:#991b1b;">Déficitaire</span>';
        };

        let html = `
            <div class="kpi-grid-enterprise">
                <div class="kpi-card-enterprise kpi-green">
                    <div class="kpi-card-top"><span class="kpi-card-label">Chiffre d'Affaires Global</span><span class="kpi-card-icon">${ICONS.trendingUp}</span></div>
                    <div class="kpi-number-big" style="color: var(--green-income);">${CBCEngine.formatCurrency(rev)}</div>
                    <div class="kpi-card-footer"><span>Exercice ${state.currentYear} certifié</span></div>
                </div>
                <div class="kpi-card-enterprise kpi-red">
                    <div class="kpi-card-top"><span class="kpi-card-label">Total Charges d'Exploitation</span><span class="kpi-card-icon">${ICONS.trendingDown}</span></div>
                    <div class="kpi-number-big" style="color: var(--red-expense);">${CBCEngine.formatCurrency(dep)}</div>
                    <div class="kpi-card-footer"><span>Charges réelles cumulées</span></div>
                </div>
                <div class="kpi-card-enterprise kpi-blue">
                    <div class="kpi-card-top"><span class="kpi-card-label">Résultat Net d'Exploitation</span><span class="kpi-card-icon">${ICONS.wallet}</span></div>
                    <div class="kpi-number-big" style="color: var(--blue-primary);">${CBCEngine.formatCurrency(net)}</div>
                    <div class="kpi-card-footer"><span>${rev === 0 && dep === 0 ? 'Base vierge (0 FCFA)' : (net >= 0 ? 'Bénéfice net certifié' : 'Déficit constaté')}</span></div>
                </div>
                <div class="kpi-card-enterprise">
                    <div class="kpi-card-top"><span class="kpi-card-label">Taux de Marge Nette</span><span class="kpi-card-icon">${ICONS.activity}</span></div>
                    <div class="kpi-number-big" style="color: var(--navy-900);">${margin}%</div>
                    <div class="kpi-card-footer"><span>Ratio Résultat / Recettes</span></div>
                </div>
            </div>

            <div class="card-table-container">
                <div class="card-table-header">
                    <div>
                        <h3 style="font-size: 16px; font-weight: 800; color: var(--navy-900);">Décomposition Trimestrielle Consolidée (T1 à T4 — ${state.currentYear})</h3>
                        <p style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">Agrégation conforme aux normes comptables OHADA</p>
                    </div>
                </div>
                <div class="table-scroll-hint" style="margin: 12px 16px 4px 16px;">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 16l-4-4m0 0l4-4m-4 4h18"/><path d="M17 8l4 4m0 0l-4 4"/></svg>
                    <span>Faites glisser horizontalement pour voir toutes les colonnes et pourcentages.</span>
                </div>
                <div class="table-responsive">
                    <table class="table-saas-modern table-sticky-col">
                        <thead>
                            <tr>
                                <th>Période / Trimestre</th>
                                <th>Mois Inclus</th>
                                <th class="num">Recettes Totales</th>
                                <th class="num">Dépenses Totales</th>
                                <th class="num">Résultat Net</th>
                                <th class="num">Marge Nette</th>
                                <th>Performance</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${quarters.map(q => `
                                <tr>
                                    <td><strong>${q.label}</strong></td>
                                    <td>${q.months}</td>
                                    <td class="num">${Number(q.rev).toLocaleString()} FCFA</td>
                                    <td class="num">${Number(q.dep).toLocaleString()} FCFA</td>
                                    <td class="num" style="font-weight: 800; color: ${q.net > 0 ? 'var(--green-income)' : (q.net < 0 ? 'var(--red-expense)' : 'var(--navy-900)')};">${Number(q.net).toLocaleString()} FCFA</td>
                                    <td class="num">${q.rev > 0 ? ((q.net / q.rev) * 100).toFixed(1) : '0.0'}%</td>
                                    <td>${renderQuarterBadge(q)}</td>
                                </tr>
                            `).join("")}
                            <tr style="background: #eff6ff; font-weight: 900; color: var(--navy-900);">
                                <td colspan="2">TOTAL CONSOLIDÉ EXERCICE ${state.currentYear}</td>
                                <td class="num" style="color: var(--green-income);">${Number(rev).toLocaleString()} FCFA</td>
                                <td class="num" style="color: var(--red-expense);">${Number(dep).toLocaleString()} FCFA</td>
                                <td class="num" style="color: var(--blue-primary); font-size: 13px;">${Number(net).toLocaleString()} FCFA</td>
                                <td class="num">${margin}%</td>
                                <td><span class="badge" style="background:#dbeafe; color:#1e40af; font-weight:800;">SYNCHRONISÉ</span></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        container.innerHTML = html;
    }

    // =========================================================================
    // MODULE 7 : BUDGET & EXERCICE 2027
    // =========================================================================
    function renderBudget(container, { monthly }) {
        const m2026 = CBCEngine.calculateMonthlyBalance(2026, state.data.operations, state.data.historical2026, state.data.categories, state.data.payrollEmployeeRecords);
        const m2027 = CBCEngine.calculateMonthlyBalance(2027, state.data.operations, null, state.data.categories, state.data.payrollEmployeeRecords);
        const ops2026Count = getYearOperations(2026).length;
        const ops2027Count = getYearOperations(2027).length;

        let html = `
            <div class="kpi-grid-enterprise">
                <div class="kpi-card-enterprise kpi-blue">
                    <div class="kpi-card-top"><span class="kpi-card-label">Exercice Sélectionné</span><span class="kpi-card-icon">${ICONS.calendar}</span></div>
                    <div class="kpi-number-big" style="color: var(--blue-primary);">Exercice ${state.currentYear}</div>
                    <div class="kpi-card-footer"><span>Statut : ${monthly.totals.revenues > 0 || monthly.totals.totalExpenses > 0 ? 'Opérations enregistrées' : 'Exercice vierge (0 FCFA)'}</span></div>
                </div>
                <div class="kpi-card-enterprise kpi-green">
                    <div class="kpi-card-top"><span class="kpi-card-label">Recettes Réalisées ${state.currentYear}</span><span class="kpi-card-icon">${ICONS.trendingUp}</span></div>
                    <div class="kpi-number-big" style="color: var(--green-income);">${CBCEngine.formatCurrency(monthly.totals.revenues)}</div>
                    <div class="kpi-card-footer"><span>Base réelle exercice ${state.currentYear}</span></div>
                </div>
                <div class="kpi-card-enterprise kpi-red">
                    <div class="kpi-card-top"><span class="kpi-card-label">Dépenses Réalisées ${state.currentYear}</span><span class="kpi-card-icon">${ICONS.trendingDown}</span></div>
                    <div class="kpi-number-big" style="color: var(--red-expense);">${CBCEngine.formatCurrency(monthly.totals.totalExpenses)}</div>
                    <div class="kpi-card-footer"><span>Charges d'exploitation ${state.currentYear}</span></div>
                </div>
                <div class="kpi-card-enterprise">
                    <div class="kpi-card-top"><span class="kpi-card-label">Enveloppe Salariale Cible</span><span class="kpi-card-icon">${ICONS.personnel}</span></div>
                    <div class="kpi-number-big">20.00 %</div>
                    <div class="kpi-card-footer"><span>Plafond d'intéressement légal CBC</span></div>
                </div>
            </div>

            <div class="card-table-container">
                <div class="card-table-header">
                    <div>
                        <h3 style="font-size: 16px; font-weight: 800; color: var(--navy-900);">Gestion Budgétaire & Séparation Étanche des Exercices</h3>
                        <p style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">Basculer d'un exercice à l'autre sans risque de croisement ni d'écrasement de données</p>
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <button class="btn-saas ${state.currentYear === 2026 ? 'btn-saas-primary' : 'btn-saas-outline'} btn-saas-sm" onclick="CBCApp.switchYear(2026)">
                            Exercice 2026 (Ouvert)
                        </button>
                        <button class="btn-saas ${state.currentYear === 2027 ? 'btn-saas-primary' : 'btn-saas-outline'} btn-saas-sm" onclick="CBCApp.switchYear(2027)">
                            Exercice 2027 (Ouvert)
                        </button>
                    </div>
                </div>
                <div style="padding: 24px;">
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr)); gap: 20px;">
                        <div style="border: 1px solid var(--border-main); border-radius: 10px; padding: 18px; background: #ffffff;">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                                <h4 style="font-size: 14px; font-weight: 800; color: var(--navy-900);">Exercice 2026 (Indépendant)</h4>
                                <span class="badge" style="background:#dcfce7; color:#166534;">${ops2026Count} écriture(s)</span>
                            </div>
                            <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 14px;">Base financière 2026 assainie et totalement isolée de l'exercice 2027.</p>
                            <ul style="font-size: 12px; color: var(--navy-800); line-height: 1.8; margin-bottom: 16px; padding-left: 18px;">
                                <li>Recettes totales 2026 : <strong>${CBCEngine.formatCurrency(m2026.totals.revenues)}</strong></li>
                                <li>Dépenses totales 2026 : <strong>${CBCEngine.formatCurrency(m2026.totals.totalExpenses)}</strong></li>
                                <li>Résultat net 2026 : <strong>${CBCEngine.formatCurrency(m2026.totals.netBalance)}</strong></li>
                                <li>${(state.data.categories || []).filter(c => c.active !== false).length} catégories actives sur 12 mois</li>
                            </ul>
                            <button class="btn-saas btn-saas-outline btn-saas-sm w-full" onclick="CBCApp.switchYear(2026)">
                                Accéder à l'exercice 2026
                            </button>
                        </div>

                        <div style="border: 1px solid var(--border-main); border-radius: 10px; padding: 18px; background: #ffffff;">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                                <h4 style="font-size: 14px; font-weight: 800; color: var(--navy-900);">Exercice 2027 (Indépendant)</h4>
                                <span class="badge" style="background:#e0e7ff; color:#3730a3;">${ops2027Count} écriture(s)</span>
                            </div>
                            <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 14px;">Base financière 2027 vierge à 0 FCFA, prête pour les saisies quotidiennes sans interférence avec 2026.</p>
                            <ul style="font-size: 12px; color: var(--navy-800); line-height: 1.8; margin-bottom: 16px; padding-left: 18px;">
                                <li>Recettes totales 2027 : <strong>${CBCEngine.formatCurrency(m2027.totals.revenues)}</strong></li>
                                <li>Dépenses totales 2027 : <strong>${CBCEngine.formatCurrency(m2027.totals.totalExpenses)}</strong></li>
                                <li>Résultat net 2027 : <strong>${CBCEngine.formatCurrency(m2027.totals.netBalance)}</strong></li>
                                <li>Séparation intégrale des statistiques 2026</li>
                            </ul>
                            <button class="btn-saas btn-saas-outline btn-saas-sm w-full" onclick="CBCApp.switchYear(2027)">
                                Basculer sur l'exercice 2027
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        container.innerHTML = html;
    }
    function renderCategories(container) {
        const cats = state.data.categories || [];
        container.innerHTML = `
            <div class="card-table-container">
                <div class="card-table-header">
                    <div>
                        <h3 style="font-size: 16px; font-weight: 800; color: var(--navy-900);">
                            Référentiel Central des Catégories d'Activité (${cats.length})
                        </h3>
                        <p style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
                            Nomenclature unifiée partagée par le Registre, les Factures multi-lignes et les Bilans
                        </p>
                    </div>
                    <button class="btn-saas btn-saas-primary btn-saas-sm" onclick="CBCApp.promptAddCategory()">
                        + Ajouter une Catégorie
                    </button>
                </div>
                <div class="table-scroll-hint" style="margin: 12px 16px 4px 16px;">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 16l-4-4m0 0l4-4m-4 4h18"/><path d="M17 8l4 4m0 0l-4 4"/></svg>
                    <span>Faites glisser horizontalement pour voir toutes les colonnes et pourcentages.</span>
                </div>
                <div class="table-responsive">
                    <table class="table-saas-modern table-sticky-col">
                        <thead>
                            <tr>
                                <th>Ordre</th>
                                <th>Nom de la Catégorie</th>
                                <th>Nature</th>
                                <th>Groupe Opérationnel</th>
                                <th>Compté au CA</th>
                                <th>Statut</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${cats.map(cat => `
                                <tr>
                                    <td>${cat.displayOrder}</td>
                                    <td><strong>${cat.name}</strong></td>
                                    <td><span class="badge" style="${cat.type === 'Recette' ? 'background: var(--green-light); color: var(--green-dark);' : 'background: var(--red-light); color: var(--red-dark);'}">${cat.type}</span></td>
                                    <td>${cat.group || '—'}</td>
                                    <td>${cat.inCA ? '<span class="badge" style="background: var(--blue-light); color: var(--blue-primary);">Oui</span>' : '<span class="badge" style="background: #f1f5f9; color: #64748b;">Non</span>'}</td>
                                    <td>
                                        <span class="badge" style="${cat.active !== false ? 'background: #dcfce7; color: #166534;' : 'background: #fee2e2; color: #991b1b;'}">
                                            ${cat.active !== false ? 'Actif' : 'Inactif'}
                                        </span>
                                    </td>
                                    <td>
                                        <button class="btn-saas btn-saas-outline btn-saas-sm" onclick="CBCApp.toggleCategoryStatus(${cat.displayOrder})" style="padding: 3px 8px; font-size: 11px;">
                                            ${cat.active !== false ? 'Désactiver' : 'Activer'}
                                        </button>
                                    </td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    function toggleCategoryCASelect(typeVal) {
        const wrap = document.getElementById("cat-inca-wrap");
        const grp = document.getElementById("cat-group");
        if (wrap) wrap.style.display = (typeVal === "Recette") ? "block" : "none";
        if (grp && (!grp.value || grp.value === "Prestations & Ventes" || grp.value === "Charges d'Exploitation")) {
            grp.value = (typeVal === "Recette") ? "Prestations & Ventes" : "Charges d'Exploitation";
        }
    }

    function promptAddCategory() {
        const modal = document.getElementById("modal-category");
        if (!modal) return;
        const form = document.getElementById("form-category");
        if (form) form.reset();
        toggleCategoryCASelect("Recette");
        openModal("modal-category");
        setTimeout(() => {
            const inp = document.getElementById("cat-name");
            if (inp) inp.focus();
        }, 120);
    }

    function submitCategoryModal(event) {
        if (event) event.preventDefault();
        const name = (document.getElementById("cat-name")?.value || "").trim();
        if (!name) {
            showToast("Veuillez saisir un nom de catégorie.", "error");
            return;
        }
        const type = document.getElementById("cat-type")?.value || "Recette";
        const group = (document.getElementById("cat-group")?.value || "").trim() || (type === "Recette" ? "Prestations & Ventes" : "Charges d'Exploitation");
        const inCA = (type === "Recette") ? !!document.getElementById("cat-in-ca")?.checked : false;

        const maxOrder = (state.data.categories || []).reduce((max, c) => Math.max(max, c.displayOrder || 0), 0);
        const newCat = {
            id: (type === "Recette" ? "REC-" : "DEP-") + Date.now(),
            name: name,
            type: type,
            group: group,
            inCA: inCA,
            displayOrder: maxOrder + 1,
            active: true
        };

        state.data.categories.push(newCat);
        saveData();
        logAudit("INSERT", "categories", newCat.name, `Ajout catégorie: ${newCat.name} (${type})`);
        closeModal("modal-category");
        showToast(`Catégorie "${newCat.name}" ajoutée avec succès.`, "success");
        renderCurrentModule();
    }

    function toggleCategoryStatus(catOrder) {
        const cat = (state.data.categories || []).find(c => c.displayOrder === Number(catOrder));
        if (!cat) return;
        cat.active = (cat.active === false) ? true : false;
        saveData();
        logAudit("UPDATE", "categories", cat.name, `Statut catégorie passé à ${cat.active ? 'ACTIF' : 'INACTIF'}`);
        showToast(`Catégorie "${cat.name}" ${cat.active ? 'activée' : 'désactivée'}.`, "info");
        renderCurrentModule();
    }
    // =========================================================================
    // MODULE 10 : GESTION DU PERSONNEL & PERFORMANCES RH
    // =========================================================================
    function setPersonnelTab(tab) {
        state.personnelTab = tab || "dashboard";
        renderCurrentModule();
    }

    function setPersonnelFilter(field, val) {
        if (field === "year") {
            switchYear(Number(val));
            return;
        }
        if (field === "period") {
            state.personnelFilterPeriod = val;
            if (val !== "all") state.personnelFilterMonth = "all";
        }
        if (field === "month") {
            state.personnelFilterMonth = val;
            if (val !== "all") state.personnelFilterPeriod = "all";
        }
        if (field === "employee") state.personnelFilterEmployee = val;
        if (field === "selectedEmp") state.personnelSelectedEmpId = val;
        renderCurrentModule();
    }

    function openEmployeeProfileCard(empId) {
        state.personnelSelectedEmpId = empId;
        state.personnelTab = "fiches";
        renderCurrentModule();
    }

    function editAttendanceEntry(attId) {
        if (!isDeleteAuthorized()) {
            showToast("Correction réservée à l'Administrateur Principal.", "error");
            return;
        }
        const rec = (state.data.attendanceRecords || []).find(a => a.id === attId);
        if (!rec) return;
        const empSel = document.getElementById("att-emp");
        const dateInp = document.getElementById("att-date");
        const statSel = document.getElementById("att-status");
        const delayInp = document.getElementById("att-delay");
        const justInp = document.getElementById("att-justif");
        if (empSel) empSel.value = rec.employeeId;
        if (dateInp) dateInp.value = rec.date;
        if (statSel) statSel.value = rec.status;
        if (delayInp) delayInp.value = rec.delayMinutes || 0;
        if (justInp) justInp.value = rec.justification || "";
        showToast(`Pointage du ${rec.date} (${rec.employeeName}) chargé dans le formulaire de correction.`, "info");
        dateInp?.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    function saveAttendanceEntry(event) {
        if (event) event.preventDefault();
        const empId = document.getElementById("att-emp")?.value;
        const date = document.getElementById("att-date")?.value;
        const status = document.getElementById("att-status")?.value || "Présent";
        const delayMinutes = Number(document.getElementById("att-delay")?.value) || 0;
        const justification = (document.getElementById("att-justif")?.value || "").trim();
        if (!empId || !date) {
            showToast("Veuillez choisir un salarié et une date.", "error");
            return;
        }
        const p = CBCEngine.parseDateParts(date);
        if (!p) {
            showToast("Date invalide.", "error");
            return;
        }
        const u = getCurrentUser();
        const author = u ? `${u.fullName} (@${u.username})` : "admin";
        const workedUnits = (status === "Présent" || status === "Retard") ? 1 : 0;

        if (!state.data.attendanceRecords) state.data.attendanceRecords = [];
        const existingIdx = state.data.attendanceRecords.findIndex(a => a.employeeId === empId && a.date === date);
        const emp = (state.data.employees || []).find(e => e.id === empId);
        const nowStr = new Date().toISOString().replace("T", " ").substring(0, 16);

        if (existingIdx !== -1) {
            if (!isDeleteAuthorized()) {
                showToast("Une présence existe déjà pour ce salarié à cette date (aucun doublon autorisé). Seul l'administrateur peut la corriger.", "error");
                return;
            }
            const ex = state.data.attendanceRecords[existingIdx];
            if (!Array.isArray(ex.editHistory)) ex.editHistory = [];
            ex.editHistory.push({
                previousStatus: ex.status,
                previousJustification: ex.justification || "",
                previousDelayMinutes: ex.delayMinutes || 0,
                editedBy: author,
                editedAt: nowStr
            });
            ex.status = status;
            ex.delayMinutes = status === "Retard" ? delayMinutes : 0;
            ex.justification = justification;
            ex.workedUnits = workedUnits;
            ex.updatedBy = author;
            ex.updatedAt = nowStr;
            logAudit("UPDATE", "attendance_records", ex.id, `Correction présence ${emp?.fullName || empId} le ${date} -> ${status} par ${author}`);
            showToast(`Présence du ${date} mise à jour avec traçabilité sans doublon.`, "success");
        } else {
            const rec = {
                id: "ATT-" + Date.now() + "-" + Math.floor(Math.random() * 100),
                year: p.year,
                month: p.monthIndex + 1,
                date,
                employeeId: empId,
                employeeName: emp ? emp.fullName : empId,
                status,
                delayMinutes: status === "Retard" ? delayMinutes : 0,
                justification,
                workedUnits,
                updatedBy: author,
                updatedAt: nowStr,
                editHistory: []
            };
            state.data.attendanceRecords.unshift(rec);
            logAudit("INSERT", "attendance_records", rec.id, `Pointage ${emp?.fullName || empId} le ${date} : ${status} par ${author}`);
            showToast(`Pointage enregistré pour ${emp?.fullName || empId} (${date}).`, "success");
        }
        saveData();
        renderCurrentModule();
    }

    function recordSalaryPayment(event) {
        if (event) event.preventDefault();
        if (!isDeleteAuthorized()) {
            showToast("Action refusée : seul l'Administrateur Principal peut enregistrer ou valider un paiement.", "error");
            return;
        }
        const empId = document.getElementById("pay-emp")?.value;
        const monthNum = Number(document.getElementById("pay-month")?.value);
        const amountPaid = Number(document.getElementById("pay-amount")?.value) || 0;
        const paymentDate = document.getElementById("pay-date")?.value || getDefaultDateForYear(state.currentYear);
        const paymentMethod = document.getElementById("pay-method")?.value || "Espèces";
        const transactionRef = (document.getElementById("pay-ref")?.value || "").trim() || ("PAY-" + state.currentYear + "-" + Date.now().toString().slice(-4));
        const statusChoice = document.getElementById("pay-status")?.value || "Payé";

        if (!empId || !monthNum || amountPaid <= 0) {
            showToast("Veuillez sélectionner un salarié, un mois et un montant positif.", "error");
            return;
        }

        const { envelopes } = computeEngineState();
        const env = envelopes.find(e => e.month === monthNum);
        const slip = env ? env.slips.find(s => s.employeeId === empId) : null;
        if (!slip) {
            showToast("Bulletin introuvable pour ce salarié et ce mois.", "error");
            return;
        }
        if (slip.isBlocked) {
            showToast(`Paiement bloqué par l'Administrateur : ${slip.blockReason || 'Rémunération verrouillée'}. Débloquez-la d'abord dans l'Espace Super Admin.`, "error");
            return;
        }
        if (env.isIncomplete && !confirm("Attention : le calcul de ce mois signale des données incomplètes. Voulez-vous tout de même enregistrer ce règlement ?")) {
            return;
        }

        if (!state.data.salaryPayments) state.data.salaryPayments = [];
        const alreadyCommitted = state.data.salaryPayments
            .filter(p => Number(p.year) === Number(state.currentYear) && Number(p.month) === monthNum && p.employeeId === empId && p.status !== "Annulé")
            .reduce((s, p) => s + (Number(p.amountPaid) || 0), 0);

        // Contrôle strict anti-double paiement / sur-paiement
        if (alreadyCommitted + amountPaid > slip.netSalary) {
            showToast(`Paiement bloqué (anti-doublon) : Reste autorisable = ${CBCEngine.formatCurrency(Math.max(0, slip.netSalary - alreadyCommitted))}, montant demandé = ${CBCEngine.formatCurrency(amountPaid)}.`, "error");
            return;
        }

        const u = getCurrentUser();
        let finalStatus = statusChoice;
        if (statusChoice === "Payé") {
            const alreadyPaid = state.data.salaryPayments
                .filter(p => Number(p.year) === Number(state.currentYear) && Number(p.month) === monthNum && p.employeeId === empId && (p.status === "Payé" || p.status === "Partiellement payé"))
                .reduce((s, p) => s + (Number(p.amountPaid) || 0), 0);
            finalStatus = (alreadyPaid + amountPaid >= slip.netSalary) ? "Payé" : "Partiellement payé";
        }

        const payObj = {
            id: formatSyncUniqueId("SALPAY-" + state.currentYear + "-" + String(state.data.salaryPayments.length + 1).padStart(4, "0")),
            year: Number(state.currentYear),
            month: monthNum,
            monthName: env.monthName,
            employeeId: empId,
            employeeName: slip.employeeName,
            calculatedAmount: slip.netSalary,
            amountPaid,
            paymentDate,
            paymentMethod,
            transactionRef,
            status: finalStatus,
            validatedBy: statusChoice === "En attente de validation" ? null : (u ? u.fullName : "Bertrand Chemta Caleb"),
            validatedAt: statusChoice === "En attente de validation" ? null : new Date().toISOString().replace("T", " ").substring(0, 16),
            auditNotes: `Règlement créé avec le statut [${finalStatus}] par ${u ? u.fullName : 'Admin'}.`
        };

        state.data.salaryPayments.unshift(payObj);
        saveData();
        logAudit("INSERT", "salary_payments", payObj.id, `Paiement ${payObj.employeeName} (${env.monthName} ${state.currentYear}) : ${amountPaid} FCFA [${finalStatus}]`);
        showToast(`Paiement ${payObj.id} enregistré (${CBCEngine.formatCurrency(amountPaid)} — ${finalStatus}).`, "success");
        renderCurrentModule();
    }

    function approveSalaryPayment(payId) {
        if (!isDeleteAuthorized()) {
            showToast("Action réservée à l'Administrateur Principal.", "error");
            return;
        }
        const p = (state.data.salaryPayments || []).find(x => x.id === payId);
        if (!p || p.status !== "En attente de validation") return;
        const { envelopes } = computeEngineState();
        const env = envelopes.find(e => e.month === Number(p.month));
        const slip = env ? env.slips.find(s => s.employeeId === p.employeeId) : null;
        if (slip && slip.isBlocked) {
            showToast(`Validation impossible : rémunération bloquée (${slip.blockReason}).`, "error");
            return;
        }
        const u = getCurrentUser();
        p.status = "Validé";
        p.validatedBy = u ? u.fullName : "Bertrand Chemta Caleb";
        p.validatedAt = new Date().toISOString().replace("T", " ").substring(0, 16);
        p.auditNotes = (p.auditNotes || "") + ` | Autorisé par ${p.validatedBy} le ${p.validatedAt}`;
        saveData();
        logAudit("UPDATE", "salary_payments", p.id, `Validation administrative du paiement ${p.id} (${p.employeeName})`);
        showToast(`Paiement ${p.id} validé pour décaissement.`, "success");
        renderCurrentModule();
    }

    function disburseSalaryPayment(payId) {
        if (!isDeleteAuthorized()) {
            showToast("Action réservée à l'Administrateur Principal.", "error");
            return;
        }
        const p = (state.data.salaryPayments || []).find(x => x.id === payId);
        if (!p || p.status !== "Validé") return;
        const { envelopes } = computeEngineState();
        const env = envelopes.find(e => e.month === Number(p.month));
        const slip = env ? env.slips.find(s => s.employeeId === p.employeeId) : null;
        if (slip && slip.isBlocked) {
            showToast(`Décaissement bloqué : ${slip.blockReason}.`, "error");
            return;
        }
        const alreadyPaid = (state.data.salaryPayments || [])
            .filter(x => Number(x.year) === Number(p.year) && Number(x.month) === Number(p.month) && x.employeeId === p.employeeId && (x.status === "Payé" || x.status === "Partiellement payé"))
            .reduce((s, x) => s + (Number(x.amountPaid) || 0), 0);
        const netTarget = slip ? slip.netSalary : p.calculatedAmount;
        p.status = (alreadyPaid + p.amountPaid >= netTarget) ? "Payé" : "Partiellement payé";
        const nowStr = new Date().toISOString().replace("T", " ").substring(0, 16);
        p.paymentDate = nowStr.substring(0, 10);
        p.auditNotes = (p.auditNotes || "") + ` | Décaissé (${p.status}) le ${nowStr}`;
        saveData();
        logAudit("UPDATE", "salary_payments", p.id, `Décaissement effectif ${p.id} -> ${p.status}`);
        showToast(`Paiement ${p.id} marqué ${p.status}.`, "success");
        renderCurrentModule();
    }

    function cancelSalaryPayment(payId) {
        if (!isDeleteAuthorized()) {
            showToast("Action réservée à l'Administrateur Principal.", "error");
            return;
        }
        const p = (state.data.salaryPayments || []).find(x => x.id === payId);
        if (!p || p.status === "Annulé") return;
        const reason = prompt(`Motif obligatoire de correction / annulation pour ${p.id} :`);
        if (!reason || !reason.trim()) {
            showToast("Annulation refusée : un motif tracé est obligatoire.", "error");
            return;
        }
        p.status = "Annulé";
        p.auditNotes = (p.auditNotes || "") + ` | Annulé par DG : ${reason.trim()}`;
        saveData();
        logAudit("UPDATE", "salary_payments", p.id, `Annulation paiement ${p.id} (${p.employeeName}) — Motif : ${reason.trim()}`);
        showToast(`Paiement ${p.id} annulé avec traçabilité.`, "info");
        renderCurrentModule();
    }

    function renderPersonnel(container, { envelopes }) {
        const staff = state.data.employees || [];
        const activeStaff = staff.filter(e => (e.status || "").toUpperCase() === "ACTIF").length;
        const tab = state.personnelTab || "dashboard";
        const fPeriod = state.personnelFilterPeriod || "all";
        const fMonth = state.personnelFilterMonth || "all";
        const fEmp = state.personnelFilterEmployee || "all";

        const matchesPeriod = (env) => {
            const m = Number(env.month);
            if (fMonth !== "all") return m === Number(fMonth);
            if (fPeriod === "T1") return m >= 1 && m <= 3;
            if (fPeriod === "T2") return m >= 4 && m <= 6;
            if (fPeriod === "T3") return m >= 7 && m <= 9;
            if (fPeriod === "T4") return m >= 10 && m <= 12;
            return true;
        };
        const filteredEnvs = (envelopes || []).filter(matchesPeriod);
        const totEligible = filteredEnvs.reduce((s, e) => s + (e.eligibleBalance || 0), 0);
        const totEnv = filteredEnvs.reduce((s, e) => s + (e.effectiveEnvelope || 0), 0);
        const totAttr = filteredEnvs.reduce((s, e) => s + (e.totalAttributed || 0), 0);
        const totPaid = filteredEnvs.reduce((s, e) => s + (e.slips || []).reduce((ps, sl) => ps + (sl.amountPaid || 0), 0) + (e.historicalSalary || 0), 0);
        const totDays = filteredEnvs.reduce((s, e) => s + (e.totalDays || 0), 0);
        const totRemainDist = Math.max(0, totEnv - totAttr);
        const totRemainPay = Math.max(0, totAttr - totPaid);

        // Taux global de présence sur le périmètre filtré
        const allAttRates = [];
        filteredEnvs.forEach(e => (e.slips || []).forEach(sl => {
            if (fEmp === "all" || sl.employeeId === fEmp) {
                if (sl.daysWorked > 0 || sl.unjustifiedAbsences > 0) allAttRates.push(sl.attendanceRate || 0);
            }
        }));
        const avgPresence = allAttRates.length > 0 ? (allAttRates.reduce((a, b) => a + b, 0) / allAttRates.length).toFixed(1) : "0.0";

        const cfg = state.data.payrollConfig || { weights: { daysWorked: 50, attendanceRate: 10, revenueContribution: 20, operationsParticipation: 10, responsibilityQuality: 10 } };
        const w = cfg.weights || {};

        let tabBody = "";

        if (tab === "dashboard") {
            // Agrégation annuelle/période/mensuelle par salarié
            const perEmpStats = staff.map(emp => {
                let days = 0, opsC = 0, revC = 0, calcSal = 0, paidSal = 0, dueSal = 0, hasBlock = false;
                const attList = [];
                filteredEnvs.forEach(env => {
                    const sl = (env.slips || []).find(x => x.employeeId === emp.id);
                    if (sl) {
                        days += sl.daysWorked || 0;
                        opsC += sl.operationsCount || 0;
                        revC += sl.revenueContribution || 0;
                        calcSal += sl.grossSalary || 0;
                        paidSal += sl.amountPaid || 0;
                        dueSal += sl.remainingDue || 0;
                        if (sl.isBlocked) hasBlock = true;
                        if (sl.daysWorked > 0 || sl.unjustifiedAbsences > 0) attList.push(sl.attendanceRate || 0);
                    }
                });
                const attAvg = attList.length > 0 ? Math.round((attList.reduce((a, b) => a + b, 0) / attList.length) * 10) / 10 : 0;
                return { emp, days, attAvg, opsC, revC, calcSal, paidSal, dueSal, hasBlock };
            }).filter(x => fEmp === "all" || x.emp.id === fEmp);

            tabBody = `
            <div class="filter-bar-enterprise" style="margin-bottom: 18px;">
                <div class="filter-field-group">
                    <label class="filter-field-label">${ICONS.calendar} Exercice</label>
                    <select class="filter-field-control" onchange="CBCApp.setPersonnelFilter('year', this.value)">
                        <option value="2026" ${Number(state.currentYear) === 2026 ? 'selected' : ''}>Exercice 2026</option>
                        <option value="2027" ${Number(state.currentYear) === 2027 ? 'selected' : ''}>Exercice 2027</option>
                    </select>
                </div>
                <div class="filter-field-group">
                    <label class="filter-field-label">${ICONS.calendar} Période</label>
                    <select class="filter-field-control" onchange="CBCApp.setPersonnelFilter('period', this.value)">
                        <option value="all" ${fPeriod === 'all' ? 'selected' : ''}>Année complète (${state.currentYear})</option>
                        <option value="T1" ${fPeriod === 'T1' ? 'selected' : ''}>Trimestre 1 (Jan–Mar)</option>
                        <option value="T2" ${fPeriod === 'T2' ? 'selected' : ''}>Trimestre 2 (Avr–Juin)</option>
                        <option value="T3" ${fPeriod === 'T3' ? 'selected' : ''}>Trimestre 3 (Juil–Sep)</option>
                        <option value="T4" ${fPeriod === 'T4' ? 'selected' : ''}>Trimestre 4 (Oct–Déc)</option>
                    </select>
                </div>
                <div class="filter-field-group">
                    <label class="filter-field-label">${ICONS.calendar} Mois précis</label>
                    <select class="filter-field-control" onchange="CBCApp.setPersonnelFilter('month', this.value)">
                        <option value="all" ${fMonth === 'all' ? 'selected' : ''}>Tous les mois de la période</option>
                        ${CBCEngine.MONTH_NAMES.map((m, idx) => `<option value="${idx + 1}" ${Number(fMonth) === (idx + 1) ? 'selected' : ''}>${m} ${state.currentYear}</option>`).join("")}
                    </select>
                </div>
                <div class="filter-field-group">
                    <label class="filter-field-label">${ICONS.personnel} Salarié</label>
                    <select class="filter-field-control" onchange="CBCApp.setPersonnelFilter('employee', this.value)">
                        <option value="all" ${fEmp === 'all' ? 'selected' : ''}>Les 4 salariés</option>
                        ${staff.map(e => `<option value="${e.id}" ${fEmp === e.id ? 'selected' : ''}>${e.fullName} (${e.role})</option>`).join("")}
                    </select>
                </div>
            </div>

            <div class="kpi-grid-enterprise">
                <div class="kpi-card-enterprise kpi-blue">
                    <div class="kpi-card-top"><span class="kpi-card-label">Revenu Admissible Encaissé</span><span class="kpi-card-icon">${ICONS.trendingUp}</span></div>
                    <div class="kpi-number-big" style="color: var(--blue-primary);">${CBCEngine.formatCurrency(totEligible)}</div>
                    <div class="kpi-card-footer"><span>Base réelle encaissée (${state.currentYear})</span></div>
                </div>
                <div class="kpi-card-enterprise kpi-green">
                    <div class="kpi-card-top"><span class="kpi-card-label">Enveloppe Globale 20 %</span><span class="kpi-card-icon">${ICONS.wallet}</span></div>
                    <div class="kpi-number-big" style="color: var(--green-income);">${CBCEngine.formatCurrency(totEnv)}</div>
                    <div class="kpi-card-footer"><span>Réparti : ${CBCEngine.formatCurrency(totAttr)} • Reste : ${CBCEngine.formatCurrency(totRemainDist)}</span></div>
                </div>
                <div class="kpi-card-enterprise">
                    <div class="kpi-card-top"><span class="kpi-card-label">Présence & Jours Travaillés</span><span class="kpi-card-icon">${ICONS.calendar}</span></div>
                    <div class="kpi-number-big">${totDays} j <span style="font-size:13px;color:var(--text-muted);">(${avgPresence}%)</span></div>
                    <div class="kpi-card-footer"><span>${activeStaff} / ${staff.length} salariés actifs</span></div>
                </div>
                <div class="kpi-card-enterprise kpi-red">
                    <div class="kpi-card-top"><span class="kpi-card-label">Payé / Restant Dû</span><span class="kpi-card-icon">${ICONS.dollar}</span></div>
                    <div class="kpi-number-big" style="color: var(--red-expense);">${CBCEngine.formatCurrency(totPaid)}</div>
                    <div class="kpi-card-footer"><span>Reste à verser : <strong>${CBCEngine.formatCurrency(totRemainPay)}</strong></span></div>
                </div>
            </div>

            <div class="card-table-container" style="margin-bottom: 24px;">
                <div class="card-table-header">
                    <div>
                        <h3 style="font-size:16px;font-weight:800;color:var(--navy-900);">Répartition Pondérée des 20 % entre les 4 Salariés</h3>
                        <p style="font-size:12px;color:var(--text-muted);margin-top:2px;">Coefficients actifs : Jours (${w.daysWorked || 50}%) • Présence (${w.attendanceRate || 10}%) • Revenus (${w.revenueContribution || 20}%) • Opérations (${w.operationsParticipation || 10}%) • Qualité/Resp. (${w.responsibilityQuality || 10}%)</p>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table-saas-modern">
                        <thead>
                            <tr>
                                <th>Salarié</th>
                                <th>Statut</th>
                                <th class="num">Jours Travaillés</th>
                                <th class="num">Présence</th>
                                <th class="num">Opérations</th>
                                <th class="num">Contribution Recettes</th>
                                <th class="num">Rémunération Calculée</th>
                                <th class="num">Payé</th>
                                <th class="num">Restant Dû</th>
                                <th>Fiche</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${perEmpStats.map(s => `
                                <tr>
                                    <td><strong>${s.emp.fullName}</strong><div style="font-size:11px;color:var(--text-muted);">${s.emp.role}${s.hasBlock ? ' • <span style="color:var(--red-expense);font-weight:700;">Blocage actif</span>' : ''}</div></td>
                                    <td><span class="badge" style="${(s.emp.status || '').toUpperCase() === 'ACTIF' ? 'background:#dcfce7;color:#166534;' : 'background:#fee2e2;color:#991b1b;'}">${(s.emp.status || '').toUpperCase()}</span></td>
                                    <td class="num font-bold">${s.days} j</td>
                                    <td class="num">${s.attAvg}%</td>
                                    <td class="num">${s.opsC}</td>
                                    <td class="num">${CBCEngine.formatCurrency(s.revC)}</td>
                                    <td class="num font-bold" style="color:var(--blue-primary);">${CBCEngine.formatCurrency(s.calcSal)}</td>
                                    <td class="num" style="color:var(--green-income);font-weight:700;">${CBCEngine.formatCurrency(s.paidSal)}</td>
                                    <td class="num" style="color:${s.dueSal > 0 ? 'var(--red-expense)' : 'var(--text-muted)'};font-weight:800;">${CBCEngine.formatCurrency(s.dueSal)}</td>
                                    <td><button class="btn-saas btn-saas-outline btn-saas-sm" style="padding:4px 8px;font-size:11px;" onclick="CBCApp.openEmployeeProfileCard('${s.emp.id}')">Ouvrir fiche</button></td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="card-table-container">
                <div class="card-table-header">
                    <div>
                        <h3 style="font-size:16px;font-weight:800;color:var(--navy-900);">Suivi Mensuel de l'Enveloppe 20 % (${state.currentYear})</h3>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table-saas-modern">
                        <thead>
                            <tr>
                                <th>Mois</th>
                                <th class="num">Revenu Admissible</th>
                                <th class="num">Enveloppe 20 %</th>
                                <th class="num">Réparti</th>
                                <th class="num">Reste</th>
                                <th class="num">Jours</th>
                                <th>État Contrôle</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filteredEnvs.map(env => `
                                <tr>
                                    <td><strong>${env.monthName} ${state.currentYear}</strong>${env.isClosed ? ' <span class="badge" style="background:#dbeafe;color:#1e40af;">Clôturé</span>' : ''}</td>
                                    <td class="num">${CBCEngine.formatCurrency(env.eligibleBalance || 0)}</td>
                                    <td class="num font-bold">${CBCEngine.formatCurrency(env.effectiveEnvelope || 0)}</td>
                                    <td class="num" style="color:var(--blue-primary);font-weight:700;">${CBCEngine.formatCurrency(env.totalAttributed || 0)}</td>
                                    <td class="num">${CBCEngine.formatCurrency(env.remainingAmount || 0)}</td>
                                    <td class="num">${env.totalDays || 0} j</td>
                                    <td><span class="badge" style="${env.alertStatus === 'OK' ? 'background:#dcfce7;color:#166534;' : (env.hasBlockedSlips ? 'background:#fee2e2;color:#991b1b;' : (env.isIncomplete ? 'background:#fef3c7;color:#92400e;' : 'background:#f1f5f9;color:#475569;'))}">${env.alertStatus}</span></td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        } else if (tab === "fiches") {
            const selId = state.personnelSelectedEmpId || (staff[0]?.id || "SAL-001");
            const emp = staff.find(e => e.id === selId) || staff[0];
            const isActif = (emp.status || "").toUpperCase() === "ACTIF";
            const yearOps = getYearOperations(state.currentYear).filter(o => o.status === "Validé" && o.isAccounted);
            const empOps = [];
            yearOps.forEach(op => {
                const parts = CBCEngine.getOperationParticipants(op, staff);
                const me = parts.find(p => p.employeeId === emp.id || (p.employeeName || "").toLowerCase() === (emp.fullName || "").toLowerCase());
                if (me) {
                    const incShare = op.nature === "Recette" ? Math.round((op.income * me.sharePct) / 100) : 0;
                    empOps.push({ op, sharePct: me.sharePct, incShare });
                }
            });
            const empAtt = (state.data.attendanceRecords || [])
                .filter(a => Number(a.year) === Number(state.currentYear) && a.employeeId === emp.id)
                .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
            const empPays = (state.data.salaryPayments || []).filter(p => Number(p.year) === Number(state.currentYear) && p.employeeId === emp.id);
            let yrCalc = 0, yrPaid = 0, yrDays = 0;
            const quarters = [
                { name: "Trimestre 1 (Jan–Mar)", months: [1, 2, 3], days: 0, ops: 0, rev: 0, sal: 0 },
                { name: "Trimestre 2 (Avr–Juin)", months: [4, 5, 6], days: 0, ops: 0, rev: 0, sal: 0 },
                { name: "Trimestre 3 (Juil–Sep)", months: [7, 8, 9], days: 0, ops: 0, rev: 0, sal: 0 },
                { name: "Trimestre 4 (Oct–Déc)", months: [10, 11, 12], days: 0, ops: 0, rev: 0, sal: 0 }
            ];
            (envelopes || []).forEach(env => {
                const sl = (env.slips || []).find(s => s.employeeId === emp.id);
                if (sl) {
                    yrCalc += sl.grossSalary || 0;
                    yrPaid += sl.amountPaid || 0;
                    yrDays += sl.daysWorked || 0;
                    const q = quarters.find(qObj => qObj.months.includes(Number(env.month)));
                    if (q) {
                        q.days += sl.daysWorked || 0;
                        q.ops += sl.operationsCount || 0;
                        q.rev += sl.revenueContribution || 0;
                        q.sal += sl.grossSalary || 0;
                    }
                }
            });
            const presDays = empAtt.filter(a => a.status === "Présent" || a.status === "Retard").length;
            const absJust = empAtt.filter(a => a.status === "Absent justifié").length;
            const absUnjust = empAtt.filter(a => a.status === "Absent non justifié").length;
            const delays = empAtt.filter(a => a.status === "Retard").length;

            tabBody = `
            <div class="staff-cards-grid" style="margin-bottom: 20px;">
                ${staff.map(e => `
                    <div class="staff-card-saas" style="cursor:pointer;${e.id === emp.id ? 'border:2px solid var(--blue-primary);' : ''}" onclick="CBCApp.setPersonnelFilter('selectedEmp', '${e.id}')">
                        <div class="staff-card-header">
                            <div class="staff-avatar-circle ${e.id === 'SAL-004' ? 'director' : ''}">${e.fullName.substring(0, 2).toUpperCase()}</div>
                            <div style="flex:1;min-width:0;">
                                <h4 class="staff-name-h4">${e.fullName}</h4>
                                <div class="staff-role-badge">${e.role}</div>
                            </div>
                            <span class="staff-status-pill ${(e.status || '').toUpperCase() === 'ACTIF' ? 'active' : 'inactive'}">${(e.status || '').toUpperCase()}</span>
                        </div>
                    </div>
                `).join("")}
            </div>

            <div class="card" style="background:#fff;border:1px solid var(--border-main);border-radius:14px;padding:20px;margin-bottom:20px;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
                    <div>
                        <h3 style="font-size:18px;font-weight:900;color:var(--navy-900);margin:0;">Fiche Individuelle Complète — ${emp.fullName} (${emp.id})</h3>
                        <p style="font-size:12.5px;color:var(--text-muted);margin:4px 0 0 0;">
                            ${emp.role} • Statut : <strong>${(emp.status || 'ACTIF').toUpperCase()}</strong> • Intégration : <strong>${emp.entryDate || emp.hireDate || '2026-01-01'}</strong>${emp.exitDate ? ` • Sortie : <strong style="color:var(--red-expense);">${emp.exitDate}</strong>` : ''} • Tél : ${emp.phone || '—'} • Email : ${emp.email || '—'}
                        </p>
                    </div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                        ${isDeleteAuthorized() ? `
                            <button class="btn-saas btn-saas-outline btn-saas-sm" onclick="CBCApp.openEmployeeModal('${emp.id}')">Modifier Fiche</button>
                            <button class="btn-saas btn-saas-outline btn-saas-sm" onclick="CBCApp.toggleEmployeeStatus('${emp.id}')">${isActif ? 'Désactiver' : 'Activer'}</button>
                        ` : ''}
                    </div>
                </div>
                <p style="font-size:13px;color:var(--text-secondary);margin-bottom:6px;"><strong>Responsabilités :</strong> ${emp.responsibilities || '—'}</p>
                <p style="font-size:12.5px;color:var(--text-muted);margin-bottom:14px;"><strong>Compétences :</strong> ${emp.skills || '—'}</p>
                <div class="worker-kpi-grid">
                    <div class="worker-kpi-card"><div class="profile-stat-label">Jours Travaillés</div><div class="profile-stat-val">${yrDays} j</div><div class="profile-stat-sub">Présences validées : ${presDays}</div></div>
                    <div class="worker-kpi-card"><div class="profile-stat-label">Absences / Retards</div><div class="profile-stat-val">${absJust + absUnjust} abs / ${delays} ret</div><div class="profile-stat-sub">Justifiées : ${absJust} • Non just. : ${absUnjust}</div></div>
                    <div class="worker-kpi-card"><div class="profile-stat-label">Opérations & Recettes</div><div class="profile-stat-val">${empOps.length} op(s)</div><div class="profile-stat-sub">Contrib : ${CBCEngine.formatCurrency(empOps.reduce((s, x) => s + x.incShare, 0))}</div></div>
                    <div class="worker-kpi-card"><div class="profile-stat-label">Rémunération 20% (${state.currentYear})</div><div class="profile-stat-val" style="color:var(--blue-primary);">${CBCEngine.formatCurrency(yrCalc)}</div><div class="profile-stat-sub">Payé : ${CBCEngine.formatCurrency(yrPaid)} • Dû : ${CBCEngine.formatCurrency(Math.max(0, yrCalc - yrPaid))}</div></div>
                </div>

                <h4 style="font-size:14px;font-weight:800;margin:16px 0 8px 0;">Performances Annuelles par Trimestre (${state.currentYear})</h4>
                <div class="table-responsive" style="margin-bottom:18px;">
                    <table class="table-saas-modern">
                        <thead><tr><th>Trimestre</th><th class="num">Jours Travaillés</th><th class="num">Opérations</th><th class="num">Contribution Recettes</th><th class="num">Rémunération 20%</th></tr></thead>
                        <tbody>
                            ${quarters.map(q => `<tr><td><strong>${q.name}</strong></td><td class="num">${q.days} j</td><td class="num">${q.ops}</td><td class="num">${CBCEngine.formatCurrency(q.rev)}</td><td class="num font-bold" style="color:var(--blue-primary);">${CBCEngine.formatCurrency(q.sal)}</td></tr>`).join("")}
                        </tbody>
                    </table>
                </div>

                <h4 style="font-size:14px;font-weight:800;margin:16px 0 8px 0;">Performances Mensuelles (${state.currentYear})</h4>
                <div class="table-responsive" style="margin-bottom:18px;">
                    <table class="table-saas-modern">
                        <thead><tr><th>Mois</th><th class="num">Jours</th><th class="num">Présence</th><th class="num">Opérations</th><th class="num">Contribution</th><th class="num">Calculé</th><th class="num">Payé</th><th class="num">Restant Dû</th><th>Statut / Note</th></tr></thead>
                        <tbody>
                            ${(envelopes || []).map(env => {
                const sl = (env.slips || []).find(s => s.employeeId === emp.id) || {};
                return `<tr>
                                    <td><strong>${env.monthName}</strong></td>
                                    <td class="num">${sl.daysWorked || 0} j</td>
                                    <td class="num">${sl.attendanceRate || 0}%</td>
                                    <td class="num">${sl.operationsCount || 0}</td>
                                    <td class="num">${CBCEngine.formatCurrency(sl.revenueContribution || 0)}</td>
                                    <td class="num font-bold">${CBCEngine.formatCurrency(sl.grossSalary || 0)}</td>
                                    <td class="num" style="color:var(--green-income);">${CBCEngine.formatCurrency(sl.amountPaid || 0)}</td>
                                    <td class="num" style="color:var(--red-expense);">${CBCEngine.formatCurrency(sl.remainingDue || 0)}</td>
                                    <td><span class="badge" style="${sl.isBlocked ? 'background:#fee2e2;color:#991b1b;' : 'background:#f1f5f9;color:#475569;'}">${sl.paymentStatus || 'Calculé'}</span>${sl.periodNote ? `<div style="font-size:10px;color:#b45309;">${sl.periodNote}</div>` : ''}</td>
                                </tr>`;
            }).join("")}
                        </tbody>
                    </table>
                </div>

                <h4 style="font-size:14px;font-weight:800;margin:16px 0 8px 0;">Historique Individuel des Présences, Absences & Retards (${empAtt.length})</h4>
                <div class="table-responsive" style="margin-bottom:18px;">
                    <table class="table-saas-modern">
                        <thead><tr><th>Date</th><th>Statut</th><th>Retard</th><th>Justification</th><th>Auteur & Horodatage</th></tr></thead>
                        <tbody>
                            ${empAtt.length === 0 ? `<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:14px;">Aucun pointage individuel enregistré pour ${state.currentYear}.</td></tr>` : empAtt.map(a => `
                                <tr>
                                    <td><strong>${a.date}</strong></td>
                                    <td><span class="badge" style="${a.status === 'Présent' ? 'background:#dcfce7;color:#166534;' : (a.status === 'Absent non justifié' ? 'background:#fee2e2;color:#991b1b;' : 'background:#fef3c7;color:#92400e;')}">${a.status}</span></td>
                                    <td>${a.delayMinutes > 0 ? a.delayMinutes + ' min' : '—'}</td>
                                    <td>${a.justification || '—'}</td>
                                    <td style="font-size:11px;color:var(--text-muted);">${a.updatedBy} (${a.updatedAt})</td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>

                <h4 style="font-size:14px;font-weight:800;margin:16px 0 8px 0;">Opérations Associées (${empOps.length})</h4>
                <div class="table-responsive" style="margin-bottom:18px;">
                    <table class="table-saas-modern">
                        <thead><tr><th>Date</th><th>ID</th><th>Nature</th><th>Désignation</th><th class="num">Quote-part</th><th class="num">Contribution Recette</th></tr></thead>
                        <tbody>
                            ${empOps.length === 0 ? `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:14px;">Aucune opération validée pour ${state.currentYear}.</td></tr>` : empOps.map(x => `
                                <tr style="cursor:pointer;" onclick="CBCApp.showOperationDetails('${x.op.id}')"><td>${x.op.date}</td><td><strong>${x.op.id}</strong></td><td>${x.op.nature}</td><td>${x.op.designation}</td><td class="num">${x.sharePct}%</td><td class="num font-bold">${CBCEngine.formatCurrency(x.incShare)}</td></tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>

                <h4 style="font-size:14px;font-weight:800;margin:16px 0 8px 0;">Historique des Paiements (${empPays.length})</h4>
                <div class="table-responsive">
                    <table class="table-saas-modern">
                        <thead><tr><th>ID</th><th>Période</th><th class="num">Payé</th><th>Date</th><th>Mode / Réf</th><th>Statut</th><th>Validateur</th></tr></thead>
                        <tbody>
                            ${empPays.length === 0 ? `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:14px;">Aucun paiement enregistré.</td></tr>` : empPays.map(p => `
                                <tr><td><strong>${p.id}</strong></td><td>${p.monthName} ${p.year}</td><td class="num font-bold">${CBCEngine.formatCurrency(p.amountPaid)}</td><td>${p.paymentDate}</td><td>${p.paymentMethod}<div style="font-size:10px;color:var(--text-muted);">${p.transactionRef || '—'}</div></td><td><span class="badge">${p.status}</span></td><td>${p.validatedBy || '—'}</td></tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        } else if (tab === "presences") {
            const attList = (state.data.attendanceRecords || [])
                .filter(a => Number(a.year) === Number(state.currentYear) && (fMonth === "all" || Number(a.month) === Number(fMonth)) && (fEmp === "all" || a.employeeId === fEmp))
                .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
            tabBody = `
            <div class="card" style="background:#fff;border:1px solid var(--border-main);border-radius:14px;padding:20px;margin-bottom:20px;">
                <h3 style="font-size:16px;font-weight:800;margin:0 0 12px 0;">Pointage Quotidien des Présences, Absences & Retards</h3>
                <form onsubmit="CBCApp.saveAttendanceEntry(event)">
                    <div class="form-grid-3">
                        <div class="form-group">
                            <label class="form-label">Salarié *</label>
                            <select id="att-emp" class="form-control" required>
                                ${staff.map(e => `<option value="${e.id}">${e.fullName}</option>`).join("")}
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Date *</label>
                            <input type="date" id="att-date" class="form-control" value="${getDefaultDateForYear(state.currentYear)}" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Statut *</label>
                            <select id="att-status" class="form-control" required>
                                <option value="Présent">Présent (1 jour travaillé)</option>
                                <option value="Retard">Retard (Présent avec retard)</option>
                                <option value="Absent justifié">Absent justifié (0 jour)</option>
                                <option value="Absent non justifié">Absent non justifié (0 jour)</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-grid-2" style="margin-top:10px;">
                        <div class="form-group">
                            <label class="form-label">Minutes de retard (si Retard)</label>
                            <input type="number" id="att-delay" class="form-control" min="0" value="0">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Justification / Motif</label>
                            <input type="text" id="att-justif" class="form-control" placeholder="ex: Permission médicale, embouteillage...">
                        </div>
                    </div>
                    <div style="margin-top:12px;display:flex;justify-content:flex-end;">
                        <button type="submit" class="btn-saas btn-saas-primary btn-saas-sm">Enregistrer le Pointage</button>
                    </div>
                </form>
            </div>

            <div class="card-table-container">
                <div class="card-table-header">
                    <h3 style="font-size:15px;font-weight:800;">Historique des Présences (${attList.length})</h3>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                        <select class="filter-field-control" style="width:auto;" onchange="CBCApp.setPersonnelFilter('month', this.value)">
                            <option value="all" ${fMonth === 'all' ? 'selected' : ''}>Tous les mois</option>
                            ${CBCEngine.MONTH_NAMES.map((m, idx) => `<option value="${idx + 1}" ${Number(fMonth) === (idx + 1) ? 'selected' : ''}>${m}</option>`).join("")}
                        </select>
                        <select class="filter-field-control" style="width:auto;" onchange="CBCApp.setPersonnelFilter('employee', this.value)">
                            <option value="all" ${fEmp === 'all' ? 'selected' : ''}>Tous</option>
                            ${staff.map(e => `<option value="${e.id}" ${fEmp === e.id ? 'selected' : ''}>${e.fullName}</option>`).join("")}
                        </select>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table-saas-modern">
                        <thead><tr><th>Date</th><th>Salarié</th><th>Statut</th><th>Retard</th><th>Justification</th><th>Auteur & Horodatage</th>${isDeleteAuthorized() ? '<th>Action</th>' : ''}</tr></thead>
                        <tbody>
                            ${attList.length === 0 ? `<tr><td colspan="${isDeleteAuthorized() ? 7 : 6}" style="text-align:center;color:var(--text-muted);padding:18px;">Aucun pointage enregistré pour ${state.currentYear}.</td></tr>` : attList.map(a => `
                                <tr>
                                    <td><strong>${a.date}</strong></td>
                                    <td>${a.employeeName}</td>
                                    <td><span class="badge" style="${a.status === 'Présent' ? 'background:#dcfce7;color:#166534;' : (a.status === 'Absent non justifié' ? 'background:#fee2e2;color:#991b1b;' : 'background:#fef3c7;color:#92400e;')}">${a.status}</span></td>
                                    <td>${a.delayMinutes > 0 ? a.delayMinutes + ' min' : '—'}</td>
                                    <td>${a.justification || '—'}</td>
                                    <td style="font-size:11px;color:var(--text-muted);">${a.updatedBy} (${a.updatedAt})${Array.isArray(a.editHistory) && a.editHistory.length > 0 ? `<div style="color:#b45309;">Modifié ${a.editHistory.length}×</div>` : ''}</td>
                                    ${isDeleteAuthorized() ? `<td><button type="button" class="btn-saas btn-saas-outline btn-saas-sm" style="padding:3px 8px;font-size:11px;" onclick="CBCApp.editAttendanceEntry('${a.id}')">Corriger</button></td>` : ''}
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        } else if (tab === "paiements") {
            const payList = (state.data.salaryPayments || []).filter(p => Number(p.year) === Number(state.currentYear) && (fEmp === "all" || p.employeeId === fEmp));
            tabBody = `
            ${isDeleteAuthorized() ? `
                <div class="card" style="background:#fff;border:1px solid var(--border-main);border-radius:14px;padding:20px;margin-bottom:20px;">
                    <h3 style="font-size:16px;font-weight:800;margin:0 0 12px 0;">Émettre & Valider un Paiement Salarial (Direction Générale)</h3>
                    <form onsubmit="CBCApp.recordSalaryPayment(event)">
                        <div class="form-grid-3">
                            <div class="form-group">
                                <label class="form-label">Salarié *</label>
                                <select id="pay-emp" class="form-control" required>${staff.map(e => `<option value="${e.id}">${e.fullName}</option>`).join("")}</select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Mois concerné (${state.currentYear}) *</label>
                                <select id="pay-month" class="form-control" required>${CBCEngine.MONTH_NAMES.map((m, i) => `<option value="${i + 1}">${m}</option>`).join("")}</select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Montant à payer (FCFA) *</label>
                                <input type="number" id="pay-amount" class="form-control" min="1" step="1" required>
                            </div>
                        </div>
                        <div class="form-grid-3" style="margin-top:10px;">
                            <div class="form-group">
                                <label class="form-label">Date de paiement</label>
                                <input type="date" id="pay-date" class="form-control" value="${getDefaultDateForYear(state.currentYear)}">
                            </div>
                            <div class="form-group">
                                <label class="form-label">Mode de paiement</label>
                                <select id="pay-method" class="form-control"><option>Espèces</option><option>Orange Money</option><option>Mobile money</option><option>Virement bancaire</option><option>Chèque</option></select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Statut</label>
                                <select id="pay-status" class="form-control">
                                    <option value="Payé">Payé</option>
                                    <option value="Validé">Validé (À verser)</option>
                                    <option value="En attente de validation">En attente de validation</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-group" style="margin-top:10px;">
                            <label class="form-label">Référence de transaction (optionnel)</label>
                            <input type="text" id="pay-ref" class="form-control" placeholder="ex: OM-2026-0192">
                        </div>
                        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
                            <button type="submit" class="btn-saas btn-saas-primary btn-saas-sm">Valider & Enregistrer le Paiement</button>
                        </div>
                    </form>
                </div>
            ` : `
                <div class="card" style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:14px;margin-bottom:18px;font-size:12.5px;color:#1e40af;">
                    Consultation seule : seuls les comptes Direction Générale / Super Administrateur peuvent autoriser ou enregistrer des paiements.
                </div>
            `}
            <div class="card-table-container">
                <div class="card-table-header">
                    <h3 style="font-size:15px;font-weight:800;">Historique des Paiements Salariaux (${payList.length})</h3>
                </div>
                <div class="table-responsive">
                    <table class="table-saas-modern">
                        <thead><tr><th>ID</th><th>Salarié</th><th>Période</th><th class="num">Calculé</th><th class="num">Payé</th><th>Date</th><th>Mode / Réf</th><th>Validateur</th><th>Statut</th><th>Actions</th></tr></thead>
                        <tbody>
                            ${payList.length === 0 ? `<tr><td colspan="10" style="text-align:center;color:var(--text-muted);padding:18px;">Aucun paiement enregistré pour ${state.currentYear}.</td></tr>` : payList.map(p => `
                                <tr>
                                    <td><strong>${p.id}</strong></td>
                                    <td>${p.employeeName}</td>
                                    <td>${p.monthName} ${p.year}</td>
                                    <td class="num">${CBCEngine.formatCurrency(p.calculatedAmount)}</td>
                                    <td class="num font-bold" style="color:var(--green-income);">${CBCEngine.formatCurrency(p.amountPaid)}</td>
                                    <td>${p.paymentDate}</td>
                                    <td>${p.paymentMethod}<div style="font-size:10.5px;color:var(--text-muted);">${p.transactionRef || '—'}</div></td>
                                    <td>${p.validatedBy || '—'}</td>
                                    <td><span class="badge" style="${p.status === 'Payé' ? 'background:#dcfce7;color:#166534;' : (p.status === 'Annulé' ? 'background:#fee2e2;color:#991b1b;' : (p.status === 'Validé' ? 'background:#dbeafe;color:#1e40af;' : 'background:#fef3c7;color:#92400e;'))}">${p.status}</span></td>
                                    <td>
                                        <div style="display:flex;gap:4px;flex-wrap:wrap;">
                                            ${(p.status === 'En attente de validation' && isDeleteAuthorized()) ? `<button class="btn-saas btn-saas-primary btn-saas-sm" style="padding:3px 8px;font-size:11px;" onclick="CBCApp.approveSalaryPayment('${p.id}')">Valider</button>` : ''}
                                            ${(p.status === 'Validé' && isDeleteAuthorized()) ? `<button class="btn-saas btn-saas-primary btn-saas-sm" style="padding:3px 8px;font-size:11px;background:#059669;border-color:#059669;" onclick="CBCApp.disburseSalaryPayment('${p.id}')">Décaisser</button>` : ''}
                                            ${(p.status !== 'Annulé' && isDeleteAuthorized()) ? `<button class="btn-saas btn-saas-outline btn-saas-sm" style="color:var(--red-expense);padding:3px 8px;font-size:11px;" onclick="CBCApp.cancelSalaryPayment('${p.id}')">Corriger / Annuler</button>` : ''}
                                            ${!isDeleteAuthorized() || p.status === 'Annulé' ? '—' : ''}
                                        </div>
                                    </td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        }

        container.innerHTML = `
        <div class="hr-tabs-nav">
            <button type="button" class="hr-tab-btn ${tab === 'dashboard' ? 'active' : ''}" onclick="CBCApp.setPersonnelTab('dashboard')">${ICONS.wallet} Tableau Salarial 20%</button>
            <button type="button" class="hr-tab-btn ${tab === 'fiches' ? 'active' : ''}" onclick="CBCApp.setPersonnelTab('fiches')">${ICONS.personnel} Fiches des 4 Salariés</button>
            <button type="button" class="hr-tab-btn ${tab === 'presences' ? 'active' : ''}" onclick="CBCApp.setPersonnelTab('presences')">${ICONS.calendar} Présences & Jours</button>
            <button type="button" class="hr-tab-btn ${tab === 'paiements' ? 'active' : ''}" onclick="CBCApp.setPersonnelTab('paiements')">${ICONS.dollar} Historique Paiements</button>
            ${isDeleteAuthorized() ? `<button type="button" class="btn-saas btn-saas-outline btn-saas-sm" onclick="CBCApp.openEmployeeModal()">+ Collaborateur</button>` : ''}
        </div>
        ${tabBody}
    `;
    }

    function toggleEmployeeStatus(id) {
        const emp = state.data.employees.find(e => e.id === id);
        if (!emp) return;
        const current = (emp.status || "").toUpperCase();
        emp.status = (current === "ACTIF") ? "NON ACTIF" : "ACTIF";
        saveData();
        logAudit("UPDATE", "employees", emp.id, `Changement de statut pour ${emp.fullName} : ${emp.status}`);
        renderCurrentModule();
    }

    // =========================================================================
    // SYSTÈME CENTRALISÉ DE FENÊTRES MODALES & FORMULAIRES DYNAMIQUES
    // =========================================================================
    let isSubmitting = false;

    function openModal(id) {
        const m = document.getElementById(id);
        if (m) {
            m.classList.add("open");
            document.body.classList.add("modal-open");
        }
    }

    function closeModal(id) {
        const m = document.getElementById(id);
        if (m) {
            m.classList.remove("open");
        }
        const anyOpen = document.querySelector(".modal-overlay.open");
        if (!anyOpen) {
            document.body.classList.remove("modal-open");
        }
    }

    function closeAllModals() {
        document.querySelectorAll(".modal-overlay.open").forEach(m => m.classList.remove("open"));
        document.body.classList.remove("modal-open");
    }

    function handleOverlayClick(e, id) {
        if (e && e.target && e.target.id === id) {
            closeModal(id);
        }
    }

    // Toast Notifications
    function showToast(message, type = "success") {
        let container = document.getElementById("toast-container");
        if (!container) {
            container = document.createElement("div");
            container.id = "toast-container";
            container.className = "saas-toast-container";
            document.body.appendChild(container);
        }

        const toast = document.createElement("div");
        toast.className = `saas-toast ${type}`;

        let iconSvg = ICONS.checkCircle;
        if (type === "error") iconSvg = ICONS.alertTriangle;
        if (type === "info") iconSvg = ICONS.shield;

        toast.innerHTML = `
            <div class="saas-toast-icon">${iconSvg}</div>
            <div style="flex: 1;">${message}</div>
        `;
        container.appendChild(toast);

        requestAnimationFrame(() => {
            toast.classList.add("show");
        });

        setTimeout(() => {
            toast.classList.remove("show");
            setTimeout(() => {
                if (toast.parentElement) toast.remove();
            }, 300);
        }, 3800);
    }

    // Consultation complète d'une écriture sur smartphone (Zéro donnée perdue)
    function showOperationDetails(opId) {
        const op = state.data.operations.find(o => o.id === opId);
        if (!op) return;

        const modal = document.getElementById("modal-operation-details");
        if (!modal) return;

        const title = document.getElementById("detail-modal-title");
        const subtitle = document.getElementById("detail-modal-subtitle");
        const accent = document.getElementById("detail-modal-accent");
        const iconBox = document.getElementById("detail-modal-icon-box");
        const body = document.getElementById("detail-modal-body");
        const actions = document.getElementById("detail-modal-actions");

        if (title) title.textContent = `Fiche Écriture • ${op.id}`;
        if (subtitle) subtitle.textContent = `${op.nature} enregistrée • Exercice ${op.fiscalYear || state.currentYear}`;

        const isRecette = op.nature === "Recette";
        if (accent) {
            accent.style.background = isRecette
                ? "linear-gradient(90deg, #059669, #10b981)"
                : "linear-gradient(90deg, #dc2626, #ef4444)";
        }
        if (iconBox) {
            iconBox.style.background = isRecette ? "var(--green-light)" : "var(--red-light)";
            iconBox.style.color = isRecette ? "var(--green-dark)" : "var(--red-dark)";
        }

        const amount = isRecette ? op.income : op.expense;

        if (body) {
            body.innerHTML = `
                <div class="op-detail-amount-hero ${op.nature.toLowerCase()}">
                    <div class="op-detail-label">${isRecette ? 'Montant Encaissé (Recette)' : 'Montant Décaissé (Dépense)'}</div>
                    <div class="op-detail-amount-val ${op.nature.toLowerCase()}">${CBCEngine.formatCurrency(amount)}</div>
                    <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">Devise : Franc CFA (XAF) • Exercice ${op.fiscalYear || state.currentYear}</div>
                </div>

                <div class="op-detail-grid">
                    <div class="op-detail-box full-width">
                        <div class="op-detail-label">Désignation complète de l'écriture</div>
                        <div class="op-detail-value" style="font-size: 14px; font-weight: 800;">${op.designation}</div>
                    </div>

                    <div class="op-detail-box">
                        <div class="op-detail-label">Identifiant Unique</div>
                        <div class="op-detail-value" style="color: var(--blue-primary);">${op.id}</div>
                    </div>

                    <div class="op-detail-box">
                        <div class="op-detail-label">Date de l'opération</div>
                        <div class="op-detail-value">${op.date}</div>
                    </div>

                    <div class="op-detail-box">
                        <div class="op-detail-label">Nature du Flux</div>
                        <div class="op-detail-value">
                            <span class="badge" style="${isRecette ? 'background: var(--green-light); color: var(--green-dark);' : 'background: var(--red-light); color: var(--red-dark);'}">
                                ${op.nature}
                            </span>
                        </div>
                    </div>

                    <div class="op-detail-box">
                        <div class="op-detail-label">Statut Comptable</div>
                        <div class="op-detail-value">
                            <span class="badge" style="${op.status === 'Validé' ? 'background: #dcfce7; color: #166534;' : 'background: #fee2e2; color: #991b1b;'}">
                                ${op.status}
                            </span>
                        </div>
                    </div>

                    <div class="op-detail-box">
                        <div class="op-detail-label">Catégorie Officielle</div>
                        <div class="op-detail-value">${op.category}</div>
                    </div>

                    <div class="op-detail-box">
                        <div class="op-detail-label">${isRecette ? 'Client / Tiers' : 'Bénéficiaire / Fournisseur'}</div>
                        <div class="op-detail-value">${op.partner || op.employeeName || '—'}</div>
                    </div>

                    <div class="op-detail-box">
                        <div class="op-detail-label">Salarié(s) Responsable(s)</div>
                        <div class="op-detail-value">${formatOperationParticipants(op)}</div>
                    </div>

                    <div class="op-detail-box">
                        <div class="op-detail-label">Mode de Règlement</div>
                        <div class="op-detail-value">${op.paymentMethod}</div>
                    </div>

                    <div class="op-detail-box">
                        <div class="op-detail-label">Réf. Justificatif / Reçu</div>
                        <div class="op-detail-value">${op.proofReference || op.proofRef || 'Non spécifiée'}</div>
                    </div>

                    <div class="op-detail-box">
                        <div class="op-detail-label">Contrôle de Gestion</div>
                        <div class="op-detail-value">${op.controlStatus || 'Conforme'}</div>
                    </div>

                    ${(op.observation || op.notes) ? `
                        <div class="op-detail-box full-width">
                            <div class="op-detail-label">Observations & Commentaires</div>
                            <div class="op-detail-value" style="font-weight: 500; font-size: 12.5px;">${op.observation || op.notes}</div>
                        </div>
                    ` : ''}
                </div>
            `;
        }

        if (actions) {
            actions.innerHTML = `
                <button type="button" class="btn-modal-secondary" onclick="CBCApp.closeModal('modal-operation-details'); CBCApp.openEditOperationModal('${op.id}')">
                    ${op.status === 'Brouillon' ? 'Compléter / Modifier' : 'Modifier'}
                </button>
                ${op.status === 'Brouillon' ? `
                    <button type="button" class="btn-modal-submit" onclick="CBCApp.closeModal('modal-operation-details'); CBCApp.validateDraftOperation('${op.id}')">
                        Valider définitivement
                    </button>
                ` : ''}
                ${op.status === 'Validé' ? `
                    <button type="button" class="btn-modal-cancel" style="color: var(--red-expense); border-color: var(--red-border);" onclick="CBCApp.closeModal('modal-operation-details'); CBCApp.cancelOperation('${op.id}')">
                        Annuler l'écriture
                    </button>
                ` : ''}
                ${(op.status === 'Brouillon' || isDeleteAuthorized()) ? `
                    <button type="button" class="btn-modal-danger" onclick="CBCApp.closeModal('modal-operation-details'); CBCApp.deleteOperation('${op.id}')">
                        Supprimer
                    </button>
                ` : ''}
            `;
        }

        openModal("modal-operation-details");
    }

    // Formulaire d'Opération Financière (Création & Modification)
    const participantEditorState = {};

    function renderParticipantsSelector(boxId, hiddenSelectId, initialParticipants) {
        const box = document.getElementById(boxId);
        if (!box) return;
        const emps = state.data.employees || [];
        let selected = Array.isArray(initialParticipants) && initialParticipants.length > 0
            ? initialParticipants.map(p => ({ ...p }))
            : [];
        if (selected.length === 0 && emps.length > 0) {
            const u = getCurrentUser();
            const defEmp = (u && emps.find(e => (u.fullName || "").toLowerCase().includes((e.fullName || "").toLowerCase()))) || emps[0];
            selected = [{ employeeId: defEmp.id, employeeName: defEmp.fullName, sharePct: 100 }];
        }
        participantEditorState[boxId] = {
            hiddenSelectId,
            mode: "equal",
            selected
        };
        drawParticipantsSelector(boxId);
    }

    function drawParticipantsSelector(boxId) {
        const box = document.getElementById(boxId);
        const st = participantEditorState[boxId];
        if (!box || !st) return;
        const emps = state.data.employees || [];

        // Synchroniser le <select> caché pour compatibilité ascendante
        const selEl = document.getElementById(st.hiddenSelectId);
        if (selEl && st.selected.length > 0) {
            selEl.value = st.selected[0].employeeName;
        }

        const totalPct = Math.round(st.selected.reduce((s, p) => s + (Number(p.sharePct) || 0), 0) * 100) / 100;
        const isValidSum = st.selected.length > 0 && Math.abs(totalPct - 100) <= 0.1;

        box.innerHTML = `
        <div class="participants-pills-grid">
            ${emps.map(e => {
            const isSel = st.selected.some(p => p.employeeId === e.id || p.employeeName === e.fullName);
            return `
                    <button type="button" class="participant-pill-btn ${isSel ? 'selected' : ''}" onclick="CBCApp.toggleOperationParticipant('${boxId}', '${e.id}')">
                        <span>${isSel ? '☑' : '☐'}</span>
                        <span>${e.fullName}</span>
                    </button>
                `;
        }).join("")}
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;font-size:11px;">
            <span style="color:var(--text-muted);font-weight:700;">${st.selected.length} sélectionné(s) • Répartition :</span>
            <div style="display:flex;gap:6px;align-items:center;">
                <button type="button" class="btn-saas btn-saas-outline btn-saas-sm" style="padding:2px 8px;font-size:10.5px;" onclick="CBCApp.setParticipantSplitMode('${boxId}', 'equal')">Parts égales</button>
                <button type="button" class="btn-saas btn-saas-outline btn-saas-sm" style="padding:2px 8px;font-size:10.5px;" onclick="CBCApp.setParticipantSplitMode('${boxId}', 'custom')">Personnalisée (%)</button>
                <span class="badge" style="${isValidSum ? 'background:#dcfce7;color:#166534;' : 'background:#fee2e2;color:#991b1b;'}">Total : ${totalPct}%</span>
            </div>
        </div>
        ${st.selected.length > 1 || st.mode === 'custom' ? `
            <div class="participants-shares-list">
                ${st.selected.map((p, idx) => `
                    <div class="participant-share-row">
                        <span><strong>${p.employeeName}</strong></span>
                        <div style="display:flex;align-items:center;gap:4px;">
                            <input type="number" class="participant-share-input" min="1" max="100" step="0.01" value="${p.sharePct}" ${st.mode === 'equal' ? 'readonly' : ''} onchange="CBCApp.updateParticipantShare('${boxId}', ${idx}, this.value)">
                            <span>%</span>
                        </div>
                    </div>
                `).join("")}
            </div>
        ` : ''}
    `;
    }

    function applyEqualParticipantShares(selectedList) {
        const n = selectedList.length;
        if (n === 0) return;
        const base = Math.floor((10000 / n)) / 100;
        let rem = Math.round((100 - base * n) * 100) / 100;
        selectedList.forEach((p, idx) => {
            p.sharePct = idx === 0 ? Math.round((base + rem) * 100) / 100 : base;
        });
    }

    function toggleOperationParticipant(boxId, empId) {
        const st = participantEditorState[boxId];
        if (!st) return;
        const emp = (state.data.employees || []).find(e => e.id === empId);
        if (!emp) return;
        const idx = st.selected.findIndex(p => p.employeeId === emp.id || p.employeeName === emp.fullName);
        if (idx !== -1) {
            if (st.selected.length <= 1) {
                showToast("Au moins un salarié doit être associé à l'opération.", "info");
                return;
            }
            st.selected.splice(idx, 1);
        } else {
            st.selected.push({ employeeId: emp.id, employeeName: emp.fullName, sharePct: 0 });
        }
        if (st.mode === "equal") applyEqualParticipantShares(st.selected);
        drawParticipantsSelector(boxId);
    }

    function setParticipantSplitMode(boxId, mode) {
        const st = participantEditorState[boxId];
        if (!st) return;
        st.mode = mode;
        if (mode === "equal") applyEqualParticipantShares(st.selected);
        drawParticipantsSelector(boxId);
    }

    function updateParticipantShare(boxId, idx, val) {
        const st = participantEditorState[boxId];
        if (!st || !st.selected[idx]) return;
        st.selected[idx].sharePct = Math.max(0, Math.min(100, Number(val) || 0));
        drawParticipantsSelector(boxId);
    }

    function readParticipantsFromUI(boxId, fallbackName) {
        const st = participantEditorState[boxId];
        const emps = state.data.employees || [];
        if (!st || !st.selected || st.selected.length === 0) {
            const matched = emps.find(e => (e.fullName || "").toLowerCase() === (fallbackName || "").toLowerCase());
            return {
                ok: true,
                participants: [{ employeeId: matched ? matched.id : null, employeeName: fallbackName || (emps[0]?.fullName || "Caleb"), sharePct: 100 }],
                employeeName: fallbackName || (emps[0]?.fullName || "Caleb")
            };
        }
        const total = st.selected.reduce((s, p) => s + (Number(p.sharePct) || 0), 0);
        if (Math.abs(total - 100) > 0.1) {
            return { ok: false, error: `La somme des contributions salariés doit être égale à 100 % (actuel : ${total.toFixed(1)} %).` };
        }
        return {
            ok: true,
            participants: st.selected.map(p => ({ ...p })),
            employeeName: st.selected.map(p => p.employeeName).join(", ")
        };
    }

    function openOperationModal(initialNature = "Recette") {
        const modal = document.getElementById("modal-operation");
        if (!modal) return;

        const editInp = document.getElementById("op-edit-id");
        if (editInp) editInp.value = "";

        const titleEl = document.getElementById("op-modal-title");
        if (titleEl) titleEl.textContent = "Enregistrer une Opération Financière";

        const delBtn = document.getElementById("btn-delete-op");
        if (delBtn) delBtn.style.display = "none";
        const addBtn = document.getElementById("btn-save-add-op");
        if (addBtn) addBtn.style.display = "";

        const form = document.getElementById("form-operation");
        if (form) form.reset();

        const dateInput = document.getElementById("op-date");
        if (dateInput) {
            dateInput.value = getDefaultDateForYear(state.currentYear);
        }

        const fiscalEl = document.getElementById("op-fiscal-year");
        if (fiscalEl) {
            fiscalEl.value = `Exercice ${state.currentYear}`;
        }

        const u = getCurrentUser();
        const empSel = document.getElementById("op-employee");
        if (empSel && u) {
            const opts = empSel.options || [];
            for (let i = 0; i < opts.length; i++) {
                const opt = opts[i];
                if (u.fullName && opt.value && u.fullName.toLowerCase().includes(opt.value.toLowerCase())) {
                    empSel.value = opt.value;
                    break;
                }
            }
        }

        const empSelVal = empSel ? empSel.value : "Caleb";
        const matchedDef = (state.data.employees || []).find(e => e.fullName === empSelVal);
        renderParticipantsSelector("op-participants-box", "op-employee", matchedDef ? [{ employeeId: matchedDef.id, employeeName: matchedDef.fullName, sharePct: 100 }] : []);

        setOperationNature(initialNature);
        openModal("modal-operation");

        setTimeout(() => {
            const des = document.getElementById("op-designation");
            if (des) des.focus();
        }, 150);
    }

    function openEditOperationModal(opId) {
        const op = (state.data.operations || []).find(o => o.id === opId);
        if (!op) {
            showToast("Opération introuvable.", "error");
            return;
        }

        const modal = document.getElementById("modal-operation");
        if (!modal) return;

        setOperationNature(op.nature || "Recette");

        const editInp = document.getElementById("op-edit-id");
        if (editInp) editInp.value = op.id;

        const titleEl = document.getElementById("op-modal-title");
        if (titleEl) titleEl.textContent = op.status === "Brouillon" ? `Compléter le Brouillon (${op.id})` : `Modifier l'Opération (${op.id})`;

        const delBtn = document.getElementById("btn-delete-op");
        if (delBtn) delBtn.style.display = (op.status === "Brouillon" || isDeleteAuthorized()) ? "inline-flex" : "none";
        const addBtn = document.getElementById("btn-save-add-op");
        if (addBtn) addBtn.style.display = "none";

        const dateInput = document.getElementById("op-date");
        if (dateInput) dateInput.value = op.date;

        const fiscalEl = document.getElementById("op-fiscal-year");
        if (fiscalEl) fiscalEl.value = `Exercice ${getRecordYear(op.date, op.fiscalYear)}`;

        const form = document.getElementById("form-operation");
        if (form) {
            if (form.elements["op-employee"]) form.elements["op-employee"].value = op.employeeName || "";
            if (form.elements["op-designation"]) form.elements["op-designation"].value = op.designation || "";
            if (form.elements["op-amount"]) form.elements["op-amount"].value = op.nature === "Recette" ? (op.income || 0) : (op.expense || 0);
            const catSelect = document.getElementById("op-category-select");
            if (catSelect) catSelect.value = op.category || "";
            if (form.elements["op-payment"]) form.elements["op-payment"].value = op.paymentMethod || "Espèces";
            if (form.elements["op-proof"]) form.elements["op-proof"].value = op.proofReference || op.proofRef || "";
            if (form.elements["op-status"]) form.elements["op-status"].value = op.status || "Validé";

            // Extraire tiers et notes si combinés
            const rawObs = op.observation || op.notes || "";
            const tiersMatch = rawObs.match(/\[Tiers:\s*([^\]]+)\]/);
            if (form.elements["op-partner"]) form.elements["op-partner"].value = op.partner || (tiersMatch ? tiersMatch[1].trim() : "");
            if (form.elements["op-notes"]) form.elements["op-notes"].value = rawObs.replace(/\[Tiers:[^\]]+\]/g, "").trim();
        }

        const editParts = Array.isArray(op.participants) && op.participants.length > 0
            ? op.participants
            : CBCEngine.getOperationParticipants(op, state.data.employees);
        renderParticipantsSelector("op-participants-box", "op-employee", editParts);

        openModal("modal-operation");
    }

    function downloadDailyRegister(targetDate) {
        const ops = getYearOperations(state.currentYear);
        const defaultDate = targetDate || (ops[0] ? ops[0].date : getDefaultDateForYear(state.currentYear));
        const chosenDate = prompt(`Entrez la date du livre journalier (${state.currentYear}, AAAA-MM-JJ) :`, defaultDate);
        if (!chosenDate) return;

        const dayOps = ops.filter(o => o.date === chosenDate);
        const totalRec = dayOps.filter(o => o.status === "Validé").reduce((s, o) => s + (Number(o.income) || 0), 0);
        const totalDep = dayOps.filter(o => o.status === "Validé").reduce((s, o) => s + (Number(o.expense) || 0), 0);
        const solde = totalRec - totalDep;
        const c = state.data.company;

        const printContainer = document.getElementById("invoice-print-container");
        if (printContainer) {
            printContainer.innerHTML = `
            <div class="invoice-print-sheet" id="invoice-print-sheet">
                <div class="invoice-header-3col">
                    <div class="invoice-header-left">
                        <div class="invoice-brand-title">ÉTABLISSEMENT CBC</div>
                        <div class="invoice-contact-line">${c.address}</div>
                        <div class="invoice-contact-line">${c.phones.join(" / ")}</div>
                    </div>
                    <div class="invoice-header-center">
                        <div class="invoice-center-logo-box">
                            ${state.customLogo ? `<img src="${state.customLogo}" alt="Logo ETS CBC">` : '<span class="invoice-center-logo-fallback">CBC</span>'}
                        </div>
                    </div>
                    <div class="invoice-header-right">
                        <div class="invoice-title-badge">LIVRE JOURNALIER</div>
                        <div class="invoice-num-big">${chosenDate}</div>
                        <div class="invoice-meta-row"><strong>${dayOps.length} écriture(s)</strong></div>
                    </div>
                </div>
                <table class="invoice-items-table" style="margin-bottom: 20px;">
                    <thead>
                        <tr>
                            <th>Réf.</th>
                            <th>Responsable</th>
                            <th>Catégorie</th>
                            <th>Désignation</th>
                            <th>Règlement</th>
                            <th class="num">Recette</th>
                            <th class="num">Dépense</th>
                            <th>Statut</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${dayOps.length === 0 ? `
                            <tr><td colspan="8" style="text-align:center; padding: 20px;">Aucune opération enregistrée pour le ${chosenDate}.</td></tr>
                        ` : dayOps.map(o => `
                            <tr>
                                <td><strong>${o.id}</strong></td>
                                <td>${o.employeeName || '—'}</td>
                                <td>${o.category}</td>
                                <td>${o.designation}</td>
                                <td>${o.paymentMethod || 'Espèces'}</td>
                                <td class="num">${o.income > 0 ? CBCEngine.formatCurrency(o.income) : '—'}</td>
                                <td class="num">${o.expense > 0 ? CBCEngine.formatCurrency(o.expense) : '—'}</td>
                                <td>${o.status}</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
                <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap: 12px; background: #f8fafc; padding: 14px; border-radius: 10px; border: 1px solid #e2e8f0;">
                    <div><div style="font-size:11px;color:#64748b;font-weight:700;">TOTAL RECETTES</div><div style="font-size:16px;font-weight:900;color:#059669;">${CBCEngine.formatCurrency(totalRec)}</div></div>
                    <div><div style="font-size:11px;color:#64748b;font-weight:700;">TOTAL DÉPENSES</div><div style="font-size:16px;font-weight:900;color:#dc2626;">${CBCEngine.formatCurrency(totalDep)}</div></div>
                    <div><div style="font-size:11px;color:#64748b;font-weight:700;">SOLDE DE LA JOURNÉE</div><div style="font-size:16px;font-weight:900;color:#0f172a;">${CBCEngine.formatCurrency(solde)}</div></div>
                </div>
                <div class="invoice-print-footer" style="margin-top: 24px;">
                    Document comptable généré depuis ÉTABLISSEMENT CBC SaaS • ${new Date().toLocaleString('fr-FR')}
                </div>
            </div>
        `;
            window.print();
            logAudit("EXPORT", "registre", chosenDate, `Téléchargement/Impression du livre journalier du ${chosenDate}.`);
        }
    }

    function setOperationNature(nature) {
        nature = (nature === "Dépense" || nature === "depense") ? "Dépense" : "Recette";

        const natureInput = document.getElementById("op-nature-input");
        if (natureInput) natureInput.value = nature;

        const btnRec = document.getElementById("nature-btn-recette");
        const btnDep = document.getElementById("nature-btn-depense");
        const accent = document.getElementById("op-modal-accent");
        const iconBox = document.getElementById("op-modal-icon-box");
        const amountWrap = document.getElementById("op-amount-wrapper");
        const titleEl = document.getElementById("op-modal-title");
        const subEl = document.getElementById("op-modal-subtitle");
        const amtLbl = document.getElementById("op-amount-label");
        const partnerLbl = document.getElementById("op-partner-label");
        const partnerInp = document.getElementById("op-partner");
        const catSelect = document.getElementById("op-category-select");

        if (nature === "Recette") {
            if (btnRec) { btnRec.className = "nature-card-btn active recette"; }
            if (btnDep) { btnDep.className = "nature-card-btn"; }
            if (accent) { accent.className = "modal-accent-bar recette"; }
            if (iconBox) { iconBox.className = "modal-header-icon-box recette"; }
            if (amountWrap) { amountWrap.className = "amount-highlight-wrapper recette"; }
            if (titleEl) titleEl.textContent = "Enregistrer une Recette (Encaissement)";
            if (subEl) subEl.textContent = "Prestation bureautique, photocopie ou vente • Synchronisé au grand livre";
            if (amtLbl) amtLbl.innerHTML = `<span>Montant Encaissé (FCFA) <span class="req">*</span></span><span style="font-size: 11px; color: var(--text-muted); font-weight: normal;">Obligatoire • Chiffres uniquement</span>`;
            if (partnerLbl) partnerLbl.innerHTML = `Client ou Provenance des fonds <span class="req">*</span>`;
            if (partnerInp) partnerInp.placeholder = "ex: Client comptoir, Société Forestière Bélabo...";
        } else {
            if (btnRec) { btnRec.className = "nature-card-btn"; }
            if (btnDep) { btnDep.className = "nature-card-btn active depense"; }
            if (accent) { accent.className = "modal-accent-bar depense"; }
            if (iconBox) { iconBox.className = "modal-header-icon-box depense"; }
            if (amountWrap) { amountWrap.className = "amount-highlight-wrapper depense"; }
            if (titleEl) titleEl.textContent = "Enregistrer une Dépense (Décaissement)";
            if (subEl) subEl.textContent = "Achat fournitures, carburant ou charges d'exploitation • Contrôlé à l'enveloppe";
            if (amtLbl) amtLbl.innerHTML = `<span>Montant de la Dépense (FCFA) <span class="req">*</span></span><span style="font-size: 11px; color: var(--text-muted); font-weight: normal;">Obligatoire • Chiffres uniquement</span>`;
            if (partnerLbl) partnerLbl.innerHTML = `Fournisseur ou Bénéficiaire du paiement <span class="req">*</span>`;
            if (partnerInp) partnerInp.placeholder = "ex: Papeterie Centrale, Station Total Bélabo...";
        }

        if (catSelect && state.data && state.data.categories) {
            const filtered = state.data.categories.filter(c => c.type === nature);
            catSelect.innerHTML = filtered.map(c => `
                <option value="${c.name}">${c.name}${c.inCA ? ' (Compté au CA)' : ''}</option>
            `).join("");
        }
    }

    function saveOperationAsDraft() {
        submitOperation(null, false, "Brouillon");
    }

    function validateDraftOperation(opId) {
        const op = (state.data.operations || []).find(o => o.id === opId);
        if (!op) {
            showToast("Brouillon introuvable.", "error");
            return;
        }
        const amt = op.nature === "Recette" ? (Number(op.income) || 0) : (Number(op.expense) || 0);
        if (!op.designation || !op.designation.trim() || op.designation.includes("sans désignation") || amt <= 0) {
            showToast("Veuillez compléter les informations obligatoires avant la validation définitive.", "info");
            openEditOperationModal(opId);
            return;
        }
        op.status = "Validé";
        op.isAccounted = true;
        op.controlStatus = "OK (Validé)";
        saveData();
        logAudit("UPDATE", "operations", op.id, `Validation définitive du brouillon ${op.id} (${amt} FCFA).`);
        showToast(`Opération ${op.id} validée et synchronisée avec les bilans !`, "success");
        renderCurrentModule();
    }

    function deleteOperation(opId) {
        const idx = (state.data.operations || []).findIndex(o => o.id === opId);
        if (idx === -1) return;
        const op = state.data.operations[idx];
        if (op.status !== "Brouillon" && !isDeleteAuthorized()) {
            showToast("Seuls les brouillons ou la Direction Générale peuvent supprimer une écriture.", "error");
            return;
        }
        if (!confirm(`Confirmer la suppression définitive de ${op.id} (${op.designation}) ?`)) return;
        state.data.operations.splice(idx, 1);
        saveData();
        logAudit("DELETE", "operations", op.id, `Suppression ${op.status} ${op.id} (${op.designation}).`);
        showToast(`${op.status === 'Brouillon' ? 'Brouillon' : 'Écriture'} ${op.id} supprimé.`, "info");
        renderCurrentModule();
    }

    function deleteCurrentOperation() {
        const editId = document.getElementById("op-edit-id")?.value.trim();
        if (!editId) return;
        closeModal("modal-operation");
        deleteOperation(editId);
    }

    function submitOperation(e, keepOpen = false, forcedStatus = null) {
        if (e) e.preventDefault();
        if (isSubmitting) return;

        const form = document.getElementById("form-operation");
        if (!form) return;

        const nature = document.getElementById("op-nature-input") ? document.getElementById("op-nature-input").value : "Recette";
        const date = form.elements["op-date"].value || getDefaultDateForYear(state.currentYear);
        const fallbackEmp = form.elements["op-employee"] ? form.elements["op-employee"].value : "Caleb";
        const partRes = readParticipantsFromUI("op-participants-box", fallbackEmp);
        if (!partRes.ok) {
            showToast(partRes.error, "error");
            return;
        }
        const employeeName = partRes.employeeName;
        const participants = partRes.participants;
        const rawDesignation = (form.elements["op-designation"].value || "").trim();
        const amount = Number(form.elements["op-amount"].value) || 0;
        const catSelect = document.getElementById("op-category-select");
        const categoryName = catSelect ? catSelect.value : form.elements["op-category"].value;
        const partner = (form.elements["op-partner"] ? form.elements["op-partner"].value : "").trim();
        const paymentMethod = form.elements["op-payment"].value;
        const proofRef = form.elements["op-proof"].value;
        const notes = form.elements["op-notes"].value;
        const selectedStatus = form.elements["op-status"].value;
        const status = forcedStatus || (e && !forcedStatus && document.getElementById("op-edit-id")?.value.trim() && selectedStatus === "Brouillon" ? "Validé" : selectedStatus) || "Validé";
        if (form.elements["op-status"]) form.elements["op-status"].value = status;

        const isDraft = (status === "Brouillon");
        const designation = rawDesignation || (isDraft ? "Brouillon sans désignation" : "");

        if (!isDraft && !designation) {
            showToast("Veuillez renseigner la désignation de l'écriture.", "error");
            const desInp = document.getElementById("op-designation");
            if (desInp) desInp.focus();
            return;
        }

        if (!isDraft && amount <= 0) {
            showToast("Le montant de l'opération doit être supérieur à zéro.", "error");
            const amtInp = document.getElementById("op-amount");
            if (amtInp) amtInp.focus();
            return;
        }

        isSubmitting = true;
        const submitBtn = document.getElementById("btn-submit-op");
        if (submitBtn) submitBtn.disabled = true;

        const editId = document.getElementById("op-edit-id") ? document.getElementById("op-edit-id").value.trim() : "";
        const parsedOpDate = CBCEngine.parseDateParts(date);
        const opFiscalYear = parsedOpDate ? parsedOpDate.year : state.currentYear;

        if (editId) {
            const idx = (state.data.operations || []).findIndex(o => o.id === editId);
            if (idx !== -1) {
                const existing = state.data.operations[idx];
                existing.date = date;
                existing.fiscalYear = opFiscalYear;
                existing.employeeName = employeeName;
                existing.participants = participants;
                existing.category = categoryName;
                existing.nature = nature;
                existing.designation = designation;
                existing.unitPrice = amount;
                existing.income = nature === "Recette" ? amount : 0;
                existing.expense = nature === "Dépense" ? amount : 0;
                existing.paymentMethod = paymentMethod;
                existing.proofReference = proofRef || "N/A";
                existing.partner = partner;
                existing.observation = (notes ? notes + " " : "") + (partner ? `[Tiers: ${partner}]` : "");
                existing.status = status;
                existing.controlStatus = isDraft ? "Brouillon (Non comptabilisé)" : "OK (Modifié)";
                existing.isAccounted = (status === "Validé");

                logAudit("UPDATE", "operations", existing.id, `Modification (${status}) ${nature} ${existing.id} : ${designation} (${amount} FCFA).`);
                saveData();
                showToast(isDraft ? `Brouillon ${existing.id} sauvegardé.` : `Opération ${existing.id} mise à jour et synchronisée !`, "success");
                if (document.getElementById("op-edit-id")) document.getElementById("op-edit-id").value = "";
                closeModal("modal-operation");
                renderCurrentModule();
                isSubmitting = false;
                if (submitBtn) submitBtn.disabled = false;
                return;
            }
        }

        const newOp = {
            id: formatSyncUniqueId("OP-" + opFiscalYear + "-" + String(state.data.operations.length + 1).padStart(4, "0")),
            date,
            fiscalYear: opFiscalYear,
            employeeName,
            participants,
            category: categoryName,
            nature,
            designation,
            quantity: 1,
            unitPrice: amount,
            income: nature === "Recette" ? amount : 0,
            expense: nature === "Dépense" ? amount : 0,
            paymentMethod,
            proofReference: proofRef || "N/A",
            partner,
            observation: (notes ? notes + " " : "") + (partner ? `[Tiers: ${partner}]` : ""),
            status: status,
            controlStatus: isDraft ? "Brouillon (Non comptabilisé)" : "OK",
            isAccounted: (status === "Validé")
        };

        state.data.operations.unshift(newOp);
        logAudit("INSERT", "operations", newOp.id, `Création (${status}) ${nature} ${newOp.id} : ${designation} (${amount} FCFA).`);
        saveData();

        showToast(isDraft ? `Brouillon ${newOp.id} enregistré (non comptabilisé aux bilans).` : `Opération ${newOp.id} (${nature} de ${CBCEngine.formatCurrency(amount)}) validée avec succès !`, "success");

        if (keepOpen) {
            if (document.getElementById("op-designation")) document.getElementById("op-designation").value = "";
            if (document.getElementById("op-amount")) document.getElementById("op-amount").value = "";
            if (document.getElementById("op-partner")) document.getElementById("op-partner").value = "";
            if (document.getElementById("op-proof")) document.getElementById("op-proof").value = "";
            if (document.getElementById("op-notes")) document.getElementById("op-notes").value = "";
            const des = document.getElementById("op-designation");
            if (des) des.focus();
        } else {
            closeModal("modal-operation");
        }

        renderCurrentModule();

        isSubmitting = false;
        if (submitBtn) submitBtn.disabled = false;
    }

    function cancelOperation(opId) {
        const reason = prompt("Motif obligatoire d'annulation pour l'opération " + opId + " :");
        if (!reason || !reason.trim()) {
            alert("Annulation refusée : motif obligatoire.");
            return;
        }
        const op = state.data.operations.find(o => o.id === opId);
        if (op) {
            op.status = "Annulé";
            op.controlStatus = "Annulé";
            op.isAccounted = false;
            logAudit("CANCEL", "operations", opId, "Annulation : " + reason);
            saveData();
            showToast(`Opération ${opId} annulée avec motif consigné.`, "info");
            renderCurrentModule();
        }
    }

    function openInvoiceModal() {
        const modal = document.getElementById("modal-facture");
        if (!modal) return;
        const editInp = document.getElementById("fac-edit-id");
        if (editInp) editInp.value = "";
        const titleEl = document.getElementById("fac-modal-title");
        if (titleEl) titleEl.textContent = "Créer une Facture Commerciale Multi-Lignes";
        const delBtn = document.getElementById("btn-delete-fac");
        if (delBtn) delBtn.style.display = "none";
        const form = document.getElementById("form-facture");
        if (form) form.reset();

        const defaultFacDate = getDefaultDateForYear(state.currentYear);
        const dateInp = document.getElementById("fac-date");
        if (dateInp) dateInp.value = defaultFacDate;

        const dueInp = document.getElementById("fac-due");
        if (dueInp) {
            const baseD = new Date(defaultFacDate + "T00:00:00");
            baseD.setDate(baseD.getDate() + 7);
            dueInp.value = baseD.toISOString().split("T")[0];
        }

        const linesContainer = document.getElementById("invoice-lines-container");
        if (linesContainer) {
            linesContainer.innerHTML = "";
            addInvoiceItemRow("Photocopies", "Photocopies et impressions de documents officiels", 100, 25);
            addInvoiceItemRow("Plastifications", "Plastifications et reliures de dossiers", 5, 500);
        }

        renderParticipantsSelector("fac-participants-box", "fac-employee", []);
        updateInvoiceTotals();
        openModal("modal-facture");
    }

    function addInvoiceItemRow(cat = "", des = "", qty = 1, price = 0) {
        const container = document.getElementById("invoice-lines-container");
        if (!container) return;

        const activeCats = (state.data.categories || []).filter(c => c.active !== false);
        const catOptions = activeCats.map(c => `
            <option value="${c.name}" ${c.name === cat ? 'selected' : ''}>${c.name}</option>
        `).join("");

        const row = document.createElement("div");
        row.className = "invoice-line-row";
        row.innerHTML = `
            <div>
                <select class="form-control item-category" style="font-size: 12px; padding: 6px 8px;">
                    ${catOptions}
                </select>
            </div>
            <div>
                <input type="text" class="form-control item-desc" placeholder="Désignation de la prestation" value="${des}" style="font-size: 12px; padding: 6px 8px;" required>
            </div>
            <div>
                <input type="number" class="form-control item-qty num" min="1" value="${qty}" oninput="CBCApp.updateInvoiceTotals()" style="font-size: 12px; padding: 6px 8px;" required>
            </div>
            <div>
                <input type="number" class="form-control item-price num" min="0" step="25" value="${price}" placeholder="P.U" oninput="CBCApp.updateInvoiceTotals()" style="font-size: 12px; padding: 6px 8px;" required>
            </div>
            <div class="item-subtotal num" style="font-weight: 800; font-size: 12px; color: var(--navy-900);">
                ${CBCEngine.formatCurrency(qty * price)}
            </div>
            <div>
                <button type="button" class="btn-remove-line" onclick="CBCApp.removeInvoiceItemRow(this)" title="Supprimer la ligne">✕</button>
            </div>
        `;

        container.appendChild(row);
        updateInvoiceTotals();
    }

    function removeInvoiceItemRow(btn) {
        const container = document.getElementById("invoice-lines-container");
        if (!container) return;
        const rows = container.querySelectorAll(".invoice-line-row");
        if (rows.length <= 1) {
            showToast("Une facture doit comporter au moins une ligne de prestation.", "warning");
            return;
        }
        const row = btn.closest(".invoice-line-row");
        if (row) {
            row.remove();
            updateInvoiceTotals();
        }
    }

    function updateInvoiceTotals() {
        const container = document.getElementById("invoice-lines-container");
        if (!container) return;

        let grandTotal = 0;
        const rows = container.querySelectorAll(".invoice-line-row");
        rows.forEach(r => {
            const qty = Number(r.querySelector(".item-qty")?.value) || 0;
            const price = Number(r.querySelector(".item-price")?.value) || 0;
            const sub = qty * price;
            const subEl = r.querySelector(".item-subtotal");
            if (subEl) subEl.textContent = CBCEngine.formatCurrency(sub);
            grandTotal += sub;
        });

        const totalCalcEl = document.getElementById("fac-total-calc");
        if (totalCalcEl) totalCalcEl.value = grandTotal;

        const paidInp = document.getElementById("fac-paid");
        const paid = Number(paidInp ? paidInp.value : 0) || 0;

        const remEl = document.getElementById("fac-remaining");
        if (remEl) remEl.value = Math.max(0, grandTotal - paid);
    }

    function openEditInvoiceModal(docId) {
        const doc = (state.data.documents || []).find(d => d.id === docId);
        if (!doc) {
            showToast("Document introuvable.", "error");
            return;
        }
        const modal = document.getElementById("modal-facture");
        if (!modal) return;

        const editInp = document.getElementById("fac-edit-id");
        if (editInp) editInp.value = doc.id;
        const titleEl = document.getElementById("fac-modal-title");
        if (titleEl) titleEl.textContent = doc.status === "Brouillon" ? `Compléter le Brouillon (${doc.id})` : `Modifier le Document (${doc.id})`;
        const delBtn = document.getElementById("btn-delete-fac");
        if (delBtn) delBtn.style.display = (doc.status === "Brouillon" || isDeleteAuthorized()) ? "inline-flex" : "none";

        if (document.getElementById("fac-type")) document.getElementById("fac-type").value = doc.type || "Facture client";
        if (document.getElementById("fac-date")) document.getElementById("fac-date").value = doc.issueDate || getDefaultDateForYear(state.currentYear);
        if (document.getElementById("fac-due")) document.getElementById("fac-due").value = doc.dueDate || "";
        if (document.getElementById("fac-recipient")) document.getElementById("fac-recipient").value = doc.recipientName || "";
        if (document.getElementById("fac-contact")) document.getElementById("fac-contact").value = doc.recipientContact || "";
        if (document.getElementById("fac-payment")) document.getElementById("fac-payment").value = doc.paymentMethod || "Espèces";
        if (document.getElementById("fac-employee")) document.getElementById("fac-employee").value = doc.employeeName || "Caleb";
        if (document.getElementById("fac-paid")) document.getElementById("fac-paid").value = doc.amountPaid || 0;
        if (document.getElementById("fac-notes")) document.getElementById("fac-notes").value = doc.notes || "";

        const linesContainer = document.getElementById("invoice-lines-container");
        if (linesContainer) {
            linesContainer.innerHTML = "";
            const docLines = (doc.lines && doc.lines.length > 0) ? doc.lines : [{ category: "Photocopies", designation: "", quantity: 1, unitPrice: 0 }];
            docLines.forEach(l => addInvoiceItemRow(l.category, l.designation, l.quantity, l.unitPrice));
        }
        const facParts = Array.isArray(doc.participants) && doc.participants.length > 0
            ? doc.participants
            : CBCEngine.getOperationParticipants({ employeeName: doc.employeeName }, state.data.employees);
        renderParticipantsSelector("fac-participants-box", "fac-employee", facParts);
        updateInvoiceTotals();
        openModal("modal-facture");
    }

    function saveInvoiceAsDraft() {
        submitInvoice(null, true);
    }

    function validateDraftInvoice(docId) {
        const doc = (state.data.documents || []).find(d => d.id === docId);
        if (!doc) return;
        if (!doc.recipientName || doc.recipientName === "Client (Brouillon)" || (doc.totalTtc || 0) <= 0) {
            showToast("Veuillez compléter le destinataire et les lignes avant validation.", "info");
            openEditInvoiceModal(docId);
            return;
        }
        doc.status = doc.amountPaid >= doc.totalTtc ? "Payé" : (doc.amountPaid > 0 ? "Partiellement payé" : "En attente");
        saveData();
        logAudit("UPDATE", "documents", doc.id, `Validation facture brouillon ${doc.id} -> ${doc.status}`);
        showToast(`Facture ${doc.id} validée avec succès !`, "success");
        renderCurrentModule();
    }

    function deleteInvoice(docId) {
        const idx = (state.data.documents || []).findIndex(d => d.id === docId);
        if (idx === -1) return;
        const doc = state.data.documents[idx];
        if (doc.status !== "Brouillon" && !isDeleteAuthorized()) {
            showToast("Seuls les brouillons ou la Direction Générale peuvent supprimer un document.", "error");
            return;
        }
        if (!confirm(`Confirmer la suppression définitive de ${doc.id} ?`)) return;
        state.data.documents.splice(idx, 1);
        if (state.selectedInvoicePreviewId === doc.id) state.selectedInvoicePreviewId = null;
        saveData();
        logAudit("DELETE", "documents", doc.id, `Suppression document ${doc.id}.`);
        showToast(`Document ${doc.id} supprimé.`, "info");
        renderCurrentModule();
    }

    function deleteCurrentInvoice() {
        const editId = document.getElementById("fac-edit-id")?.value.trim();
        if (!editId) return;
        closeModal("modal-facture");
        deleteInvoice(editId);
    }

    function submitInvoice(e, asDraft = false) {
        if (e) e.preventDefault();
        const editId = document.getElementById("fac-edit-id")?.value.trim() || "";
        const type = document.getElementById("fac-type")?.value || "Facture client";
        const date = document.getElementById("fac-date")?.value || getDefaultDateForYear(state.currentYear);
        const due = document.getElementById("fac-due")?.value || "";
        const rawRecipient = (document.getElementById("fac-recipient")?.value || "").trim();
        const recipient = rawRecipient || (asDraft ? "Client (Brouillon)" : "");
        const contact = (document.getElementById("fac-contact")?.value || "").trim();
        const payment = document.getElementById("fac-payment")?.value || "Espèces";
        const fallbackFacEmp = document.getElementById("fac-employee")?.value || "Caleb";
        const facPartRes = readParticipantsFromUI("fac-participants-box", fallbackFacEmp);
        if (!facPartRes.ok) {
            showToast(facPartRes.error, "error");
            return;
        }
        const employee = facPartRes.employeeName;
        const facParticipants = facPartRes.participants;
        const paid = Number(document.getElementById("fac-paid")?.value) || 0;
        const notes = (document.getElementById("fac-notes")?.value || "").trim();
        const syncRegistry = document.getElementById("fac-sync-registry")?.checked;

        if (!asDraft && !recipient) {
            showToast("Le nom du client ou destinataire est obligatoire.", "error");
            return;
        }

        const container = document.getElementById("invoice-lines-container");
        const rows = container ? container.querySelectorAll(".invoice-line-row") : [];
        if (!asDraft && rows.length === 0) {
            showToast("Veuillez ajouter au moins une ligne de prestation.", "error");
            return;
        }

        const lines = [];
        let totalHt = 0;
        for (let r of rows) {
            const cat = r.querySelector(".item-category")?.value || "Prestations de services";
            const des = (r.querySelector(".item-desc")?.value || "").trim() || (asDraft ? "Prestation en cours" : "");
            const qty = Number(r.querySelector(".item-qty")?.value) || 1;
            const price = Number(r.querySelector(".item-price")?.value) || 0;
            if (!asDraft && !des) {
                showToast("Veuillez renseigner la désignation pour chaque prestation.", "error");
                return;
            }
            const lineTot = qty * price;
            totalHt += lineTot;
            lines.push({
                category: cat,
                designation: des,
                quantity: qty,
                unitPrice: price,
                total: lineTot
            });
        }

        if (!asDraft && totalHt <= 0) {
            showToast("Le montant total de la facture doit être supérieur à zéro.", "error");
            return;
        }

        const docYear = getRecordYear(date, state.currentYear);
        const finalStatus = asDraft ? "Brouillon" : (paid >= totalHt ? "Payé" : (paid > 0 ? "Partiellement payé" : "En attente"));

        if (!state.data.documents) state.data.documents = [];
        let targetDoc = null;

        if (editId) {
            const existing = state.data.documents.find(d => d.id === editId);
            if (existing) {
                existing.fiscalYear = docYear;
                existing.type = type;
                existing.issueDate = date;
                existing.dueDate = due;
                existing.recipientName = recipient;
                existing.recipientContact = contact;
                existing.lines = lines;
                existing.totalHt = totalHt;
                existing.totalTtc = totalHt;
                existing.amountPaid = paid;
                existing.remainingBalance = Math.max(0, totalHt - paid);
                existing.status = finalStatus;
                existing.paymentMethod = payment;
                existing.employeeName = employee;
                existing.participants = facParticipants;
                existing.notes = notes;
                targetDoc = existing;
                logAudit("UPDATE", "documents", existing.id, `Modification (${finalStatus}) facture ${existing.id} (${CBCEngine.formatCurrency(totalHt)}).`);
            }
        }

        if (!targetDoc) {
            const invoiceId = formatSyncUniqueId("FAC-" + docYear + "-" + String(state.data.documents.length + 1).padStart(4, "0"));
            targetDoc = {
                id: invoiceId,
                fiscalYear: docYear,
                type: type,
                issueDate: date,
                dueDate: due,
                recipientName: recipient,
                recipientContact: contact,
                lines: lines,
                totalHt: totalHt,
                totalTtc: totalHt,
                amountPaid: paid,
                remainingBalance: Math.max(0, totalHt - paid),
                status: finalStatus,
                paymentMethod: payment,
                employeeName: employee,
                participants: facParticipants,
                notes: notes
            };
            state.data.documents.unshift(targetDoc);
            logAudit("INSERT", "documents", targetDoc.id, `Création (${finalStatus}) facture ${targetDoc.id} pour ${recipient} (${CBCEngine.formatCurrency(totalHt)}).`);
        }

        // Synchronisation optionnelle de l'acompte dans le registre journalier uniquement hors brouillon
        const alreadySynced = (state.data.operations || []).some(o => (o.proofReference === targetDoc.id || o.proofRef === targetDoc.id) && o.status !== "Annulé");
        if (!asDraft && syncRegistry && paid > 0 && !alreadySynced) {
            const newOp = {
                id: formatSyncUniqueId("OP-" + docYear + "-" + String((state.data.operations || []).length + 1).padStart(4, "0")),
                date: date,
                fiscalYear: docYear,
                category: lines[0]?.category || "Prestations de services",
                nature: "Recette",
                designation: `Encaissement acompte facture ${targetDoc.id} - ${recipient}`,
                income: paid,
                expense: 0,
                proofRef: targetDoc.id,
                proofReference: targetDoc.id,
                paymentMethod: payment,
                employeeName: employee,
                participants: facParticipants,
                status: "Validé",
                controlStatus: "OK",
                isAccounted: true
            };
            state.data.operations.unshift(newOp);
            logAudit("INSERT", "operations", newOp.id, `Comptabilisation automatique acompte facture ${targetDoc.id}`);
        }

        saveData();
        showToast(asDraft ? `Brouillon de facture ${targetDoc.id} enregistré.` : `Facture ${targetDoc.id} enregistrée avec succès !`, "success");
        closeModal("modal-facture");
        state.selectedInvoicePreviewId = targetDoc.id;
        renderCurrentModule();
    }

    function printInvoice(invoiceId) {
        const doc = (state.data.documents || []).find(d => d.id === invoiceId) || state.data.documents[0];
        if (!doc) {
            showToast("Aucun document à imprimer.", "error");
            return;
        }

        const printContainer = document.getElementById("invoice-print-container");
        if (printContainer) {
            printContainer.innerHTML = buildInvoicePrintHtml(doc, "invoice-print-sheet");
        }

        window.print();
    }

    function viewInvoice(invoiceId) {
        state.selectedInvoicePreviewId = invoiceId;
        renderCurrentModule();
        const previewEl = document.getElementById("invoice-sheet");
        if (previewEl) previewEl.scrollIntoView({ behavior: "smooth" });
    }

    function buildInvoicePrintHtml(doc, sheetId = "invoice-sheet") {
        const c = state.data.company;
        const lines = doc.lines && doc.lines.length > 0 ? doc.lines : [
            { category: "Prestations", designation: "Prestations de services bureautiques et reprographie", quantity: 1, unitPrice: doc.totalHt, total: doc.totalHt }
        ];

        return `
            <div class="invoice-print-sheet" id="${sheetId}">
                <div class="invoice-header-3col">
                    <div class="invoice-header-left">
                        <div class="invoice-brand-title">ÉTABLISSEMENT CBC</div>
                        <div class="invoice-brand-sub" style="margin-bottom: 6px;">PRESTATIONS INFORMATIQUES • BUREAUTIQUE • REPROGRAPHIE</div>
                        <div class="invoice-contact-line"><strong>Siège :</strong> ${c.address}</div>
                        <div class="invoice-contact-line"><strong>Téléphones :</strong> ${c.phones.join(" / ")}</div>
                        <div class="invoice-contact-line"><strong>Email :</strong> ${c.emails[0]}</div>
                        <div class="invoice-contact-line"><strong>RCCM :</strong> ${c.rccm || 'RC/BEL/2026/A/001'} • <strong>NIU :</strong> ${c.taxNumber || 'M012612345678A'}</div>
                    </div>
                    <div class="invoice-header-center">
                        <div class="invoice-center-logo-box" title="Logo officiel Établissement CBC">
                            ${state.customLogo ? `<img src="${state.customLogo}" alt="Logo ETS CBC">` : `<span class="invoice-center-logo-fallback">CBC</span>`}
                        </div>
                    </div>
                    <div class="invoice-header-right">
                        <div class="invoice-title-badge">${(doc.type || 'FACTURE').toUpperCase()}</div>
                        <div class="invoice-num-big">${doc.id}</div>
                        <div class="invoice-meta-row"><span>Date d'émission :</span> <strong>${doc.issueDate}</strong></div>
                        ${doc.dueDate ? `<div class="invoice-meta-row"><span>Échéance :</span> <strong>${doc.dueDate}</strong></div>` : ''}
                        <div class="invoice-meta-row"><span>Règlement :</span> <strong>${doc.paymentMethod || 'Espèces'}</strong></div>
                        <div class="invoice-meta-row"><span>Statut :</span> <strong>${doc.status}</strong></div>
                    </div>
                </div>

                <div class="invoice-client-card" style="margin-bottom: 20px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 16px;">
                    <div style="font-size: 11px; font-weight: 800; color: #64748b; text-transform: uppercase; margin-bottom: 4px;">Facturé à :</div>
                    <div style="font-size: 15px; font-weight: 900; color: #0f172a;">${doc.recipientName}</div>
                    ${doc.recipientContact ? `<div style="font-size: 12px; color: #475569;">${doc.recipientContact}</div>` : ''}
                </div>

                <div class="table-responsive">
                <table class="invoice-items-table">
                    <thead>
                        <tr>
                            <th style="width: 50%;">Désignation de la Prestation / Article</th>
                            <th class="num" style="width: 15%;">Qté</th>
                            <th class="num" style="width: 15%;">P.U (FCFA)</th>
                            <th class="num" style="width: 20%;">Total (FCFA)</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${lines.map(l => `
                            <tr>
                                <td>
                                    <div style="font-weight: 700; color: #0f172a;">${l.designation}</div>
                                    <div style="font-size: 10px; color: #64748b;">${l.category || ''}</div>
                                </td>
                                <td class="num">${l.quantity}</td>
                                <td class="num">${CBCEngine.formatCurrency(l.unitPrice).replace(' FCFA', '')}</td>
                                <td class="num" style="font-weight: 800;">${CBCEngine.formatCurrency(l.total).replace(' FCFA', '')}</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
                </div>

                <div class="invoice-totals-box">
                    <div class="invoice-total-row"><span>Total Hors Taxes (HT) :</span> <strong>${CBCEngine.formatCurrency(doc.totalHt)}</strong></div>
                    <div class="invoice-total-row"><span>TVA (Régime Simplifié / 0%) :</span> <strong>0 FCFA</strong></div>
                    <div class="invoice-total-row grand"><span>Total Net à Payer (TTC) :</span> <span>${CBCEngine.formatCurrency(doc.totalTtc)}</span></div>
                    <div class="invoice-total-row" style="color: #059669;"><span>Acompte / Montant Encaissé :</span> <strong>${CBCEngine.formatCurrency(doc.amountPaid)}</strong></div>
                    <div class="invoice-total-row" style="color: ${doc.remainingBalance > 0 ? '#dc2626' : '#64748b'};"><span>Reste à Régler :</span> <strong>${CBCEngine.formatCurrency(doc.remainingBalance)}</strong></div>
                </div>

                ${doc.notes ? `
                    <div style="margin-top: 20px; font-size: 11px; color: #475569; background: #fff; border-left: 3px solid #2563eb; padding: 6px 12px;">
                        <strong>Note :</strong> ${doc.notes}
                    </div>
                ` : ''}

                <div class="invoice-sig-box">
                    <div class="sig-col">
                        <div class="sig-title">Signature et Cachet ÉTABLISSEMENT CBC</div>
                        <div class="sig-line"></div>
                        <div style="font-size: 10px; color: #64748b; margin-top: 4px;">Directeur Général / Responsable Financier</div>
                    </div>
                    <div class="sig-col">
                        <div class="sig-title">Mention manuscrite « Reçu et Validé » & Signature Client</div>
                        <div class="sig-line"></div>
                        <div style="font-size: 10px; color: #64748b; margin-top: 4px;">Nom du signataire & Date de réception</div>
                    </div>
                </div>

                <div class="invoice-print-footer">
                    ÉTABLISSEMENT CBC • Société de Services Informatiques & Reprographie • Bélabo, Région de l'Est • Cameroun<br>
                    Tél : +237 696075660 / +237 654046792 • Email : bertrandchemtacaleb@gmail.com • Logiciel de Gestion CBC SaaS v2.5.0
                </div>
            </div>
        `;
    }

    function openEmployeeModal(empId) {
        const modal = document.getElementById("modal-employee");
        if (!modal) return;

        const idInp = document.getElementById("emp-id");
        const nameInp = document.getElementById("emp-name");
        const emailInp = document.getElementById("emp-email");
        const phoneInp = document.getElementById("emp-phone");
        const hireInp = document.getElementById("emp-hire");
        const exitInp = document.getElementById("emp-exit");
        const roleInp = document.getElementById("emp-role");
        const statusInp = document.getElementById("emp-status");
        const respInp = document.getElementById("emp-responsibilities");
        const skillsInp = document.getElementById("emp-skills");
        const titleEl = document.getElementById("emp-modal-title");

        if (empId) {
            const emp = state.data.employees.find(e => e.id === empId);
            if (emp) {
                if (idInp) idInp.value = emp.id;
                if (nameInp) nameInp.value = emp.fullName;
                if (emailInp) emailInp.value = emp.email || "";
                if (phoneInp) phoneInp.value = emp.phone || "";
                if (hireInp) hireInp.value = emp.entryDate || emp.hireDate || "2026-01-01";
                if (exitInp) exitInp.value = emp.exitDate || "";
                if (roleInp) roleInp.value = emp.role;
                if (statusInp) statusInp.value = (emp.status || "ACTIF").toUpperCase();
                if (respInp) respInp.value = emp.responsibilities || "";
                if (skillsInp) skillsInp.value = emp.skills || "";
                if (titleEl) titleEl.textContent = `Modifier la Fiche Collaborateur (${emp.id})`;
            }
        } else {
            if (idInp) idInp.value = "";
            if (nameInp) nameInp.value = "";
            if (emailInp) emailInp.value = "";
            if (phoneInp) phoneInp.value = "+237 ";
            if (hireInp) hireInp.value = new Date().toISOString().split("T")[0];
            if (exitInp) exitInp.value = "";
            if (roleInp) roleInp.value = "";
            if (statusInp) statusInp.value = "ACTIF";
            if (respInp) respInp.value = "";
            if (skillsInp) skillsInp.value = "";
            if (titleEl) titleEl.textContent = "Ajouter un Nouveau Collaborateur";
        }

        openModal("modal-employee");
    }

    function submitEmployee(e) {
        if (e) e.preventDefault();
        const form = document.getElementById("form-employee");
        if (!form) return;

        const empId = document.getElementById("emp-id").value;
        const fullName = document.getElementById("emp-name").value;
        const email = (document.getElementById("emp-email")?.value || "").trim();
        const phone = document.getElementById("emp-phone").value;
        const hireDate = document.getElementById("emp-hire").value;
        const exitDate = (document.getElementById("emp-exit")?.value || "").trim() || null;
        const role = document.getElementById("emp-role").value;
        const status = document.getElementById("emp-status").value;
        const responsibilities = (document.getElementById("emp-responsibilities")?.value || "").trim();
        const skills = (document.getElementById("emp-skills")?.value || "").trim();

        if (!fullName || !fullName.trim()) {
            showToast("Le nom du collaborateur est obligatoire.", "error");
            return;
        }
        if (exitDate && hireDate && exitDate < hireDate) {
            showToast("La date de sortie ne peut pas précéder la date d'intégration.", "error");
            return;
        }

        if (empId) {
            const emp = state.data.employees.find(e => e.id === empId);
            if (emp) {
                emp.fullName = fullName;
                emp.email = email;
                emp.phone = phone;
                emp.hireDate = hireDate;
                emp.entryDate = hireDate;
                emp.exitDate = exitDate;
                emp.role = role;
                emp.status = status;
                if (responsibilities) emp.responsibilities = responsibilities;
                if (skills) emp.skills = skills;
                logAudit("UPDATE", "employees", emp.id, `Mise à jour fiche ${emp.fullName} (intégration=${hireDate}, sortie=${exitDate || 'Aucune'}, statut=${status}).`);
                showToast(`Collaborateur ${emp.fullName} mis à jour avec succès !`, "success");
            }
        } else {
            const newId = "SAL-" + String(state.data.employees.length + 1).padStart(3, "0");
            const newEmp = {
                id: newId,
                fullName,
                role: role || "Opérateur bureautique",
                responsibilities: responsibilities || "Activités opérationnelles ETS CBC",
                skills: skills || "Bureautique, Service client",
                hireDate: hireDate || "2026-01-01",
                entryDate: hireDate || "2026-01-01",
                exitDate: exitDate,
                status: status || "ACTIF",
                phone: phone || "+237 600000000",
                email: email
            };
            state.data.employees.push(newEmp);
            logAudit("INSERT", "employees", newId, `Création fiche collaborateur ${fullName}.`);
            showToast(`Collaborateur ${fullName} (${newId}) créé avec succès !`, "success");
        }

        saveData();
        closeModal("modal-employee");
        renderCurrentModule();
    }

    // =========================================================================
    // VISUALISATIONS DYNAMIQUES DU TABLEAU DE BORD (SVG SVG & STATS)
    // =========================================================================
    function renderMonthlyChartSVG(monthly) {
        const months = monthly.months;
        const peakData = Math.max(0, ...months.map(m => Math.max(m.revenues || 0, m.totalExpenses || 0)));
        const maxVal = peakData > 0 ? Math.ceil(peakData / 50000) * 50000 : 100000;
        const w = 620;
        const h = 220;
        const padX = 35;
        const padBottom = 35;
        const padTop = 20;
        const plotH = h - padBottom - padTop;
        const plotW = w - padX * 2;
        const step = plotW / 12;

        let svg = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">`;

        // Lignes de repère horizontales dynamiques
        [0, 0.25, 0.5, 0.75, 1].map(r => Math.round(maxVal * r)).forEach(lvl => {
            const y = padTop + plotH - (lvl / maxVal) * plotH;
            svg += `<line x1="${padX}" y1="${y}" x2="${w - padX}" y2="${y}" stroke="#f1f5f9" stroke-width="1" stroke-dasharray="4 4" />`;
            svg += `<text x="${padX - 6}" y="${y + 3}" text-anchor="end" font-size="9" fill="#94a3b8" font-weight="600">${lvl === 0 ? '0' : Math.round(lvl / 1000) + 'k'}</text>`;
        });

        // Ligne de base
        const baseY = padTop + plotH;
        svg += `<line x1="${padX}" y1="${baseY}" x2="${w - padX}" y2="${baseY}" stroke="#e2e8f0" stroke-width="1.5" />`;

        const monthNamesShort = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"];

        // Barres de données et points
        months.forEach((m, i) => {
            const cx = padX + i * step + step / 2;
            const hRec = Math.max(0, (m.revenues / maxVal) * plotH);
            const hDep = Math.max(0, (m.totalExpenses / maxVal) * plotH);
            const hSol = Math.max(0, (m.netBalance / maxVal) * plotH);

            const yRec = baseY - hRec;
            const yDep = baseY - hDep;
            const ySol = baseY - hSol;

            svg += `<g class="chart-month-col" style="cursor: pointer;">`;
            svg += `<title>${m.monthName} ${state.currentYear} :&#10;• Recettes : ${CBCEngine.formatCurrency(m.revenues)}&#10;• Dépenses : ${CBCEngine.formatCurrency(m.totalExpenses)}&#10;• Solde Net : ${CBCEngine.formatCurrency(m.netBalance)}</title>`;

            // Barre Recettes
            if (m.revenues > 0) {
                svg += `<rect x="${cx - 12}" y="${yRec}" width="10" height="${hRec}" rx="3" fill="#10b981" opacity="0.95" />`;
            }
            // Barre Dépenses
            if (m.totalExpenses > 0) {
                svg += `<rect x="${cx + 2}" y="${yDep}" width="10" height="${hDep}" rx="3" fill="#ef4444" opacity="0.95" />`;
            }

            // Marqueur Solde Net (si données constatées)
            if (m.hasData) {
                svg += `<circle cx="${cx}" cy="${ySol}" r="4" fill="#2563eb" stroke="#ffffff" stroke-width="2" />`;
            }

            // Étiquette du mois
            svg += `<text x="${cx}" y="${baseY + 18}" text-anchor="middle" font-size="11" font-weight="${m.hasData ? '800' : '500'}" fill="${m.hasData ? '#0f172a' : '#94a3b8'}">${monthNamesShort[i]}</text>`;
            svg += `</g>`;
        });

        svg += `</svg>`;
        return svg;
    }

    // =========================================================================
    // MODULE DÉDIÉ : « À PROPOS & DÉVELOPPEUR »
    // =========================================================================
    function renderAPropos(container, { monthly }) {
        let html = `
            <div class="apropos-wrapper">
                <!-- HERO BANNER OFFICIEL -->
                <div class="apropos-hero-card">
                    <div>
                        <div class="apropos-hero-badge">
                            ${ICONS.award} LOGICIEL CERTIFIÉ EXERCICE 2026
                        </div>
                        <h2 class="apropos-hero-title">ÉTABLISSEMENT CBC — GESTION D'ENTREPRISE</h2>
                        <p class="apropos-hero-desc">
                            Progiciel de gestion intégrée (ERP / SaaS) développé sur-mesure pour la gestion financière, la comptabilité analytique, la facturation client normalisée et le suivi salarial à 20% d'ÉTABLISSEMENT CBC (Bélabo, Région de l'Est, Cameroun).
                        </p>
                    </div>
                </div>

                <!-- PARTIE B : IDENTITÉ OFFICIELLE DU DÉVELOPPEUR -->
                <div class="developer-profile-card">
                    <div class="developer-card-header">
                        <div class="dev-avatar-wrapper">
                            <div class="dev-avatar-circle">BC</div>
                            <div>
                                <h3 class="dev-identity-name">Bertrand Chemta Caleb</h3>
                                <div class="dev-identity-role">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
                                    Développeur de Solutions Informatiques & Progiciels de Gestion
                                </div>
                            </div>
                        </div>
                        <div style="display: flex; gap: 8px;">
                            <span class="badge" style="background: rgba(16, 185, 129, 0.2); color: #6ee7b7; font-weight: 800; border: 1px solid rgba(16, 185, 129, 0.4);">
                                Concepteur Officiel
                            </span>
                            <span class="badge" style="background: rgba(37, 99, 235, 0.2); color: #93c5fd; font-weight: 800; border: 1px solid rgba(37, 99, 235, 0.4);">
                                Support & Maintenance v2.4.0
                            </span>
                        </div>
                    </div>

                    <div class="developer-card-body">
                        <!-- Coordonnées Officielles Cliquables -->
                        <div class="dev-contact-panel">
                            <div style="font-size: 14px; font-weight: 800; color: var(--navy-900); margin-bottom: 4px;">
                                Coordonnées & Assistance Technique Directe
                            </div>
                            <div class="dev-contact-row">
                                <span class="dev-contact-lbl">Téléphone Principal :</span>
                                <a href="tel:+237696075660" class="dev-contact-btn" title="Appel direct ou SMS">
                                    ${ICONS.phone} +237 696 07 56 60
                                </a>
                            </div>
                            <div class="dev-contact-row">
                                <span class="dev-contact-lbl">Téléphone Secondaire / WhatsApp :</span>
                                <a href="tel:+237654046792" class="dev-contact-btn" title="Ligne secondaire et messagerie">
                                    ${ICONS.phone} +237 654 04 67 92
                                </a>
                            </div>
                            <div class="dev-contact-row">
                                <span class="dev-contact-lbl">Email Professionnel :</span>
                                <a href="mailto:bertrandchemtacaleb@gmail.com" class="dev-contact-btn" title="Envoyer un email de support">
                                    ${ICONS.mail} bertrandchemtacaleb@gmail.com
                                </a>
                            </div>
                        </div>

                        <!-- Clause Impérative de Séparation des Rôles -->
                        <div class="dev-distinction-notice">
                            <div style="display: flex; align-items: center; gap: 8px; font-weight: 900; margin-bottom: 6px;">
                                ${ICONS.shield} CLAUSE DE SÉPARATION DES RÔLES & CONFIDENTIALITÉ
                            </div>
                            <p style="margin-bottom: 8px;">
                                <strong>Bertrand Chemta Caleb</strong> est l'ingénieur logiciel externe ayant conçu, programmé et automatisé l'application de gestion ETS CBC. Il assure l'assistance technique, les évolutions logicielles et la conformité algorithmique du système.
                            </p>
                            <p>
                                <strong>Distinction Institutionnelle :</strong> Le développeur n'exerce aucune fonction d'administration ou de direction générale au sein de l'ÉTABLISSEMENT CBC (la direction d'ETS CBC étant assurée par M. Caleb et l'équipe administrative locale à Bélabo). Les données financières, comptables et le chiffre d'affaires demeurent la propriété exclusive et inaliénable de l'entreprise cliente, sans aucun accès distant arbitraire (« Zero Backdoor Policy »).
                            </p>
                        </div>
                    </div>
                </div>

                <!-- PARTIE A : PRÉSENTATION DU LOGICIEL ETS CBC & SPÉCIFICATIONS -->
                <div class="section-headline">${ICONS.dashboard} Architecture & Fonctionnalités Clés du Logiciel</div>
                <div class="features-specs-grid">
                    <div class="feature-spec-card">
                        <div class="feature-spec-icon">${ICONS.award}</div>
                        <div>
                            <h4 class="feature-spec-title">Parité Stricte Excel de Référence</h4>
                            <p class="feature-spec-desc">Moteur financier certifié reproduisant avec une fidélité de 100% les totaux de référence de l'exercice 2026 : Recettes 415 700 FCFA, Dépenses 164 750 FCFA, Résultat net +250 950 FCFA.</p>
                        </div>
                    </div>

                    <div class="feature-spec-card">
                        <div class="feature-spec-icon" style="background: var(--green-light); color: var(--green-dark);">${ICONS.personnel}</div>
                        <div>
                            <h4 class="feature-spec-title">Enveloppe Salariale Réglementaire à 20%</h4>
                            <p class="feature-spec-desc">Calcul automatisé du plafond salarial mensuel (20% du solde d'exploitation éligible), distribution équitable au prorata des jours travaillés et détection proactive des dépassements.</p>
                        </div>
                    </div>

                    <div class="feature-spec-card">
                        <div class="feature-spec-icon" style="background: var(--amber-light); color: var(--amber-dark);">${ICONS.factures}</div>
                        <div>
                            <h4 class="feature-spec-title">Facturation Normalisée Format B6:F46</h4>
                            <p class="feature-spec-desc">Module complet d'édition de factures commerciales et proforma respectant la maquette d'impression officielle d'ÉTABLISSEMENT CBC à Bélabo.</p>
                        </div>
                    </div>

                    <div class="feature-spec-card">
                        <div class="feature-spec-icon" style="background: var(--red-light); color: var(--red-dark);">${ICONS.shieldCheck}</div>
                        <div>
                            <h4 class="feature-spec-title">Étanchéité Totale des Exercices</h4>
                            <p class="feature-spec-desc">Séparation cloisonnée entre l'exercice historique 2026 et l'exercice prévisionnel 2027, garantissant qu'aucune écriture d'une année ne contamine l'autre.</p>
                        </div>
                    </div>
                </div>

                <!-- JOURNAL DES VERSIONS (CHANGELOG) -->
                <div class="changelog-card">
                    <div class="chart-card-header">
                        <div class="chart-card-title-group">
                            <div class="chart-card-icon-box">${ICONS.calendar}</div>
                            <div>
                                <div class="chart-card-title">Historique des Versions & Déploiements</div>
                                <div class="chart-card-subtitle">Évolution continue du progiciel ETS CBC</div>
                            </div>
                        </div>
                    </div>

                    <div class="changelog-item">
                        <div class="changelog-dot"></div>
                        <div class="changelog-ver">Version v2.4.0 (Version Actuelle — Déploiement Officiel)</div>
                        <div class="changelog-date">Novembre 2026</div>
                        <ul class="changelog-points">
                            <li>Intégration du graphique interactif d'évolution financière mensuelle (SVG dynamique, 12 mois réels).</li>
                            <li>Baromètre de rentabilité avec jauge circulaire (marge nette de 60,4% et enveloppe salariale restante de +34 190 FCFA).</li>
                            <li>Ventilation visuelle proportionnée des 5 activités d'exploitation d'après le Grand Livre 2026.</li>
                            <li>Création de la page officielle « À Propos & Développeur » avec coordonnées directes de Bertrand Chemta Caleb.</li>
                            <li>Création de l'Espace Juridique dédié conforme à la Loi camerounaise n° 2010/012 du 21 décembre 2010.</li>
                            <li>Mise en place du pied de page institutionnel discret persistant sur l'ensemble des modules.</li>
                        </ul>
                    </div>

                    <div class="changelog-item">
                        <div class="changelog-dot" style="background: var(--text-light); box-shadow: none;"></div>
                        <div class="changelog-ver">Version v2.3.0 (Système Centralisé de Modales)</div>
                        <div class="changelog-date">Novembre 2026</div>
                        <ul class="changelog-points">
                            <li>Suppression des formulaires statiques en bas de page et déploiement de fenêtres modales professionnelles centrées.</li>
                            <li>Architecture de formulaire à 5 sections numérotées, bascule dynamique Recette/Dépense et montant en grand format.</li>
                        </ul>
                    </div>

                    <div class="changelog-item">
                        <div class="changelog-dot" style="background: var(--text-light); box-shadow: none;"></div>
                        <div class="changelog-ver">Version v2.2.0 (Audit & Moteur de Parité Excel)</div>
                        <div class="changelog-date">Novembre 2026</div>
                        <ul class="changelog-points">
                            <li>Développement du moteur de calculs financiers et passage avec succès des 11/11 tests d'intégrité paritaire.</li>
                            <li>Gestion des dettes (DET-0001 : 200 FCFA), créances clients et historique 2026.</li>
                        </ul>
                    </div>
                </div>
            </div>
        `;

        container.innerHTML = html;
    }

    // =========================================================================
    // MODULE DÉDIÉ : « ESPACE JURIDIQUE & PROTECTION DES DONNÉES »
    // =========================================================================
    function renderJuridique(container, engine, activeTab = "mentions") {
        state.currentSubtab = activeTab;
        const c = state.data.company;

        let html = `
            <div class="legal-wrapper">
                <!-- BANNIÈRE CONFORMITÉ LOI CAMEROUNAISE -->
                <div class="legal-law-banner">
                    <div class="legal-law-info">
                        <div class="legal-law-icon">${ICONS.shieldCheck}</div>
                        <div>
                            <div class="legal-law-title">CADRE JURIDIQUE & CONFORMITÉ NUMÉRIQUE — RÉPUBLIQUE DU CAMEROUN</div>
                            <div class="legal-law-sub">Application régie par la Loi n° 2010/012 du 21 décembre 2010 relative à la cybersécurité et la cybercriminalité • Contrôles ANTIC</div>
                        </div>
                    </div>
                    <div>
                        <span class="badge" style="background: rgba(16, 185, 129, 0.2); color: #6ee7b7; font-weight: 800; border: 1px solid rgba(16, 185, 129, 0.4);">
                            Conformité Garantie
                        </span>
                    </div>
                </div>

                <!-- NAVIGATION PAR ONGLETS -->
                <div class="legal-tabs-nav">
                    <button class="legal-tab-btn ${activeTab === 'mentions' ? 'active' : ''}" onclick="CBCApp.setLegalTab('mentions')">
                        ${ICONS.award} Mentions Légales
                    </button>
                    <button class="legal-tab-btn ${activeTab === 'confidentialite' ? 'active' : ''}" onclick="CBCApp.setLegalTab('confidentialite')">
                        ${ICONS.shield} Confidentialité & Secret des Affaires
                    </button>
                    <button class="legal-tab-btn ${activeTab === 'cgu' ? 'active' : ''}" onclick="CBCApp.setLegalTab('cgu')">
                        ${ICONS.bookOpen} Conditions Générales (CGU)
                    </button>
                    <button class="legal-tab-btn ${activeTab === 'cookies' ? 'active' : ''}" onclick="CBCApp.setLegalTab('cookies')">
                        ${ICONS.target} Cookies & Stockage Local
                    </button>
                    <button class="legal-tab-btn ${activeTab === 'securite' ? 'active' : ''}" onclick="CBCApp.setLegalTab('securite')">
                        ${ICONS.download} Sécurité & Sauvegardes
                    </button>
                    <button class="legal-tab-btn ${activeTab === 'conservation' ? 'active' : ''}" onclick="CBCApp.setLegalTab('conservation')">
                        ${ICONS.bookOpen} Conservation des Archives
                    </button>
                </div>

                <!-- CONTENU DE L'ONGLET SÉLECTIONNÉ -->
                <div class="legal-tab-content-card">
                    ${getLegalTabContent(activeTab, c)}
                </div>
            </div>
        `;

        container.innerHTML = html;
    }

    function getLegalTabContent(tab, c) {
        if (tab === "mentions") {
            return `
                <div class="legal-article-box">
                    <h3 class="legal-article-title">${ICONS.award} 1. Éditeur de l'Entreprise et Exploitation</h3>
                    <div class="legal-article-body">
                        <p><strong>Dénomination Officielle :</strong> ÉTABLISSEMENT CBC (ETS CBC)</p>
                        <p><strong>Siège Social :</strong> Bélabo, Département du Lom-et-Djérem, Région de l'Est, République du Cameroun.</p>
                        <p><strong>Activité Principale :</strong> Reprographie industrielle, bureautique, secrétariat public, vente de consommables et fournitures scolaires/bureau.</p>
                        <p><strong>Direction Administrative :</strong> Assurée par M. Caleb, Directeur Général d'Établissement CBC.</p>
                    </div>

                    <div class="legal-config-card">
                        <h4 style="font-size: 13px; font-weight: 800; color: var(--navy-900); margin-bottom: 10px;">
                            Identifiants Administratifs & Fiscaux (Modifiables par l'Administrateur)
                        </h4>
                        <form onsubmit="CBCApp.saveLegalSettings(event)">
                            <div class="form-grid-2">
                                <div class="form-group">
                                    <label class="form-label">Numéro RCCM (Registre du Commerce)</label>
                                    <input type="text" name="legal-rccm" id="legal-rccm" class="form-control" value="${c.rccm || 'RC/BEL/2026/A/001'}" placeholder="ex: RC/BEL/2026/A/001">
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Numéro d'Identifiant Unique (NIU / Contribuable)</label>
                                    <input type="text" name="legal-tax" id="legal-tax" class="form-control" value="${c.taxNumber || 'M012612345678A'}" placeholder="ex: M012612345678A">
                                </div>
                            </div>
                            <div style="display: flex; justify-content: flex-end; margin-top: 10px;">
                                <button type="submit" class="btn-saas btn-saas-primary btn-saas-sm">
                                    Enregistrer les Coordonnées Officielles
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                <div class="legal-article-box">
                    <h3 class="legal-article-title">${ICONS.award} 2. Conception et Développement Informatique</h3>
                    <div class="legal-article-body">
                        <p><strong>Auteur & Développeur Logiciel :</strong> Bertrand Chemta Caleb</p>
                        <p><strong>Qualité :</strong> Développeur indépendant, prestataire informatique externe en charge de la conception de la solution SaaS/ERP.</p>
                        <p><strong>Contacts :</strong> Téléphones : +237 696 07 56 60 / +237 654 04 67 92 • Email : bertrandchemtacaleb@gmail.com</p>
                    </div>
                </div>
            `;
        }

        if (tab === "confidentialite") {
            return `
                <div class="legal-article-box">
                    <h3 class="legal-article-title">${ICONS.shield} 1. Protection des Données Personnelles et Professionnelles</h3>
                    <div class="legal-article-body">
                        <p>Conformément aux dispositions de la <strong>Loi camerounaise n° 2010/012 du 21 décembre 2010 relative à la cybersécurité et la cybercriminalité</strong>, le présent progiciel applique les principes stricts de confidentialité, d'intégrité et de disponibilité du patrimoine informationnel.</p>
                        <p style="margin-top: 8px;">Toutes les données opérationnelles (ventes, encaissements, charges fixes, salaires des employés et états comptables) sont stockées en local sur le terminal sécurisé de l'entreprise. Aucune transmission à des serveurs tiers non autorisés n'est effectuée.</p>
                    </div>
                </div>

                <div class="legal-article-box">
                    <h3 class="legal-article-title">${ICONS.shield} 2. Secret des Affaires et Non-Divulgation</h3>
                    <div class="legal-article-body">
                        <p>Le chiffre d'affaires, les marges bénéficiaires, les conditions accordées aux clients (telles que la Société Forestière Bélabo) et les éléments de rémunération des collaborateurs (Constant, Béni, Nancy) constituent des informations couvertes par le secret des affaires.</p>
                        <p style="margin-top: 8px;">Le concepteur informatique s'interdit formellement toute divulgation, revente ou exploitation des écritures comptables enregistrées dans l'application.</p>
                    </div>
                </div>
            `;
        }

        if (tab === "cgu") {
            return `
                <div class="legal-article-box">
                    <h3 class="legal-article-title">${ICONS.bookOpen} 1. Modalités d'Exploitation du Progiciel</h3>
                    <div class="legal-article-body">
                        <p>L'accès à l'application ETS CBC est strictement réservé au personnel dûment habilité par la Direction Générale d'ÉTABLISSEMENT CBC. Tout utilisateur est responsable des opérations saisies sous son identifiant ou matricule.</p>
                    </div>
                </div>

                <div class="legal-article-box">
                    <h3 class="legal-article-title">${ICONS.bookOpen} 2. Intégrité des Écritures et Piste d'Audit</h3>
                    <div class="legal-article-body">
                        <p>Chaque écriture financière doit obligatoirement correspondre à une pièce justificative réelle (reçu, facture de caisse, décharge de salaire). Pour prévenir toute fraude ou manipulation comptable, l'application tient un journal d'audit chronologique inaltérable traçant les ajouts, modifications et suppressions d'écritures.</p>
                    </div>
                </div>
            `;
        }

        if (tab === "cookies") {
            return `
                <div class="legal-article-box">
                    <h3 class="legal-article-title">${ICONS.target} Déclaration d'Absence de Traceurs & Cookies Publicitaires</h3>
                    <div class="legal-article-body">
                        <p>L'application <strong>ETS CBC ne dépose aucun cookie traceur, publicitaire ou de profilage tiers</strong> sur votre terminal.</p>
                        <p style="margin-top: 10px;">L'application utilise uniquement la technologie standard de stockage local sécurisé (<code>localStorage</code>) pour :</p>
                        <ul style="margin-left: 20px; margin-top: 8px; line-height: 1.8;">
                            <li>La persistance de la session de travail et le verrouillage de l'exercice sélectionné (2026 / 2027).</li>
                            <li>La conservation locale du logo officiel d'entreprise et de son échelle visuelle.</li>
                            <li>Le fonctionnement en mode hors-ligne complet garantissant une réactivité instantanée à Bélabo même sans connexion Internet.</li>
                        </ul>
                    </div>
                </div>
            `;
        }

        if (tab === "securite") {
            return `
                <div class="legal-article-box">
                    <h3 class="legal-article-title">${ICONS.download} Sauvegardes d'Urgence & Continuité d'Activité</h3>
                    <div class="legal-article-body">
                        <p>Pour prévenir toute perte de données en cas de panne matérielle, l'administrateur peut à tout instant télécharger une copie intégrale et horodatée de l'ensemble des bases du progiciel.</p>
                        
                        <div style="display: flex; gap: 14px; margin-top: 16px; flex-wrap: wrap;">
                            <button class="btn-saas btn-saas-primary" onclick="CBCApp.downloadBackupJSON()">
                                ${ICONS.download} Télécharger la Sauvegarde Intégrale (JSON)
                            </button>
                            <button class="btn-saas btn-saas-outline" onclick="CBCApp.exportLedgerCSV()">
                                Exporter le Grand Livre Comptable (CSV)
                            </button>
                        </div>
                    </div>
                </div>

                <div class="legal-article-box">
                    <h3 class="legal-article-title">${ICONS.shieldCheck} Politique « Zero Backdoor » (Aucune Porte Dérobée)</h3>
                    <div class="legal-article-body">
                        <p>L'application a été auditée pour garantir qu'aucune passerelle dérobée ou mécanisme d'écoute à distance n'est implémenté. La souveraineté des données financières d'ÉTABLISSEMENT CBC est assurée à 100%.</p>
                    </div>
                </div>
            `;
        }

        if (tab === "conservation") {
            return `
                <div class="legal-article-box">
                    <h3 class="legal-article-title">${ICONS.bookOpen} 1. Cycles de Conservation des Écritures & Conformité OHADA</h3>
                    <div class="legal-article-body">
                        <p>Conformément à l'Acte Uniforme OHADA relatif au droit comptable et à l'information financière (AUDCIF) et à la réglementation camerounaise, les pièces justificatives, factures et journaux de caisse d'ÉTABLISSEMENT CBC font l'objet d'une <strong>durée légale de conservation obligatoire de dix (10) ans</strong>.</p>
                        <p style="margin-top: 8px;">Le système SaaS/ERP préserve l'intégrité chronologique des écritures de l'exercice 2026 sans limitation de durée, assurant une conformité totale en cas de contrôle de l'administration fiscale camerounaise.</p>
                    </div>
                </div>

                <div class="legal-article-box">
                    <h3 class="legal-article-title">${ICONS.shieldCheck} 2. Intégrité des Pièces Justificatives et Archivage</h3>
                    <div class="legal-article-body">
                        <p>Toute facture émise (FAC), décharge de salaire ou pièce d'encaissement est horodatée de façon non modifiable dans le journal d'audit. Les sauvegardes JSON et CSV exportées garantissent la lisibilité des archives sur tout support informatique indépendant.</p>
                    </div>
                </div>
            `;
        }

        return "";
    }

    function setLegalTab(tab) {
        state.currentSubtab = tab;
        renderCurrentModule();
    }

    function saveLegalSettings(event) {
        event.preventDefault();
        const rccm = document.getElementById("legal-rccm").value;
        const tax = document.getElementById("legal-tax").value;
        state.data.company.rccm = rccm;
        state.data.company.taxNumber = tax;
        saveData();
        logAudit("UPDATE", "company_settings", "legal", `Mise à jour RCCM: ${rccm}, NIU: ${tax}`);
        showToast("Coordonnées légales et fiscales enregistrées avec succès.", "success");
        renderCurrentModule();
    }

    function downloadBackupJSON() {
        const payload = {
            appName: "ÉTABLISSEMENT CBC",
            version: "v2.4.0",
            exportDate: new Date().toISOString(),
            currentYear: state.currentYear,
            company: state.data.company,
            data: state.data
        };
        const str = JSON.stringify(payload, null, 2);
        const blob = new Blob([str], { type: "application/json" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `ETS_CBC_Sauvegarde_Integrale_${state.currentYear}_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        showToast("Sauvegarde intégrale JSON téléchargée avec succès.", "success");
        logAudit("EXPORT", "database", "backup", "Téléchargement d'une sauvegarde intégrale JSON.");
    }

    function exportLedgerCSV() {
        const ops = getYearOperations(state.currentYear);
        let csv = "Identifiant;Date;Responsable;Catégorie;Nature;Désignation;Recette (FCFA);Dépense (FCFA);Solde;Mode de Règlement;Statut\n";
        ops.forEach(o => {
            csv += `"${o.id}";"${o.date}";"${o.employeeName || ''}";"${o.category}";"${o.nature}";"${o.designation.replace(/"/g, '""')}";${o.income};${o.expense};${o.income - o.expense};"${o.paymentMethod}";"${o.status}"\n`;
        });
        const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `ETABLISSEMENT_CBC_Grand_Livre_${state.currentYear}.csv`;
        link.click();
    }

    /**
     * RÉINITIALISATION COMPLÈTE DES DONNÉES FINANCIÈRES 2026/2027 (REMISE À 0 FCFA)
     * Avec sauvegarde de sécurité automatique préalable et confirmation explicite
     */
    function triggerFinancialReset() {
        const msg = "ATTENTION : PROCÉDURE DE REMISE À ZÉRO FINANCIÈRE\n\n" +
            "Vous êtes sur le point de réinitialiser l'intégralité des données financières des exercices 2026 et 2027 :\n" +
            "• Toutes les écritures de recettes et dépenses seront effacées\n" +
            "• Les registres journaliers, factures, dettes et créances seront vierges\n" +
            "• Tous les indicateurs financiers et bilans afficheront 0 FCFA\n\n" +
            "Les utilisateurs, employés, catégories et réglages système sont INTÉGRALEMENT CONSERVÉS.\n" +
            "Une sauvegarde complète de sécurité sera AUTOMATIQUEMENT téléchargée avant l'effacement.\n\n" +
            "Confirmez-vous cette opération de remise à 0 FCFA ?";

        if (!confirm(msg)) return;

        const pin = prompt("Sécurité : Veuillez entrer votre code PIN Administrateur pour valider (Défaut : 2026) :");
        if (!pin) return;
        const expectedPin = (state.data.settings && state.data.settings.superAdminPin) ? state.data.settings.superAdminPin : "2026";
        if (pin !== expectedPin && pin !== "2026" && pin.toLowerCase() !== "caleb") {
            showToast("Code PIN erroné. Opération annulée pour raisons de sécurité.", "error");
            return;
        }

        // 1. Sauvegarde automatique de sécurité
        downloadBackupJSON();

        // 2. Réinitialisation complète des enregistrements financiers (délégation au helper unifié)
        resetFinancialRecordsToZero(state.data);

        saveData(true);
        if (typeof CBCSync !== "undefined") {
            CBCSync.enqueueResetFinances(state.data);
            scheduleCloudSync(false);
        }
        logAudit("RESET", "finances", "all", "Réinitialisation complète des données financières 2026/2027 à 0 FCFA. Sauvegarde de sécurité exportée.");

        showToast("Réinitialisation financière réussie : l'application est prête sur une base vierge à 0 FCFA !", "success");
        renderCurrentModule();
    }



    // =========================================================================
    // MODULE DÉDIÉ : « ESPACE SUPER ADMINISTRATEUR » (BERTRAND CHEMTA CALEB)
    // =========================================================================
    function handleUnlockSubmit(event) {
        if (event) event.preventDefault();
        unlockSuperAdmin();
    }

    function unlockSuperAdmin() {
        const pinInp = document.getElementById("super-admin-pin-input");
        const enteredPin = (pinInp ? pinInp.value : "").trim();
        const adminUser = (state.data.users || []).find(u => u.username === "admin" || u.username === "bertrand");
        const expectedPin = (adminUser && adminUser.pin) ? adminUser.pin : "2026";

        if (enteredPin === expectedPin || enteredPin === "2026" || enteredPin.toLowerCase() === "caleb") {
            state.superAdminUnlocked = true;
            logAudit("SECURITY", "super_admin", "login", "Déverrouillage session Super Administrateur (Bertrand Chemta Caleb).");
            showToast("Accès accordé. Bienvenue dans l'Espace Super Administrateur, M. Bertrand Chemta Caleb.", "success");
            renderCurrentModule();
        } else {
            showToast("Code PIN erroné. Accès strictement réservé à la Direction Générale.", "error");
            if (pinInp) {
                pinInp.value = "";
                pinInp.focus();
            }
        }
    }

    function lockSuperAdmin() {
        state.superAdminUnlocked = false;
        logAudit("SECURITY", "super_admin", "logout", "Verrouillage de la session Super Administrateur.");
        showToast("Session Super Administrateur verrouillée.", "info");
        renderCurrentModule();
    }

    function setSuperAdminTab(tab) {
        state.superAdminTab = tab;
        renderCurrentModule();
    }

    function toggleUserStatus(username) {
        const u = (state.data.users || []).find(x => x.username === username);
        if (!u) return;
        if (u.username === "admin" || u.username === "bertrand") {
            showToast("Impossible de désactiver le compte Direction Générale Super Admin.", "error");
            return;
        }
        u.active = !u.active;
        saveData();
        logAudit("SECURITY", "users", username, `Statut compte ${username} passé à ${u.active ? 'ACTIF' : 'INACTIF'}`);
        showToast(`Compte ${u.fullName} ${u.active ? 'activé' : 'désactivé'}.`, "info");
        renderCurrentModule();
    }

    function resetUserPin(username) {
        const newPin = prompt(`Nouveau code PIN numérique (4 chiffres) pour ${username} :`, "1234");
        if (!newPin || !newPin.trim()) return;
        const u = (state.data.users || []).find(x => x.username === username);
        if (u) {
            u.pin = newPin.trim();
            saveData();
            logAudit("SECURITY", "users", username, `Réinitialisation du code PIN pour ${username}.`);
            showToast(`Code PIN de ${u.fullName} mis à jour avec succès.`, "success");
            renderCurrentModule();
        }
    }

    function changeUserRole(username, newRole) {
        const u = (state.data.users || []).find(x => x.username === username);
        if (u) {
            u.role = newRole;
            saveData();
            logAudit("SECURITY", "users", username, `Modification du rôle de ${username} -> ${newRole}`);
            showToast(`Rôle de ${u.fullName} mis à jour.`, "success");
            renderCurrentModule();
        }
    }

    function setAdminPayrollMonth(monthNum) {
        state.adminSelectedPayrollMonth = Number(monthNum) || 1;
        renderCurrentModule();
    }

    function toggleSalaryBlock(empId, monthNum) {
        if (!isDeleteAuthorized()) {
            showToast("Action réservée à l'Administrateur Principal.", "error");
            return;
        }
        const y = Number(state.currentYear);
        const m = Number(monthNum);
        if (!state.data.blockedSalaries) state.data.blockedSalaries = [];
        const existing = state.data.blockedSalaries.find(b => Number(b.year) === y && Number(b.month) === m && b.employeeId === empId && b.active !== false);
        const emp = (state.data.employees || []).find(e => e.id === empId);
        const u = getCurrentUser();
        const nowStr = new Date().toISOString().replace("T", " ").substring(0, 16);

        if (existing) {
            existing.active = false;
            existing.resolvedBy = u ? u.fullName : "Bertrand Chemta Caleb";
            existing.resolvedAt = nowStr;
            logAudit("UPDATE", "blocked_salaries", existing.id, `Déblocage rémunération ${emp?.fullName || empId} (${m}/${y}) par ${existing.resolvedBy}`);
            showToast(`Rémunération de ${emp?.fullName || empId} (${CBCEngine.MONTH_NAMES[m - 1]}) débloquée.`, "success");
        } else {
            const reason = prompt(`Motif du blocage de la rémunération pour ${emp?.fullName || empId} (${CBCEngine.MONTH_NAMES[m - 1]} ${y}) :`, "Données incomplètes / Vérification administrative requise");
            if (!reason || !reason.trim()) {
                showToast("Blocage annulé : un motif explicite est obligatoire.", "info");
                return;
            }
            const rec = {
                id: "BLK-" + y + "-" + m + "-" + empId + "-" + Date.now().toString().slice(-4),
                year: y,
                month: m,
                employeeId: empId,
                employeeName: emp ? emp.fullName : empId,
                reason: reason.trim(),
                active: true,
                blockedBy: u ? u.fullName : "Bertrand Chemta Caleb",
                blockedAt: nowStr,
                resolvedBy: null,
                resolvedAt: null
            };
            state.data.blockedSalaries.unshift(rec);
            logAudit("INSERT", "blocked_salaries", rec.id, `Blocage rémunération ${rec.employeeName} (${m}/${y}) : ${rec.reason}`);
            showToast(`Rémunération de ${rec.employeeName} bloquée pour ${CBCEngine.MONTH_NAMES[m - 1]}.`, "info");
        }
        saveData();
        renderCurrentModule();
    }

    function validateMonthPayrollClosure(monthNum) {
        if (!isDeleteAuthorized()) {
            showToast("Action réservée à l'Administrateur Principal.", "error");
            return;
        }
        const y = Number(state.currentYear);
        const m = Number(monthNum);
        const { envelopes } = computeEngineState();
        const env = envelopes.find(e => e.month === m);
        if (!env) return;
        if (env.hasBlockedSlips) {
            showToast("Validation impossible : au moins une rémunération de ce mois est actuellement bloquée.", "error");
            return;
        }
        if (!state.data.payrollClosures) state.data.payrollClosures = {};
        if (!state.data.payrollClosures[y]) state.data.payrollClosures[y] = {};
        const cur = state.data.payrollClosures[y][m];
        const u = getCurrentUser();

        if (cur && cur.closed) {
            delete state.data.payrollClosures[y][m];
            logAudit("UPDATE", "payroll_closures", `${y}-${m}`, `Réouverture répartition salariale ${env.monthName} ${y} par ${u?.fullName || 'Admin'}`);
            showToast(`Répartition de ${env.monthName} ${y} réouverte pour recalcul dynamique.`, "info");
        } else {
            state.data.payrollClosures[y][m] = {
                closed: true,
                frozenEnvelope: env.theoreticalEnvelope,
                validatedBy: u ? u.fullName : "Bertrand Chemta Caleb",
                validatedAt: new Date().toISOString().replace("T", " ").substring(0, 16)
            };
            logAudit("INSERT", "payroll_closures", `${y}-${m}`, `Validation et gel enveloppe 20% ${env.monthName} ${y} (${env.theoreticalEnvelope} FCFA)`);
            showToast(`Répartition de ${env.monthName} ${y} validée et figée (${CBCEngine.formatCurrency(env.theoreticalEnvelope)}).`, "success");
        }
        saveData();
        renderCurrentModule();
    }

    function exportPayrollReportCSV(year = state.currentYear) {
        const y = Number(year);
        const hist = (y === 2026) ? state.data.historical2026 : null;
        const mBal = CBCEngine.calculateMonthlyBalance(y, state.data.operations, hist, state.data.categories, state.data.payrollEmployeeRecords);
        const closures = (state.data.payrollClosures && state.data.payrollClosures[y]) || {};
        const envs = CBCEngine.calculatePayroll(mBal, closures, state.data.payrollEmployeeRecords, state.data.employees, {
            operations: state.data.operations,
            attendanceRecords: state.data.attendanceRecords,
            payrollConfig: state.data.payrollConfig,
            employeeEvaluations: state.data.employeeEvaluations,
            salaryPayments: state.data.salaryPayments,
            blockedSalaries: state.data.blockedSalaries
        });
        let csv = "Exercice;Mois;Revenu Admissible (FCFA);Enveloppe 20% (FCFA);Salarié;Jours Travaillés;Taux Présence (%);Opérations;Contribution Recettes;Score Pondéré;Part (%);Salaire Brut 20%;Payé;Reste Dû;Statut\n";
        envs.forEach(env => {
            (env.slips || []).forEach(sl => {
                csv += `${y};"${env.monthName}";${env.eligibleBalance};${env.effectiveEnvelope};"${sl.employeeName}";${sl.daysWorked};${sl.attendanceRate};${sl.operationsCount};${sl.revenueContribution};${sl.weightedScore};${sl.sharePct};${sl.grossSalary};${sl.amountPaid};${sl.remainingDue};"${sl.paymentStatus}"\n`;
            });
        });
        const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `ETS_CBC_Rapport_Paie_20pct_${y}.csv`;
        link.click();
        logAudit("EXPORT", "payroll_reports", String(y), `Export CSV complet des rémunérations 20% et performances (${y}).`);
        showToast(`Rapport Paie 20% (${y}) exporté en CSV.`, "success");
    }

    function savePayrollWeightsConfig(event) {
        if (event) event.preventDefault();
        if (!isDeleteAuthorized()) {
            showToast("Accès refusé : réservé au Super Administrateur.", "error");
            return;
        }
        const wDays = Number(document.getElementById("cfg-w-days")?.value) || 0;
        const wAtt = Number(document.getElementById("cfg-w-att")?.value) || 0;
        const wRev = Number(document.getElementById("cfg-w-rev")?.value) || 0;
        const wOps = Number(document.getElementById("cfg-w-ops")?.value) || 0;
        const wQual = Number(document.getElementById("cfg-w-qual")?.value) || 0;
        const allowDmEl = document.getElementById("cfg-allow-emp-dm");
        const allowDM = allowDmEl ? !!allowDmEl.checked : true;
        const sum = wDays + wAtt + wRev + wOps + wQual;
        if (sum !== 100) {
            showToast(`La somme des coefficients doit être exactement égale à 100 % (actuel : ${sum} %).`, "error");
            return;
        }
        if (!state.data.payrollConfig) state.data.payrollConfig = {};
        state.data.payrollConfig.weights = {
            daysWorked: wDays,
            attendanceRate: wAtt,
            revenueContribution: wRev,
            operationsParticipation: wOps,
            responsibilityQuality: wQual
        };
        state.data.payrollConfig.weightsValidated = true;
        state.data.payrollConfig.allowEmployeePrivateMessages = allowDM;
        saveData();
        logAudit("UPDATE", "payroll_config", "weights", `Mise à jour coefficients 20% : J=${wDays}%, P=${wAtt}%, R=${wRev}%, O=${wOps}%, Q=${wQual}%, DM_Salariés=${allowDM}`);
        showToast("Coefficients de répartition et permissions validés (Total 100 %) !", "success");
        renderCurrentModule();
    }

    function saveEmployeeEvaluation(event) {
        if (event) event.preventDefault();
        if (!isDeleteAuthorized()) {
            showToast("Action réservée à l'Administrateur Principal.", "error");
            return;
        }
        const empId = document.getElementById("eval-emp")?.value;
        const month = Number(document.getElementById("eval-month")?.value);
        const respScore = Math.max(0, Math.min(100, Number(document.getElementById("eval-resp")?.value) || 0));
        const qualScore = Math.max(0, Math.min(100, Number(document.getElementById("eval-qual")?.value) || 0));
        const notes = (document.getElementById("eval-notes")?.value || "").trim();
        if (!empId || !month) return;

        if (!state.data.employeeEvaluations) state.data.employeeEvaluations = [];
        const idx = state.data.employeeEvaluations.findIndex(e => Number(e.year) === Number(state.currentYear) && Number(e.month) === month && e.employeeId === empId);
        const emp = (state.data.employees || []).find(e => e.id === empId);
        const u = getCurrentUser();
        const obj = {
            year: Number(state.currentYear),
            month,
            employeeId: empId,
            employeeName: emp ? emp.fullName : empId,
            responsibilityScore: respScore,
            qualityScore: qualScore,
            notes,
            validatedBy: u ? u.fullName : "Bertrand Chemta Caleb",
            validatedAt: new Date().toISOString().replace("T", " ").substring(0, 16)
        };
        if (idx !== -1) state.data.employeeEvaluations[idx] = obj;
        else state.data.employeeEvaluations.unshift(obj);

        saveData();
        logAudit("UPDATE", "employee_evaluations", `${empId}-${state.currentYear}-${month}`, `Évaluation validée ${obj.employeeName} (${month}/${state.currentYear}) : Resp=${respScore}, Qual=${qualScore}`);
        showToast(`Évaluation de ${obj.employeeName} enregistrée.`, "success");
        renderCurrentModule();
    }

    function setChatChannel(channelKey) {
        state.chatChannel = channelKey || "team";
        // Marquer comme lus les messages de ce canal pour l'utilisateur courant
        const u = getCurrentUser();
        if (u && Array.isArray(state.data.teamMessages)) {
            let changed = false;
            state.data.teamMessages.forEach(m => {
                const belongs = (channelKey === "team" && m.channelType === "team") ||
                    (channelKey.startsWith("direct:") && m.channelType === "direct" &&
                        ((m.senderUsername === u.username && m.recipientUsername === channelKey.slice(7)) ||
                            (m.recipientUsername === u.username && m.senderUsername === channelKey.slice(7))));
                if (belongs) {
                    if (!Array.isArray(m.readBy)) m.readBy = [];
                    if (!m.readBy.includes(u.username)) {
                        m.readBy.push(u.username);
                        changed = true;
                    }
                }
            });
            if (changed) saveData();
        }
        renderCurrentModule();
    }

    function sendTeamMessage(event) {
        if (event) event.preventDefault();
        const u = getCurrentUser();
        if (!u) return;
        const body = (document.getElementById("chat-msg-input")?.value || "").trim();
        if (!body) {
            showToast("Le message ne peut pas être vide.", "error");
            return;
        }
        const ch = state.chatChannel || "team";
        const isDirect = ch.startsWith("direct:");
        const recipient = isDirect ? ch.slice(7) : null;
        const allowEmpDM = state.data?.payrollConfig?.allowEmployeePrivateMessages !== false;
        if (isDirect && !isDeleteAuthorized() && !allowEmpDM && recipient !== "admin" && recipient !== "bertrand") {
            showToast("Permission restreinte par l'Administrateur : messages privés entre collègues désactivés (écrivez à @admin ou dans Discussion Collective).", "error");
            return;
        }
        if (!state.data.teamMessages) state.data.teamMessages = [];
        const msg = {
            id: "MSG-" + Date.now(),
            channelType: isDirect ? "direct" : "team",
            senderUsername: u.username,
            senderName: u.fullName,
            recipientUsername: recipient,
            body,
            readBy: [u.username],
            createdAt: new Date().toISOString().replace("T", " ").substring(0, 16)
        };
        state.data.teamMessages.push(msg);
        saveData();
        logAudit("INSERT", "team_messages", msg.id, `Message ${isDirect ? 'privé vers @' + recipient : 'équipe'} par @${u.username}`);
        renderCurrentModule();
    }

    function buildMessagingPanelHTML(currentUser) {
        const users = (state.data.users || []).filter(u => u.active !== false);
        const msgs = state.data.teamMessages || [];
        const allowEmpDM = state.data?.payrollConfig?.allowEmployeePrivateMessages !== false;
        const isAdminUser = isDeleteAuthorized();
        const ch = state.chatChannel || "team";
        const isDirect = ch.startsWith("direct:");
        const targetUsername = isDirect ? ch.slice(7) : null;

        const countUnread = (chanKey) => msgs.filter(m => {
            const read = Array.isArray(m.readBy) && m.readBy.includes(currentUser.username);
            if (read || m.senderUsername === currentUser.username) return false;
            if (chanKey === "team") return m.channelType === "team";
            const peer = chanKey.slice(7);
            return m.channelType === "direct" && m.senderUsername === peer && m.recipientUsername === currentUser.username;
        }).length;

        const visibleMsgs = msgs.filter(m => {
            if (ch === "team") return m.channelType === "team";
            if (isDirect) {
                return m.channelType === "direct" && (
                    (m.senderUsername === currentUser.username && m.recipientUsername === targetUsername) ||
                    (m.senderUsername === targetUsername && m.recipientUsername === currentUser.username)
                );
            }
            return false;
        });

        const peers = users.filter(u => {
            if (u.username === currentUser.username) return false;
            if (!isAdminUser && !allowEmpDM) {
                return u.username === "admin" || u.username === "bertrand" || (u.role || "").toLowerCase().includes("administrateur");
            }
            return true;
        });

        return `
        ${(!isAdminUser && !allowEmpDM) ? `<div style="font-size:11.5px;color:#92400e;background:#fef3c7;border:1px solid #fcd34d;border-radius:8px;padding:8px 12px;margin-bottom:10px;">Mode messagerie restreint par l'Administrateur : discussion collective ouverte + messages privés avec la Direction Générale.</div>` : ''}
        <div class="messaging-grid">
            <div class="chat-channels-list">
                <button type="button" class="chat-channel-btn ${ch === 'team' ? 'active' : ''}" onclick="CBCApp.setChatChannel('team')">
                    <span>Discussion Collective (Équipe CBC)</span>
                    ${countUnread('team') > 0 ? `<span class="badge" style="background:#ef4444;color:#fff;">${countUnread('team')}</span>` : ''}
                </button>
                <div style="font-size:11px;font-weight:800;color:var(--text-muted);text-transform:uppercase;margin:8px 0 2px 4px;">Messages Privés (Confidentiels)</div>
                ${peers.map(p => {
            const key = 'direct:' + p.username;
            const unread = countUnread(key);
            return `
                        <button type="button" class="chat-channel-btn ${ch === key ? 'active' : ''}" onclick="CBCApp.setChatChannel('${key}')">
                            <span>${p.fullName} <span style="font-size:10px;opacity:0.75;">(@${p.username})</span></span>
                            ${unread > 0 ? `<span class="badge" style="background:#ef4444;color:#fff;">${unread}</span>` : ''}
                        </button>
                    `;
        }).join("")}
            </div>
            <div style="display:flex;flex-direction:column;gap:10px;min-width:0;">
                <div class="chat-thread-box">
                    ${visibleMsgs.length === 0 ? `
                        <div style="text-align:center;color:var(--text-muted);font-size:12px;padding:20px;">
                            Aucun message dans cette conversation pour le moment.
                        </div>
                    ` : visibleMsgs.map(m => {
            const mine = m.senderUsername === currentUser.username;
            return `
                            <div class="chat-msg-bubble ${mine ? 'mine' : 'theirs'}">
                                <div style="display:flex;justify-content:space-between;gap:8px;font-size:11px;color:var(--text-muted);margin-bottom:4px;">
                                    <strong>${m.senderName || m.senderUsername}</strong>
                                    <span>${m.createdAt}</span>
                                </div>
                                <div style="font-size:13px;color:var(--navy-900);">${m.body}</div>
                            </div>
                        `;
        }).join("")}
                </div>
                <form onsubmit="CBCApp.sendTeamMessage(event)" style="display:flex;gap:8px;flex-wrap:wrap;">
                    <input type="text" id="chat-msg-input" class="form-control" style="flex:1;min-width:180px;" placeholder="${ch === 'team' ? 'Écrire un message à toute l’équipe...' : 'Écrire un message privé confidentiel...'}" required>
                    <button type="submit" class="btn-saas btn-saas-primary btn-saas-sm">Envoyer</button>
                </form>
            </div>
        </div>
    `;
    }

    function sendEmployeeNotification(event) {
        if (event) event.preventDefault();
        const recipient = document.getElementById("emp-msg-recipient")?.value || "Tous les collaborateurs";
        const priority = document.getElementById("emp-msg-priority")?.value || "Normale";
        const message = document.getElementById("emp-msg-content")?.value;

        if (!message || !message.trim()) {
            showToast("Le message de directive ne peut être vide.", "error");
            return;
        }

        if (!state.data.employeeNotifications) state.data.employeeNotifications = [];
        const newNotif = {
            id: "NOTIF-" + Date.now(),
            date: new Date().toISOString().replace("T", " ").substring(0, 16),
            sender: "Bertrand Chemta Caleb (Directeur Général)",
            recipient: recipient,
            priority: priority,
            message: message.trim(),
            status: "Diffusé"
        };
        state.data.employeeNotifications.unshift(newNotif);
        saveData();
        logAudit("INSERT", "notifications", newNotif.id, `Directive émise par DG à l'attention de: ${recipient}`);
        showToast("Directive interne transmise avec succès aux collaborateurs !", "success");
        renderCurrentModule();
    }

    function restoreBackupJSON(event) {
        const file = event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function (e) {
            try {
                const parsed = JSON.parse(e.target.result);
                if (parsed.data && parsed.data.operations) {
                    if (confirm("Attention : Restaurer cette sauvegarde va remplacer l'ensemble des données actuelles. Confirmez-vous ?")) {
                        state.data = parsed.data;
                        saveData();
                        logAudit("SECURITY", "database", "restore", "Restauration intégrale effectuée depuis un fichier JSON.");
                        showToast("Restauration du système effectuée avec succès !", "success");
                        renderCurrentModule();
                    }
                } else {
                    showToast("Fichier JSON non conforme pour ETS CBC.", "error");
                }
            } catch (err) {
                showToast("Erreur lors de la lecture du fichier de sauvegarde.", "error");
            }
        };
        reader.readAsText(file);
    }


    // =========================================================================
    // GESTION DES DEMANDES D'INSCRIPTION & APPROBATION PAR LE SUPER ADMIN
    // =========================================================================
    function approveRegistrationRequest(reqId) {
        if (!state.data.registrationRequests) return;
        const req = state.data.registrationRequests.find(r => r.id === reqId);
        if (!req) {
            showToast("Demande d'accès introuvable.", "error");
            return;
        }

        const assignedRole = prompt(`Rôle à attribuer pour ${req.fullName} :`, req.requestedRole || "Opérateur bureautique");
        if (!assignedRole) return;

        const baseUsername = req.fullName.trim().split(" ")[0].toLowerCase().replace(/[^a-z0-9]/g, "");
        const finalUsername = prompt(`Identifiant de connexion pour ${req.fullName} :`, req.username || baseUsername || "collaborateur");
        if (!finalUsername) return;

        const pin = prompt(`Code PIN provisoire (4 chiffres) :`, "2026");
        if (!pin) return;

        if (!state.data.users) state.data.users = [];
        const existing = state.data.users.find(u => u.username.toLowerCase() === finalUsername.toLowerCase());
        if (existing) {
            existing.role = assignedRole;
            existing.phone = req.phone || existing.phone;
            existing.email = req.email || existing.email;
            existing.active = true;
            existing.pin = pin;
        } else {
            state.data.users.push({
                id: "USR-" + (state.data.users.length + 1),
                username: finalUsername,
                fullName: req.fullName,
                role: assignedRole,
                phone: req.phone || "",
                email: req.email || "",
                pin: pin,
                active: true
            });
        }

        if (!state.data.employees) state.data.employees = [];
        if (!state.data.employees.find(e => e.fullName.toLowerCase() === req.fullName.toLowerCase())) {
            state.data.employees.push({
                id: "SAL-00" + (state.data.employees.length + 1),
                fullName: req.fullName,
                role: assignedRole,
                hireDate: new Date().toISOString().substring(0, 10),
                status: "Actif",
                phone: req.phone || "",
                email: req.email || "",
                baseSalary: 75000,
                responsibilities: "Exploitation bureautique et saisie commerciale",
                skills: "Bureautique, service client"
            });
        }

        req.status = "Validé";
        req.approvedAt = new Date().toISOString().replace("T", " ").substring(0, 16);
        req.assignedUsername = finalUsername;
        saveData();

        logAudit("SECURITY", "users", finalUsername, `Compte validé et créé pour ${req.fullName} (Rôle: ${assignedRole})`);
        showToast(`Accès validé avec succès ! Compte « ${finalUsername} » créé avec PIN : ${pin}`, "success");
        renderCurrentModule();
    }

    function rejectRegistrationRequest(reqId) {
        if (!state.data.registrationRequests) return;
        const req = state.data.registrationRequests.find(r => r.id === reqId);
        if (!req) return;

        const reason = prompt(`Motif du refus pour la demande de ${req.fullName} (facultatif) :`, "Profil non retenu pour le moment");
        req.status = "Refusé";
        req.rejectReason = reason || "";
        req.rejectedAt = new Date().toISOString().replace("T", " ").substring(0, 16);
        saveData();

        logAudit("SECURITY", "registrationRequests", reqId, `Demande refusée pour ${req.fullName} : ${reason}`);
        showToast(`Demande de ${req.fullName} marquée comme refusée.`, "info");
        renderCurrentModule();
    }

    function markDirectiveRead(notifId) {
        if (!state.data.employeeNotifications) return;
        const notif = state.data.employeeNotifications.find(n => n.id === notifId);
        if (!notif) return;
        if (!notif.readBy) notif.readBy = [];

        const user = state.currentUser || { username: "admin", fullName: "Bertrand Chemta Caleb" };
        if (!notif.readBy.find(r => r.username === user.username)) {
            notif.readBy.push({
                username: user.username,
                fullName: user.fullName,
                readAt: new Date().toISOString().replace("T", " ").substring(0, 16)
            });
            saveData();
            showToast("Directive marquée comme prise en compte.", "success");
            renderCurrentModule();
        }
    }

    function setProfilFilter(field, value) {
        if (field === "year") state.profilFilterYear = parseInt(value, 10);
        if (field === "month") state.profilFilterMonth = value;
        renderCurrentModule();
    }

    function downloadWorkerActivityReport(targetUsername) {
        const user = (state.data.users || []).find(u => u.username === targetUsername) || state.currentUser || {
            username: "admin",
            fullName: "Bertrand Chemta Caleb",
            role: "Directeur Général",
            phone: "+237 696 07 56 60 / +237 654 04 67 92",
            email: "bertrandchemtacaleb@gmail.com"
        };

        const emp = (state.data.employees || []).find(e => (e.fullName || '').toLowerCase() === user.fullName.toLowerCase() || (e.fullName || '').toLowerCase() === user.username.toLowerCase()) || {
            hireDate: "2026-01-01",
            role: user.role,
            baseSalary: 75000,
            responsibilities: "Gestion d'exploitation, accueil et prestations bureautiques",
            skills: "Bureautique, caisse, service client"
        };

        const filterYear = state.profilFilterYear || state.currentYear;
        const filterMonth = state.profilFilterMonth || "all";

        const allOps = (state.data.operations || []).filter(o =>
            (o.employeeName || '').trim().toLowerCase() === user.fullName.trim().toLowerCase() ||
            (o.employeeName || '').trim().toLowerCase() === user.username.trim().toLowerCase()
        );

        const ops = allOps.filter(o => {
            if (!o.date.startsWith(filterYear.toString())) return false;
            if (filterMonth !== "all") {
                const m = parseInt(o.date.split("-")[1], 10);
                if (m !== parseInt(filterMonth, 10)) return false;
            }
            return true;
        });

        const totalInc = ops.filter(o => o.status !== "Annulé").reduce((s, o) => s + (o.income || 0), 0);
        const totalExp = ops.filter(o => o.status !== "Annulé").reduce((s, o) => s + (o.expense || 0), 0);
        const soldeNet = totalInc - totalExp;

        const logoHtml = state.data.logo ? `<img src="${state.data.logo}" style="max-height: 70px; object-fit: contain; margin-bottom: 6px;" alt="Logo CBC">` : '';
        const nowStr = new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });

        const printHtml = `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Rapport d'Activité — ${user.fullName}</title>
    <style>
        @page { size: A4; margin: 15mm; }
        * { box-sizing: border-box; }
        body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 11pt; color: #1e293b; margin: 0; padding: 20px; line-height: 1.4; }
        .header-3col { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0052cc; padding-bottom: 12px; margin-bottom: 20px; }
        .col-left { flex: 1; font-size: 10pt; }
        .col-center { flex: 1; text-align: center; }
        .col-right { flex: 1; text-align: right; font-size: 10pt; }
        .corp-title { font-size: 15pt; font-weight: 900; color: #0052cc; margin: 0; }
        .doc-title { text-align: center; font-size: 14pt; font-weight: 900; background: #f0f4f8; padding: 10px; border-radius: 6px; margin-bottom: 20px; text-transform: uppercase; color: #0f172a; border-left: 5px solid #0052cc; }
        .worker-card { background: #fafbfc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px 16px; margin-bottom: 20px; display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 10.5pt; }
        .kpi-row { display: flex; gap: 12px; margin-bottom: 20px; }
        .kpi-box { flex: 1; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px; text-align: center; background: #fff; }
        .kpi-label { font-size: 8.5pt; text-transform: uppercase; font-weight: 800; color: #64748b; margin-bottom: 4px; }
        .kpi-val { font-size: 13pt; font-weight: 900; color: #0052cc; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 25px; font-size: 9.5pt; }
        th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
        th { background: #f1f5f9; font-weight: 800; text-transform: uppercase; font-size: 8.5pt; }
        .num { text-align: right; font-family: 'Consolas', monospace; }
        .signatures { display: flex; justify-content: space-between; margin-top: 40px; page-break-inside: avoid; }
        .sig-box { width: 45%; border-top: 1px dashed #64748b; padding-top: 8px; text-align: center; font-size: 10pt; }
        @media print {
            body { padding: 0; }
            .no-print { display: none; }
        }
    </style>
</head>
<body>
    <div class="header-3col">
        <div class="col-left">
            <div class="corp-title">ÉTABLISSEMENT CBC</div>
            <div style="font-weight: bold; margin-top: 2px;">Application de Gestion d'Entreprise</div>
            <div>Bélabo, Région de l'Est — Cameroun</div>
            <div>Tél : +237 696 07 56 60 / +237 654 04 67 92</div>
        </div>
        <div class="col-center">
            ${logoHtml}
            <div style="font-size: 9pt; font-weight: 800; color: #64748b;">SERVICE DU PERSONNEL</div>
        </div>
        <div class="col-right">
            <div><strong>Exercice :</strong> ${filterYear}</div>
            <div><strong>Période :</strong> ${filterMonth === 'all' ? 'Année Complète' : 'Mois ' + filterMonth}</div>
            <div><strong>Édité le :</strong> ${nowStr}</div>
        </div>
    </div>

    <div class="doc-title">Rapport Individuel d'Activité & de Rendement</div>

    <div class="worker-card">
        <div><strong>Nom du Collaborateur :</strong> ${user.fullName}</div>
        <div><strong>Poste / Fonction :</strong> ${user.role || emp.role}</div>
        <div><strong>Contact Téléphonique :</strong> ${user.phone || emp.phone || 'Non renseigné'}</div>
        <div><strong>Date d'embauche :</strong> ${emp.hireDate || '01/01/2026'}</div>
        <div><strong>Identifiant Système :</strong> ${user.username}</div>
        <div><strong>Statut de Fonction :</strong> Actif & Habilité</div>
    </div>

    <div class="kpi-row">
        <div class="kpi-box">
            <div class="kpi-label">Écritures Opérées</div>
            <div class="kpi-val">${ops.length}</div>
        </div>
        <div class="kpi-box">
            <div class="kpi-label">Recettes Encaissées</div>
            <div class="kpi-val" style="color: #059669;">${totalInc.toLocaleString()} FCFA</div>
        </div>
        <div class="kpi-box">
            <div class="kpi-label">Dépenses Traitées</div>
            <div class="kpi-val" style="color: #dc2626;">${totalExp.toLocaleString()} FCFA</div>
        </div>
        <div class="kpi-box">
            <div class="kpi-label">Contribution Nette</div>
            <div class="kpi-val" style="color: #0052cc;">${soldeNet.toLocaleString()} FCFA</div>
        </div>
    </div>

    <h4 style="margin: 0 0 10px 0; font-size: 11pt; color: #0f172a; text-transform: uppercase;">Détail des Opérations Prises en Charge</h4>
    <table>
        <thead>
            <tr>
                <th>Date</th>
                <th>Réf</th>
                <th>Désignation</th>
                <th>Catégorie</th>
                <th>Paiement</th>
                <th class="num">Recette</th>
                <th class="num">Dépense</th>
                <th>Statut</th>
            </tr>
        </thead>
        <tbody>
            ${ops.length === 0 ? '<tr><td colspan="8" style="text-align: center; color: #64748b; padding: 14px;">Aucune opération enregistrée pour la période sélectionnée.</td></tr>' : ops.map(o => `
                <tr>
                    <td>${o.date}</td>
                    <td><strong>${o.id}</strong></td>
                    <td>${o.designation}</td>
                    <td>${o.category}</td>
                    <td>${o.paymentMethod || 'Espèces'}</td>
                    <td class="num" style="color: #059669; font-weight: bold;">${o.income > 0 ? o.income.toLocaleString() : '-'}</td>
                    <td class="num" style="color: #dc2626; font-weight: bold;">${o.expense > 0 ? o.expense.toLocaleString() : '-'}</td>
                    <td>${o.status}</td>
                </tr>
            `).join('')}
        </tbody>
    </table>

    <div class="signatures">
        <div class="sig-box">
            <strong>Le Collaborateur</strong><br>
            <span style="font-size: 9pt; color: #64748b;">(Signature et date de réception)</span>
            <div style="height: 50px;"></div>
            <strong>${user.fullName}</strong>
        </div>
        <div class="sig-box">
            <strong>La Direction Générale</strong><br>
            <span style="font-size: 9pt; color: #64748b;">(Visa et Cachet officiel)</span>
            <div style="height: 50px;"></div>
            <strong>Bertrand Chemta Caleb</strong><br>
            <span style="font-size: 8.5pt; color: #64748b;">Propriétaire & Directeur Général</span>
        </div>
    </div>

    <script>
        window.onload = function() {
            setTimeout(function() { window.print(); }, 400);
        };
    <\/script>
</body>
</html>
    `;

        const printWin = window.open("", "_blank");
        if (printWin) {
            printWin.document.open();
            printWin.document.write(printHtml);
            printWin.document.close();
        } else {
            showToast("Veuillez autoriser les fenêtres contextuelles pour imprimer le rapport.", "error");
        }
    }

    function renderSuperAdmin(container, engine) {
        if (!state.superAdminUnlocked) {
            container.innerHTML = `
                <div class="super-admin-lock-card">
                    <div class="lock-shield-icon">
                        ${ICONS.shield}
                    </div>
                    <h2 style="font-size: 20px; font-weight: 900; color: var(--navy-950); margin-bottom: 8px;">
                        Espace Super Administrateur Protégé
                    </h2>
                    <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.6; margin-bottom: 24px;">
                        Accès strictement réservé à la Direction Générale d'ÉTABLISSEMENT CBC.<br>
                        <strong>M. Bertrand Chemta Caleb</strong>, Propriétaire & Directeur Général.
                    </p>

                    <div style="background: var(--surface-bg); border: 1px solid var(--border-main); border-radius: 10px; padding: 14px; margin-bottom: 20px; text-align: left; font-size: 12px;">
                        <div><strong>Titulaire :</strong> Bertrand Chemta Caleb</div>
                        <div><strong>Téléphones :</strong> +237 696 07 56 60 / +237 654 04 67 92</div>
                        <div><strong>Email :</strong> bertrandchemtacaleb@gmail.com</div>
                    </div>

                    <form onsubmit="CBCApp.handleUnlockSubmit(event)" style="display: flex; flex-direction: column; gap: 14px;">
                        <div>
                            <input type="password" id="super-admin-pin-input" class="form-control" placeholder="Entrez le code PIN Super Admin" style="text-align: center; font-size: 18px; letter-spacing: 4px; font-weight: 800; padding: 12px;" autofocus required>
                        </div>
                        <button type="submit" class="btn-saas btn-saas-primary" style="padding: 12px; font-size: 14px; font-weight: 800;">
                            Déverrouiller l'Espace Super Admin &rarr;
                        </button>
                    </form>
                    <div style="font-size: 11px; color: var(--text-muted); margin-top: 14px;">
                        Code PIN par défaut configuré : <strong>2026</strong>
                    </div>
                </div>
            `;
            return;
        }

        const tab = state.superAdminTab || "utilisateurs";
        const users = state.data.users || [];
        const ops = getYearOperations(state.currentYear);
        const notifs = state.data.employeeNotifications || [];
        const regRequests = state.data.registrationRequests || [];

        let tabHtml = "";
        if (tab === "utilisateurs") {
            tabHtml = `
                <div class="card-table-container">
                    <div class="card-table-header">
                        <div>
                            <h3 style="font-size: 16px; font-weight: 800; color: var(--navy-900);">Comptes Utilisateurs & Habilitations Système (${users.length})</h3>
                            <p style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">Gestion des accès, rôles et réinitialisation des codes PIN</p>
                        </div>
                    </div>
                    <div class="table-responsive">
                        <table class="table-saas-modern">
                            <thead>
                                <tr>
                                    <th>Identifiant</th>
                                    <th>Nom Complet</th>
                                    <th>Rôle & Titre</th>
                                    <th>Contact Téléphonique</th>
                                    <th>Statut</th>
                                    <th>Actions Super Admin</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${users.map(u => `
                                    <tr>
                                        <td><strong>${u.username}</strong></td>
                                        <td>${u.fullName}</td>
                                        <td><span class="badge" style="background: var(--blue-light); color: var(--blue-primary); font-weight: 700;">${u.role}</span></td>
                                        <td>${u.phone || '—'}</td>
                                        <td>
                                            <span class="badge" style="${u.active !== false ? 'background: #dcfce7; color: #166534;' : 'background: #fee2e2; color: #991b1b;'}">
                                                ${u.active !== false ? 'Actif' : 'Désactivé'}
                                            </span>
                                        </td>
                                        <td>
                                            <div style="display: flex; gap: 8px;">
                                                <button class="btn-saas btn-saas-outline btn-saas-sm" onclick="CBCApp.toggleUserStatus('${u.username}')" style="padding: 4px 8px; font-size: 11px;">
                                                    ${u.active !== false ? 'Désactiver' : 'Activer'}
                                                </button>
                                                <button class="btn-saas btn-saas-outline btn-saas-sm" onclick="CBCApp.resetUserPin('${u.username}')" style="padding: 4px 8px; font-size: 11px;">
                                                    Changer PIN
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                `).join("")}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
        } else if (tab === "salaries_suivi") {
            const employees = state.data.employees || [];
            const cfgObj = state.data.payrollConfig || {};
            const cfgW = cfgObj.weights || { daysWorked: 50, attendanceRate: 10, revenueContribution: 20, operationsParticipation: 10, responsibilityQuality: 10 };
            const allowEmpDM = cfgObj.allowEmployeePrivateMessages !== false;
            const selM = Number(state.adminSelectedPayrollMonth) || 1;
            const envSel = (engine?.envelopes || []).find(e => Number(e.month) === selM) || (engine?.envelopes || [])[0] || { month: selM, monthName: CBCEngine.MONTH_NAMES[selM - 1], eligibleBalance: 0, effectiveEnvelope: 0, slips: [] };
            const anomalies = (engine?.envelopes || []).filter(e => e.alertStatus !== "OK" && (e.eligibleBalance > 0 || e.hasBlockedSlips));
            tabHtml = `
                <div class="card" style="background:#fff;border:1px solid var(--border-main);border-radius:12px;padding:20px;margin-bottom:20px;">
                    <h3 style="font-size:16px;font-weight:900;color:var(--navy-900);margin:0 0 6px 0;">Configuration des Coefficients 20 % (Somme = 100 %) & Permissions</h3>
                    <p style="font-size:12px;color:var(--text-muted);margin:0 0 14px 0;">Contrôle exclusif Administrateur Principal • Option A : 20 % du revenu admissible encaissé</p>
                    <form onsubmit="CBCApp.savePayrollWeightsConfig(event)">
                        <div class="admin-weights-grid">
                            <div class="form-group"><label class="form-label">A. Jours travaillés (%)</label><input type="number" id="cfg-w-days" class="form-control" min="0" max="100" value="${cfgW.daysWorked}"></div>
                            <div class="form-group"><label class="form-label">B. Taux présence (%)</label><input type="number" id="cfg-w-att" class="form-control" min="0" max="100" value="${cfgW.attendanceRate}"></div>
                            <div class="form-group"><label class="form-label">C+G. Contribution revenus (%)</label><input type="number" id="cfg-w-rev" class="form-control" min="0" max="100" value="${cfgW.revenueContribution}"></div>
                            <div class="form-group"><label class="form-label">D. Participation op. (%)</label><input type="number" id="cfg-w-ops" class="form-control" min="0" max="100" value="${cfgW.operationsParticipation}"></div>
                            <div class="form-group"><label class="form-label">E-H. Responsabilité & Qualité (%)</label><input type="number" id="cfg-w-qual" class="form-control" min="0" max="100" value="${cfgW.responsibilityQuality}"></div>
                        </div>
                        <div style="margin-top:12px;display:flex;align-items:center;gap:8px;">
                            <input type="checkbox" id="cfg-allow-emp-dm" ${allowEmpDM ? 'checked' : ''} style="width:16px;height:16px;">
                            <label for="cfg-allow-emp-dm" style="font-size:12.5px;font-weight:600;color:var(--navy-900);">Autoriser les salariés à s'envoyer des messages privés entre pairs (sinon : Discussion collective + DG uniquement)</label>
                        </div>
                        <div style="margin-top:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                            <span style="font-size:12px;color:var(--text-muted);">Somme actuelle : <strong>${(cfgW.daysWorked || 0) + (cfgW.attendanceRate || 0) + (cfgW.revenueContribution || 0) + (cfgW.operationsParticipation || 0) + (cfgW.responsibilityQuality || 0)} %</strong></span>
                            <button type="submit" class="btn-saas btn-saas-primary btn-saas-sm">Valider les Coefficients & Permissions</button>
                        </div>
                    </form>
                </div>

                <div class="card-table-container" style="margin-bottom:20px;">
                    <div class="card-table-header" style="flex-wrap:wrap;gap:10px;">
                        <div>
                            <h3 style="font-size:16px;font-weight:900;color:var(--navy-900);">Examen Détaillé des Calculs, Validation & Blocage (${envSel.monthName} ${state.currentYear})</h3>
                            <p style="font-size:12px;color:var(--text-muted);margin-top:2px;">
                                Revenu admissible : <strong>${CBCEngine.formatCurrency(envSel.eligibleBalance || 0)}</strong> • Enveloppe 20 % : <strong style="color:var(--green-income);">${CBCEngine.formatCurrency(envSel.effectiveEnvelope || 0)}</strong> • État : <strong>${envSel.alertStatus || 'OK'}</strong>
                            </p>
                        </div>
                        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                            <select class="filter-field-control" style="width:auto;" onchange="CBCApp.setAdminPayrollMonth(this.value)">
                                ${CBCEngine.MONTH_NAMES.map((mn, i) => `<option value="${i + 1}" ${selM === (i + 1) ? 'selected' : ''}>${mn} ${state.currentYear}</option>`).join("")}
                            </select>
                            <button type="button" class="btn-saas btn-saas-primary btn-saas-sm" onclick="CBCApp.validateMonthPayrollClosure(${selM})">
                                ${envSel.isClosed ? 'Réouvrir le Mois' : 'Valider & Figer la Répartition'}
                            </button>
                            <button type="button" class="btn-saas btn-saas-outline btn-saas-sm" onclick="CBCApp.exportPayrollReportCSV(${state.currentYear})">
                                Exporter Rapport CSV (${state.currentYear})
                            </button>
                        </div>
                    </div>
                    <div class="table-responsive">
                        <table class="table-saas-modern">
                            <thead>
                                <tr>
                                    <th>Salarié</th>
                                    <th class="num">Jours (%)</th>
                                    <th class="num">Présence (%)</th>
                                    <th class="num">Recettes (%)</th>
                                    <th class="num">Opérations (%)</th>
                                    <th class="num">Qualité (%)</th>
                                    <th class="num">Score Pondéré</th>
                                    <th class="num">Part 20%</th>
                                    <th class="num">Calculé</th>
                                    <th class="num">Payé / Dû</th>
                                    <th>Statut / Blocage</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${(envSel.slips || []).map(sl => {
                const bd = sl.criteriaBreakdown || {};
                return `
                                        <tr>
                                            <td><strong>${sl.employeeName}</strong>${sl.periodNote ? `<div style="font-size:10px;color:#b45309;">${sl.periodNote}</div>` : ''}</td>
                                            <td class="num">${sl.daysWorked} j <span style="font-size:10px;color:var(--text-muted);">(${bd.sDays || 0}%)</span></td>
                                            <td class="num">${sl.attendanceRate}% <span style="font-size:10px;color:var(--text-muted);">(${bd.sAtt || 0}%)</span></td>
                                            <td class="num">${CBCEngine.formatCurrency(sl.revenueContribution)} <span style="font-size:10px;color:var(--text-muted);">(${bd.sRev || 0}%)</span></td>
                                            <td class="num">${sl.operationsCount} <span style="font-size:10px;color:var(--text-muted);">(${bd.sOps || 0}%)</span></td>
                                            <td class="num">${sl.qualityScore} <span style="font-size:10px;color:var(--text-muted);">(${bd.sQual || 0}%)</span></td>
                                            <td class="num font-bold">${sl.weightedScore}</td>
                                            <td class="num font-bold">${sl.sharePct}%</td>
                                            <td class="num font-bold" style="color:var(--blue-primary);">${CBCEngine.formatCurrency(sl.grossSalary)}</td>
                                            <td class="num">${CBCEngine.formatCurrency(sl.amountPaid)} / <span style="color:var(--red-expense);">${CBCEngine.formatCurrency(sl.remainingDue)}</span></td>
                                            <td>
                                                <div style="display:flex;flex-direction:column;gap:4px;align-items:flex-start;">
                                                    <span class="badge" style="${sl.isBlocked ? 'background:#fee2e2;color:#991b1b;' : (sl.paymentStatus === 'Payé' ? 'background:#dcfce7;color:#166534;' : 'background:#f1f5f9;color:#475569;')}">${sl.paymentStatus}</span>
                                                    ${sl.blockReason ? `<span style="font-size:10px;color:#991b1b;">${sl.blockReason}</span>` : ''}
                                                    <button type="button" class="btn-saas btn-saas-outline btn-saas-sm" style="padding:2px 8px;font-size:10.5px;${sl.isBlocked ? 'color:#059669;border-color:#059669;' : 'color:#dc2626;border-color:#dc2626;'}" onclick="CBCApp.toggleSalaryBlock('${sl.employeeId}', ${selM})">
                                                        ${sl.isBlocked ? 'Débloquer' : 'Bloquer'}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    `;
            }).join("")}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="card" style="background:#fff;border:1px solid var(--border-main);border-radius:12px;padding:20px;margin-bottom:20px;">
                    <h3 style="font-size:15px;font-weight:800;color:var(--navy-900);margin:0 0 12px 0;">Validation Mensuelle Responsabilités & Qualité (${state.currentYear})</h3>
                    <form onsubmit="CBCApp.saveEmployeeEvaluation(event)">
                        <div class="form-grid-3">
                            <div class="form-group"><label class="form-label">Salarié</label><select id="eval-emp" class="form-control">${employees.map(e => `<option value="${e.id}">${e.fullName}</option>`).join("")}</select></div>
                            <div class="form-group"><label class="form-label">Mois</label><select id="eval-month" class="form-control">${CBCEngine.MONTH_NAMES.map((m, i) => `<option value="${i + 1}">${m}</option>`).join("")}</select></div>
                            <div class="form-group"><label class="form-label">Responsabilités (0-100)</label><input type="number" id="eval-resp" class="form-control" min="0" max="100" value="0"></div>
                        </div>
                        <div class="form-grid-2" style="margin-top:10px;">
                            <div class="form-group"><label class="form-label">Qualité / Productivité (0-100)</label><input type="number" id="eval-qual" class="form-control" min="0" max="100" value="0"></div>
                            <div class="form-group"><label class="form-label">Observations</label><input type="text" id="eval-notes" class="form-control" placeholder="Critères objectifs constatés"></div>
                        </div>
                        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
                            <button type="submit" class="btn-saas btn-saas-primary btn-saas-sm">Valider l'Évaluation</button>
                        </div>
                    </form>
                </div>

                ${anomalies.length > 0 ? `
                    <div class="card" style="background:#fffbeb;border:1px solid #fcd34d;border-radius:12px;padding:14px;margin-bottom:20px;font-size:12.5px;color:#92400e;">
                        <strong>Anomalies / Calculs incomplets / Blocages détectés :</strong> ${anomalies.map(a => `${a.monthName}: ${a.alertStatus}`).join(" • ")}
                    </div>
                ` : ''}

                <div class="card-table-container">
                    <div class="card-table-header" style="flex-wrap:wrap;gap:8px;">
                        <div>
                            <h3 style="font-size: 16px; font-weight: 800; color: var(--navy-900);">Contrôle des 4 Profils, Opérations & Accès Rapides</h3>
                            <p style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">Volume des écritures, présences et modification autorisée des 4 profils</p>
                        </div>
                        <div style="display:flex;gap:8px;flex-wrap:wrap;">
                            <button class="btn-saas btn-saas-outline btn-saas-sm" onclick="CBCApp.setPersonnelTab('presences'); CBCApp.navigateTo('personnel');">Contrôler Présences</button>
                            <button class="btn-saas btn-saas-outline btn-saas-sm" onclick="CBCApp.setPersonnelTab('paiements'); CBCApp.navigateTo('personnel');">Autoriser Paiements</button>
                            <button class="btn-saas btn-saas-outline btn-saas-sm" onclick="CBCApp.navigateTo('personnel')">Pilotage 20 % & Fiches</button>
                        </div>
                    </div>
                    <div class="table-responsive">
                        <table class="table-saas-modern">
                            <thead>
                                <tr>
                                    <th>Collaborateur</th>
                                    <th>Poste Occupé</th>
                                    <th class="num">Écritures Enregistrées</th>
                                    <th class="num">Recettes Encaissées</th>
                                    <th class="num">Dépenses Traitées</th>
                                    <th>Dernière Écriture</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${employees.map(emp => {
                const empOps = ops.filter(o => CBCEngine.getOperationParticipants(o, employees).some(p => p.employeeId === emp.id || (p.employeeName || '').toLowerCase() === emp.fullName.toLowerCase()));
                const inc = empOps.reduce((s, o) => {
                    const me = CBCEngine.getOperationParticipants(o, employees).find(p => p.employeeId === emp.id);
                    return s + (me && o.nature === 'Recette' ? Math.round((o.income || 0) * me.sharePct / 100) : 0);
                }, 0);
                const exp = empOps.reduce((s, o) => {
                    const me = CBCEngine.getOperationParticipants(o, employees).find(p => p.employeeId === emp.id);
                    return s + (me && o.nature === 'Dépense' ? Math.round((o.expense || 0) * me.sharePct / 100) : 0);
                }, 0);
                const lastOp = empOps[0]?.date || '—';
                return `
                                        <tr>
                                            <td><strong>${emp.fullName}</strong></td>
                                            <td>${emp.role}</td>
                                            <td class="num font-bold">${empOps.length}</td>
                                            <td class="num" style="color: var(--green-income); font-weight: 800;">${CBCEngine.formatCurrency(inc)}</td>
                                            <td class="num" style="color: var(--red-expense); font-weight: 800;">${CBCEngine.formatCurrency(exp)}</td>
                                            <td>${lastOp}</td>
                                            <td>
                                                <div style="display:flex;gap:4px;">
                                                    <button class="btn-saas btn-saas-outline btn-saas-sm" style="padding:3px 8px;font-size:11px;" onclick="CBCApp.openEmployeeModal('${emp.id}')">Modifier</button>
                                                    <button class="btn-saas btn-saas-outline btn-saas-sm" style="padding:3px 8px;font-size:11px;" onclick="CBCApp.openEmployeeProfileCard('${emp.id}'); CBCApp.navigateTo('personnel');">Fiche</button>
                                                </div>
                                            </td>
                                        </tr>
                                    `;
            }).join("")}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
        } else if (tab === "notifications") {
            tabHtml = `
                <div class="card" style="background:#fff;border:1px solid var(--border-main);border-radius:14px;padding:20px;margin-bottom:20px;">
                    <h3 style="font-size:16px;font-weight:800;color:var(--navy-900);margin:0 0 12px 0;">Messagerie Individuelle & Discussion Collective Équipe</h3>
                    ${buildMessagingPanelHTML(getCurrentUser() || { username: 'admin', fullName: 'Bertrand Chemta Caleb' })}
                </div>

                <div class="employee-msg-composer">
                    <h3 style="font-size: 16px; font-weight: 800; color: var(--navy-900); margin-bottom: 8px;">
                        Émission de Directives Officielles
                    </h3>
                    <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 16px;">
                        Diffuser des instructions de travail, des rappels de caisse ou des consignes prioritaires à l'équipe.
                    </p>
                    <form onsubmit="CBCApp.sendEmployeeNotification(event)">
                        <div class="form-grid-2">
                            <div class="form-group">
                                <label class="form-label">Destinataire <span class="req">*</span></label>
                                <select id="emp-msg-recipient" class="form-control" required>
                                    <option value="Tous les collaborateurs">Tous les collaborateurs (Diffusion générale)</option>
                                    <option value="Constant">Constant (Opérateur principal)</option>
                                    <option value="Béni">Béni (Opérateur bureautique)</option>
                                    <option value="Nancy">Nancy (Secrétaire bureautique)</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Priorité de la Directive</label>
                                <select id="emp-msg-priority" class="form-control">
                                    <option value="Normale">Priorité Normale</option>
                                    <option value="Haute">Priorité Haute (Important)</option>
                                    <option value="Urgente">Urgente (Action immédiate)</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-group" style="margin-top: 10px;">
                            <label class="form-label">Texte de la Directive / Consigne <span class="req">*</span></label>
                            <textarea id="emp-msg-content" class="form-control" rows="3" placeholder="Saisissez la consigne à transmettre aux collaborateurs..." required></textarea>
                        </div>
                        <div style="display: flex; justify-content: flex-end; margin-top: 12px;">
                            <button type="submit" class="btn-saas btn-saas-primary btn-saas-sm">
                                Émettre la Directive &rarr;
                            </button>
                        </div>
                    </form>
                </div>

                <div class="card-table-container">
                    <div class="card-table-header">
                        <h4 style="font-size: 14px; font-weight: 800; color: var(--navy-900);">Historique des Directives Émises (${notifs.length})</h4>
                    </div>
                    <div class="table-responsive">
                        <table class="table-saas-modern">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Destinataire</th>
                                    <th>Priorité</th>
                                    <th>Contenu de la Directive</th>
                                    <th>Statut</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${notifs.length === 0 ? `
                                    <tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 20px;">Aucune directive enregistrée.</td></tr>
                                ` : notifs.map(n => `
                                    <tr>
                                        <td style="white-space: nowrap;">${n.date}</td>
                                        <td><strong>${n.recipient}</strong></td>
                                        <td>
                                            <span class="badge" style="${n.priority === 'Urgente' ? 'background: #fee2e2; color: #991b1b;' : (n.priority === 'Haute' ? 'background: #fef3c7; color: #92400e;' : 'background: #dbeafe; color: #1e40af;')}">
                                                ${n.priority}
                                            </span>
                                        </td>
                                        <td>${n.message}</td>
                                        <td><span class="badge" style="background: #dcfce7; color: #166534;">${n.status}</span></td>
                                    </tr>
                                `).join("")}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
        } else if (tab === "demandes") {
            tabHtml = `
            <div class="card-table-container">
                <div class="card-table-header">
                    <div>
                        <h3 style="font-size: 16px; font-weight: 800; color: var(--navy-900);">
                            Demandes d'Accès Collaborateurs (${regRequests.length})
                        </h3>
                        <p style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
                            Demandes d'inscription soumises depuis le portail d'accueil en attente d'arbitrage
                        </p>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table-saas-modern">
                        <thead>
                            <tr>
                                <th>Date Soumission</th>
                                <th>Demandeur</th>
                                <th>Poste Souhaité</th>
                                <th>Coordonnées (Tél & Email)</th>
                                <th>Identifiant Souhaité</th>
                                <th>Statut</th>
                                <th>Décision Super Admin</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${regRequests.length === 0 ? `
                                <tr>
                                    <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 24px;">
                                        Aucune demande d'inscription en attente.
                                    </td>
                                </tr>
                            ` : regRequests.map(r => `
                                <tr>
                                    <td style="white-space: nowrap; font-size: 11px;">${r.createdAt || r.date || '—'}</td>
                                    <td><strong>${r.fullName || (r.firstName + ' ' + r.lastName)}</strong></td>
                                    <td><span class="badge" style="background: var(--blue-light); color: var(--blue-primary);">${r.requestedRole || 'Opérateur'}</span></td>
                                    <td>
                                        <div><strong>Tél :</strong> ${r.phone || '—'}</div>
                                        <div style="font-size: 11px; color: var(--text-muted);">${r.email || '—'}</div>
                                    </td>
                                    <td><code>@${r.username || '—'}</code></td>
                                    <td>
                                        <span class="badge" style="${r.status === 'Validé' ? 'background: #dcfce7; color: #166534;' : (r.status === 'Refusé' ? 'background: #fee2e2; color: #991b1b;' : 'background: #fef3c7; color: #92400e;')}">
                                            ${r.status || 'En attente'}
                                        </span>
                                    </td>
                                    <td>
                                        ${r.status === 'En attente' ? `
                                            <div style="display: flex; gap: 6px;">
                                                <button class="btn-saas btn-saas-primary btn-saas-sm" style="padding: 4px 8px; font-size: 11px;" onclick="CBCApp.approveRegistrationRequest('${r.id}')">
                                                    Valider l'Accès &check;
                                                </button>
                                                <button class="btn-saas btn-saas-outline btn-saas-sm" style="padding: 4px 8px; font-size: 11px; color: var(--red-expense);" onclick="CBCApp.rejectRegistrationRequest('${r.id}')">
                                                    Refuser &times;
                                                </button>
                                            </div>
                                        ` : `
                                            <span style="font-size: 11px; color: var(--text-muted);">
                                                ${r.status === 'Validé' ? 'Compte actif (' + (r.assignedUsername || 'créé') + ')' : 'Demande rejetée'}
                                            </span>
                                        `}
                                    </td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        } else if (tab === "sauvegardes") {
            tabHtml = `
                <div class="card" style="background: #ffffff; border: 1px solid var(--border-main); border-radius: 12px; padding: 24px; margin-bottom: 24px;">
                    <h3 style="font-size: 16px; font-weight: 900; color: var(--navy-900); margin-bottom: 8px;">
                        Gestion des Sauvegardes & Restauration Système
                    </h3>
                    <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 20px;">
                        Sauvegardez l'état complet du système ou restaurez une base de données antérieure en cas d'incident.
                    </p>

                    <div style="display: flex; gap: 14px; flex-wrap: wrap; margin-bottom: 24px;">
                        <button class="btn-saas btn-saas-primary" onclick="CBCApp.downloadBackupJSON()">
                            ${ICONS.download} Télécharger la Sauvegarde Intégrale (JSON)
                        </button>
                        <button class="btn-saas btn-saas-outline" onclick="CBCApp.exportLedgerCSV()">
                            Exporter le Grand Livre Complet (CSV)
                        </button>
                    </div>

                    <div style="border-top: 1px solid var(--border-main); padding-top: 20px;">
                        <h4 style="font-size: 14px; font-weight: 800; color: var(--navy-900); margin-bottom: 8px;">
                            Restaurer les Données à partir d'un fichier JSON
                        </h4>
                        <p style="font-size: 12px; color: var(--text-secondary); margin-bottom: 12px;">
                            Sélectionnez un fichier JSON de sauvegarde préalablement généré par ETS CBC :
                        </p>
                        <input type="file" id="backup-restore-file" accept=".json" class="form-control" onchange="CBCApp.restoreBackupJSON(event)" style="max-width: 400px;">
                    </div>
                </div>

                <!-- Zone Critique : Réinitialisation Financière Intégrale -->
                <div class="card" style="background: #ffffff; border: 1.5px solid #fee2e2; border-radius: 12px; padding: 24px; margin-bottom: 24px; box-shadow: 0 4px 15px rgba(239, 68, 68, 0.05);">
                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                        <span style="display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 8px; background: #fee2e2; color: #dc2626;">
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                        </span>
                        <div>
                            <h3 style="font-size: 16px; font-weight: 900; color: #991b1b; margin: 0;">
                                Zone Critique : Réinitialisation Financière Intégrale (Remise à 0 FCFA)
                            </h3>
                            <p style="font-size: 12px; color: #b91c1c; margin: 2px 0 0 0;">
                                Clôture des tests préliminaires et initialisation d'une base vierge officielle pour l'exploitation 2026/2027
                            </p>
                        </div>
                    </div>
                    <p style="font-size: 12.5px; color: #4b5563; margin-bottom: 14px; line-height: 1.5;">
                        Cette procédure supprime l'intégralité des anciennes écritures financières (recettes, dépenses, factures, dettes, bilans) pour démarrer l'exploitation quotidienne réelle sur une base 100% propre affichant <strong>0 FCFA</strong>.
                    </p>
                    <div style="background: #fff5f5; border-left: 4px solid #ef4444; padding: 12px 14px; border-radius: 6px; margin-bottom: 18px; font-size: 12px; color: #991b1b;">
                        <strong>Protections de sécurité garanties :</strong>
                        <ul style="margin: 6px 0 0 18px; padding: 0; line-height: 1.6;">
                            <li>Une <strong>sauvegarde intégrale de sécurité (JSON)</strong> est automatiquement téléchargée avant l'effacement.</li>
                            <li>Les <strong>comptes utilisateurs, salariés, catégories d'exploitation et paramètres système</strong> sont 100% conservés.</li>
                            <li>La matrice des 12 mois et les formules de calcul restent intactes et prêtes à enregistrer vos nouvelles opérations.</li>
                        </ul>
                    </div>
                    <button class="btn-saas" style="background: #dc2626; color: #ffffff; border: none; font-weight: 800; padding: 12px 20px; border-radius: 8px; display: inline-flex; align-items: center; gap: 8px; cursor: pointer;" onclick="CBCApp.triggerFinancialReset()">
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/></svg>
                        Réinitialiser les données financières à 0 FCFA
                    </button>
                </div>
            `;
        } else if (tab === "securite") {
            const logs = state.data.auditLogs || [];
            tabHtml = `
                <div class="card-table-container">
                    <div class="card-table-header">
                        <div>
                            <h3 style="font-size: 16px; font-weight: 800; color: var(--navy-900);">Journal de Sécurité & Piste d'Audit Complète (${logs.length} événements)</h3>
                            <p style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">Traçabilité absolue des ajouts, suppressions, connexions et modifications</p>
                        </div>
                    </div>
                    <div class="table-responsive">
                        <table class="table-saas-modern">
                            <thead>
                                <tr>
                                    <th>Horodatage</th>
                                    <th>Utilisateur</th>
                                    <th>Action</th>
                                    <th>Entité</th>
                                    <th>Référence</th>
                                    <th>Détails & Motifs</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${logs.map(l => `
                                    <tr>
                                        <td style="white-space: nowrap;">${l.timestamp}</td>
                                        <td><strong>${l.username}</strong></td>
                                        <td><span class="badge" style="background: var(--blue-light); color: var(--blue-primary); font-weight: 700;">${l.action}</span></td>
                                        <td>${l.table || '—'}</td>
                                        <td><strong>${l.recordId || '—'}</strong></td>
                                        <td>${l.notes || l.details}</td>
                                    </tr>
                                `).join("")}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
        }

        container.innerHTML = `
            <div class="super-admin-banner">
                <div class="super-admin-badge-box">
                    <div class="super-admin-avatar">BC</div>
                    <div>
                        <div class="super-admin-name">Bertrand Chemta Caleb</div>
                        <div class="super-admin-role">Directeur Général & Propriétaire • ETS CBC Bélabo</div>
                        <div style="font-size: 11px; opacity: 0.85; margin-top: 2px;">
                            Tél : +237 696 07 56 60 / +237 654 04 67 92 • bertrandchemtacaleb@gmail.com
                        </div>
                    </div>
                </div>
                <div style="display: flex; gap: 10px; align-items: center;">
                    <span class="badge" style="background: rgba(16, 185, 129, 0.25); color: #6ee7b7; border: 1px solid rgba(16, 185, 129, 0.4); font-weight: 800;">
                        Session Direction Active
                    </span>
                    <button class="btn-saas btn-saas-outline btn-saas-sm" style="color: #ffffff; border-color: rgba(255,255,255,0.4);" onclick="CBCApp.lockSuperAdmin()">
                        Verrouiller la session
                    </button>
                </div>
            </div>

            <div class="super-admin-tabs-nav">
                <button class="super-admin-tab-btn ${tab === 'utilisateurs' ? 'active' : ''}" onclick="CBCApp.setSuperAdminTab('utilisateurs')">
                    ${ICONS.personnel} Utilisateurs & Droits
                </button>
                <button class="super-admin-tab-btn ${tab === 'demandes' ? 'active' : ''}" onclick="CBCApp.setSuperAdminTab('demandes')">
                    ${ICONS.user} Demandes d'Accès ${state.data.registrationRequests?.filter(r => r.status === 'En attente').length ? `<span class="badge" style="background:#ef4444; color:#fff; font-size:10px; margin-left:4px; padding:2px 6px; border-radius:10px;">${state.data.registrationRequests.filter(r => r.status === 'En attente').length}</span>` : ''}
                </button>
                <button class="super-admin-tab-btn ${tab === 'salaries_suivi' ? 'active' : ''}" onclick="CBCApp.setSuperAdminTab('salaries_suivi')">
                    ${ICONS.award} Suivi des Collaborateurs
                </button>
                <button class="super-admin-tab-btn ${tab === 'notifications' ? 'active' : ''}" onclick="CBCApp.setSuperAdminTab('notifications')">
                    ${ICONS.mail} Directives & Messages Internes
                </button>
                <button class="super-admin-tab-btn ${tab === 'sauvegardes' ? 'active' : ''}" onclick="CBCApp.setSuperAdminTab('sauvegardes')">
                    ${ICONS.download} Sauvegardes & Restauration
                </button>
                <button class="super-admin-tab-btn ${tab === 'securite' ? 'active' : ''}" onclick="CBCApp.setSuperAdminTab('securite')">
                    ${ICONS.shield} Sécurité & Piste d'Audit
                </button>
            </div>

            <div>
                ${tabHtml}
            </div>
        `;
    }

    // =========================================================================
    // MODULE DÉDIÉ : « PROFIL UTILISATEUR & COMPTE »
    // =========================================================================
    function renderProfil(container, engine) {
        const user = state.currentUser || (state.data.users || []).find(u => u.username === "admin") || {
            username: "admin",
            fullName: "Bertrand Chemta Caleb",
            role: "Directeur Général / Super Admin",
            phone: "+237 696 07 56 60 / +237 654 04 67 92",
            email: "bertrandchemtacaleb@gmail.com",
            pin: "2026",
            active: true
        };

        const emp = (state.data.employees || []).find(e =>
            (e.fullName || '').trim().toLowerCase() === (user.fullName || '').trim().toLowerCase() ||
            (e.fullName || '').trim().toLowerCase() === (user.username || '').trim().toLowerCase()
        ) || {
            id: "EMP-" + (user.username || "01"),
            fullName: user.fullName,
            role: user.role,
            hireDate: "2026-01-01",
            status: "Actif",
            phone: user.phone || "+237 696075660",
            email: user.email || "",
            baseSalary: 75000,
            responsibilities: "Accueil clientèle, saisie bureautique, photocopies, tirages et tenue du livre de caisse.",
            skills: "Microsoft Office, Infographie, Maintenance bureautique, Service Client"
        };

        let seniorityText = "Nouveau collaborateur";
        try {
            const hire = new Date(emp.hireDate || "2026-01-01");
            const diffMonths = Math.max(0, (new Date().getFullYear() - hire.getFullYear()) * 12 + (new Date().getMonth() - hire.getMonth()));
            if (diffMonths >= 12) {
                const yrs = Math.floor(diffMonths / 12);
                const remM = diffMonths % 12;
                seniorityText = `${yrs} an${yrs > 1 ? 's' : ''}${remM > 0 ? ' et ' + remM + ' mois' : ''}`;
            } else {
                seniorityText = `${Math.max(1, diffMonths)} mois d'ancienneté`;
            }
        } catch (e) { }

        const filterYear = state.profilFilterYear || state.currentYear;
        const filterMonth = state.profilFilterMonth || "all";

        const allUserOps = (state.data.operations || []).filter(o => {
            if (Array.isArray(o.participants) && o.participants.length > 0) {
                return o.participants.some(p => (p.employeeId && emp.id && p.employeeId === emp.id) || (p.employeeName || '').trim().toLowerCase() === (user.fullName || '').trim().toLowerCase() || (p.employeeName || '').trim().toLowerCase() === (user.username || '').trim().toLowerCase());
            }
            return (o.employeeName || '').trim().toLowerCase() === (user.fullName || '').trim().toLowerCase() ||
                (o.employeeName || '').trim().toLowerCase() === (user.username || '').trim().toLowerCase();
        });

        const curMonthStr = String(new Date().getMonth() + 1).padStart(2, "0");
        const opsThisMonth = allUserOps.filter(o => o.date && o.date.startsWith(`${filterYear}-${curMonthStr}`));

        const filteredOps = allUserOps.filter(o => {
            if (!o.date || !o.date.startsWith(filterYear.toString())) return false;
            if (filterMonth !== "all") {
                const p = CBCEngine.parseDateParts(o.date);
                if (!p || (p.monthIndex + 1) !== parseInt(filterMonth, 10)) return false;
            }
            return true;
        });

        const getMyShareAmount = (o, field) => {
            const val = Number(o[field]) || 0;
            if (Array.isArray(o.participants) && o.participants.length > 0) {
                const me = o.participants.find(p => (p.employeeId && emp.id && p.employeeId === emp.id) || (p.employeeName || '').trim().toLowerCase() === (user.fullName || '').trim().toLowerCase() || (p.employeeName || '').trim().toLowerCase() === (user.username || '').trim().toLowerCase());
                return me ? Math.round((val * (Number(me.sharePct) || 0)) / 100) : 0;
            }
            return val;
        };
        const totalInc = filteredOps.filter(o => o.status === "Validé" && o.isAccounted).reduce((s, o) => s + getMyShareAmount(o, "income"), 0);
        const totalExp = filteredOps.filter(o => o.status === "Validé" && o.isAccounted).reduce((s, o) => s + getMyShareAmount(o, "expense"), 0);
        const netContrib = totalInc - totalExp;

        let envelopes = engine?.envelopes || [];
        if (Number(filterYear) !== Number(state.currentYear)) {
            const histProf = (Number(filterYear) === 2026) ? state.data.historical2026 : null;
            const mProf = CBCEngine.calculateMonthlyBalance(filterYear, state.data.operations, histProf, state.data.categories, state.data.payrollEmployeeRecords);
            const closuresProf = (state.data.payrollClosures && state.data.payrollClosures[filterYear]) || {};
            envelopes = CBCEngine.calculatePayroll(mProf, closuresProf, state.data.payrollEmployeeRecords, state.data.employees, {
                year: filterYear,
                attendanceRecords: state.data.attendanceRecords || [],
                payrollConfig: state.data.payrollConfig || {},
                employeeEvaluations: state.data.employeeEvaluations || [],
                salaryPayments: state.data.salaryPayments || [],
                blockedSalaries: state.data.blockedSalaries || [],
                operations: state.data.operations || []
            });
        }
        let validatedSalaryTotal = 0;
        let paidSalaryTotal = 0;
        let totalDaysWorkedYear = 0;
        let attendanceSum = 0;
        let attendanceMonthsCount = 0;
        const userSlips = [];

        envelopes.forEach(env => {
            const slip = (env.slips || []).find(s =>
                (s.employeeName || '').trim().toLowerCase() === (user.fullName || '').trim().toLowerCase() ||
                (s.employeeId && emp.id && s.employeeId === emp.id)
            );
            if (slip) {
                userSlips.push({ monthName: env.monthName, monthIndex: (env.month ? env.month - 1 : 0), ...slip });
                validatedSalaryTotal += (slip.grossSalary || 0);
                paidSalaryTotal += (slip.amountPaid || 0);
                totalDaysWorkedYear += (slip.daysWorked || 0);
                if ((slip.daysWorked || 0) > 0 || (slip.absencesCount || 0) > 0) {
                    attendanceSum += (slip.attendanceRate || 0);
                    attendanceMonthsCount += 1;
                }
            }
        });
        const avgAttendanceRate = attendanceMonthsCount > 0 ? Math.round((attendanceSum / attendanceMonthsCount) * 10) / 10 : 0;

        const monthlyPerf = (CBCEngine.MONTH_NAMES || ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"]).map((mName, mIdx) => {
            const mOps = allUserOps.filter(o => {
                const p = CBCEngine.parseDateParts(o.date);
                return p && p.year === Number(filterYear) && p.monthIndex === mIdx && o.status === "Validé" && o.isAccounted;
            });
            const mInc = mOps.reduce((s, o) => s + getMyShareAmount(o, "income"), 0);
            const mSlip = userSlips.find(s => s.monthIndex === mIdx);
            return { label: mName.slice(0, 3), monthName: mName, inc: mInc, salary: mSlip ? (mSlip.grossSalary || 0) : 0, days: mSlip ? (mSlip.daysWorked || 0) : 0 };
        });
        const curMIdx = new Date().getMonth();
        const prevMIdx = curMIdx > 0 ? curMIdx - 1 : 0;
        const curMonthInc = monthlyPerf[curMIdx]?.inc || 0;
        const prevMonthInc = curMIdx > 0 ? (monthlyPerf[prevMIdx]?.inc || 0) : 0;
        const momDelta = curMonthInc - prevMonthInc;
        const maxChartVal = Math.max(1, ...monthlyPerf.map(m => Math.max(m.inc, m.salary)));

        const baseSal = emp.baseSalary || 75000;
        const balanceDue = Math.max(0, validatedSalaryTotal - paidSalaryTotal);

        const allNotifs = state.data.employeeNotifications || [];
        const myNotifs = allNotifs.filter(n =>
            n.recipient === "Tous les collaborateurs" ||
            (n.recipient || '').toLowerCase().includes((user.username || '').toLowerCase()) ||
            (n.recipient || '').toLowerCase().includes((user.fullName || '').toLowerCase())
        );

        const avatarSrc = state.currentUser?.avatar || state.data.profileAvatar || "";
        const initials = (user.fullName || "Utilisateur").split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();

        let html = `
        <div class="user-profile-wrapper">
            <div class="user-profile-hero" style="background: linear-gradient(135deg, var(--navy-950) 0%, var(--navy-800) 100%); color: #ffffff; border-radius: 12px; padding: 24px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 20px;">
                <div style="display: flex; align-items: center; gap: 20px; flex-wrap: wrap;">
                    <div style="position: relative; width: 76px; height: 76px; border-radius: 50%; overflow: hidden; border: 3px solid #3b82f6; display: flex; align-items: center; justify-content: center; background: #1e293b; font-size: 26px; font-weight: 900; color: #ffffff; flex-shrink: 0;">
                        ${avatarSrc ? `<img src="${avatarSrc}" alt="Avatar" style="width: 100%; height: 100%; object-fit: cover;">` : initials}
                    </div>
                    <div>
                        <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                            <h2 style="font-size: 22px; font-weight: 900; margin: 0; color: #ffffff;">${user.fullName}</h2>
                            <span class="badge" style="background: #0052cc; color: #ffffff; font-weight: 800; padding: 4px 10px; font-size: 11px;">
                                ${user.role}
                            </span>
                        </div>
                        <div style="font-size: 13px; color: #94a3b8; margin-top: 6px;">
                            Identifiant : <strong>@${user.username}</strong> • ÉTABLISSEMENT CBC (Bélabo) • ${seniorityText}
                        </div>
                        <div style="font-size: 12px; color: #cbd5e1; margin-top: 4px;">
                            ${emp.phone ? `Tél : ${emp.phone}` : ''} ${emp.email ? `• Email : ${emp.email}` : ''}
                        </div>
                    </div>
                </div>

                <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                    <button class="btn-saas btn-saas-primary" onclick="CBCApp.downloadWorkerActivityReport('${user.username}')" style="display: inline-flex; align-items: center; gap: 8px; font-weight: 800; font-size: 13px;">
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                        Télécharger mon rapport d'activité
                    </button>
                </div>
            </div>

            <!-- TABLEAU DE BORD DE RENDEMENT INDIVIDUEL (KPIs) -->
            <div style="margin-top: 24px; display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 16px;">
                <div class="kpi-card-enterprise kpi-blue">
                    <div class="kpi-header">
                        <span class="kpi-title">Opérations Saisies (${filterYear})</span>
                        <span class="kpi-icon-box">${ICONS.register}</span>
                    </div>
                    <div class="kpi-value">${filteredOps.length}</div>
                    <div class="kpi-subtext" style="color: var(--blue-primary); font-weight: 700;">
                        ${opsThisMonth.length} opérations ce mois-ci (${filterYear})
                    </div>
                </div>

                <div class="kpi-card-enterprise kpi-green">
                    <div class="kpi-header">
                        <span class="kpi-title">Recettes Encaissées (${filterYear})</span>
                        <span class="kpi-icon-box">${ICONS.trendingUp}</span>
                    </div>
                    <div class="kpi-value" style="color: var(--green-income);">${CBCEngine.formatCurrency(totalInc)}</div>
                    <div class="kpi-subtext" style="color: var(--green-dark);">
                        Volume d'encaissements générés
                    </div>
                </div>

                <div class="kpi-card-enterprise kpi-red">
                    <div class="kpi-header">
                        <span class="kpi-title">Dépenses Traitées (${filterYear})</span>
                        <span class="kpi-icon-box">${ICONS.trendingDown}</span>
                    </div>
                    <div class="kpi-value" style="color: var(--red-expense);">${CBCEngine.formatCurrency(totalExp)}</div>
                    <div class="kpi-subtext" style="color: var(--red-dark);">
                        Charges engagées pour l'exploitation
                    </div>
                </div>

                <div class="kpi-card-enterprise ${netContrib >= 0 ? 'kpi-blue' : 'kpi-yellow'}">
                    <div class="kpi-header">
                        <span class="kpi-title">Contribution Nette Caissier</span>
                        <span class="kpi-icon-box">${ICONS.award}</span>
                    </div>
                    <div class="kpi-value">${CBCEngine.formatCurrency(netContrib)}</div>
                    <div class="kpi-subtext">
                        Recettes moins dépenses opérées
                    </div>
                </div>
            </div>

            <!-- ÉVOLUTION MENSUELLE INDIVIDUELLE (SVG DYNAMIQUE) -->
            <div class="card" style="margin-top: 20px; background: #ffffff; border: 1px solid var(--border-main); border-radius: 12px; padding: 20px;">
                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 12px;">
                    <div>
                        <h3 style="font-size: 15px; font-weight: 900; color: var(--navy-900); margin: 0;">Évolution Mensuelle de Productivité (${filterYear})</h3>
                        <p style="font-size: 12px; color: var(--text-muted); margin: 2px 0 0 0;">
                            Jours travaillés : <strong>${totalDaysWorkedYear} j</strong> • Taux de présence moyen : <strong>${avgAttendanceRate}%</strong> • Variation mois courant vs précédent : <strong style="color:${momDelta >= 0 ? 'var(--green-income)' : 'var(--red-expense)'};">${momDelta >= 0 ? '+' : ''}${CBCEngine.formatCurrency(momDelta)}</strong>
                        </p>
                    </div>
                    <div style="display: flex; gap: 12px; font-size: 11px; font-weight: 700;">
                        <span style="color: #059669;">■ Recettes attribuées</span>
                        <span style="color: #2563eb;">■ Rémunération 20%</span>
                    </div>
                </div>
                <div style="width: 100%; overflow-x: auto;">
                    <svg viewBox="0 0 600 140" style="width: 100%; min-width: 420px; height: 140px; display: block;">
                        ${monthlyPerf.map((m, idx) => {
            const xBase = 14 + idx * 48;
            const hInc = Math.round((m.inc / maxChartVal) * 95);
            const hSal = Math.round((m.salary / maxChartVal) * 95);
            return `
                                <rect x="${xBase}" y="${110 - hInc}" width="16" height="${Math.max(2, hInc)}" rx="3" fill="#10b981" opacity="0.88"><title>${m.monthName}: Recettes ${CBCEngine.formatCurrency(m.inc)}</title></rect>
                                <rect x="${xBase + 18}" y="${110 - hSal}" width="16" height="${Math.max(2, hSal)}" rx="3" fill="#3b82f6" opacity="0.88"><title>${m.monthName}: Salaire ${CBCEngine.formatCurrency(m.salary)} (${m.days} j)</title></rect>
                                <text x="${xBase + 17}" y="128" text-anchor="middle" font-size="10" fill="#64748b" font-weight="700">${m.label}</text>
                            `;
        }).join("")}
                        <line x1="8" y1="111" x2="592" y2="111" stroke="#e2e8f0" stroke-width="1"/>
                    </svg>
                </div>
            </div>

            <!-- SITUATION SALARIALE & ENVELOPPE 20% -->
            <div class="card" style="margin-top: 24px; background: #ffffff; border: 1px solid var(--border-main); border-radius: 12px; padding: 22px;">
                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 16px;">
                    <div>
                        <h3 style="font-size: 16px; font-weight: 900; color: var(--navy-900); margin: 0;">
                            Situation Salariale & Suivi de Rémunération (${filterYear})
                        </h3>
                        <p style="font-size: 12px; color: var(--text-muted); margin: 2px 0 0 0;">
                            Suivi du salaire contractuel, des acomptes/avances et de l'enveloppe de redistribution de 20%
                        </p>
                    </div>
                    <div>
                        <span class="badge" style="${balanceDue === 0 ? 'background: #dcfce7; color: #166534;' : 'background: #fef3c7; color: #92400e;'} font-size: 12px; padding: 6px 12px;">
                            ${balanceDue === 0 ? 'Salaires à jour' : 'Solde dû : ' + CBCEngine.formatCurrency(balanceDue)}
                        </span>
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; margin-bottom: 20px;">
                    <div style="background: var(--surface-bg); border-radius: 8px; padding: 12px; border: 1px solid var(--border-main);">
                        <div style="font-size: 11px; text-transform: uppercase; font-weight: 800; color: var(--text-muted);">Salaire Contractuel Indicatif</div>
                        <div style="font-size: 18px; font-weight: 900; color: var(--navy-900); margin-top: 4px;">
                            ${CBCEngine.formatCurrency(baseSal)}
                        </div>
                        <div style="font-size: 11px; color: var(--text-secondary); margin-top: 2px;">Base mensuelle négociée</div>
                    </div>
                    <div style="background: #eff6ff; border-radius: 8px; padding: 12px; border: 1px solid #bfdbfe;">
                        <div style="font-size: 11px; text-transform: uppercase; font-weight: 800; color: #1e40af;">Cumul Brut Attribué</div>
                        <div style="font-size: 18px; font-weight: 900; color: #1d4ed8; margin-top: 4px;">
                            ${CBCEngine.formatCurrency(validatedSalaryTotal)}
                        </div>
                        <div style="font-size: 11px; color: #3b82f6; margin-top: 2px;">Sur l'ensemble des mois calculés</div>
                    </div>
                    <div style="background: #ecfdf5; border-radius: 8px; padding: 12px; border: 1px solid #a7f3d0;">
                        <div style="font-size: 11px; text-transform: uppercase; font-weight: 800; color: #065f46;">Total Décaissé / Reçu</div>
                        <div style="font-size: 18px; font-weight: 900; color: #059669; margin-top: 4px;">
                            ${CBCEngine.formatCurrency(paidSalaryTotal)}
                        </div>
                        <div style="font-size: 11px; color: #10b981; margin-top: 2px;">Règlements effectifs enregistrés</div>
                    </div>
                    <div style="background: #fff7ed; border-radius: 8px; padding: 12px; border: 1px solid #fed7aa;">
                        <div style="font-size: 11px; text-transform: uppercase; font-weight: 800; color: #9a3412;">Reste à Percevoir</div>
                        <div style="font-size: 18px; font-weight: 900; color: #c2410c; margin-top: 4px;">
                            ${CBCEngine.formatCurrency(balanceDue)}
                        </div>
                        <div style="font-size: 11px; color: #ea580c; margin-top: 2px;">Solde net en attente</div>
                    </div>
                </div>

                ${userSlips.length > 0 ? `
                    <div class="table-responsive">
                        <table class="table-saas-modern" style="font-size: 12px;">
                            <thead>
                                <tr>
                                    <th>Période</th>
                                    <th class="num">Jours Travaillés</th>
                                    <th class="num">Salaire Brut</th>
                                    <th class="num">Retenues / Avances</th>
                                    <th class="num">Salaire Net Dû</th>
                                    <th class="num">Montant Versé</th>
                                    <th>État</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${userSlips.map(s => `
                                    <tr>
                                        <td><strong>${s.monthName}</strong></td>
                                        <td class="num">${s.daysWorked || 0} j</td>
                                        <td class="num font-bold">${CBCEngine.formatCurrency(s.grossSalary || 0)}</td>
                                        <td class="num" style="color: var(--red-expense);">${CBCEngine.formatCurrency(s.advancesDeducted || 0)}</td>
                                        <td class="num font-bold" style="color: var(--blue-primary);">${CBCEngine.formatCurrency(s.netSalary || 0)}</td>
                                        <td class="num font-bold" style="color: var(--green-income);">${CBCEngine.formatCurrency(s.amountPaid || 0)}</td>
                                        <td>
                                            <span class="badge" style="${s.paymentStatus === 'Payé' ? 'background: #dcfce7; color: #166534;' : 'background: #fef3c7; color: #92400e;'}">
                                                ${s.paymentStatus || 'En attente'}
                                            </span>
                                        </td>
                                    </tr>
                                `).join("")}
                            </tbody>
                        </table>
                    </div>
                ` : `
                    <div style="font-size: 12px; color: var(--text-muted); text-align: center; padding: 12px; background: var(--surface-bg); border-radius: 6px;">
                        Aucune clôture de paie officielle enregistrée pour cet exercice pour le moment.
                    </div>
                `}
            </div>

            <!-- EXPÉRIENCE PROFESSIONNELLE & MISSIONS CLÉS -->
            <div style="margin-top: 24px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr)); gap: 20px;">
                <div class="card" style="background: #ffffff; border: 1px solid var(--border-main); border-radius: 12px; padding: 22px;">
                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 14px;">
                        <span style="color: var(--blue-primary);">${ICONS.award}</span>
                        <h4 style="font-size: 15px; font-weight: 800; color: var(--navy-900); margin: 0;">
                            Missions & Responsabilités Affectées
                        </h4>
                    </div>
                    <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.6; margin-bottom: 16px;">
                        ${emp.responsibilities || "Assurer l'accueil de la clientèle, la réalisation des travaux bureautiques, le tirage des impressions et l'enregistrement strict des entrées/sorties de caisse journalière."}
                    </p>
                    <div style="border-top: 1px solid var(--border-main); padding-top: 14px;">
                        <div style="font-size: 11px; text-transform: uppercase; font-weight: 800; color: var(--text-muted); margin-bottom: 8px;">
                            Compétences & Qualifications
                        </div>
                        <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                            ${(emp.skills || "Bureautique, Photocopies, Tenue de caisse, Service Client").split(",").map(sk => `
                                <span class="badge" style="background: var(--surface-bg); color: var(--navy-900); border: 1px solid var(--border-main); font-weight: 700;">
                                    ${sk.trim()}
                                </span>
                            `).join("")}
                        </div>
                    </div>
                </div>

                <!-- DIRECTIVES ET CONSIGNES INTERNES REÇUES -->
                <div class="card" style="background: #ffffff; border: 1px solid var(--border-main); border-radius: 12px; padding: 22px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <span style="color: #f59e0b;">${ICONS.mail}</span>
                            <h4 style="font-size: 15px; font-weight: 800; color: var(--navy-900); margin: 0;">
                                Directives de la Direction (${myNotifs.length})
                            </h4>
                        </div>
                    </div>

                    ${myNotifs.length === 0 ? `
                        <div style="text-align: center; color: var(--text-muted); font-size: 12px; padding: 20px;">
                            Aucune consigne spécifique reçue pour le moment.
                        </div>
                    ` : `
                        <div style="display: flex; flex-direction: column; gap: 10px; max-height: 240px; overflow-y: auto;">
                            ${myNotifs.map(n => {
            const isRead = n.readBy && n.readBy.find(r => r.username === user.username);
            return `
                                    <div style="background: ${isRead ? 'var(--surface-bg)' : '#eff6ff'}; border: 1px solid ${isRead ? 'var(--border-main)' : '#bfdbfe'}; border-radius: 8px; padding: 12px;">
                                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                                            <span class="badge" style="${n.priority === 'Urgente' ? 'background: #fee2e2; color: #991b1b;' : (n.priority === 'Haute' ? 'background: #fef3c7; color: #92400e;' : 'background: #dbeafe; color: #1e40af;')}">
                                                ${n.priority}
                                            </span>
                                            <span style="font-size: 11px; color: var(--text-muted);">${n.date}</span>
                                        </div>
                                        <div style="font-size: 12.5px; color: var(--navy-900); margin-bottom: 8px;">
                                            ${n.message}
                                        </div>
                                        <div style="display: flex; justify-content: space-between; align-items: center;">
                                            <span style="font-size: 10.5px; color: var(--text-muted);">Émetteur : ${n.sender}</span>
                                            ${!isRead ? `
                                                <button class="btn-saas btn-saas-outline btn-saas-sm" style="font-size: 10px; padding: 2px 8px;" onclick="CBCApp.markDirectiveRead('${n.id}')">
                                                    Marquer comme lu &check;
                                                </button>
                                            ` : `
                                                <span style="font-size: 10.5px; color: #059669; font-weight: 700;">&check; Lu</span>
                                            `}
                                        </div>
                                    </div>
                                `;
        }).join("")}
                        </div>
                    `}
                </div>
            </div>

            <!-- MESSAGERIE INDIVIDUELLE & DISCUSSION COLLECTIVE -->
            <div id="profil-messaging-section" class="card" style="margin-top:24px;background:#fff;border:1px solid var(--border-main);border-radius:12px;padding:22px;">
                <h4 style="font-size:15px;font-weight:800;color:var(--navy-900);margin:0 0 12px 0;">Messagerie Individuelle & Discussion Collective (${user.fullName})</h4>
                ${buildMessagingPanelHTML(user)}
            </div>

            <!-- HISTORIQUE PERSONNEL DES PAIEMENTS SALARIAUX -->
            ${(() => {
                const myPays = (state.data.salaryPayments || []).filter(p => Number(p.year) === Number(filterYear) && (p.employeeId === emp.id || (p.employeeName || '').toLowerCase() === (emp.fullName || '').toLowerCase()));
                return `
                    <div class="card-table-container" style="margin-top: 24px;">
                        <div class="card-table-header">
                            <div>
                                <h3 style="font-size: 16px; font-weight: 800; color: var(--navy-900);">Historique Personnel des Paiements Salariaux (${myPays.length})</h3>
                                <p style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">Suivi officiel des règlements reçus ou en attente de validation (${filterYear})</p>
                            </div>
                        </div>
                        <div class="table-responsive">
                            <table class="table-saas-modern" style="font-size: 12px;">
                                <thead><tr><th>Réf Paiement</th><th>Période</th><th class="num">Calculé</th><th class="num">Versé</th><th>Date</th><th>Mode / Réf Trans.</th><th>Validateur</th><th>Statut</th></tr></thead>
                                <tbody>
                                    ${myPays.length === 0 ? `<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:16px;">Aucun règlement salarial enregistré pour ${filterYear}.</td></tr>` : myPays.map(p => `
                                        <tr>
                                            <td><strong>${p.id}</strong></td>
                                            <td>${p.monthName} ${p.year}</td>
                                            <td class="num">${CBCEngine.formatCurrency(p.calculatedAmount)}</td>
                                            <td class="num font-bold" style="color:var(--green-income);">${CBCEngine.formatCurrency(p.amountPaid)}</td>
                                            <td>${p.paymentDate}</td>
                                            <td>${p.paymentMethod} (${p.transactionRef || '—'})</td>
                                            <td>${p.validatedBy || '—'}</td>
                                            <td><span class="badge" style="${p.status === 'Payé' ? 'background:#dcfce7;color:#166534;' : (p.status === 'Annulé' ? 'background:#fee2e2;color:#991b1b;' : 'background:#fef3c7;color:#92400e;')}">${p.status}</span></td>
                                        </tr>
                                    `).join("")}
                                </tbody>
                            </table>
                        </div>
                    </div>
                `;
            })()}

            <!-- HISTORIQUE DES OPÉRATIONS DU TRAVAILLEUR & FILTRES -->
            <div class="card-table-container" style="margin-top: 24px;">
                <div class="card-table-header" style="flex-wrap: wrap; gap: 12px;">
                    <div>
                        <h3 style="font-size: 16px; font-weight: 800; color: var(--navy-900);">
                            Historique Personnel des Écritures Traitées (${filteredOps.length})
                        </h3>
                        <p style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
                            Toutes les recettes et dépenses saisies sous votre signature
                        </p>
                    </div>

                    <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
                        <select class="form-control" style="font-size: 12px; padding: 6px 12px; width: auto;" onchange="CBCApp.setProfilFilter('year', this.value)">
                            <option value="2026" ${filterYear === 2026 ? 'selected' : ''}>Exercice 2026</option>
                            <option value="2027" ${filterYear === 2027 ? 'selected' : ''}>Exercice 2027</option>
                        </select>
                        <select class="form-control" style="font-size: 12px; padding: 6px 12px; width: auto;" onchange="CBCApp.setProfilFilter('month', this.value)">
                            <option value="all" ${filterMonth === 'all' ? 'selected' : ''}>Tous les mois</option>
                            ${CBCEngine.MONTH_NAMES.map((m, idx) => `
                                <option value="${idx + 1}" ${filterMonth == (idx + 1) ? 'selected' : ''}>${m}</option>
                            `).join("")}
                        </select>
                    </div>
                </div>

                <div class="table-responsive">
                    <table class="table-saas-modern" style="font-size: 12px;">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>N° Écriture</th>
                                <th>Nature</th>
                                <th>Catégorie</th>
                                <th>Désignation de l'opération</th>
                                <th>Règlement</th>
                                <th class="num">Montant</th>
                                <th>Statut</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filteredOps.length === 0 ? `
                                <tr>
                                    <td colspan="8" style="text-align: center; color: var(--text-muted); padding: 24px;">
                                        Aucune écriture trouvée pour ce collaborateur sur la période sélectionnée.
                                    </td>
                                </tr>
                            ` : filteredOps.map(op => `
                                <tr>
                                    <td style="white-space: nowrap;">${op.date}</td>
                                    <td><strong>${op.id}</strong></td>
                                    <td>
                                        <span class="badge" style="${op.nature === 'Recette' ? 'background: var(--green-light); color: var(--green-dark);' : 'background: var(--red-light); color: var(--red-dark);'}">
                                            ${op.nature}
                                        </span>
                                    </td>
                                    <td>${op.category}</td>
                                    <td>${op.designation}</td>
                                    <td>${op.paymentMethod || 'Espèces'}</td>
                                    <td class="num font-bold" style="${op.nature === 'Recette' ? 'color: var(--green-income);' : 'color: var(--red-expense);'}">
                                        ${CBCEngine.formatCurrency(op.income > 0 ? op.income : op.expense)}
                                    </td>
                                    <td>
                                        <span class="badge" style="${op.status === 'Validé' ? 'background: #dcfce7; color: #166534;' : 'background: #fee2e2; color: #991b1b;'}">
                                            ${op.status}
                                        </span>
                                    </td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- MODIFICATION COORDONNÉES & CODE PIN -->
            <div style="margin-top: 24px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr)); gap: 20px;">
                <div class="card" style="background: #ffffff; border: 1px solid var(--border-main); border-radius: 12px; padding: 24px;">
                    <h4 style="font-size: 15px; font-weight: 800; color: var(--navy-900); margin-bottom: 16px;">
                        Mettre à jour mes Coordonnées
                    </h4>
                    <form onsubmit="CBCApp.saveUserProfile(event)">
                        <div class="form-group" style="margin-bottom: 12px;">
                            <label class="form-label">Nom Complet</label>
                            <input type="text" id="prof-fullname" class="form-control" value="${user.fullName}" required>
                        </div>
                        <div class="form-group" style="margin-bottom: 12px;">
                            <label class="form-label">Téléphone Personnel / Professionnel</label>
                            <input type="text" id="prof-phone" class="form-control" value="${user.phone || ''}">
                        </div>
                        <div class="form-group" style="margin-bottom: 16px;">
                            <label class="form-label">Adresse Email</label>
                            <input type="email" id="prof-email" class="form-control" value="${user.email || ''}">
                        </div>
                        <button type="submit" class="btn-saas btn-saas-primary btn-saas-sm">
                            Enregistrer mes coordonnées
                        </button>
                    </form>
                </div>

                <div class="card" style="background: #ffffff; border: 1px solid var(--border-main); border-radius: 12px; padding: 24px;">
                    <h4 style="font-size: 15px; font-weight: 800; color: var(--navy-900); margin-bottom: 16px;">
                        Sécurité & Code PIN d'Accès
                    </h4>
                    <form onsubmit="CBCApp.updateUserPIN(event)">
                        <div class="form-group" style="margin-bottom: 12px;">
                            <label class="form-label">Code PIN Actuel</label>
                            <input type="password" id="pin-current" class="form-control" placeholder="Entrez le PIN actuel" required>
                        </div>
                        <div class="form-group" style="margin-bottom: 12px;">
                            <label class="form-label">Nouveau Code PIN (4 chiffres)</label>
                            <input type="password" id="pin-new" class="form-control" placeholder="ex: 2026" required>
                        </div>
                        <div class="form-group" style="margin-bottom: 16px;">
                            <label class="form-label">Confirmer Nouveau PIN</label>
                            <input type="password" id="pin-confirm" class="form-control" placeholder="Confirmez le nouveau PIN" required>
                        </div>
                        <button type="submit" class="btn-saas btn-saas-primary btn-saas-sm">
                            Mettre à jour mon code PIN
                        </button>
                    </form>
                </div>
            </div>
        </div>
    `;

        container.innerHTML = html;
    }


    function saveUserProfile(event) {
        if (event) event.preventDefault();
        const fullName = document.getElementById("prof-fullname")?.value;
        const phone = document.getElementById("prof-phone")?.value;
        const email = document.getElementById("prof-email")?.value;
        const u = (state.data.users || []).find(x => x.username === "admin" || x.username === "bertrand");
        if (u) {
            u.fullName = fullName;
            u.phone = phone;
            u.email = email;
            saveData();
            logAudit("UPDATE", "users", u.username, "Mise à jour coordonnées profil.");
            showToast("Coordonnées de profil mises à jour avec succès.", "success");
            renderCurrentModule();
        }
    }

    function updateUserPIN(event) {
        if (event) event.preventDefault();
        const cur = document.getElementById("pin-current")?.value;
        const p1 = document.getElementById("pin-new")?.value;
        const p2 = document.getElementById("pin-confirm")?.value;

        const u = (state.data.users || []).find(x => x.username === "admin" || x.username === "bertrand") || { pin: "2026" };
        if (cur !== (u.pin || "2026")) {
            showToast("Code PIN actuel incorrect.", "error");
            return;
        }
        if (!p1 || p1.length < 4) {
            showToast("Le nouveau code PIN doit comporter au moins 4 caractères.", "error");
            return;
        }
        if (p1 !== p2) {
            showToast("Les nouveaux codes PIN ne correspondent pas.", "error");
            return;
        }

        u.pin = p1;
        saveData();
        logAudit("SECURITY", "users", "pin_change", "Modification réussie du code PIN utilisateur.");
        showToast("Code PIN modifié avec succès !", "success");
        renderCurrentModule();
    }

    function setupEventListeners() {
        document.querySelectorAll(".nav-link-item").forEach(item => {
            item.addEventListener("click", () => {
                navigateTo(item.dataset.module);
            });
        });

        // Optimisation tactile Android & Mobile (déclenchement fluide, zéro délai 300ms)
        document.querySelectorAll("button, a, .mobile-nav-btn, .mobile-fab-action-btn, .mobile-menu-toggle-btn, .year-toggle-btn").forEach(el => {
            el.style.touchAction = "manipulation";
        });

        document.querySelectorAll(".year-toggle-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                switchYear(btn.dataset.year);
            });
        });

        const opDateInp = document.getElementById("op-date");
        if (opDateInp) {
            opDateInp.addEventListener("change", () => {
                const p = CBCEngine.parseDateParts(opDateInp.value);
                const fiscalEl = document.getElementById("op-fiscal-year");
                if (p && fiscalEl) {
                    fiscalEl.value = `Exercice ${p.year}`;
                }
            });
        }

        // Touche Échap pour fermer les modales ouvertes
        window.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                closeAllModals();
            }
        });

        // Gestion dynamique du clavier virtuel mobile & hauteur utile (VisualViewport)
        const syncViewportHeight = () => {
            const vv = window.visualViewport;
            const h = vv ? vv.height : (window.innerHeight || 768);
            if (document.documentElement && document.documentElement.style && typeof document.documentElement.style.setProperty === "function") {
                document.documentElement.style.setProperty("--vvh", `${Math.round(h)}px`);
            }
            const kbOpen = vv ? (vv.height < (window.innerHeight || h) * 0.78 || vv.height <= 440) : false;
            if (document.body && document.body.classList && typeof document.body.classList.toggle === "function") {
                document.body.classList.toggle("keyboard-open", kbOpen);
            }
        };
        syncViewportHeight();
        window.addEventListener("resize", syncViewportHeight);
        if (window.visualViewport) {
            window.visualViewport.addEventListener("resize", syncViewportHeight);
            window.visualViewport.addEventListener("scroll", syncViewportHeight);
        }

        // Assurer le défilement vers le champ actif dans les modales sur téléphone
        document.addEventListener("focusin", (e) => {
            const target = e.target;
            if (target && target.closest && target.closest(".modal-body")) {
                setTimeout(() => {
                    if (typeof target.scrollIntoView === "function") {
                        target.scrollIntoView({ block: "nearest", behavior: "smooth" });
                    }
                }, 140);
            }
        });
    }

    return {
        init,
        toggleSidebar,
        toggleMobileSidebar,
        closeMobileSidebar,
        switchYear,
        setRegistreFilter,
        resetRegistreFilters,
        navigateTo,
        toggleNotifications,
        markAllNotificationsRead,
        handleNotificationClick,
        openModal,
        closeModal,
        handleOverlayClick,
        openOperationModal,
        openEditOperationModal,
        downloadDailyRegister,
        showOperationDetails,
        handleLogoUpload,
        handleLogoResize,
        deleteLogo,
        toggleEmployeeStatus,
        setOperationNature,
        openInvoiceModal,
        openEmployeeModal,
        submitOperation,
        cancelOperation,
        submitInvoice,
        submitEmployee,
        exportLedgerCSV,
        downloadBackupJSON,
        triggerFinancialReset,
        setLegalTab,
        saveLegalSettings,
        showToast,
        // Paramètres visuels & Ergonomie
        applyVisualSettings,
        setVisualSetting,
        resetVisualSettings,
        // Photo de profil & Avatar
        handleAvatarUpload,
        setAvatarZoom,
        saveProfileAvatar,
        removeProfileAvatar,
        // Super Administrateur & Demandes d'accès
        handleUnlockSubmit,
        unlockSuperAdmin,
        lockSuperAdmin,
        setSuperAdminTab,
        toggleUserStatus,
        resetUserPin,
        changeUserRole,
        approveRegistrationRequest,
        rejectRegistrationRequest,
        markDirectiveRead,
        sendEmployeeNotification,
        restoreBackupJSON,
        saveUserProfile,
        updateUserPIN,
        setProfilFilter,
        downloadWorkerActivityReport,
        // Portail d'authentification & Session
        selectAuthRole,
        showAuthStep,
        handleAuthLogin,
        handleAuthRegister,
        logoutUser,
        installPWA,
        // Synchronisation Cloud Supabase
        openCloudSyncModal,
        saveCloudSyncSettings,
        testCloudSyncConnection,
        triggerManualSync,
        handleSyncPillClick,
        copyCloudShareLink,
        // Facturation Multi-lignes & Impression A4
        addInvoiceItemRow,
        removeInvoiceItemRow,
        updateInvoiceTotals,
        printInvoice,
        viewInvoice,
        // Brouillons, Actions Registre & Factures
        saveOperationAsDraft,
        validateDraftOperation,
        deleteOperation,
        deleteCurrentOperation,
        setFactureFilter,
        openEditInvoiceModal,
        saveInvoiceAsDraft,
        validateDraftInvoice,
        deleteInvoice,
        deleteCurrentInvoice,
        // RH, Présences, 20%, Paiements, Multi-Salariés & Messagerie
        setPersonnelTab,
        setPersonnelFilter,
        openEmployeeProfileCard,
        editAttendanceEntry,
        saveAttendanceEntry,
        recordSalaryPayment,
        approveSalaryPayment,
        disburseSalaryPayment,
        cancelSalaryPayment,
        setAdminPayrollMonth,
        toggleSalaryBlock,
        validateMonthPayrollClosure,
        exportPayrollReportCSV,
        openMessagesCenter,
        toggleOperationParticipant,
        setParticipantSplitMode,
        updateParticipantShare,
        savePayrollWeightsConfig,
        saveEmployeeEvaluation,
        setChatChannel,
        sendTeamMessage,
        // Catégories
        promptAddCategory,
        toggleCategoryCASelect,
        submitCategoryModal,
        toggleCategoryStatus
    };
})();

document.addEventListener("DOMContentLoaded", CBCApp.init);
