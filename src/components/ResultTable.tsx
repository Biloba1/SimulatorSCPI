import type { AnneeData } from '../lib/calculs';
import type { Mode } from '../lib/config';

interface Props {
  annees:    AnneeData[];
  mode:      Mode;
  isMalraux: boolean;
}

const fmt = ( n: number ) =>
  new Intl.NumberFormat( 'fr-FR', {
    style:                'currency',
    currency:             'EUR',
    maximumFractionDigits: 0,
  } ).format( n );

export default function ResultTable( { annees, mode, isMalraux }: Props ) {
  return (
    <div className="bpce-sim__table-wrap">
      <h3 className="bpce-sim__section-title">Détail annuel</h3>
      <div className="bpce-sim__table-scroll">
        <table className="bpce-sim__table">
          <thead>
            <tr>
              <th>Année</th>
              <th>Valeur des parts</th>
              { mode === 'pleine-propriete' && <th>Revenu annuel</th> }
              { mode === 'pleine-propriete' && <th>Cumul revenus</th> }
              { isMalraux                   && <th>Avantage fiscal cumulé</th> }
              <th>Valeur totale</th>
            </tr>
          </thead>
          <tbody>
            { annees.map( ( a ) => (
              <tr key={ a.annee }>
                <td>An { a.annee }</td>
                <td>{ fmt( a.valeurParts ) }</td>
                { mode === 'pleine-propriete' && <td>{ fmt( a.revenuAnnuel ) }</td> }
                { mode === 'pleine-propriete' && <td>{ fmt( a.cumulRevenus ) }</td> }
                { isMalraux                   && <td>{ fmt( a.avantFiscal ) }</td> }
                <td className="bpce-sim__table-total">{ fmt( a.valeurTotale ) }</td>
              </tr>
            ) ) }
          </tbody>
        </table>
      </div>
    </div>
  );
}
