import { useState, useMemo, useEffect } from '@wordpress/element';
import { SCPI_CONFIG, Secteur, Mode } from '../lib/config';
import { calculer } from '../lib/calculs';
import ResultKPIs  from './ResultKPIs';
import ResultGraph from './ResultGraph';
import ResultTable from './ResultTable';
import Disclaimer  from './Disclaimer';
import '../styles/simulateur.css';

type Categorie = 'rendement' | 'defiscalisation';

const SECTEURS_RENDEMENT: Secteur[] = [ 'bureaux', 'commerces', 'activites' ];

function formatEur( n: number ): string {
  return new Intl.NumberFormat( 'fr-FR', {
    style:                'currency',
    currency:             'EUR',
    maximumFractionDigits: 0,
  } ).format( n );
}

export default function Simulateur() {
  const [ categorie, setCategorie ] = useState<Categorie | null>( null );
  const [ secteur,   setSecteur   ] = useState<Secteur   | null>( null );
  const [ mode,      setMode      ] = useState<Mode       | null>( null );
  const [ duree,     setDuree     ] = useState<number>( 10 );
  const [ montant,   setMontant   ] = useState<number>( 0 );

  const config     = secteur ? SCPI_CONFIG[ secteur ]         : null;
  const modeConfig = config && mode ? config.modes[ mode ]    : null;

  // Reset secteur & mode quand la catégorie change
  useEffect( () => {
    if ( categorie === 'defiscalisation' ) {
      setSecteur( 'malraux' );
    } else {
      setSecteur( null );
    }
    setMode( null );
  }, [ categorie ] );

  // Reset mode quand le secteur change
  useEffect( () => {
    setMode( null );
  }, [ secteur ] );

  // Recalibrer durée et montant quand modeConfig change
  useEffect( () => {
    if ( modeConfig ) {
      setDuree( ( prev ) =>
        Math.max( modeConfig.dureeMin, Math.min( prev, modeConfig.dureeMax ) )
      );
      setMontant( ( prev ) =>
        prev < modeConfig.montantMin ? modeConfig.montantMin : prev
      );
    }
  }, [ modeConfig ] );

  const resultat = useMemo( () => {
    if ( ! secteur || ! mode || ! modeConfig || ! config ) return null;
    if ( montant < modeConfig.montantMin )                   return null;
    return calculer(
      secteur,
      mode,
      montant,
      duree,
      config.tauxDistribution,
      !! config.isMalraux,
    );
  }, [ secteur, mode, montant, duree, config, modeConfig ] );

  return (
    <div className="bpce-sim">

      {/* Header */}
      <div className="bpce-sim__header">
        <h2 className="bpce-sim__title">Simulateur SCPI</h2>
        <p className="bpce-sim__subtitle">Estimez la performance de votre investissement</p>
      </div>

      {/* Formulaire */}
      <div className="bpce-sim__form">

        {/* Étape 1 : Type de SCPI */}
        <div className="bpce-sim__step">
          <span className="bpce-sim__label">Type de SCPI</span>
          <div className="bpce-sim__btn-group">
            <button
              className={ `bpce-sim__btn ${ categorie === 'rendement' ? 'active' : '' }` }
              onClick={ () => setCategorie( 'rendement' ) }
            >
              SCPI de Rendement
            </button>
            <button
              className={ `bpce-sim__btn ${ categorie === 'defiscalisation' ? 'active' : '' }` }
              onClick={ () => setCategorie( 'defiscalisation' ) }
            >
              SCPI de Défiscalisation
            </button>
          </div>
        </div>

        {/* Étape 2 : Secteur (rendement uniquement) */}
        { categorie === 'rendement' && (
          <div className="bpce-sim__step">
            <span className="bpce-sim__label">Secteur</span>
            <div className="bpce-sim__btn-group">
              { SECTEURS_RENDEMENT.map( ( s ) => (
                <button
                  key={ s }
                  className={ `bpce-sim__btn ${ secteur === s ? 'active' : '' }` }
                  onClick={ () => setSecteur( s ) }
                >
                  { SCPI_CONFIG[ s ].label }
                </button>
              ) ) }
            </div>
          </div>
        ) }

        { /* Badge SCPI Malraux */ }
        { categorie === 'defiscalisation' && (
          <div className="bpce-sim__step">
            <span className="bpce-sim__label">SCPI sélectionnée</span>
            <div className="bpce-sim__badge">SCPI Malraux</div>
          </div>
        ) }

        {/* Étape 3 : Mode d'investissement */}
        { secteur && (
          <div className="bpce-sim__step">
            <span className="bpce-sim__label">Mode d'investissement</span>
            <div className="bpce-sim__btn-group">
              <button
                className={ `bpce-sim__btn ${ mode === 'pleine-propriete' ? 'active' : '' }` }
                onClick={ () => setMode( 'pleine-propriete' ) }
              >
                Pleine propriété
              </button>
              <button
                className={ `bpce-sim__btn ${ mode === 'nue-propriete' ? 'active' : '' }` }
                onClick={ () => setMode( 'nue-propriete' ) }
              >
                Nue-propriété
              </button>
            </div>
          </div>
        ) }

        {/* Étape 4 : Durée */}
        { modeConfig && (
          <div className="bpce-sim__step">
            <span className="bpce-sim__label">
              Durée d'investissement&nbsp;: <strong>{ duree } an{ duree > 1 ? 's' : '' }</strong>
            </span>
            <input
              type="range"
              min={ modeConfig.dureeMin }
              max={ modeConfig.dureeMax }
              step={ 1 }
              value={ duree }
              onChange={ ( e ) => setDuree( Number( e.target.value ) ) }
              className="bpce-sim__slider"
            />
            <div className="bpce-sim__slider-labels">
              <span>{ modeConfig.dureeMin } an{ modeConfig.dureeMin > 1 ? 's' : '' }</span>
              <span>{ modeConfig.dureeMax } ans</span>
            </div>
          </div>
        ) }

        {/* Étape 5 : Montant */}
        { modeConfig && (
          <div className="bpce-sim__step">
            <span className="bpce-sim__label">
              Montant investi (minimum { formatEur( modeConfig.montantMin ) })
            </span>
            <div className="bpce-sim__input-wrap">
              <input
                type="number"
                min={ modeConfig.montantMin }
                step={ 1000 }
                value={ montant }
                onChange={ ( e ) => setMontant( Number( e.target.value ) ) }
                className="bpce-sim__input"
              />
              <span className="bpce-sim__input-suffix">€</span>
            </div>
            { montant < modeConfig.montantMin && montant > 0 && (
              <p className="bpce-sim__error">
                Montant minimum : { formatEur( modeConfig.montantMin ) }
              </p>
            ) }
          </div>
        ) }

      </div>

      {/* Résultats */}
      { resultat && (
        <div className="bpce-sim__results">
          <ResultKPIs  resultat={ resultat } mode={ mode! } />
          <ResultGraph annees={ resultat.annees } mode={ mode! } isMalraux={ !! config?.isMalraux } />
          <ResultTable annees={ resultat.annees } mode={ mode! } isMalraux={ !! config?.isMalraux } />
          <Disclaimer />
        </div>
      ) }

    </div>
  );
}
