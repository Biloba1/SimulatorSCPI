import {
  TAUX_REVALORISATION,
  DECOTE_PAR_AN,
  DECOTE_MAX,
  TAUX_REDUCTION_MALRAUX,
} from './config';
import type { Secteur, Mode } from './config';

export interface AnneeData {
  annee:        number;
  valeurParts:  number;
  revenuAnnuel: number;
  cumulRevenus: number;
  avantFiscal:  number;
  valeurTotale: number;
}

export interface ResultatSimulation {
  annees:             AnneeData[];
  prixAchat:          number;
  valeurFinale:       number;
  gain:               number;
  rendementTotal:     number;
  revenuAnnuelMoyen:  number;
  avantFiscalTotal:   number;
  decote:             number;
}

export function calculer(
  secteur:          Secteur,
  mode:             Mode,
  montant:          number,
  duree:            number,
  tauxDistribution: number,
  isMalraux:        boolean,
): ResultatSimulation {
  // --- Prix d'achat ---
  const decote   = mode === 'nue-propriete'
    ? Math.min( duree * DECOTE_PAR_AN, DECOTE_MAX )
    : 0;
  const prixAchat = montant * ( 1 - decote );

  const annees: AnneeData[] = [];
  let cumulRevenus     = 0;
  let avantFiscalTotal = 0;

  for ( let n = 1; n <= duree; n++ ) {
    // Revalorisation des parts (sur le montant nominal pleine valeur)
    const valeurParts = montant * Math.pow( 1 + TAUX_REVALORISATION, n );

    // Revenus uniquement en pleine propriété
    let revenuAnnuel = 0;
    if ( mode === 'pleine-propriete' ) {
      revenuAnnuel  = montant * tauxDistribution;
      cumulRevenus += revenuAnnuel;
    }

    // Avantage fiscal Malraux : 30 % du prix d'achat étalé sur 4 ans
    if ( isMalraux && n <= 4 ) {
      avantFiscalTotal += ( prixAchat * TAUX_REDUCTION_MALRAUX ) / 4;
    }

    const valeurTotale = valeurParts + cumulRevenus + avantFiscalTotal;

    annees.push( {
      annee:        n,
      valeurParts:  Math.round( valeurParts ),
      revenuAnnuel: Math.round( revenuAnnuel ),
      cumulRevenus: Math.round( cumulRevenus ),
      avantFiscal:  Math.round( avantFiscalTotal ),
      valeurTotale: Math.round( valeurTotale ),
    } );
  }

  const derniere      = annees[ annees.length - 1 ];
  const valeurFinale  = derniere.valeurTotale;
  const gain          = valeurFinale - prixAchat;
  const rendementTotal = ( gain / prixAchat ) * 100;

  return {
    annees,
    prixAchat:         Math.round( prixAchat ),
    valeurFinale:      Math.round( valeurFinale ),
    gain:              Math.round( gain ),
    rendementTotal,
    revenuAnnuelMoyen: mode === 'pleine-propriete'
      ? Math.round( montant * tauxDistribution )
      : 0,
    avantFiscalTotal:  Math.round( avantFiscalTotal ),
    decote,
  };
}
