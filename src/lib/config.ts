export type Secteur = 'bureaux' | 'commerces' | 'activites' | 'malraux';
export type Mode    = 'pleine-propriete' | 'nue-propriete';

export interface ModeConfig {
  dureeMin:   number;
  dureeMax:   number;
  montantMin: number;
}

export interface SCPIConfig {
  label:             string;
  categorie:         'rendement' | 'defiscalisation';
  tauxDistribution:  number;
  isMalraux?:        boolean;
  modes:             Record<Mode, ModeConfig>;
}

export const SCPI_CONFIG: Record<Secteur, SCPIConfig> = {
  bureaux: {
    label:            'Bureaux',
    categorie:        'rendement',
    tauxDistribution: 0.05,
    modes: {
      'pleine-propriete': { dureeMin: 3,  dureeMax: 20, montantMin: 1000 },
      'nue-propriete':    { dureeMin: 1,  dureeMax: 20, montantMin: 2000 },
    },
  },
  commerces: {
    label:            'Commerces',
    categorie:        'rendement',
    tauxDistribution: 0.03,
    modes: {
      'pleine-propriete': { dureeMin: 2,  dureeMax: 20, montantMin: 3000 },
      'nue-propriete':    { dureeMin: 4,  dureeMax: 20, montantMin: 4000 },
    },
  },
  activites: {
    label:            'Activités',
    categorie:        'rendement',
    tauxDistribution: 0.04,
    modes: {
      'pleine-propriete': { dureeMin: 1,  dureeMax: 20, montantMin: 5000 },
      'nue-propriete':    { dureeMin: 3,  dureeMax: 20, montantMin: 6000 },
    },
  },
  malraux: {
    label:            'SCPI Malraux',
    categorie:        'defiscalisation',
    tauxDistribution: 0.02,
    isMalraux:        true,
    modes: {
      'pleine-propriete': { dureeMin: 5,  dureeMax: 20, montantMin: 7000 },
      'nue-propriete':    { dureeMin: 5,  dureeMax: 20, montantMin: 8000 },
    },
  },
};

/** Revalorisation annuelle des parts : 1 % */
export const TAUX_REVALORISATION = 0.01;

/** Décote nue-propriété : 2 % par an de démembrement, plafonnée à 35 % */
export const DECOTE_PAR_AN = 0.02;
export const DECOTE_MAX    = 0.35;

/** Réduction fiscale loi Malraux : 30 % étalée sur 4 ans */
export const TAUX_REDUCTION_MALRAUX = 0.30;
