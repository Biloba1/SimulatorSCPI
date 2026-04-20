import { useState, useMemo, useEffect } from '@wordpress/element';
import { SCPI_CONFIG } from '../lib/config';
import { calculer } from '../lib/calculs';
import type { Secteur, Mode } from '../lib/config';
import ResultKPIs  from './ResultKPIs';
import ResultGraph from './ResultGraph';
import Disclaimer  from './Disclaimer';
import '../styles/simulateur.css';

type Categorie = 'rendement' | 'defiscalisation';

const SECTEURS_RENDEMENT: Secteur[] = [ 'bureaux', 'commerces', 'activites' ];

function sliderPct( value: number, min: number, max: number ): string {
  return `${ Math.round( ( ( value - min ) / ( max - min ) ) * 100 ) }%`;
}

const fmt = ( n: number ) =>
  new Intl.NumberFormat( 'fr-FR', {
    style:                'currency',
    currency:             'EUR',
    maximumFractionDigits: 0,
  } ).format( n );

export default function Simulateur() {
  const [ categorie, setCategorie ] = useState<Categorie>( 'rendement' );
  const [ secteur,   setSecteur   ] = useState<Secteur | null>( null );
  const [ mode,      setMode      ] = useState<Mode | null>( null );
  const [ duree,     setDuree     ] = useState<number>( 10 );
  const [ montant,   setMontant   ] = useState<number>( 5000 );

  const config     = secteur ? SCPI_CONFIG[ secteur ] : null;
  const modeConfig = config && mode ? config.modes[ mode ] : null;

  useEffect( () => {
    if ( categorie === 'defiscalisation' ) {
      setSecteur( 'malraux' );
    } else {
      setSecteur( null );
    }
    setMode( null );
  }, [ categorie ] );

  useEffect( () => { setMode( null ); }, [ secteur ] );

  useEffect( () => {
    if ( modeConfig ) {
      setDuree( ( p ) => Math.max( modeConfig.dureeMin, Math.min( p, modeConfig.dureeMax ) ) );
      setMontant( ( p ) => p < modeConfig.montantMin ? modeConfig.montantMin : p );
    }
  }, [ modeConfig ] );

  const resultat = useMemo( () => {
    if ( ! secteur || ! mode || ! modeConfig || ! config ) return null;
    if ( montant < modeConfig.montantMin )                  return null;
    return calculer( secteur, mode, montant, duree, config.tauxDistribution, !! config.isMalraux );
  }, [ secteur, mode, montant, duree, config, modeConfig ] );

  return (
    <div className="ald-sim">
      <Disclaimer />

      <div className="ald-sim__body">

        {/* ===== PANNEAU GAUCHE : MON PROJET ===== */}
        <div className="ald-sim__panel">
          <h2 className="ald-sim__panel-title">MON PROJET</h2>

          {/* Catégorie */}
          <div className="ald-sim__section">
            <div className="ald-sim__field-label">
              Type de SCPI <span className="ald-info">ⓘ</span>
            </div>
            <div className="ald-sim__radio-group">
              { ( [ 'rendement', 'defiscalisation' ] as Categorie[] ).map( ( c ) => (
                <label
                  key={ c }
                  className={ `ald-sim__radio-label ${ categorie === c ? 'active' : '' }` }
                  onClick={ () => setCategorie( c ) }
                >
                  <input type="radio" name="categorie" readOnly checked={ categorie === c } />
                  <span className="ald-sim__radio-dot" />
                  { c === 'rendement' ? 'SCPI de Rendement' : 'SCPI de Défiscalisation' }
                </label>
              ) ) }
            </div>
          </div>

          {/* Secteur (rendement uniquement) */}
          { categorie === 'rendement' && (
            <div className="ald-sim__section">
              <div className="ald-sim__field-label">SCPI <span className="ald-info">ⓘ</span></div>
              <div className="ald-sim__radio-group">
                { SECTEURS_RENDEMENT.map( ( s ) => (
                  <label
                    key={ s }
                    className={ `ald-sim__radio-label ${ secteur === s ? 'active' : '' }` }
                    onClick={ () => setSecteur( s ) }
                  >
                    <input type="radio" name="secteur" readOnly checked={ secteur === s } />
                    <span className="ald-sim__radio-dot" />
                    { SCPI_CONFIG[ s ].label }
                  </label>
                ) ) }
              </div>
            </div>
          ) }

          {/* Badge Malraux */}
          { categorie === 'defiscalisation' && (
            <div className="ald-sim__section">
              <div className="ald-sim__field-label">SCPI sélectionnée</div>
              <div className="ald-sim__scpi-cards" style={ { gridTemplateColumns: '1fr' } }>
                <div className="ald-sim__scpi-card">
                  <div className="ald-sim__card-icon">🏛️</div>
                  <div className="ald-sim__card-title">Défiscalisation</div>
                  <div className="ald-sim__card-value">SCPI Malraux — réduction 30%</div>
                </div>
              </div>
            </div>
          ) }

          {/* Info taux SCPI sélectionnée */}
          { config && (
            <div className="ald-sim__scpi-cards">
              <div className="ald-sim__scpi-card">
                <div className="ald-sim__card-icon">📈</div>
                <div className="ald-sim__card-title">Taux de distribution</div>
                <div className="ald-sim__card-value">
                  { ( config.tauxDistribution * 100 ).toFixed( 1 ) }% / an
                </div>
              </div>
              <div className="ald-sim__scpi-card">
                <div className="ald-sim__card-icon">🏷️</div>
                <div className="ald-sim__card-title">Catégorie</div>
                <div className="ald-sim__card-value">
                  { config.categorie === 'rendement' ? 'Rendement' : 'Défiscalisation' }
                </div>
              </div>
            </div>
          ) }

          {/* Mode d'investissement */}
          { secteur && (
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
          ) }

          {/* Durée */}
          { modeConfig && (
            <div className="ald-sim__section">
              <div className="ald-sim__field-header">
                <div className="ald-sim__field-label">
                  Durée d'investissement <span className="ald-info">ⓘ</span>
                </div>
                <div className="ald-sim__value-badge">{ duree } ans</div>
              </div>
              <input
                type="range"
                className="ald-sim__slider"
                min={ modeConfig.dureeMin }
                max={ modeConfig.dureeMax }
                step={ 1 }
                value={ duree }
                style={ { '--slider-pct': sliderPct( duree, modeConfig.dureeMin, modeConfig.dureeMax ) } as React.CSSProperties }
                onChange={ ( e ) => setDuree( Number( e.target.value ) ) }
              />
              <div className="ald-sim__slider-labels">
                <span>{ modeConfig.dureeMin } an{ modeConfig.dureeMin > 1 ? 's' : '' }</span>
                <span>{ modeConfig.dureeMax } ans</span>
              </div>
            </div>
          ) }

          {/* Montant */}
          { modeConfig && (
            <div className="ald-sim__section">
              <div className="ald-sim__field-header">
                <div className="ald-sim__field-label">
                  Montant de l'investissement <span className="ald-info">ⓘ</span>
                </div>
                <div className="ald-sim__input-inline">
                  <input
                    type="number"
                    min={ modeConfig.montantMin }
                    max={ 500_000 }
                    step={ 1000 }
                    value={ montant }
                    onChange={ ( e ) => setMontant( Number( e.target.value ) ) }
                  />
                  <span>€</span>
                </div>
              </div>
              <input
                type="range"
                className="ald-sim__slider"
                min={ modeConfig.montantMin }
                max={ 500_000 }
                step={ 1000 }
                value={ montant }
                style={ { '--slider-pct': sliderPct( montant, modeConfig.montantMin, 500_000 ) } as React.CSSProperties }
                onChange={ ( e ) => setMontant( Number( e.target.value ) ) }
              />
              <div className="ald-sim__slider-labels">
                <span>{ fmt( modeConfig.montantMin ) }</span>
                <span>500 000 €</span>
              </div>
              { montant < modeConfig.montantMin && montant > 0 && (
                <p style={ { fontSize: 12, color: '#E53935', margin: 0 } }>
                  Montant minimum : { fmt( modeConfig.montantMin ) }
                </p>
              ) }
            </div>
          ) }

          {/* Risques */}
          { config && (
            <>
              <div className="ald-sim__section-title">RISQUES</div>
              <div className="ald-sim__section">
                <div className="ald-sim__risk-scale">
                  { [ 1, 2, 3, 4, 5, 6, 7 ].map( ( n ) => (
                    <div
                      key={ n }
                      className={ `ald-sim__risk-item ${ n === 3 ? 'current' : n < 3 ? 'active' : '' }` }
                    >
                      { n }
                    </div>
                  ) ) }
                </div>
                <div className="ald-sim__risk-labels">
                  <span>Risque faible</span>
                  <span>Risque élevé</span>
                </div>
              </div>
            </>
          ) }
        </div>

        {/* ===== PANNEAU DROIT : MES RÉSULTATS ===== */}
        <div className="ald-sim__panel">
          <h2 className="ald-sim__panel-title">
            MES RÉSULTATS <span className="ald-info">ⓘ</span>
          </h2>
          <p className="ald-sim__text-note" style={ { marginTop: -10 } }>
            L'ensemble de ces résultats sont sur la base d'une simulation et ne sont pas garantis.
          </p>

          { resultat ? (
            <>
              <ResultKPIs
                resultat={ resultat }
                mode={ mode! }
                duree={ duree }
              />
              <ResultGraph
                annees={ resultat.annees }
                mode={ mode! }
                isMalraux={ !! config?.isMalraux }
                duree={ duree }
                prixAchat={ resultat.prixAchat }
              />
            </>
          ) : (
            <div className="ald-sim__placeholder">
              <div className="ald-sim__placeholder-icon">📊</div>
              <p>Sélectionnez une SCPI et un mode d'investissement pour voir les résultats.</p>
            </div>
          ) }
        </div>

      </div>
    </div>
  );
}
