# Simulateur SCPI — Documentation Développeur

Bloc Gutenberg interactif permettant de simuler un investissement SCPI (Société Civile de Placement Immobilier). Développé en React / TypeScript, packagé comme plugin WordPress.

---

## Sommaire

1. [Prérequis](#1-prérequis)
2. [Installation & démarrage local](#2-installation--démarrage-local)
3. [Structure des branches](#3-structure-des-branches)
4. [Architecture du projet](#4-architecture-du-projet)
5. [Données métier](#5-données-métier)
6. [Logique de calcul](#6-logique-de-calcul)
7. [Composants frontend](#7-composants-frontend)
8. [Styles & design system](#8-styles--design-system)
9. [Ajouter une SCPI](#9-ajouter-une-scpi)
10. [Build & déploiement](#10-build--déploiement)

---

## 1. Prérequis

| Outil | Version minimum |
|---|---|
| Node.js | 18+ |
| npm | 9+ |
| Docker Desktop | dernière version |
| Git | 2.x |

> Docker doit être **démarré** avant `wp-env start`.

---

## 2. Installation & démarrage local

```bash
# 1. Cloner le dépôt
git clone git@github.com:Biloba1/SimulatorSCPI.git
cd SimulatorSCPI

# 2. Se positionner sur la bonne branche
git checkout POC_SCPI

# 3. Installer les dépendances Node
npm install

# 4. Installer wp-env (environnement WordPress local via Docker)
npm install @wordpress/env --save-dev

# 5. Builder le bloc
npm run build

# 6. Démarrer WordPress en local
npx wp-env start
```

Une fois démarré :

| URL | Accès |
|---|---|
| `http://localhost:8888` | Site WordPress |
| `http://localhost:8888/wp-admin` | Admin WordPress |
| Login | `admin` / `password` |

### Utiliser le bloc

1. Admin → **Pages → Ajouter une page**
2. Cliquer sur **"+"** dans l'éditeur Gutenberg
3. Rechercher **"Simulateur SCPI"**
4. Insérer le bloc → **Prévisualiser dans un nouvel onglet**

### Développement en live (watch mode)

```bash
npm run start
# webpack recompile automatiquement à chaque modification
# Recharger la page dans le navigateur pour voir les changements
```

### Arrêter l'environnement

```bash
npx wp-env stop
```

---

## 3. Structure des branches

```
main
 └── DEV                  ← Logique métier BPCE (config + calculs d'origine)
      └── DEV_Front        ← Frontend design Alderan (config Comète/Activimmo)
           └── POC_SCPI    ← ✅ BRANCHE ACTIVE : données métier BPCE + front Alderan
```

| Branche | Contenu |
|---|---|
| `main` | Commit initial |
| `DEV` | Config BPCE (bureaux, commerces, activités, Malraux) + calculs |
| `DEV_Front` | Design Alderan (Comète, Activimmo) — expérimental |
| `POC_SCPI` | **Fusion** : données métier de `DEV` + design Alderan de `DEV_Front` |

---

## 4. Architecture du projet

```
SimulatorSCPI/
├── plugin.php              ← Point d'entrée WordPress (register_block_type)
├── src/
│   ├── block.json          ← Manifeste du bloc Gutenberg
│   ├── index.tsx           ← Enregistrement du bloc (éditeur)
│   ├── edit.tsx            ← Rendu dans l'éditeur Gutenberg
│   ├── save.tsx            ← Rendu statique (null = rendu dynamique)
│   ├── view.tsx            ← Hydratation React côté frontend public
│   ├── lib/
│   │   ├── config.ts       ← DONNÉES MÉTIER : types, SCPI, taux, constantes
│   │   └── calculs.ts      ← LOGIQUE DE CALCUL : fonction calculer()
│   ├── components/
│   │   ├── Simulateur.tsx  ← Composant racine (layout 2 colonnes + état global)
│   │   ├── ResultKPIs.tsx  ← Panneau droite : KPIs, donut, synthèse
│   │   ├── ResultGraph.tsx ← Graphique évolution (barres + ligne recharts)
│   │   ├── ResultTable.tsx ← Tableau détail annuel (non utilisé sur POC_SCPI)
│   │   └── Disclaimer.tsx  ← Bandeau avertissement légal
│   └── styles/
│       └── simulateur.css  ← Tous les styles (design Alderan)
├── build/                  ← Fichiers compilés (ne pas modifier à la main)
├── webpack.config.js       ← Config webpack (extend @wordpress/scripts)
└── package.json
```

### Flux de données

```
Simulateur.tsx  (état: secteur, mode, duree, montant)
      │
      ├── calculer() ← lib/calculs.ts
      │       │
      │       └── SCPI_CONFIG ← lib/config.ts
      │
      ├── ResultKPIs.tsx   (reçoit: resultat, mode, duree)
      └── ResultGraph.tsx  (reçoit: annees, mode, isMalraux, duree, prixAchat)
```

---

## 5. Données métier

Fichier : `src/lib/config.ts`

### Types

```typescript
type Secteur = 'bureaux' | 'commerces' | 'activites' | 'malraux';
type Mode    = 'pleine-propriete' | 'nue-propriete';
```

### SCPI disponibles

| Secteur | Label | Catégorie | Taux distribution | Mode PP durée | Mode NP durée | Montant min PP | Montant min NP |
|---|---|---|---|---|---|---|---|
| `bureaux` | Bureaux | rendement | 5% | 3–20 ans | 1–20 ans | 1 000 € | 2 000 € |
| `commerces` | Commerces | rendement | 3% | 2–20 ans | 4–20 ans | 3 000 € | 4 000 € |
| `activites` | Activités | rendement | 4% | 1–20 ans | 3–20 ans | 5 000 € | 6 000 € |
| `malraux` | SCPI Malraux | défiscalisation | 2% | 5–20 ans | 5–20 ans | 7 000 € | 8 000 € |

### Constantes métier

| Constante | Valeur | Description |
|---|---|---|
| `TAUX_REVALORISATION` | 1% / an | Appréciation annuelle des parts |
| `DECOTE_PAR_AN` | 2% / an | Décote nue-propriété par année de démembrement |
| `DECOTE_MAX` | 35% | Plafond de la décote |
| `TAUX_REDUCTION_MALRAUX` | 30% | Réduction fiscale Malraux sur 4 ans |

---

## 6. Logique de calcul

Fichier : `src/lib/calculs.ts`

### Signature

```typescript
calculer(
  secteur:          Secteur,
  mode:             Mode,
  montant:          number,   // montant investi (€)
  duree:            number,   // durée en années
  tauxDistribution: number,   // ex: 0.05 pour 5%
  isMalraux:        boolean,
): ResultatSimulation
```

### Résultat retourné (`ResultatSimulation`)

| Champ | Description |
|---|---|
| `annees` | Tableau `AnneeData[]` — données par année pour le graphique |
| `prixAchat` | Montant réellement investi (après décote si nue-propriété) |
| `valeurFinale` | Valeur totale à l'échéance (parts + revenus + avantage fiscal) |
| `gain` | `valeurFinale - prixAchat` |
| `rendementTotal` | `gain / prixAchat × 100` (%) |
| `revenuAnnuelMoyen` | Dividendes annuels (pleine propriété uniquement) |
| `avantFiscalTotal` | Réduction fiscale Malraux cumulée |
| `decote` | Taux de décote appliqué (nue-propriété) |

### Règles métier clés

**Nue-propriété :**
- Décote = `min(duree × 2%, 35%)`
- Prix d'achat effectif = `montant × (1 - décote)`
- Aucun revenu pendant le démembrement
- La valeur des parts est calculée sur le montant nominal (pleine valeur)

**Pleine propriété :**
- Pas de décote
- Revenus annuels = `montant × tauxDistribution`

**Revalorisation des parts :**
- Chaque année : `montant × (1 + 1%)^n`

**Malraux :**
- Réduction fiscale = `prixAchat × 30% / 4` par an, sur les 4 premières années

---

## 7. Composants frontend

### `Simulateur.tsx` — Composant racine

Gère tout l'état de l'application et le layout 2 colonnes.

**État :**
```typescript
categorie : 'rendement' | 'defiscalisation'
secteur   : Secteur | null
mode      : Mode | null
duree     : number    // en années
montant   : number    // en €
```

**Effets :**
- Quand `categorie` change → reset secteur + mode (Malraux auto-sélectionné en défiscalisation)
- Quand `secteur` change → reset mode
- Quand `modeConfig` change → recalibrage durée et montant dans les bornes autorisées

**Calcul :** `useMemo` déclenche `calculer()` dès que l'état est complet et valide.

---

### `ResultKPIs.tsx` — Panneau résultats

Reçoit `resultat: ResultatSimulation`, `mode: Mode`, `duree: number`.

Affiche :
1. **Montant total investi** (prixAchat) avec décote si nue-propriété
2. **Boutons CTA** : Télécharger / Contacter
3. **Donut chart** (recharts PieChart) : montant investi (teal) vs plus-value (navy)
4. **Synthèse** : valeur finale, dividendes mensuels (PP), réduction Malraux

---

### `ResultGraph.tsx` — Graphique évolution

Reçoit `annees: AnneeData[]`, `mode`, `isMalraux`, `duree`, `prixAchat`.

Affiche un `ComposedChart` recharts :
- **Barres empilées** (grises/bleues) : montant investi + cumul revenus
- **Ligne** (teal) : capital potentiel = `valeurTotale`
- Labels X : années impaires + dernière année

---

### `Disclaimer.tsx`

Bandeau légal statique. À mettre à jour avec les mentions réglementaires définitives.

---

## 8. Styles & design system

Fichier : `src/styles/simulateur.css`

Design inspiré Alderan — palette teal/navy.

### Variables CSS

```css
--ald-teal:       #2BBFB8   /* couleur principale : sliders, accents, valeurs clés */
--ald-navy:       #1B3A5C   /* titres, boutons actifs, élément secondaire donut */
--ald-bg:         #F3F5F9   /* fond des cartes info, badges */
--ald-text:       #2C3A4A   /* texte courant */
--ald-text-light: #6B7B8D   /* labels, notes, légendes */
--ald-border:     #DDE3EC   /* bordures */
```

### Layout

```
.ald-sim                     ← conteneur racine (max-width: 1140px)
  .ald-disclaimer            ← bandeau légal pleine largeur
  .ald-sim__body             ← CSS Grid 2 colonnes (1fr 1fr)
    .ald-sim__panel          ← panneau gauche (MON PROJET)
    .ald-sim__panel          ← panneau droit (MES RÉSULTATS)
```

**Breakpoint responsive :** `≤ 860px` → passage en colonne unique.

---

## 9. Ajouter une SCPI

1. Ajouter le secteur dans `src/lib/config.ts` :

```typescript
// 1. Étendre le type
type Secteur = 'bureaux' | 'commerces' | 'activites' | 'malraux' | 'mon-nouveau-secteur';

// 2. Ajouter la config
'mon-nouveau-secteur': {
  label:            'Ma nouvelle SCPI',
  categorie:        'rendement',
  tauxDistribution: 0.045,       // 4,5%
  modes: {
    'pleine-propriete': { dureeMin: 3, dureeMax: 20, montantMin: 2000 },
    'nue-propriete':    { dureeMin: 5, dureeMax: 20, montantMin: 3000 },
  },
},
```

2. Si c'est une SCPI de rendement, l'ajouter dans `Simulateur.tsx` :

```typescript
const SECTEURS_RENDEMENT: Secteur[] = [ 'bureaux', 'commerces', 'activites', 'mon-nouveau-secteur' ];
```

3. Builder : `npm run build`

---

## 10. Build & déploiement

### Commandes disponibles

```bash
npm run build        # build production (génère /build)
npm run start        # watch mode développement
npm run packages-update  # mettre à jour @wordpress/scripts
```

### Déploiement sur WordPress

Copier le dossier entier dans `wp-content/plugins/` du site cible :

```bash
# Exemple via rsync
rsync -av --exclude node_modules --exclude .git \
  ./ user@server:/var/www/html/wp-content/plugins/simulateur-scpi-bpce/
```

Puis activer le plugin dans **Admin → Extensions**.

---

## Points d'attention pour la suite

- [ ] `ResultTable.tsx` existe mais n'est pas utilisé sur `POC_SCPI` — à intégrer si besoin d'un tableau détail annuel
- [ ] Les boutons "Télécharger" et "Contacter" sont des placeholders — à brancher sur des actions réelles
- [ ] Le niveau de risque SRI est hardcodé à 3 dans `Simulateur.tsx` — à déplacer dans `config.ts` par SCPI
- [ ] Pas d'épargne programmée sur `POC_SCPI` (présente sur `DEV_Front`) — à porter si besoin
- [ ] `plugin.php` porte encore le nom "BPCE" — à renommer selon le client final
