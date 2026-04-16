import { useState, useMemo } from '@wordpress/element';
import { SCPI_CONFIG } from '../lib/config';
import { versementsParAn } from '../lib/calculs';
import { calculer } from '../lib/calculs';
import type { SCPI, Mode, FrequenceEpargne } from '../lib/config';
import ResultKPIs  from './ResultKPIs';
import ResultGraph from './ResultGraph';
import Disclaimer  from './Disclaimer';
import '../styles/simulateur.css';

const SCPIS: SCPI[] = [ 'comete', 'activimmo' ];

function sliderPct( value: number, min: number, max: number ): string {
  return `${ Math.round( ( ( value - min ) / ( max - min ) ) * 100 ) }%`;
}

function fmt( n: number ): string {
  return new Intl.NumberFormat( 'fr-FR', {
    style:                'currency',
    currency:             'EUR',
    maximumFractionDigits: 0,
  } ).format( n );
}

export default function Simulateur() {
  const [ scpi,     setScpi     ] = useState<SCPI>( 'comete' );
  const [ mode,     setMode     ] = useState<Mode>( 'nue-propriete' );
  const [ duree,    setDuree    ] = useState<number>( 15 );
  const [ montant,  setMontant  ] = useState<number>( 5000 );
  const [ taux,     setTaux     ] = useState<number>( 0.049 );
  const [ epargne,  setEpargne  ] = useState<number>( 750 );
  const [ freq,     setFreq     ] = useState<FrequenceEpargne>( 'semestrielle' );

  const config = SCPI_CONFIG[ scpi ];

  const resultat = useMemo( () =>
    calculer( scpi, mode, montant, duree, taux, epargne, freq ),
    [ scpi, mode, montant, duree, taux, epargne, freq ],
  );

  return (
    <div className="ald-sim">
      <Disclaimer />

      <div className="ald-sim__body">

        {/* ===== PANNEAU GAUCHE : MON PROJET ===== */}
        <div className="ald-sim__panel">
          <h2 className="ald-sim__panel-title">MON PROJET</h2>

          {/* SCPI */}
          <div className="ald-sim__section">
            <div className="ald-sim__field-label">
              SCPI <span className="ald-info">ⓘ</span>
            </div>
            <div className="ald-sim__radio-group">
              { SCPIS.map( ( s ) => (
                <label
                  key={ s }
                  className={ `ald-sim__radio-label ${ scpi === s ? 'active' : '' }` }
                  onClick={ () => setScpi( s ) }
                >
                  <input type="radio" name="scpi" readOnly checked={ scpi === s } />
                  <span className="ald-sim__radio-dot" />
                  { SCPI_CONFIG[ s ].label }
                </label>
              ) ) }
            </div>

            {/* Cartes info SCPI */}
            <div className="ald-sim__scpi-cards">
              <div className="ald-sim__scpi-card">
                <div className="ald-sim__card-icon">📋</div>
                <div className="ald-sim__card-title">Prix de souscription</div>
                <div className="ald-sim__card-value">{ config.prixSouscription } € par part</div>
              </div>
              <div className="ald-sim__scpi-card">
                <div className="ald-sim__card-icon">📅</div>
                <div className="ald-sim__card-title">Début de jouissance</div>
                <div className="ald-sim__card-value">{ config.debutJouissance }</div>
              </div>
              <div className="ald-sim__scpi-card">
                <div className="ald-sim__card-icon">💰</div>
                <div className="ald-sim__card-title">Valeur de retrait</div>
                <div className="ald-sim__card-value">
                  { config.valeurRetrait.toLocaleString( 'fr-FR', { minimumFractionDigits: 2 } ) } € par part
                </div>
              </div>
            </div>
          </div>

          {/* Mode d'investissement */}
          <div className="ald-sim__section">
            <div className="ald-sim__field-label">Investissement</div>
            <div className="ald-sim__radio-group">
              { ( [ 'pleine-propriete', 'nue-propriete' ] as Mode[] ).map( ( m ) => (
                <label
                  key={ m }
                  className={ `ald-sim__radio-label ${ mode === m ? 'active' : '' }` }
                  onClick={ () => setMode( m ) }
                >
                  <input type="radio" name="mode" readOnly checked={ mode === m } />
                  <span className="ald-sim__radio-dot" />
                  { m === 'pleine-propriete' ? 'En pleine propriété' : 'En nue propriété' }
                  <span className="ald-info">ⓘ</span>
                </label>
              ) ) }
            </div>
          </div>

          {/* Durée du démembrement (nue-propriété uniquement) */}
          { mode === 'nue-propriete' && (
            <div className="ald-sim__section">
              <div className="ald-sim__field-header">
                <div className="ald-sim__field-label">
                  Durée du démembrement <span className="ald-info">ⓘ</span>
                </div>
                <div className="ald-sim__value-badge">{ duree } ans</div>
              </div>
              <input
                type="range"
                className="ald-sim__slider"
                min={ config.dureeMin }
                max={ config.dureeMax }
                step={ 1 }
                value={ duree }
                style={ { '--slider-pct': sliderPct( duree, config.dureeMin, config.dureeMax ) } as React.CSSProperties }
                onChange={ ( e ) => setDuree( Number( e.target.value ) ) }
              />
              <div className="ald-sim__slider-labels">
                <span>{ config.dureeMin } an</span>
                <span>{ config.dureeMax } ans</span>
              </div>
            </div>
          ) }

          {/* Montant de l'investissement */}
          <div className="ald-sim__section">
            <div className="ald-sim__field-header">
              <div className="ald-sim__field-label">
                Montant de l'investissement <span className="ald-info">ⓘ</span>
              </div>
              <div className="ald-sim__input-inline">
                <input
                  type="number"
                  value={ montant }
                  min={ config.montantMin }
                  max={ config.montantMax }
                  step={ 500 }
                  onChange={ ( e ) => setMontant( Number( e.target.value ) ) }
                />
                <span>€</span>
              </div>
            </div>
            <input
              type="range"
              className="ald-sim__slider"
              min={ config.montantMin }
              max={ config.montantMax }
              step={ 500 }
              value={ montant }
              style={ { '--slider-pct': sliderPct( montant, config.montantMin, config.montantMax ) } as React.CSSProperties }
              onChange={ ( e ) => setMontant( Number( e.target.value ) ) }
            />
            <div className="ald-sim__slider-labels">
              <span>{ fmt( config.montantMin ) }</span>
              <span>{ fmt( config.montantMax ) }</span>
            </div>
          </div>

          {/* Hypothèse de rendement */}
          <div className="ald-sim__section">
            <div className="ald-sim__field-header">
              <div className="ald-sim__field-label">
                Hypothèse de rendement <span className="ald-info">ⓘ</span>
              </div>
              <div className="ald-sim__value-badge">{ ( taux * 100 ).toFixed( 1 ) }%</div>
            </div>
            <input
              type="range"
              className="ald-sim__slider"
              min={ config.tauxMin }
              max={ config.tauxMax }
              step={ 0.001 }
              value={ taux }
              style={ { '--slider-pct': sliderPct( taux, config.tauxMin, config.tauxMax ) } as React.CSSProperties }
              onChange={ ( e ) => setTaux( Number( e.target.value ) ) }
            />
            <div className="ald-sim__taux-markers">
              <span>{ ( taux * 100 ).toFixed( 1 ) }%</span>
              <span className="official">
                { ( config.tauxDistributionOfficiel * 100 ).toFixed( 1 ) }% (source ASPIM)
              </span>
            </div>
            <p className="ald-sim__rendement-note">
              L'objectif de distribution non garanti de la { config.label } de{ ' ' }
              { ( config.tauxDistributionOfficiel * 100 ).toFixed( 0 ) }% est net de frais de
              gestion et brut de fiscalité. Ces objectifs sont basés sur des projections et des
              simulations de la société de gestion. Aucune garantie que ce placement soit rentable.
            </p>
          </div>

          {/* === MES OPTIONS === */}
          <div className="ald-sim__section-title">MES OPTIONS</div>
          <p className="ald-sim__text-note">
            L'achat de parts de SCPI grâce au réinvestissement des dividendes ou aux versements
            programmés expose le souscripteur aux mêmes frais (notamment la commission de
            souscription) et aux mêmes risques qu'un achat de parts en direct. De plus, mêmes
            réinvestis, les dividendes restent assujettis à l'impôt sur le revenu.
          </p>

          {/* Épargne programmée */}
          <div className="ald-sim__section">
            <div className="ald-sim__field-header">
              <div className="ald-sim__field-label">
                Épargne programmée <span className="ald-info">ⓘ</span>
              </div>
              <div className="ald-sim__input-inline">
                <input
                  type="number"
                  value={ epargne }
                  min={ 0 }
                  max={ 10_000 }
                  step={ 50 }
                  onChange={ ( e ) => setEpargne( Number( e.target.value ) ) }
                />
                <span>€</span>
              </div>
            </div>
            <div className="ald-sim__tabs">
              { ( [ 'mensuelle', 'trimestrielle', 'semestrielle' ] as FrequenceEpargne[] ).map( ( f ) => (
                <button
                  key={ f }
                  className={ `ald-sim__tab ${ freq === f ? 'active' : '' }` }
                  onClick={ () => setFreq( f ) }
                >
                  { f.charAt( 0 ).toUpperCase() + f.slice( 1 ) }
                </button>
              ) ) }
            </div>
            <input
              type="range"
              className="ald-sim__slider"
              min={ 0 }
              max={ 10_000 }
              step={ 50 }
              value={ epargne }
              style={ { '--slider-pct': sliderPct( epargne, 0, 10_000 ) } as React.CSSProperties }
              onChange={ ( e ) => setEpargne( Number( e.target.value ) ) }
            />
            <div className="ald-sim__slider-labels">
              <span>0 €</span>
              <span>10 000 €</span>
            </div>
            { epargne > 0 && (
              <div className="ald-sim__text-note">
                Soit { versementsParAn( freq ) } versement{ versementsParAn( freq ) > 1 ? 's' : '' } de{ ' ' }
                { fmt( epargne ) } par an — { fmt( epargne * versementsParAn( freq ) * duree ) } sur{ ' ' }
                { duree } ans.
              </div>
            ) }
          </div>

          {/* === RISQUES === */}
          <div className="ald-sim__section-title">RISQUES</div>
          <div className="ald-sim__section">
            <div className="ald-sim__risk-scale">
              { [ 1, 2, 3, 4, 5, 6, 7 ].map( ( n ) => (
                <div
                  key={ n }
                  className={
                    `ald-sim__risk-item ${ n === config.risque
                      ? 'current'
                      : n < config.risque ? 'active' : '' }`
                  }
                >
                  { n }
                </div>
              ) ) }
            </div>
            <div className="ald-sim__risk-labels">
              <span>Risque faible</span>
              <span>Risque élevé</span>
            </div>
            <p className="ald-sim__text-note">
              Indicateur synthétique de risque et de performance (SRRI) : { config.risque } / 7.
              Les données historiques ne préjugent pas des performances futures.
            </p>
          </div>
        </div>

        {/* ===== PANNEAU DROIT : MES RÉSULTATS ===== */}
        <div className="ald-sim__panel">
          <h2 className="ald-sim__panel-title">
            MES RÉSULTATS <span className="ald-info">ⓘ</span>
          </h2>
          <p className="ald-sim__text-note" style={ { marginTop: -10 } }>
            L'ensemble de ces résultats sont sur la base d'une simulation et ne sont pas garantis.
          </p>

          <ResultKPIs resultat={ resultat } duree={ duree } />
          <ResultGraph annees={ resultat.annees } duree={ duree } />
        </div>

      </div>
    </div>
  );
}
