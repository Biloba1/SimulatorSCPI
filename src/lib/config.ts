export type SCPI             = 'comete' | 'activimmo';
export type Mode             = 'pleine-propriete' | 'nue-propriete';
export type FrequenceEpargne = 'mensuelle' | 'trimestrielle' | 'semestrielle';

export interface SCPIConfig {
  label:                    string;
  prixSouscription:         number;   // € / part
  valeurRetrait:            number;   // € / part
  debutJouissance:          string;
  tauxDistributionOfficiel: number;   // taux annoncé (ex: 6 %)
  tauxDistributionDefaut:   number;   // pré-sélection slider (ex: 4,9 %)
  tauxMin:                  number;
  tauxMax:                  number;
  dureeMin:                 number;   // démembrement min (ans)
  dureeMax:                 number;
  montantMin:               number;
  montantMax:               number;
  risque:                   number;   // SRI 1-7
}

export const SCPI_CONFIG: Record<SCPI, SCPIConfig> = {
  comete: {
    label:                    'SCPI Comète',
    prixSouscription:         150,
    valeurRetrait:            225,
    debutJouissance:          'Premier jour du 3ème mois suivant la souscription',
    tauxDistributionOfficiel: 0.06,
    tauxDistributionDefaut:   0.049,
    tauxMin:                  0.01,
    tauxMax:                  0.10,
    dureeMin:                 3,
    dureeMax:                 20,
    montantMin:               1500,
    montantMax:               500_000,
    risque:                   3,
  },
  activimmo: {
    label:                    'SCPI Activimmo',
    prixSouscription:         204,
    valeurRetrait:            193.80,
    debutJouissance:          'Premier jour du 2ème mois suivant la souscription',
    tauxDistributionOfficiel: 0.0564,
    tauxDistributionDefaut:   0.049,
    tauxMin:                  0.01,
    tauxMax:                  0.10,
    dureeMin:                 3,
    dureeMax:                 20,
    montantMin:               1000,
    montantMax:               500_000,
    risque:                   3,
  },
};

/** Revalorisation annuelle des parts : 1 % */
export const TAUX_REVALORISATION = 0.01;

/** Décote nue-propriété : 2 % par an de démembrement, plafonnée à 35 % */
export const DECOTE_PAR_AN = 0.02;
export const DECOTE_MAX    = 0.35;
