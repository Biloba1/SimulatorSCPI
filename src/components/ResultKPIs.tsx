import { PieChart, Pie, Cell, Tooltip } from 'recharts';
import type { ResultatSimulation } from '../lib/calculs';

interface Props {
  resultat: ResultatSimulation;
  duree:    number;
}

const fmt = ( n: number ) =>
  new Intl.NumberFormat( 'fr-FR', {
    style:                'currency',
    currency:             'EUR',
    maximumFractionDigits: 0,
  } ).format( n );

const TEAL = '#2BBFB8';
const NAVY = '#1B3A5C';

export default function ResultKPIs( { resultat, duree }: Props ) {
  const { montantTotal, nbParts, capitalPotentiel, plusValue, dividendesMensuels } = resultat;

  const donutData = [
    { name: 'Montant investi',               value: Math.max( montantTotal, 0 ) },
    { name: 'Plus-value potentielle',         value: Math.max( plusValue, 0 ) },
  ];

  return (
    <>
      {/* Montant total investi */}
      <div className="ald-sim__montant-bloc">
        <div className="ald-sim__montant-label">
          MONTANT TOTAL INVESTI <span className="ald-info">ⓘ</span>
        </div>
        <div className="ald-sim__montant-value">{ fmt( montantTotal ) }</div>
        <div className="ald-sim__parts">Soit { nbParts.toLocaleString( 'fr-FR' ) } parts</div>
      </div>

      {/* Boutons CTA */}
      <div className="ald-sim__cta-group">
        <button className="ald-sim__cta-btn">
          ⬇&nbsp; Télécharger les résultats
        </button>
        <button className="ald-sim__cta-btn">
          ✉&nbsp; Contactez nous
        </button>
      </div>

      {/* Donut capital potentiel */}
      <div className="ald-sim__section">
        <div className="ald-sim__result-section-title">
          CAPITAL POTENTIEL SUR { duree } ANS
        </div>
        <div className="ald-sim__donut-bloc">
          <PieChart width={ 160 } height={ 160 }>
            <Pie
              data={ donutData }
              cx="50%"
              cy="50%"
              innerRadius={ 52 }
              outerRadius={ 72 }
              dataKey="value"
              startAngle={ 90 }
              endAngle={ -270 }
              strokeWidth={ 0 }
            >
              <Cell fill={ TEAL } />
              <Cell fill={ NAVY } />
            </Pie>
            <Tooltip
              formatter={ ( value: number ) => [ fmt( value ), '' ] }
              contentStyle={ { fontSize: 12, borderRadius: 6 } }
            />
          </PieChart>

          <div className="ald-sim__donut-legend">
            <div className="ald-sim__donut-legend-item">
              <div className="ald-sim__donut-dot" style={ { background: TEAL } } />
              <div>
                <div className="ald-sim__donut-legend-value">{ fmt( montantTotal ) }</div>
                <div className="ald-sim__donut-legend-label">
                  montant investi <span className="ald-info">ⓘ</span>
                </div>
              </div>
            </div>
            <div className="ald-sim__donut-legend-item">
              <div className="ald-sim__donut-dot" style={ { background: NAVY } } />
              <div>
                <div className="ald-sim__donut-legend-value">{ fmt( Math.max( plusValue, 0 ) ) }</div>
                <div className="ald-sim__donut-legend-label">
                  plus-value potentielle à l'issue du démembrement <span className="ald-info">ⓘ</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Synthèse */}
      <div className="ald-sim__section">
        <div className="ald-sim__result-section-title">SYNTHÈSE</div>
        <div className="ald-sim__synthese">
          <div className="ald-sim__synth-item">
            <div className="ald-sim__synth-label">
              VALEUR POTENTIELLE DE MON CAPITAL À TERME <span className="ald-info">ⓘ</span>
            </div>
            <div className="ald-sim__synth-tag">Simulateur</div>
            <div className="ald-sim__synth-value">{ fmt( capitalPotentiel ) }</div>
          </div>

          <div className="ald-sim__synth-item">
            <div className="ald-sim__synth-label">
              ESTIMATION DES DIVIDENDES POTENTIELS MENSUELS <span className="ald-info">ⓘ</span>
            </div>
            <div className="ald-sim__synth-value">{ fmt( dividendesMensuels ) }</div>
          </div>
        </div>
      </div>
    </>
  );
}
