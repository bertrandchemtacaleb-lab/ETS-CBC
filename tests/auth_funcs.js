    /**
     * Initialisation du système
     */
    function init() {
        loadData();
        loadCustomLogo();
        applyVisualSettings();
        setupEventListeners();
        applyCustomLogoToUI();
        initAuthSession();
        initPWAListener();
        renderCurrentModule();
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

        if (state.authSelectedRole === "admin" && matched.role !== "Super Administrateur") {
            return showErr("Accès refusé : cet espace est strictement réservé à l'Administrateur Principal.");
        }

        if (matched.active === false) {
            return showErr("Ce compte est actuellement désactivé. Contactez l'Administrateur Principal.");
        }

        const validSecret = (matched.password && matched.password === pass) || (matched.pin && matched.pin === pass);
        if (!validSecret) {
            return showErr("Mot de passe ou code PIN incorrect.");
        }

        // Connexion réussie
        matched.lastLogin = new Date().toISOString().replace("T", " ").substring(0, 16);
        state.currentUser = matched;
        localStorage.setItem(SESSION_KEY, matched.id || matched.username);
        saveData();
        logAudit("LOGIN", "auth", matched.username, `Connexion réussie (${matched.role}).`);

        const portal = document.getElementById("auth-portal-overlay");
        if (portal) portal.style.display = "none";
        updateSessionUI();
        renderCurrentModule();
        showToast(`Bienvenue, ${matched.fullName} !`, "success");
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

        const reqId = "REQ-" + String(state.data.registrationRequests.length + 1).padStart(4, "0");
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

        const form = document.getElementById("form-auth-register");
        if (form) form.reset();
        showFb("Demande envoyée avec succès ! L'Administrateur Principal a reçu votre notification et validera votre accès.", true);
    }

    function logoutUser() {
        if (state.currentUser) {
            logAudit("LOGOUT", "auth", state.currentUser.username, "Déconnexion manuelle de la session.");
        }
        state.currentUser = null;
        state.superAdminUnlocked = false;
        localStorage.removeItem(SESSION_KEY);
        const portal = document.getElementById("auth-portal-overlay");
        if (portal) portal.style.display = "flex";
        showAuthStep("role");
        closeMobileSidebar();
        showToast("Vous êtes déconnecté.", "info");
    }