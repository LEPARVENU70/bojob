/* =============================================
   BOJOB — App JavaScript (Hyper-Personalized Prospect Page)
   ============================================= */

(function () {
    'use strict';

    // ── Accent Fix (Mojibake) ──
    function fixAccents(str) {
        if (!str || typeof str !== 'string') return str;
        var replacements = [
            [/Ã©/g, 'é'], [/Ã¨/g, 'è'], [/Ãª/g, 'ê'], [/Ã«/g, 'ë'],
            [/Ã /g, 'à'], [/Ã¢/g, 'â'], [/Ã¤/g, 'ä'],
            [/Ã¹/g, 'ù'], [/Ã»/g, 'û'], [/Ã¼/g, 'ü'],
            [/Ã®/g, 'î'], [/Ã¯/g, 'ï'], [/Ã´/g, 'ô'],
            [/Ã§/g, 'ç'], [/Å"/g, 'oe'], [/Ã¦/g, 'ae'],
            [/Ã‰/g, 'É'], [/Ãˆ/g, 'È'], [/Ã€/g, 'À'],
            [/Ã‡/g, 'Ç'], [/Ã"/g, 'Ô'], [/Ã\u0089/g, 'É'],
            [/â€™/g, "'"], [/â€œ/g, '"'], [/â€\u009d/g, '"'],
            [/â€"/g, '—'], [/â€"/g, '–'], [/Â /g, ' '],
            [/Â«/g, '«'], [/Â»/g, '»'],
            [/Ã\u00a9/g, 'é'], [/Ã\u00a8/g, 'è'], [/Ã\u00a0/g, 'à'],
            [/Ã\u00ae/g, 'î'], [/Ã\u00b4/g, 'ô'], [/Ã\u00a7/g, 'ç'],
            [/Ã\u00b9/g, 'ù'], [/Ã\u00bb/g, 'û'], [/Ã\u00aa/g, 'ê']
        ];
        replacements.forEach(function (r) {
            str = str.replace(r[0], r[1]);
        });
        return str;
    }

    function fixAccentsObj(obj) {
        if (!obj) return obj;
        if (typeof obj === 'string') return fixAccents(obj);
        if (Array.isArray(obj)) {
            return obj.map(function (item) {
                if (typeof item === 'string') return fixAccents(item);
                if (typeof item === 'object' && item !== null) return fixAccentsObj(item);
                return item;
            });
        }
        var result = {};
        Object.keys(obj).forEach(function (key) {
            var val = obj[key];
            if (typeof val === 'string') {
                result[key] = fixAccents(val);
            } else if (Array.isArray(val)) {
                result[key] = fixAccentsObj(val);
            } else if (typeof val === 'object' && val !== null) {
                result[key] = fixAccentsObj(val);
            } else {
                result[key] = val;
            }
        });
        return result;
    }

    // ── Salary Parsing ──
    function parseAnnualSalary(salaryStr) {
        if (!salaryStr) return null;
        var s = salaryStr.toString().toLowerCase().replace(/\s/g, '').replace(/,/g, '.');

        var match = s.match(/([\d.]+)/);
        if (!match) return null;
        var num = parseFloat(match[1]);
        if (isNaN(num)) return null;

        if (s.indexOf('/h') !== -1 || s.indexOf('heure') !== -1 || s.indexOf('horaire') !== -1) {
            return Math.round(num * 35 * 52);
        }
        if (s.indexOf('/mois') !== -1 || s.indexOf('mensuel') !== -1 || s.indexOf('mois') !== -1) {
            return Math.round(num * 12);
        }
        if (num < 200) return Math.round(num * 35 * 52);
        if (num < 10000) return Math.round(num * 12);
        return Math.round(num);
    }

    function formatCurrency(num) {
        if (!num) return '-';
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    }

    // ── Sample Data (fallback) ──
    var SAMPLE_DATA = {
        company: 'Votre Entreprise',
        sector: 'Services',
        city: 'Paris',
        jobTitle: 'Assistant(e) Administratif(ve)',
        jobSalary: '28 000 €/an',
        strengths: ['Organisation', 'Polyvalence', 'Rigueur'],
        weaknesses: ['Tâches répétitives', 'Saisie manuelle', 'Relances chronophages'],
        automations: [
            { task: 'Gestion et tri des emails entrants', saving: '15h/semaine', tool: 'Email AI' },
            { task: 'Saisie comptable et rapprochements', saving: '10h/semaine', tool: 'Compta AI' },
            { task: 'Relances clients et suivi des paiements', saving: '8h/semaine', tool: 'CRM AI' },
            { task: 'Classement et archivage des documents', saving: '5h/semaine', tool: 'GED AI' },
            { task: 'Planification des rendez-vous', saving: '4h/semaine', tool: 'Planning AI' },
            { task: 'Rédaction de courriers standards', saving: '3h/semaine', tool: 'Rédaction AI' }
        ],
        headline: 'Vos recrutements coûtent cher. L\'IA coûte 10x moins.',
        subheadline: 'Bojob analyse vos offres d\'emploi et vous montre exactement comment les automatiser avec des agents IA.',
        website: ''
    };

    // Agent names and avatar files for dynamic agents
    // Each task maps to a specific Bojob agent — must match the agent pages
    var BOJOB_AGENTS = [
        { name: 'Julia',   avatar: 'julie',    page: 'agents/julia.html',   keywords: /juridiq|contrat|statut|pv|acte|greffe|formalit|guichet|attestation|conformit/ },
        { name: 'Manue',   avatar: 'marie',    page: 'agents/manue.html',   keywords: /compta|factur|saisie|rapproch|tva|bilan|paiement|encaissement|banc/ },
        { name: 'Charly',  avatar: 'antoine',  page: 'agents/charly.html',  keywords: /email|mail|courrier|tri|agenda|planning|rdv|calendrier|rendez|\u00e9ch\u00e9ance|rappel|suivi.*dossier|alerte/ },
        { name: 'Lou',     avatar: 'sophie',   page: 'agents/lou.html',     keywords: /document|r\u00e9dac|g\u00e9n\u00e9r|class|archiv|template|mod\u00e8le|rapport|extract|donn\u00e9e/ },
        { name: 'Elio',    avatar: 'hugo',     page: 'agents/elio.html',    keywords: /client|relance|crm|commercial|prospect|vente/ },
        { name: 'Tom',     avatar: 'thomas',   page: 'agents/tom.html',     keywords: /t\u00e9l\u00e9phon|appel|standard|accueil/ },
        { name: 'Rony',    avatar: 'nicolas',  page: 'agents/rony.html',    keywords: /recrutement|rh|candidat|embauche|cv/ },
        { name: 'John',    avatar: 'lucas',    page: 'agents/john.html',    keywords: /marketing|r\u00e9seau|social|post|publicit|communication/ },
        { name: 'Lou',     avatar: 'sophie',   page: 'agents/lou.html',     keywords: /seo|blog|article|r\u00e9f\u00e9ren|contenu|r\u00e9daction/ },
        { name: 'Mickael', avatar: 'camille',  page: 'agents/mickael.html', keywords: /chatbot|service.client|faq|support/ },
    ];

    // Find the best matching Bojob agent for a task
    function matchAgent(task) {
        var t = (task || '').toLowerCase();
        for (var i = 0; i < BOJOB_AGENTS.length; i++) {
            if (BOJOB_AGENTS[i].keywords.test(t)) return BOJOB_AGENTS[i];
        }
        // Default: Charly (assistant général)
        return { name: 'Charly', avatar: 'antoine', page: 'agents/charly.html', keywords: /.*/ };
    }

    // Legacy arrays (kept for fallback)
    var AGENT_AVATARS = ['claire', 'thomas', 'sophie', 'lucas', 'marie', 'antoine', 'hugo', 'julie', 'nicolas', 'camille'];
    var AGENT_DISPLAY_NAMES = ['Claire', 'Thomas', 'Sophie', 'Lucas', 'Marie', 'Antoine', 'Hugo', 'Julie', 'Nicolas', 'Camille'];

    // ── Get Prospect ID from URL ──
    function getProspectId() {
        var params = new URLSearchParams(window.location.search);
        return params.get('p') || null;
    }

    // ── Fetch Prospect Data ──
    function fetchProspectData(prospectId) {
        var url = 'https://n8n.academiecomptable.com/webhook/prospect-data?id=' + encodeURIComponent(prospectId);
        return fetch(url)
            .then(function (res) {
                if (!res.ok) throw new Error('HTTP ' + res.status);
                return res.text();
            })
            .then(function (text) {
                if (!text || !text.trim()) return {};
                return JSON.parse(text);
            })
            .then(function (data) {
                return fixAccentsObj(data);
            })
            .catch(function (err) {
                console.warn('Failed to load prospect data:', err);
                return {};
            });
    }

    // ── Check if asset exists (HEAD request) ──
    function checkAsset(url) {
        return fetch(url, { method: 'HEAD' })
            .then(function (res) { return res.ok ? url : null; })
            .catch(function () { return null; });
    }

    // ── Populate Page with Prospect Data ──
    function populatePage(data, prospectId) {
        // HERO
        var badge = document.getElementById('heroBadge');
        if (badge && data.company && data.company !== 'Votre Entreprise') {
            badge.textContent = 'Analyse personnalisée pour ' + data.company;
        }

        var heroTitle = document.getElementById('heroTitle');
        if (heroTitle) {
            if (data.company && data.company !== 'Votre Entreprise') {
                heroTitle.innerHTML = 'Bonjour <span class="text-gradient">' + escapeHtml(data.company) + '</span>,';
            } else if (data.headline) {
                heroTitle.textContent = data.headline;
            }
        }

        var heroSubtitle = document.getElementById('heroSubtitle');
        if (heroSubtitle) {
            if (data.jobTitle && data.jobSalary && data.company !== 'Votre Entreprise') {
                heroSubtitle.textContent = 'Nous avons vu que vous recherchez ' + data.jobTitle + ' à ' + data.jobSalary + '. Nous avons analysé votre activité et identifié comment l\'IA peut transformer votre entreprise.';
            } else if (data.subheadline) {
                heroSubtitle.textContent = data.subheadline;
            }
        }

        // JOB ANALYSIS
        var jobCompany = document.getElementById('jobCompany');
        if (jobCompany && data.company) jobCompany.textContent = data.company;

        var jobTitle = document.getElementById('jobTitle');
        if (jobTitle && data.jobTitle) jobTitle.textContent = data.jobTitle;

        var jobCity = document.getElementById('jobCity');
        if (jobCity && data.city) jobCity.textContent = data.city;

        var jobSalary = document.getElementById('jobSalary');
        if (jobSalary && data.jobSalary) jobSalary.textContent = data.jobSalary;

        // Job tasks from automations
        if (data.automations && data.automations.length > 0) {
            renderJobTasks(data.automations);
        }

        // WEBSITE ANALYSIS
        var websiteTitle = document.getElementById('websiteTitle');
        if (websiteTitle && data.website) {
            websiteTitle.textContent = 'Nous avons visité ' + data.website;
        }

        // Check scroll video
        if (prospectId) {
            checkAsset('assets/' + prospectId + '_scroll.mp4').then(function (videoUrl) {
                if (videoUrl) {
                    renderScrollVideo(videoUrl);
                }
            });
        }

        // DYNAMIC AGENTS
        if (data.automations && data.automations.length > 0) {
            renderDynamicAgents(data.automations, data);
        }

        // ROI
        var annualSalary = parseAnnualSalary(data.jobSalary);
        if (annualSalary) {
            populateROI(data, annualSalary);
        }

        // CTA
        var ctaTitle = document.getElementById('ctaTitle');
        if (ctaTitle && data.company && data.company !== 'Votre Entreprise') {
            ctaTitle.textContent = 'Prêt à transformer ' + data.company + ' ?';
        }

        // Page title
        if (data.company && data.company !== 'Votre Entreprise') {
            document.title = 'Bojob — Analyse pour ' + data.company;
        }

        // Chat welcome message
        var chatMessages = document.getElementById('chatMessages');
        if (chatMessages && data.company && data.company !== 'Votre Entreprise') {
            chatMessages.innerHTML = '';
            addChatBotMessage('Bonjour ! Je suis l\'assistant Bojob. J\'ai analysé ' + data.company + ' et je peux répondre à toutes vos questions sur nos solutions d\'automatisation.');
        }
    }

    // ── Render Job Tasks ──
    function renderJobTasks(automations) {
        var container = document.getElementById('jobTasks');
        if (!container) return;
        container.innerHTML = '';

        automations.forEach(function (auto) {
            var taskEl = document.createElement('div');
            taskEl.className = 'job-listing__task';
            taskEl.innerHTML =
                '<div class="job-listing__task-check">' +
                    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#00b894" stroke-width="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>' +
                '</div>' +
                '<div class="job-listing__task-info">' +
                    '<span class="job-listing__task-name">' + escapeHtml(auto.task || '') + '</span>' +
                    '<span class="job-listing__task-badge">Automatisable par l\'IA &mdash; ' + escapeHtml(auto.saving || '') + ' économisées</span>' +
                '</div>';
            container.appendChild(taskEl);
        });
    }

    // ── Render Scroll Video ──
    function renderScrollVideo(videoUrl) {
        var container = document.getElementById('websiteVideoContainer');
        var placeholder = document.getElementById('websitePlaceholder');
        if (!container) return;

        if (placeholder) placeholder.style.display = 'none';

        var video = document.createElement('video');
        video.className = 'website-video__player';
        video.src = videoUrl;
        video.autoplay = true;
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.setAttribute('playsinline', '');
        container.insertBefore(video, container.firstChild);
    }

    // Map dynamic agent index to the closest matching agent page
    // Uses the agent name + task to find the best match
    var AGENT_PAGE_MAP = {
        'Claire': 'agents/charly.html',    // Claire = communication/gestion
        'Thomas': 'agents/lou.html',        // Thomas = documents/rédaction
        'Sophie': 'agents/manue.html',      // Sophie = planning/organisation
        'Lucas': 'agents/elio.html',        // Lucas = suivi/commercial
        'Marie': 'agents/julia.html',       // Marie = juridique
        'Antoine': 'agents/tom.html',       // Antoine = téléphonie
        'Julie': 'agents/rony.html',        // Julie = RH
        'Nicolas': 'agents/john.html',      // Nicolas = marketing
        'Camille': 'agents/mickael.html',    // Camille = service client
        'Hugo': 'agents/manue.html'         // Hugo = comptabilité
    };

    function getAgentPageUrl(task, agentName) {
        // First try by agent name
        if (agentName && AGENT_PAGE_MAP[agentName]) {
            return AGENT_PAGE_MAP[agentName];
        }
        // Fallback: match by task keywords
        var t = (task || '').toLowerCase();
        if (/compta|factur|saisie|rapproch|tva|bilan/.test(t)) return 'agents/manue.html';
        if (/email|mail|courrier|tri/.test(t)) return 'agents/charly.html';
        if (/suivi|alerte|greffe|infogreffe/.test(t)) return 'agents/charly.html';
        if (/document|r\u00e9dac|g\u00e9n\u00e9r|statut|pv|acte|attestation/.test(t)) return 'agents/lou.html';
        if (/planning|agenda|rdv|calendrier|rendez|\u00e9ch\u00e9ance/.test(t)) return 'agents/charly.html';
        if (/class|archiv|dossier/.test(t)) return 'agents/lou.html';
        if (/extract|donn\u00e9e|formulaire|guichet/.test(t)) return 'agents/julia.html';
        if (/client|relance|crm|commercial/.test(t)) return 'agents/elio.html';
        if (/t\u00e9l\u00e9phon|appel|standard/.test(t)) return 'agents/tom.html';
        if (/recrutement|rh|candidat/.test(t)) return 'agents/rony.html';
        if (/marketing|r\u00e9seau|social/.test(t)) return 'agents/john.html';
        if (/seo|blog|article/.test(t)) return 'agents/lou.html';
        if (/chatbot|service.client|faq/.test(t)) return 'agents/mickael.html';
        return 'agents/charly.html';
    }

    // ── Render Dynamic Agent Cards (LARGE) ──
    function renderDynamicAgents(automations, prospectData) {
        var grid = document.getElementById('dynamicAgentsGrid');
        if (!grid) return;
        grid.innerHTML = '';

        // Track which agents are already used to avoid duplicates
        var usedAgents = {};

        automations.forEach(function (auto, index) {
            var agent = matchAgent(auto.task);
            // Avoid showing the same agent twice
            if (usedAgents[agent.name]) {
                // Find another agent not yet used
                for (var i = 0; i < BOJOB_AGENTS.length; i++) {
                    if (!usedAgents[BOJOB_AGENTS[i].name]) {
                        agent = BOJOB_AGENTS[i];
                        break;
                    }
                }
            }
            usedAgents[agent.name] = true;

            var agentName = agent.name;
            var avatarFile = agent.avatar;

            var card = document.createElement('div');
            card.className = 'agent-card agent-card--large reveal';

            card.innerHTML =
                '<div class="agent-card__glow"></div>' +
                '<div class="agent-card__header">' +
                    '<div class="agent-card__avatar agent-card__avatar--large">' +
                        '<img src="assets/avatars/' + avatarFile + '.jpg" alt="' + agentName + '" loading="lazy" onerror="this.parentElement.innerHTML=\'<span class=agent-card__avatar-letter>' + agentName.charAt(0) + '</span>\'">' +
                    '</div>' +
                    '<div class="agent-card__status">' +
                        '<span class="agent-card__status-dot"></span>' +
                        'En ligne' +
                    '</div>' +
                '</div>' +
                '<h3 class="agent-card__name agent-card__name--large">' + agentName + '</h3>' +
                '<span class="agent-card__role">' + escapeHtml(auto.tool || 'Agent IA') + '</span>' +
                '<p class="agent-card__desc agent-card__desc--large">' + escapeHtml(auto.task || '') + '</p>' +
                '<div class="agent-card__saving">' +
                    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#00b894" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>' +
                    '<span>' + escapeHtml(auto.saving || '') + ' économisées</span>' +
                '</div>' +
                '<div class="agent-card__actions">' +
                    '<button class="btn btn--outline btn--sm agent-card__chat-btn" ' +
                        'data-agent="' + encodeAttr(agentName) + '" ' +
                        'data-task="' + encodeAttr(auto.task) + '">' +
                        'Discuter avec ' + agentName + ' &rarr;' +
                    '</button>' +
                    '<button class="btn btn--primary btn--sm agent-card__demo-btn" ' +
                        'data-task="' + encodeAttr(auto.task) + '" ' +
                        'data-tool="' + encodeAttr(auto.tool) + '">' +
                        'Tester en direct &rarr;' +
                    '</button>' +
                    '<a href="' + agent.page + '" class="btn btn--outline btn--sm btn--full">Voir les d&eacute;tails &rarr;</a>' +
                '</div>';

            grid.appendChild(card);
        });

        // Bind demo buttons
        grid.querySelectorAll('.agent-card__demo-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var task = decodeAttr(this.getAttribute('data-task'));
                var tool = decodeAttr(this.getAttribute('data-tool'));
                openDemoModal(task, tool, prospectData);
            });
        });

        // Bind chat buttons
        grid.querySelectorAll('.agent-card__chat-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var agentNameVal = decodeAttr(this.getAttribute('data-agent'));
                var task = decodeAttr(this.getAttribute('data-task'));
                openChatWithContext(agentNameVal, task, prospectData);
            });
        });

        initScrollReveal();
        initStaggeredReveal();
    }

    // ── Open Chat with Agent Context ──
    function openChatWithContext(agentName, task, prospectData) {
        var chatPanel = document.getElementById('chatPanel');
        var chatMessages = document.getElementById('chatMessages');
        var chatInput = document.getElementById('chatInput');
        if (!chatPanel || !chatMessages) return;

        chatPanel.classList.add('is-open');
        chatMessages.innerHTML = '';
        addChatBotMessage('Bonjour, je suis ' + agentName + '. Je suis spécialisé(e) dans : ' + task + '. Comment puis-je vous aider avec ' + (prospectData.company || 'votre entreprise') + ' ?');
        if (chatInput) chatInput.focus();
    }

    function addChatBotMessage(text) {
        var chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;
        var div = document.createElement('div');
        div.className = 'chat-msg chat-msg--bot';
        div.textContent = text;
        chatMessages.appendChild(div);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // ── Populate ROI ──
    function populateROI(data, annualSalary) {
        var roiTitle = document.getElementById('roiTitle');
        if (roiTitle && data.company && data.company !== 'Votre Entreprise') {
            roiTitle.textContent = "L'économie pour " + data.company;
        }

        var roiJobTitle = document.getElementById('roiJobTitle');
        if (roiJobTitle && data.jobTitle) {
            roiJobTitle.textContent = data.jobTitle;
        }

        var charges = Math.round(annualSalary * 0.45);
        var totalRecruit = annualSalary + charges + 5000 + 3000;
        var bojobAnnual = Math.round(219.90 * 12 * 100) / 100; // 2638.80
        var saving = totalRecruit - bojobAnnual;

        var roiSalaryBrut = document.getElementById('roiSalaryBrut');
        if (roiSalaryBrut) roiSalaryBrut.textContent = formatCurrency(annualSalary) + ' €';

        var roiCharges = document.getElementById('roiCharges');
        if (roiCharges) roiCharges.textContent = formatCurrency(charges) + ' €';

        var roiTotalRecruit = document.getElementById('roiTotalRecruit');
        if (roiTotalRecruit) roiTotalRecruit.textContent = formatCurrency(totalRecruit) + ' €';

        var roiSavingAmount = document.getElementById('roiSavingAmount');
        if (roiSavingAmount && saving > 0) {
            roiSavingAmount.textContent = formatCurrency(Math.round(saving)) + ' €';
        }
    }

    // ── HTML Encoding Helpers ──
    function escapeHtml(str) {
        if (!str) return '';
        var div = document.createElement('div');
        div.appendChild(document.createTextNode(str));
        return div.innerHTML;
    }

    function encodeAttr(str) {
        if (!str) return '';
        return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function decodeAttr(str) {
        if (!str) return '';
        var div = document.createElement('div');
        div.innerHTML = str;
        return div.textContent || div.innerText || '';
    }

    // ── Demo Modal ──
    function openDemoModal(task, tool, prospectData) {
        var modal = document.getElementById('demoModal');
        var title = document.getElementById('demoModalTitle');
        var subtitle = document.getElementById('demoModalSubtitle');
        var body = document.getElementById('demoModalBody');
        if (!modal) return;

        var company = (prospectData && prospectData.company) || 'Votre entreprise';
        title.textContent = tool || 'Agent IA';
        subtitle.textContent = task || '';

        // Show loading animation
        body.innerHTML = '<div class="demo-modal__spinner"><div class="spinner"></div><p>L\'IA g\u00e9n\u00e8re votre livrable\u2026</p></div>';
        modal.classList.add('is-open');

        // Simulate generation delay (1.5s) then show pre-built result
        setTimeout(function () {
            body.innerHTML = generateDemoResult(task, tool, company, prospectData);
        }, 1500);
    }

    function generateDemoResult(task, tool, company, data) {
        var taskLower = (task || '').toLowerCase();
        var s = '<div class="demo-result">';

        // Process diagram
        s += '<div class="demo-result__process">';
        s += '<div class="demo-result__process-title">Processus automatis\u00e9</div>';
        s += '<div class="demo-result__flow">';

        var steps = getProcessSteps(taskLower);
        for (var i = 0; i < steps.length; i++) {
            s += '<div class="demo-result__step"><div class="demo-result__step-icon">' + steps[i].icon + '</div><div class="demo-result__step-label">' + steps[i].label + '</div></div>';
            if (i < steps.length - 1) s += '<div class="demo-result__arrow">\u2192</div>';
        }
        s += '</div></div>';

        // Result preview
        s += '<div class="demo-result__preview">';
        s += '<div class="demo-result__preview-header">';
        s += '<span class="demo-result__badge">\u2705 G\u00e9n\u00e9r\u00e9 en 3 secondes</span>';
        s += '<span class="demo-result__company">' + escapeHtml(company) + '</span>';
        s += '</div>';

        // Generate content based on task type
        if (taskLower.indexOf('greffe') >= 0 || taskLower.indexOf('infogreffe') >= 0) {
            s += generateGreffeDemo(company);
        } else if (taskLower.indexOf('document') >= 0 || taskLower.indexOf('statut') >= 0 || taskLower.indexOf('pv') >= 0 || taskLower.indexOf('attestation') >= 0) {
            s += generateDocumentDemo(company);
        } else if (taskLower.indexOf('calendrier') >= 0 || taskLower.indexOf('\u00e9ch\u00e9ance') >= 0 || taskLower.indexOf('echeance') >= 0 || taskLower.indexOf('rappel') >= 0) {
            s += generateCalendarDemo(company);
        } else if (taskLower.indexOf('extraction') >= 0 || taskLower.indexOf('formulaire') >= 0 || taskLower.indexOf('guichet') >= 0) {
            s += generateExtractionDemo(company);
        } else if (taskLower.indexOf('email') >= 0 || taskLower.indexOf('mail') >= 0) {
            s += generateEmailDemo(company);
        } else if (taskLower.indexOf('factur') >= 0 || taskLower.indexOf('comptab') >= 0) {
            s += generateAccountingDemo(company);
        } else {
            s += generateGenericDemo(company, task);
        }

        s += '</div></div>';
        return s;
    }

    function getProcessSteps(taskLower) {
        if (taskLower.indexOf('greffe') >= 0) return [
            {icon: '\ud83d\udce1', label: 'Connexion API Infogreffe'},
            {icon: '\ud83d\udd0d', label: 'Scan des dossiers'},
            {icon: '\u26a0\ufe0f', label: 'D\u00e9tection alertes'},
            {icon: '\ud83d\udce7', label: 'Notification email'},
            {icon: '\u2705', label: 'Mise \u00e0 jour tableau'}
        ];
        if (taskLower.indexOf('document') >= 0 || taskLower.indexOf('statut') >= 0) return [
            {icon: '\ud83d\udcdd', label: 'Brief client'},
            {icon: '\ud83e\udde0', label: 'Analyse IA'},
            {icon: '\ud83d\udcc4', label: 'G\u00e9n\u00e9ration document'},
            {icon: '\ud83d\udd0d', label: 'V\u00e9rification juridique'},
            {icon: '\u2705', label: 'Livraison PDF'}
        ];
        if (taskLower.indexOf('calendrier') >= 0 || taskLower.indexOf('echeance') >= 0) return [
            {icon: '\ud83d\udcc5', label: 'Import \u00e9ch\u00e9ances'},
            {icon: '\u23f0', label: 'Calcul d\u00e9lais'},
            {icon: '\ud83d\udd14', label: 'Alertes automatiques'},
            {icon: '\ud83d\udce7', label: 'Rappels clients'},
            {icon: '\u2705', label: 'Suivi en temps r\u00e9el'}
        ];
        if (taskLower.indexOf('extraction') >= 0 || taskLower.indexOf('guichet') >= 0) return [
            {icon: '\ud83c\udf10', label: 'Acc\u00e8s Guichet Unique'},
            {icon: '\ud83d\udcce', label: 'Extraction donn\u00e9es'},
            {icon: '\ud83e\udde0', label: 'Structuration IA'},
            {icon: '\ud83d\udcbe', label: 'Injection base'},
            {icon: '\u2705', label: 'V\u00e9rification'}
        ];
        return [
            {icon: '\ud83d\udce5', label: 'Entr\u00e9e'},
            {icon: '\ud83e\udde0', label: 'Analyse IA'},
            {icon: '\u2699\ufe0f', label: 'Traitement'},
            {icon: '\ud83d\udccb', label: 'R\u00e9sultat'},
            {icon: '\u2705', label: 'Livr\u00e9'}
        ];
    }

    function generateGreffeDemo(company) {
        return '<div class="demo-table">' +
            '<div class="demo-table__title">\ud83d\udcca Tableau de suivi Infogreffe \u2014 ' + escapeHtml(company) + '</div>' +
            '<table><thead><tr><th>\u00c9ch\u00e9ance</th><th>Client / SIREN</th><th>Action</th><th>Priorit\u00e9</th><th>Statut</th></tr></thead>' +
            '<tbody>' +
            '<tr><td>27/03/2026</td><td><strong>Tech Solutions SARL</strong><br><span style="opacity:0.6;font-size:0.75rem;">SIREN: 450 123 456</span></td><td>D\u00e9p\u00f4t bilan comptable</td><td><span class="demo-badge demo-badge--red">Urgent</span></td><td>\ud83d\udd34 En retard</td></tr>' +
            '<tr><td>29/03/2026</td><td><strong>Groupe Immo Invest</strong><br><span style="opacity:0.6;font-size:0.75rem;">SIREN: 520 456 789</span></td><td>Modification statuts</td><td><span class="demo-badge demo-badge--orange">Haute</span></td><td>\ud83d\udfe0 2 jours</td></tr>' +
            '<tr><td>01/04/2026</td><td><strong>Cabinet M\u00e9dical Centre</strong><br><span style="opacity:0.6;font-size:0.75rem;">SIREN: 380 789 012</span></td><td>Rectification Kbis</td><td><span class="demo-badge demo-badge--orange">Haute</span></td><td>\ud83d\udfe0 7 jours</td></tr>' +
            '<tr><td>05/04/2026</td><td><strong>SCI Les Oliviers</strong><br><span style="opacity:0.6;font-size:0.75rem;">SIREN: 490 234 567</span></td><td>D\u00e9p\u00f4t comptes annuels</td><td><span class="demo-badge demo-badge--yellow">Moyenne</span></td><td>\ud83d\udfe1 11 jours</td></tr>' +
            '<tr><td>10/04/2026</td><td><strong>Pharmacie du Centre</strong><br><span style="opacity:0.6;font-size:0.75rem;">SIREN: 310 567 890</span></td><td>Renouvellement licence</td><td><span class="demo-badge demo-badge--green">Normale</span></td><td>\ud83d\udfe2 16 jours</td></tr>' +
            '</tbody></table>' +
            '<div class="demo-table__footer">\u2705 5 dossiers surveill\u00e9s \u2022 2 alertes urgentes \u2022 Derni\u00e8re synchro : il y a 3 min</div>' +
            '</div>';
    }

    function generateDocumentDemo(company) {
        return '<div class="demo-document">' +
            '<div class="demo-document__chrome">' +
            '<div class="demo-document__dots"><span></span><span></span><span></span></div>' +
            '<span class="demo-document__filename">PV_AG_Ordinaire_2026.pdf</span>' +
            '</div>' +
            '<div class="demo-document__body">' +
            '<div class="demo-document__title">PROC\u00c8S-VERBAL<br>D\u2019ASSEMBL\u00c9E G\u00c9N\u00c9RALE ORDINAIRE</div>' +
            '<div class="demo-document__subtitle">' + escapeHtml(company) + '</div>' +
            '<div class="demo-document__meta">L\u2019an deux mille vingt-six, le 25 mars, \u00e0 10 heures,<br>les associ\u00e9s de la soci\u00e9t\u00e9 se sont r\u00e9unis en Assembl\u00e9e G\u00e9n\u00e9rale Ordinaire<br>au si\u00e8ge social, sur convocation du g\u00e9rant.</div>' +
            '<div class="demo-document__section"><strong>ORDRE DU JOUR :</strong>' +
            '<ol><li>Approbation des comptes de l\u2019exercice clos le 31 d\u00e9cembre 2025</li>' +
            '<li>Affectation du r\u00e9sultat</li>' +
            '<li>Quitus au g\u00e9rant</li>' +
            '<li>Questions diverses</li></ol></div>' +
            '<div class="demo-document__section"><strong>PREMI\u00c8RE R\u00c9SOLUTION :</strong><br>' +
            'L\u2019Assembl\u00e9e G\u00e9n\u00e9rale, apr\u00e8s avoir entendu la lecture du rapport de gestion, approuve les comptes de l\u2019exercice clos le 31 d\u00e9cembre 2025 tels qu\u2019ils lui ont \u00e9t\u00e9 pr\u00e9sent\u00e9s et qui font appara\u00eetre un b\u00e9n\u00e9fice net de <strong>47\u00a0320 \u20ac</strong>.</div>' +
            '<div class="demo-document__signatures">' +
            '<div><div class="demo-document__sig-line"></div><span>Le G\u00e9rant</span></div>' +
            '<div><div class="demo-document__sig-line"></div><span>Le Pr\u00e9sident de s\u00e9ance</span></div>' +
            '</div>' +
            '</div></div>';
    }

    function generateCalendarDemo(company) {
        return '<div class="demo-calendar">' +
            '<div class="demo-calendar__title">\ud83d\udcc5 \u00c9ch\u00e9ancier juridique \u2014 ' + escapeHtml(company) + '</div>' +
            '<div class="demo-calendar__grid">' +
            '<div class="demo-calendar__item demo-calendar__item--urgent">' +
            '<div class="demo-calendar__date">25 mars</div>' +
            '<div class="demo-calendar__label">D\u00e9p\u00f4t d\u00e9claration TVA</div>' +
            '<div class="demo-calendar__client">Client : Tech Solutions SARL</div>' +
            '<span class="demo-badge demo-badge--red">Aujourd\u2019hui</span>' +
            '</div>' +
            '<div class="demo-calendar__item demo-calendar__item--warning">' +
            '<div class="demo-calendar__date">28 mars</div>' +
            '<div class="demo-calendar__label">AG annuelle \u2014 Convocation</div>' +
            '<div class="demo-calendar__client">Client : Groupe Immo Invest</div>' +
            '<span class="demo-badge demo-badge--orange">3 jours</span>' +
            '</div>' +
            '<div class="demo-calendar__item">' +
            '<div class="demo-calendar__date">02 avril</div>' +
            '<div class="demo-calendar__label">Renouvellement bail commercial</div>' +
            '<div class="demo-calendar__client">Client : Pharmacie du Centre</div>' +
            '<span class="demo-badge demo-badge--yellow">8 jours</span>' +
            '</div>' +
            '<div class="demo-calendar__item">' +
            '<div class="demo-calendar__date">15 avril</div>' +
            '<div class="demo-calendar__label">D\u00e9p\u00f4t comptes annuels greffe</div>' +
            '<div class="demo-calendar__client">Client : SCI Les Oliviers</div>' +
            '<span class="demo-badge demo-badge--green">21 jours</span>' +
            '</div>' +
            '</div>' +
            '<div class="demo-calendar__footer">\u2705 12 \u00e9ch\u00e9ances ce mois \u2022 3 rappels envoy\u00e9s aujourd\u2019hui \u2022 0 retard</div>' +
            '</div>';
    }

    function generateExtractionDemo(company) {
        return '<div class="demo-extraction">' +
            '<div class="demo-extraction__title">\ud83d\udcce Extraction Guichet Unique \u2192 Base dossiers</div>' +
            '<div class="demo-extraction__grid">' +
            '<div class="demo-extraction__source">' +
            '<div class="demo-extraction__card-title">Source : Guichet Unique</div>' +
            '<div class="demo-extraction__field"><span class="demo-extraction__key">D\u00e9nomination :</span><span>Tech Solutions SARL</span></div>' +
            '<div class="demo-extraction__field"><span class="demo-extraction__key">SIREN :</span><span>450 123 456</span></div>' +
            '<div class="demo-extraction__field"><span class="demo-extraction__key">Forme juridique :</span><span>SARL</span></div>' +
            '<div class="demo-extraction__field"><span class="demo-extraction__key">Capital :</span><span>10 000 \u20ac</span></div>' +
            '<div class="demo-extraction__field"><span class="demo-extraction__key">Si\u00e8ge social :</span><span>12 rue de la R\u00e9publique, 34000 Montpellier</span></div>' +
            '<div class="demo-extraction__field"><span class="demo-extraction__key">G\u00e9rant :</span><span>M. Jean DUPONT</span></div>' +
            '<div class="demo-extraction__field"><span class="demo-extraction__key">Activit\u00e9 :</span><span>Conseil en syst\u00e8mes informatiques</span></div>' +
            '</div>' +
            '<div class="demo-extraction__arrow">\u27a1\ufe0f</div>' +
            '<div class="demo-extraction__dest">' +
            '<div class="demo-extraction__card-title">Destination : Base dossiers</div>' +
            '<div class="demo-extraction__field"><span class="demo-extraction__key">Dossier :</span><span class="demo-extraction__val-ok">#D-2026-0342 \u2705</span></div>' +
            '<div class="demo-extraction__field"><span class="demo-extraction__key">Client :</span><span class="demo-extraction__val-ok">Tech Solutions SARL \u2705</span></div>' +
            '<div class="demo-extraction__field"><span class="demo-extraction__key">SIREN :</span><span class="demo-extraction__val-ok">450 123 456 \u2705</span></div>' +
            '<div class="demo-extraction__field"><span class="demo-extraction__key">Statut :</span><span class="demo-extraction__val-ok">Import\u00e9 \u2705</span></div>' +
            '<div class="demo-extraction__field"><span class="demo-extraction__key">V\u00e9rification :</span><span class="demo-extraction__val-ok">Conforme \u2705</span></div>' +
            '</div>' +
            '</div>' +
            '<div class="demo-extraction__footer">\u2705 7 champs extraits \u2022 0 erreur \u2022 Dur\u00e9e : 4 secondes</div>' +
            '</div>';
    }

    function generateEmailDemo(company) {
        return '<div class="demo-email">' +
            '<div class="demo-email__title">\ud83d\udce7 Emails trait\u00e9s aujourd\u2019hui</div>' +
            '<div class="demo-email__list">' +
            '<div class="demo-email__item"><div class="demo-email__from">M. Dupont</div><div class="demo-email__subject">Demande de rendez-vous</div><div class="demo-email__action"><span class="demo-badge demo-badge--green">R\u00e9pondu</span></div></div>' +
            '<div class="demo-email__item"><div class="demo-email__from">SCI Oliviers</div><div class="demo-email__subject">Documents pour AG</div><div class="demo-email__action"><span class="demo-badge demo-badge--green">Class\u00e9</span></div></div>' +
            '<div class="demo-email__item"><div class="demo-email__from">Greffe Montpellier</div><div class="demo-email__subject">Rappel d\u00e9p\u00f4t comptes</div><div class="demo-email__action"><span class="demo-badge demo-badge--orange">Transf\u00e9r\u00e9</span></div></div>' +
            '</div>' +
            '<div class="demo-email__footer">\u2705 47 emails trait\u00e9s \u2022 12 r\u00e9ponses envoy\u00e9es \u2022 3 transf\u00e9r\u00e9s</div>' +
            '</div>';
    }

    function generateAccountingDemo(company) {
        return '<div class="demo-table">' +
            '<div class="demo-table__title">\ud83d\udcb0 Journal comptable \u2014 Mars 2026</div>' +
            '<table><thead><tr><th>Date</th><th>Pi\u00e8ce</th><th>Libell\u00e9</th><th>Compte</th><th>D\u00e9bit</th><th>Cr\u00e9dit</th></tr></thead>' +
            '<tbody>' +
            '<tr><td>01/03</td><td>FA-0342</td><td>Loyer bureau Mars</td><td class="demo-account">613000</td><td>1 850,00</td><td></td></tr>' +
            '<tr><td>01/03</td><td>FA-0342</td><td>Loyer bureau Mars</td><td class="demo-account">401000</td><td></td><td>1 850,00</td></tr>' +
            '<tr><td>05/03</td><td>BQ-0089</td><td>Paiement client Dupont</td><td class="demo-account">512000</td><td>3 600,00</td><td></td></tr>' +
            '<tr><td>05/03</td><td>BQ-0089</td><td>Paiement client Dupont</td><td class="demo-account">411000</td><td></td><td>3 600,00</td></tr>' +
            '<tr><td>10/03</td><td>SA-0012</td><td>Salaires Mars</td><td class="demo-account">641000</td><td>8 200,00</td><td></td></tr>' +
            '<tr><td>10/03</td><td>SA-0012</td><td>Salaires Mars</td><td class="demo-account">421000</td><td></td><td>8 200,00</td></tr>' +
            '</tbody></table>' +
            '<div class="demo-table__footer">\u2705 6 \u00e9critures g\u00e9n\u00e9r\u00e9es \u2022 Balance \u00e9quilibr\u00e9e \u2022 0 erreur</div>' +
            '</div>';
    }

    function generateGenericDemo(company, task) {
        return '<div class="demo-generic">' +
            '<div class="demo-generic__icon">\u2705</div>' +
            '<div class="demo-generic__title">T\u00e2che termin\u00e9e</div>' +
            '<div class="demo-generic__task">' + escapeHtml(task || '') + '</div>' +
            '<div class="demo-generic__stats">' +
            '<div class="demo-generic__stat"><span class="demo-generic__stat-value">3s</span><span class="demo-generic__stat-label">Dur\u00e9e</span></div>' +
            '<div class="demo-generic__stat"><span class="demo-generic__stat-value">0</span><span class="demo-generic__stat-label">Erreurs</span></div>' +
            '<div class="demo-generic__stat"><span class="demo-generic__stat-value">\u2705</span><span class="demo-generic__stat-label">V\u00e9rifi\u00e9</span></div>' +
            '</div>' +
            '</div>';
    }

    function closeDemoModal() {
        var modal = document.getElementById('demoModal');
        if (modal) modal.classList.remove('is-open');
    }

    // ── HeyGen Video Setup ──
    function setupHeyGenVideo(videoUrl) {
        var visual = document.getElementById('heroVisual');
        var dashboard = document.getElementById('heroDashboard');
        if (!visual || !dashboard || !videoUrl) return;

        dashboard.style.display = 'none';

        var frame = document.createElement('div');
        frame.className = 'hero__video-frame';
        frame.innerHTML =
            '<div class="hero__video-frame-badge"><span class="hero__video-live-dot"></span> En direct</div>' +
            '<video class="hero__video" id="heygenVideo" src="' + videoUrl + '" autoplay muted playsinline></video>' +
            '<div class="hero__video-controls">' +
                '<button class="hero__video-playpause" id="videoPlayPause" onclick="toggleHeygenPlay()">&#9646;&#9646;</button>' +
                '<div class="hero__video-progress" id="videoProgressBar" onclick="seekHeygenVideo(event)">' +
                    '<div class="hero__video-progress-fill" id="videoProgressFill"></div>' +
                '</div>' +
                '<span class="hero__video-time" id="videoTime">0:00</span>' +
                '<button class="hero__video-unmute" id="videoUnmute" onclick="toggleHeygenSound()">&#128264;</button>' +
            '</div>';

        visual.insertBefore(frame, visual.firstChild);
    }

    // ── Navbar Scroll Effect ──
    var navbar = document.getElementById('navbar');
    var lastScroll = 0;

    function handleNavbarScroll() {
        var scrollY = window.scrollY;
        if (scrollY > 40) {
            navbar.classList.add('is-scrolled');
        } else {
            navbar.classList.remove('is-scrolled');
        }
        lastScroll = scrollY;
    }

    window.addEventListener('scroll', handleNavbarScroll, { passive: true });
    handleNavbarScroll();

    // ── Mobile Menu ──
    var burger = document.getElementById('navBurger');
    var navLinks = document.getElementById('navLinks');

    if (burger && navLinks) {
        burger.addEventListener('click', function () {
            burger.classList.toggle('is-active');
            navLinks.classList.toggle('is-open');
            document.body.style.overflow = navLinks.classList.contains('is-open') ? 'hidden' : '';
        });

        navLinks.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                burger.classList.remove('is-active');
                navLinks.classList.remove('is-open');
                document.body.style.overflow = '';
            });
        });
    }

    // ── Smooth Scroll for Anchor Links ──
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            var targetId = this.getAttribute('href');
            if (targetId === '#') return;
            var target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                var offset = navbar.offsetHeight + 20;
                var targetPosition = target.getBoundingClientRect().top + window.scrollY - offset;
                window.scrollTo({ top: targetPosition, behavior: 'smooth' });
            }
        });
    });

    // ── FAQ Accordion ──
    var faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(function (item) {
        var question = item.querySelector('.faq-item__question');
        question.addEventListener('click', function () {
            var isOpen = item.classList.contains('is-open');
            faqItems.forEach(function (other) {
                if (other !== item) {
                    other.classList.remove('is-open');
                    other.querySelector('.faq-item__question').setAttribute('aria-expanded', 'false');
                }
            });
            item.classList.toggle('is-open');
            question.setAttribute('aria-expanded', !isOpen);
        });
    });

    // ── Scroll Reveal ──
    function initScrollReveal() {
        var reveals = document.querySelectorAll('.reveal:not(.is-visible)');
        if ('IntersectionObserver' in window) {
            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
            reveals.forEach(function (el) { observer.observe(el); });
        } else {
            reveals.forEach(function (el) { el.classList.add('is-visible'); });
        }
    }

    initScrollReveal();

    // ── Staggered Reveal for Grid Items ──
    function initStaggeredReveal() {
        var grids = document.querySelectorAll('.agents__grid, .integrations__grid, .testimonials__grid, .pricing__grid');
        grids.forEach(function (grid) {
            var items = grid.querySelectorAll('.reveal');
            items.forEach(function (item, index) {
                item.style.transitionDelay = (index * 0.08) + 's';
            });
        });
    }

    initStaggeredReveal();

    // ── Form Submission ──
    var ctaForm = document.getElementById('ctaForm');
    var formSuccess = document.getElementById('formSuccess');

    if (ctaForm && formSuccess) {
        ctaForm.addEventListener('submit', function (e) {
            e.preventDefault();
            var formData = new FormData(ctaForm);
            var data = {
                name: formData.get('name'),
                email: formData.get('email'),
                phone: formData.get('phone'),
                prospectId: getProspectId() || ''
            };

            if (!data.name || !data.email || !data.phone) return;

            var submitBtn = ctaForm.querySelector('button[type="submit"]');
            var originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<span class="btn-spinner"></span> Envoi en cours...';
            submitBtn.disabled = true;
            submitBtn.style.opacity = '0.7';

            fetch('https://n8n.academiecomptable.com/webhook/bojob-demo-request', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })
            .then(function () {
                formSuccess.classList.add('is-visible');
                ctaForm.style.display = 'none';
            })
            .catch(function () {
                formSuccess.classList.add('is-visible');
                ctaForm.style.display = 'none';
            })
            .finally(function () {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                submitBtn.style.opacity = '';
            });
        });
    }

    // ── Counter Animation ──
    function animateCounters() {
        var counters = document.querySelectorAll('.hero__metric-value, .social-proof__number');
        if (!counters.length) return;
        if ('IntersectionObserver' in window) {
            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        var el = entry.target;
                        var text = el.textContent.trim();
                        var hasPlus = text.indexOf('+') !== -1;
                        var hasPercent = text.indexOf('%') !== -1;
                        var hasSlash = text.indexOf('/') !== -1;
                        if (hasSlash) { observer.unobserve(el); return; }

                        var numericPart = text.replace(/[^0-9.]/g, '');
                        var target = parseFloat(numericPart);
                        if (isNaN(target)) { observer.unobserve(el); return; }

                        var current = 0;
                        var increment = target / 40;
                        var suffix = '';
                        if (hasPlus) suffix += '+';
                        if (hasPercent) suffix += '%';

                        function step() {
                            current += increment;
                            if (current >= target) {
                                current = target;
                                el.textContent = (Number.isInteger(target) ? Math.round(current) : current.toFixed(1)) + suffix;
                                return;
                            }
                            el.textContent = Math.round(current) + suffix;
                            requestAnimationFrame(step);
                        }

                        el.textContent = '0' + suffix;
                        requestAnimationFrame(step);
                        observer.unobserve(el);
                    }
                });
            }, { threshold: 0.5 });
            counters.forEach(function (counter) { observer.observe(counter); });
        }
    }

    animateCounters();

    // ── Active Nav Link Highlighting ──
    function initActiveNavLinks() {
        var sections = document.querySelectorAll('section[id]');
        var navAnchors = document.querySelectorAll('.navbar__links a');
        if (!sections.length || !navAnchors.length) return;

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    var id = entry.target.getAttribute('id');
                    navAnchors.forEach(function (a) {
                        a.classList.remove('is-active');
                        if (a.getAttribute('href') === '#' + id) a.classList.add('is-active');
                    });
                }
            });
        }, { threshold: 0.2, rootMargin: '-80px 0px -50% 0px' });

        sections.forEach(function (section) { observer.observe(section); });
    }

    initActiveNavLinks();

    // ── Parallax on Hero Visual ──
    var heroVisual = document.querySelector('.hero__visual');
    if (heroVisual && window.innerWidth > 768) {
        window.addEventListener('mousemove', function (e) {
            var x = (e.clientX / window.innerWidth - 0.5) * 10;
            var y = (e.clientY / window.innerHeight - 0.5) * 10;
            heroVisual.style.transform = 'translate(' + x + 'px, ' + y + 'px)';
        }, { passive: true });
    }

    // ── Demo Modal Close ──
    var demoModalClose = document.getElementById('demoModalClose');
    var demoModalBackdrop = document.querySelector('.demo-modal__backdrop');
    if (demoModalClose) demoModalClose.addEventListener('click', closeDemoModal);
    if (demoModalBackdrop) demoModalBackdrop.addEventListener('click', closeDemoModal);

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeDemoModal();
    });

    // ── Chat Bubble ──
    var chatBubbleBtn = document.getElementById('chatBubbleBtn');
    var chatPanel = document.getElementById('chatPanel');
    var chatPanelClose = document.getElementById('chatPanelClose');
    var chatInput = document.getElementById('chatInput');
    var chatSend = document.getElementById('chatSend');
    var chatMessages = document.getElementById('chatMessages');

    if (chatBubbleBtn && chatPanel) {
        chatBubbleBtn.addEventListener('click', function () {
            chatPanel.classList.toggle('is-open');
            if (chatPanel.classList.contains('is-open') && chatInput) {
                chatInput.focus();
            }
        });

        if (chatPanelClose) {
            chatPanelClose.addEventListener('click', function () {
                chatPanel.classList.remove('is-open');
            });
        }

        function sendChatMessage() {
            if (!chatInput || !chatMessages) return;
            var msg = chatInput.value.trim();
            if (!msg) return;

            var userDiv = document.createElement('div');
            userDiv.className = 'chat-msg chat-msg--user';
            userDiv.textContent = msg;
            chatMessages.appendChild(userDiv);
            chatInput.value = '';
            chatMessages.scrollTop = chatMessages.scrollHeight;

            var loadingDiv = document.createElement('div');
            loadingDiv.className = 'chat-msg chat-msg--bot chat-msg--loading';
            loadingDiv.innerHTML = '<span class="chat-dots"><span>.</span><span>.</span><span>.</span></span>';
            chatMessages.appendChild(loadingDiv);
            chatMessages.scrollTop = chatMessages.scrollHeight;

            fetch('https://n8n.academiecomptable.com/webhook/ia-assistant-chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: msg,
                    company: (window.__prospectData && window.__prospectData.company) || '',
                    prospectId: getProspectId() || ''
                })
            })
            .then(function (res) { return res.text(); })
            .then(function (reply) {
                loadingDiv.remove();
                var botDiv = document.createElement('div');
                botDiv.className = 'chat-msg chat-msg--bot';
                botDiv.innerHTML = fixAccents(reply);
                chatMessages.appendChild(botDiv);
                chatMessages.scrollTop = chatMessages.scrollHeight;
            })
            .catch(function () {
                loadingDiv.remove();
                var errDiv = document.createElement('div');
                errDiv.className = 'chat-msg chat-msg--bot';
                errDiv.textContent = 'Désolé, une erreur est survenue. Réessayez.';
                chatMessages.appendChild(errDiv);
                chatMessages.scrollTop = chatMessages.scrollHeight;
            });
        }

        if (chatSend) chatSend.addEventListener('click', sendChatMessage);
        if (chatInput) {
            chatInput.addEventListener('keydown', function (e) {
                if (e.key === 'Enter') sendChatMessage();
            });
        }
    }

    // ── Fallback Search Bar ──
    var fallbackBtn = document.getElementById('fallbackBtn');
    var fallbackInput = document.getElementById('fallbackInput');
    if (fallbackBtn && fallbackInput) {
        fallbackBtn.addEventListener('click', function () {
            var val = fallbackInput.value.trim();
            if (val) {
                // For future use: redirect to prospect page
                alert('Fonctionnalité bientôt disponible. Contactez-nous pour une analyse personnalisée de ' + val + '.');
            }
        });
        fallbackInput.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') fallbackBtn.click();
        });
    }

    // ── Initialize: Load Prospect Data ──
    var prospectId = getProspectId();

    // Store prospect ID in sessionStorage so agent pages can link back
    if (prospectId) {
        try { sessionStorage.setItem('bojob_prospect', prospectId); } catch(e) {}
    }

    if (prospectId) {
        // Hide fallback search, show personalized sections
        var fallbackSearch = document.getElementById('fallbackSearch');
        if (fallbackSearch) fallbackSearch.style.display = 'none';

        // Check HeyGen video independently (don't let data failure block video)
        checkAsset('assets/' + prospectId + '_heygen.mp4').then(function (videoUrl) {
            if (videoUrl) {
                setupHeyGenVideo(videoUrl);
            }
        });

        // Load prospect data separately
        fetchProspectData(prospectId).then(function (data) {
            window.__prospectData = data;
            populatePage(data, prospectId);

            // Check if live demos exist for this prospect
            var demosSection = document.getElementById('live-demos');
            if (demosSection) {
                var demosAvailable = ['avex-montpellier'];
                if (demosAvailable.indexOf(prospectId) >= 0) {
                    demosSection.style.display = 'block';
                    var demosCompany = document.getElementById('demosCompanyName');
                    if (demosCompany) demosCompany.textContent = data.company || 'vous';

                    // Load first iframe (Instagram)
                    var firstIframe = demosSection.querySelector('.demo-frame:not([style*="display:none"]) .demo-iframe');
                    if (firstIframe && firstIframe.dataset.src) {
                        firstIframe.src = firstIframe.dataset.src;
                    }

                    // Tab switching
                    var tabs = demosSection.querySelectorAll('.demo-tab');
                    tabs.forEach(function (tab) {
                        tab.addEventListener('click', function () {
                            tabs.forEach(function (t) {
                                t.style.background = 'rgba(255,255,255,0.03)';
                                t.style.color = '#a8a29e';
                                t.style.borderColor = 'rgba(255,255,255,0.1)';
                                t.classList.remove('active');
                            });
                            tab.style.background = 'rgba(232,119,58,0.15)';
                            tab.style.color = '#e8773a';
                            tab.classList.add('active');

                            var demoId = tab.dataset.demo;
                            demosSection.querySelectorAll('.demo-frame').forEach(function (frame) {
                                frame.style.display = 'none';
                            });
                            var target = document.getElementById('demo-' + demoId);
                            if (target) {
                                target.style.display = 'block';
                                // Lazy load iframe
                                var iframe = target.querySelector('.demo-iframe');
                                if (iframe && !iframe.src && iframe.dataset.src) {
                                    iframe.src = iframe.dataset.src;
                                }
                            }
                        });
                    });
                }
            }
        }).catch(function (err) {
            console.warn('Failed to load prospect data:', err);
            window.__prospectData = SAMPLE_DATA;
            populatePage(SAMPLE_DATA, null);
        });
    } else {
        // No prospect ID: show generic homepage with sample data
        window.__prospectData = SAMPLE_DATA;
        populatePage(SAMPLE_DATA, null);

        // Swap hero text for generic version
        var heroTitle = document.getElementById('heroTitle');
        var heroSubtitle = document.getElementById('heroSubtitle');
        var heroBadge = document.getElementById('heroBadge');
        if (heroTitle) heroTitle.innerHTML = 'Vos assistants IA,<br>pr\u00eats \u00e0 travailler.';
        if (heroSubtitle) heroSubtitle.textContent = '9 agents sp\u00e9cialis\u00e9s qui automatisent vos t\u00e2ches administratives, comptables, juridiques et commerciales. 24h/24, pour une fraction du co\u00fbt d\u2019un salari\u00e9.';
        if (heroBadge) heroBadge.innerHTML = '\u2728 D\u00e9couvrez Bojob';

        // Show fallback search as inline element (not overlay)
        var fallbackSearch = document.getElementById('fallbackSearch');
        if (fallbackSearch) {
            fallbackSearch.style.display = 'flex';
            fallbackSearch.classList.add('fallback-search--inline');
        }

        // Hide website analysis section (no prospect to analyze)
        var websiteSection = document.getElementById('website-analysis');
        if (websiteSection) websiteSection.style.display = 'none';

        // Update CTA for generic
        var heroCtaAnalysis = document.getElementById('heroCtaAnalysis');
        if (heroCtaAnalysis) {
            heroCtaAnalysis.textContent = 'D\u00e9couvrir les agents \u2192';
            heroCtaAnalysis.href = '#agents';
        }
    }

})();

// Global functions for HeyGen video controls
function toggleHeygenSound() {
    var video = document.getElementById('heygenVideo');
    var btn = document.getElementById('videoUnmute');
    if (!video || !btn) return;
    if (video.muted) {
        video.muted = false;
        btn.innerHTML = '&#128266;';
    } else {
        video.muted = true;
        btn.innerHTML = '&#128264;';
    }
}

function toggleHeygenPlay() {
    var video = document.getElementById('heygenVideo');
    var btn = document.getElementById('videoPlayPause');
    if (!video || !btn) return;
    if (video.paused) {
        video.play();
        btn.innerHTML = '&#9646;&#9646;';
    } else {
        video.pause();
        btn.innerHTML = '&#9654;';
    }
}

function seekHeygenVideo(e) {
    var video = document.getElementById('heygenVideo');
    var bar = document.getElementById('videoProgressBar');
    if (!video || !bar) return;
    var rect = bar.getBoundingClientRect();
    var pct = (e.clientX - rect.left) / rect.width;
    video.currentTime = pct * video.duration;
}

// Update progress bar
(function() {
    function updateVideoProgress() {
        var video = document.getElementById('heygenVideo');
        var fill = document.getElementById('videoProgressFill');
        var timeEl = document.getElementById('videoTime');
        if (!video || !fill) { requestAnimationFrame(updateVideoProgress); return; }

        if (video.duration) {
            var pct = (video.currentTime / video.duration) * 100;
            fill.style.width = pct + '%';

            var mins = Math.floor(video.currentTime / 60);
            var secs = Math.floor(video.currentTime % 60);
            if (timeEl) timeEl.textContent = mins + ':' + (secs < 10 ? '0' : '') + secs;
        }
        requestAnimationFrame(updateVideoProgress);
    }
    updateVideoProgress();
})();
