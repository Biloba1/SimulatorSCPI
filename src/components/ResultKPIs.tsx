import type { ResultatSimulation } from '../lib/calculs';
import type { Mode } from '../lib/config';

interface Props {
  resultat: ResultatSimulation;
  mode:     Mode;
}

const fmt = ( n: number ) =>
  new Intl.NumberFormat( 'fr-FR', {
    style:                'currency',
    currency:             'EUR',
    maximumFractionDigits: 0,
  } ).format( n );

const fmtPct = ( n: number ) => `${ n.toFixed( 1 ) } %`;

export default function ResultKPIs( { resultat, mode }: Props ) {
  const {
    prixAchat,
    valeurFinale,
    gain,
    rendementTotal,
    revenuAnnuelMoyen,
    avantFiscalTotal,
    decote,
  } = resultat;

  return (
    <div className="bpce-sim__kpis">

      <div className="bpce-sim__kpi">
        <span className="bpce-sim__kpi-label">Prix d'achat</span>
        <span className="bpce-sim__kpi-value">{ fmt( prixAchat ) }</span>
        { mode === 'nue-propriete' && (
          <span className="bpce-sim__kpi-sub">Décote de { fmtPct( decote * 100 ) }</span>
        ) }
      </div>

      <div className="bpce-sim__kpi bpce-sim__kpi--primary">
        <span className="bpce-sim__kpi-label">Valeur finale estimée</span>
        <span className="bpce-sim__kpi-value">{ fmt( valeurFinale ) }</span>
      </div>

      <div className="bpce-sim__kpi">
        <span className="bpce-sim__kpi-label">Gain total</span>
        <span className="bpce-sim__kpi-value bpce-sim__kpi-value--gain">{ fmt( gain ) }</span>
        <span className="bpce-sim__kpi-sub">{ fmtPct( rendementTotal ) } de rendement</span>
      </div>

      { mode === 'pleine-propriete' && (
        <div className="bpce-sim__kpi">
          <span className="bpce-sim__kpi-label">Revenu annuel moyen</span>
          <span className="bpce-sim__kpi-value">{ fmt( revenuAnnuelMoyen ) }</span>
        </div>
      ) }

      { avantFiscalTotal > 0 && (
        <div className="bpce-sim__kpi bpce-sim__kpi--fiscal">
          <span className="bpce-sim__kpi-label">Réduction fiscale Malraux</span>
          <span className="bpce-sim__kpi-value">{ fmt( avantFiscalTotal ) }</span>
          <span className="bpce-sim__kpi-sub">30 % étalé sur 4 ans</span>
        </div>
      ) }

    </div>
  );
}
