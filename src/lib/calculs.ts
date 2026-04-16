import {
  SCPI_CONFIG,
  TAUX_REVALORISATION,
  DECOTE_PAR_AN,
  DECOTE_MAX,
} from './config';
import type { SCPI, Mode, FrequenceEpargne } from './config';

export interface AnneeData {
  annee:           number;
  montantInvesti:  number;   // cumul investi jusqu'à cette année
  epargneCumulee:  number;   // part épargne dans le cumul
  capitalPotentiel:number;   // valeur projetée des parts
}

export interface ResultatSimulation {
  annees:              AnneeData[];
  montantTotal:        number;   // investi total (initial + épargne)
  nbParts:             number;   // arrondi 1 décimale
  capitalPotentiel:    number;   // valeur à terme
  plusValue:           number;   // plus-value potentielle
  dividendesMensuels:  number;   // projection mensuelle post-terme
}

export function versementsParAn( freq: FrequenceEpargne ): number {
  return freq === 'mensuelle' ? 12 : freq === 'trimestrielle' ? 4 : 2;
}

export function calculer(
  scpi:             SCPI,
  mode:             Mode,
  montantInitial:   number,
  duree:            number,
  tauxHypothese:    number,
  epargneMontant:   number,
  epargneFrequence: FrequenceEpargne,
): ResultatSimulation {
  const config        = SCPI_CONFIG[ scpi ];
  const vpAn          = versementsParAn( epargneFrequence );
  const epargneTotale = epargneMontant * vpAn * duree;
  const montantTotal  = montantInitial + epargneTotale;

  // Décote nue-propriété sur l'investissement initial uniquement
  const decote           = mode === 'nue-propriete'
    ? Math.min( duree * DECOTE_PAR_AN, DECOTE_MAX )
    : 0;
  const prixAchatEffectif = config.prixSouscription * ( 1 - decote );

  // Nombre de parts : initial au prix décotë + épargne au prix plein
  const partsInitiales = montantInitial / prixAchatEffectif;
  const partsEpargne   = config.prixSouscription > 0
    ? epargneTotale / config.prixSouscription
    : 0;
  const nbParts = Math.round( ( partsInitiales + partsEpargne ) * 10 ) / 10;

  // Capital potentiel : parts × prix de souscription revalorises
  const facteur        = Math.pow( 1 + TAUX_REVALORISATION, duree );
  const capitalPotentiel = Math.round( nbParts * config.prixSouscription * facteur );
  const plusValue        = capitalPotentiel - montantTotal;

  // Dividendes mensuels (projetés sur la base des parts finales)
  const dividendesMensuels = Math.round(
    nbParts * config.prixSouscription * tauxHypothese / 12,
  );

  // Données annuelles pour le graphique
  const annees: AnneeData[] = [];
  for ( let n = 1; n <= duree; n++ ) {
    const epargneAnnee    = epargneMontant * vpAn * n;
    const investi         = montantInitial + epargneAnnee;
    const partsIni        = montantInitial / prixAchatEffectif;
    const partsEpAnnee    = config.prixSouscription > 0
      ? epargneAnnee / config.prixSouscription
      : 0;
    const nbPartsAnnee    = partsIni + partsEpAnnee;
    const facteurAnnee    = Math.pow( 1 + TAUX_REVALORISATION, n );
    const capitalAnnee    = Math.round( nbPartsAnnee * config.prixSouscription * facteurAnnee );

    annees.push( {
      annee:            n,
      montantInvesti:   Math.round( investi ),
      epargneCumulee:   Math.round( epargneAnnee ),
      capitalPotentiel: capitalAnnee,
    } );
  }

  return {
    annees,
    montantTotal:       Math.round( montantTotal ),
    nbParts,
    capitalPotentiel,
    plusValue:          Math.round( plusValue ),
    dividendesMensuels,
  };
}
