# BoJob — Spécifications techniques & fonctionnelles

**Projet** : BoJob — OS entreprise IA pour TPE/PME
**Fondateur** : Joph-Smith Mbani, expert-comptable mémorialiste
**Site live** : https://bojob.academiecomptable.com
**Repo** : https://github.com/LEPARVENU70/bojob
**Statut** : Alpha — landing + cockpit démo live, backend orchestré via n8n
**Dernière mise à jour** : 2026-04-13

---

## 1. Vision produit

BoJob est un **système d'exploitation d'entreprise IA** destiné aux TPE/PME. Il orchestre en un seul système :

- **Acquisition & communication** (prospection, contenus, réponses clients)
- **Administratif & RH** (devis, contrats, suivi équipes)
- **Facturation & encaissement** (émission, relance, réconciliation bancaire)
- **Trésorerie & pilotage** (cash, indicateurs, anticipation)

Évolution cible : d'outil opérationnel → infrastructure financière complète (paiements, trésorerie, services bancaires).

**Positionnement** : pas un SaaS de plus, mais un **OS** où chaque brique (BoBilan, BoPay) est un module.

**Promesse** : *"La libération par la maîtrise."* — rendre aux dirigeants le temps, le cash et le contrôle sans embaucher.

---

## 2. Cibles

| Segment | Profil type | Besoin principal |
|---|---|---|
| **TPE service** | Dirigeant seul + 1-5 équipiers | Libérer du temps admin/facturation |
| **PME 10-50** | DG/DAF | Piloter cash et automatiser l'opérationnel |
| **Cabinets EC/DAF externalisés** | Expert-comptable | Proposer BoBilan en marque blanche |

Secteurs initiaux démo : BTP, restauration, immobilier, santé, commerce, services B2B (via scraping d'offres d'emploi publiques).

---

## 3. Écosystème produits

| Produit | Rôle | Statut |
|---|---|---|
| **BoJob** | OS chapeau, orchestration IA, feed public | Alpha — landing + cockpit |
| **BoBilan** | Simulateur autonomie comptable SaaS | ✅ Production (bobilan.academiecomptable.com) |
| **BoPay** | SoftPOS paiements mobile (Tap to Pay) | Phase 1 simulation |
| **BoDec** | Outil IA de préparation examen DEC | Non démarré |

---

## 4. Architecture technique

### 4.1 Stack

| Couche | Technologie |
|---|---|
| **Frontend** | HTML/CSS/JS statique (pas de framework), déployé sur Netlify |
| **Orchestration** | n8n (self-hosted, Docker) sur DigitalOcean droplet `46.101.192.218` |
| **Reverse proxy** | Caddy (HTTPS auto) |
| **Base de données** | Supabase (Postgres + Auth + Storage) |
| **Email transactionnel** | Resend |
| **Paiements** | Stripe (live) |
| **DNS** | Netlify DNS (zone `6991f8e4d8fdfc8fba94af9e`) |
| **Hébergement vidéos** | Assets locaux `/assets/` (MP4) |
| **Génération vidéos** | HeyGen (avatars IA), Kling 3.0 (animations), ElevenLabs (voix) |
| **Scraping/données** | Apify, Clay, data.gouv.fr, Pappers |

### 4.2 Structure du repo

```
bojob/
├── index.html              # Landing page publique
├── cockpit.html            # Dashboard prospect hyper-personnalisé
├── integrations.html       # Liste des intégrations IA
├── agents/                 # 9 pages agents IA (charly, elio, john, julia, lou, manue, mickael, rony, tom)
├── demo/                   # Démos modulaires (chatbot, instagram, linkedin, seo)
├── assets/                 # Vidéos slides, avatars HeyGen, voix
├── css/                    # style.css, agents.css, integrations.css
├── js/app.js               # Logique frontend (fetch prospect, fallback, UI)
├── scripts/                # generate-heygen-video.py
└── workflows/              # n8n exports (JSON)
```

### 4.3 Endpoints n8n consommés

| Endpoint | Méthode | Rôle |
|---|---|---|
| `n8n.academiecomptable.com/webhook/prospect-data?id=X` | GET | Récupère les données hyper-personnalisées d'un prospect (cockpit) |
| `n8n.academiecomptable.com/webhook/bojob-demo-request` | POST | Capture les demandes de démo depuis la landing |
| `n8n.academiecomptable.com/webhook/ia-assistant-chat` | POST | Chat IA contextualisé (assistant temps réel) |

### 4.4 Flux principaux

**Flux 1 — Visiteur froid sur landing**
`index.html` → vidéo manifeste → feed des 4 entreprises reconstituées → CTA démo → `bojob-demo-request` → n8n → email (Resend) + ligne Supabase + notif Telegram.

**Flux 2 — Prospect ciblé sur cockpit**
Email personnalisé → `cockpit.html?id=PROSPECT_ID` → `fetchProspectData(id)` → n8n retourne data scrapée (Pappers/Clay) → rendu hyper-personnalisé (logo, secteur, KPIs estimés, vidéo HeyGen face-cam dédiée).

**Flux 3 — Chat IA assistant**
Widget → `ia-assistant-chat` webhook → n8n → Claude API → réponse contextualisée + logging Supabase.

---

## 5. Fonctionnalités par page

### 5.1 `index.html` — Landing publique

- **Hero** : headline, subhead, 2 CTAs (feed / démo)
- **Vidéo manifeste** "Mr. Smith · 30s"
- **Bloc preuves** : 4 entreprises reconstituées + 3 KPIs agrégés
- **À propos** : manifeste Joph-Smith
- **Footer** : contact, LinkedIn

### 5.2 `cockpit.html` — Dashboard prospect

- Fetch dynamique des données prospect via ID en query string
- Affichage personnalisé : nom entreprise, secteur, logo, adresse, dirigeant
- Vidéo HeyGen dédiée (Mr. Smith s'adressant nommément au prospect)
- Simulation de gains : heures économisées, cash débloqué, pression levée
- Fallback propre si données indisponibles (correction mojibake incluse)
- CTA de conversion : prise de RDV 15 min

### 5.3 `integrations.html`

Vitrine des connecteurs disponibles : Gmail, GCal, Stripe, Supabase, Airtable, n8n, HeyGen, ElevenLabs, LinkedIn, Apify, Clay, data.gouv.fr, Pappers, etc.

### 5.4 `agents/*.html`

9 fiches agents IA spécialisés — chacun avec une mission (prospection, facturation, relance, RH, contenu, SEO, support, analyse, pilotage).

| Agent | Spécialité (indicative) |
|---|---|
| Charly, Elio, John, Julia, Lou, Manue, Mickael, Rony, Tom | Voir pages dédiées |

### 5.5 `demo/`

Démos isolées et rejouables : `chatbot/`, `instagram/`, `linkedin/`, `seo/`.

---

## 6. Modèle de données (logique, à formaliser côté Supabase)

### 6.1 `prospects`
```
id               uuid PK
company_name     text
siren            text
sector           text
city             text
director_name    text
estimated_hours  int     # heures/mois gagnées estimées
estimated_cash   int     # €/mois débloqués estimés
pain_points      text[]
video_heygen_id  text    # réf vidéo personnalisée
status           text    # cold|contacted|demo|client
source           text    # offer_scraping|linkedin|referral
created_at       timestamptz
```

### 6.2 `demo_requests`
```
id           uuid PK
prospect_id  uuid FK → prospects
email        text
name         text
message      text
utm_source   text
created_at   timestamptz
```

### 6.3 `chat_sessions`
```
id           uuid PK
prospect_id  uuid FK
messages     jsonb  # [{role, content, ts}]
created_at   timestamptz
```

### 6.4 `events` (tracking)
```
id           uuid PK
prospect_id  uuid FK
event_type   text   # page_view|video_play|cta_click|demo_submit
payload      jsonb
created_at   timestamptz
```

---

## 7. Identité & design system

### 7.1 Palette

| Rôle | Valeur |
|---|---|
| Fond principal | `#0A0E1A` (bleu nuit) |
| Texte principal | `#F5F7FA` |
| Texte secondaire | `#8892A8` |
| Accent bleu | `#4A7FE6` (bleu plume) |
| Accent or discret | `#C9A961` (labels premium uniquement) |
| Grille | `rgba(255,255,255,0.04)` |

### 7.2 Typographie

- Sans-serif système pour corps
- (Cible) Serif éditorial pour headlines (Canela / GT Sectra) — à introduire
- Échelle : 72 / 48 / 32 / 22 / 16 / 14

### 7.3 Signature visuelle

- **Plume numérique** : présente en hero (passive, droite), manifeste (arrière-plan 8%), footer (micro-marque)
- **Grille fine** 0.5px opacité 4%
- **Texture grain** 3% sur fond sombre (à ajouter)

### 7.4 Tonalité

Premium, humain, ambitieux, structuré. Autorité calme. Jamais marketing cheap ni SaaS générique.

---

## 8. Intégrations externes

| Service | Usage | Status |
|---|---|---|
| **n8n** | Orchestration de tous les flux | ✅ Live |
| **Supabase** | DB, auth, storage | ✅ Live |
| **Stripe** | Paiements BoBilan | ✅ Live |
| **Resend** | Emails transactionnels | ✅ |
| **HeyGen** | Vidéos avatar personnalisées | ✅ |
| **ElevenLabs** | Voix (JophV0) | ✅ |
| **Kling 3.0** | Animations vidéo | ✅ |
| **Apify / Clay** | Scraping offres emploi, enrichissement | ✅ |
| **data.gouv.fr / Pappers** | Données légales entreprises | ✅ |
| **LinkedIn (MCP)** | Prospection, messages, recherches | ✅ |
| **Telegram Bot** | `@Bojob_Bot` — Claude Code depuis mobile | ✅ |
| **Google Calendar / Gmail / Drive** | Workflow perso fondateur | ✅ |

---

## 9. Sécurité & conformité

- **HTTPS** : Caddy (Let's Encrypt auto-renew)
- **RGPD** : collecte minimale (email + message), hébergement UE (Netlify EU + DigitalOcean FRA1)
- **Clés API** : toutes hors repo, stockées dans `C:\Users\mjoph\.claude\projects\C--Users-mjoph\memory\api_keys_mcp.md` (single source of truth)
- **Backups** : Supabase auto + export n8n workflows dans `/workflows/`
- **IA Act 2026** : audit conformité effectué 2026-03-25 (cf. `AUDIT_CONFORMITE_RGPD_IA_ACT_2026-03-25.md`)

---

## 10. KPIs publics (feed live)

| Indicateur | Valeur actuelle |
|---|---|
| Entreprises reconstituées | **4** |
| Cash débloqué cumulé | **+93 k€/mois** |
| Heures rendues aux équipes | **+309 h/mois** |

Source : simulations basées sur offres d'emploi publiques + données Pappers + estimation de gains automatisation.

---

## 11. Roadmap

### Court terme (0–30 j)
- Refonte landing (nouvelle hiérarchie hero / manifeste / feed / clôture)
- Intégration Buffer (LinkedIn OK, X à connecter) pour automatiser le feed social
- 4 nouvelles entreprises reconstituées
- Formulaire démo → Calendly direct (15 min avec Joph-Smith)

### Moyen terme (1–3 mois)
- Branchement BoBilan complet comme module BoJob
- Première version cockpit multi-tenant (auth Supabase)
- 9 agents IA opérationnels (aujourd'hui vitrine)

### Long terme (3–12 mois)
- Paiements BoPay intégrés au cockpit
- API publique BoJob
- Marque blanche pour cabinets EC/DAF
- Offre packagée 3 niveaux (Starter / Studio / Atelier)

---

## 12. Références internes

- **Memory fondateur** : `C:\Users\mjoph\.claude\projects\C--Users-mjoph\memory\bojob.md`
- **Feed state** : `memory/bojob_feed_state.md`
- **Specs HTML legacy** : `SPECIFICATIONS_BOJOB.html`, `SPECIFICATIONS_STRATEGIQUES_BOJOB.html`
- **Audit conformité** : `../AUDIT_CONFORMITE_RGPD_IA_ACT_2026-03-25.md`

---

*Document maintenu manuellement. Toute mise à jour majeure doit être reflétée ici avant PR.*
