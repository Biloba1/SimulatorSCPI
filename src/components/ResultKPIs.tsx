import { PieChart, Pie, Cell, Tooltip } from 'recharts';
import type { ResultatSimulation } from '../lib/calculs';
import type { Mode } from '../lib/config';

interface Props {
  resultat: ResultatSimulation;
  mode:     Mode;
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

export default function ResultKPIs( { resultat, mode, duree }: Props ) {
  const {
    prixAchat,
    valeurFinale,
    gain,
    rendementTotal,
    revenuAnnuelMoyen,
    avantFiscalTotal,
  } = resultat;

  const dividendesMensuels = Math.round( revenuAnnuelMoyen / 12 );

  const donutData = [
    { name: 'Montant investi',     value: prixAchat },
    { name: 'Plus-value potentielle', value: Math.max( gain, 0 ) },
  ];

  return (
    <>
      {/* Montant total investi */}
      <div className="ald-sim__montant-bloc">
        <div className="ald-sim__montant-label">
          MONTANT TOTAL INVESTI <span className="ald-info">ⓘ</span>
        </div>
        <div className="ald-sim__montant-value">{ fmt( prixAchat ) }</div>
        { mode === 'nue-propriete' && resultat.decote > 0 && (
          <div className="ald-sim__parts">
            Décote de { ( resultat.decote * 100 ).toFixed( 0 ) }% appliquée
          </div>
        ) }
      </div>

      {/* Boutons CTA */}
      <div className="ald-sim__cta-group">
        <button className="ald-sim__cta-btn">⬇&nbsp; Télécharger les résultats</button>
        <button className="ald-sim__cta-btn">✉&nbsp; Contactez nous</button>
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
                <div className="ald-sim__donut-legend-value">{ fmt( prixAchat ) }</div>
                <div className="ald-sim__donut-legend-label">montant investi</div>
              </div>
            </div>
            <div className="ald-sim__donut-legend-item">
              <div className="ald-sim__donut-dot" style={ { background: NAVY } } />
              <div>
                <div className="ald-sim__donut-legend-value">{ fmt( Math.max( gain, 0 ) ) }</div>
                <div className="ald-sim__donut-legend-label">
                  plus-value potentielle <span className="ald-info">ⓘ</span>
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
            <div className="ald-sim__synth-value">{ fmt( valeurFinale ) }</div>
            <div style={ { fontSize: 12, color: '#6B7B8D' } }>
              Rendement total : { rendementTotal.toFixed( 1 ) }%
            </div>
          </div>

          { mode === 'pleine-propriete' && (
            <div className="ald-sim__synth-item">
              <div className="ald-sim__synth-label">
                ESTIMATION DES DIVIDENDES POTENTIELS MENSUELS <span className="ald-info">ⓘ</span>
              </div>
              <div className="ald-sim__synth-value">{ fmt( dividendesMensuels ) }</div>
            </div>
          ) }

          { avantFiscalTotal > 0 && (
            <div className="ald-sim__synth-item">
              <div className="ald-sim__synth-label">RÉDUCTION FISCALE MALRAUX</div>
              <div className="ald-sim__synth-value" style={ { color: '#F4A261' } }>
                { fmt( avantFiscalTotal ) }
              </div>
              <div style={ { fontSize: 12, color: '#6B7B8D' } }>30% étalé sur 4 ans</div>
            </div>
          ) }

        </div>
      </div>
    </>
  );
}
