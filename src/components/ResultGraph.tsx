import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import type { AnneeData } from '../lib/calculs';
import type { Mode } from '../lib/config';

interface Props {
  annees:    AnneeData[];
  mode:      Mode;
  isMalraux: boolean;
}

const fmt = ( v: number ) =>
  new Intl.NumberFormat( 'fr-FR', {
    style:                'currency',
    currency:             'EUR',
    maximumFractionDigits: 0,
  } ).format( v );

export default function ResultGraph( { annees, mode, isMalraux }: Props ) {
  const data = annees.map( ( a ) => ( {
    name:             `An ${a.annee}`,
    'Valeur totale':  a.valeurTotale,
    'Valeur des parts': a.valeurParts,
    ...( mode === 'pleine-propriete' ? { 'Cumul revenus': a.cumulRevenus } : {} ),
    ...( isMalraux                   ? { 'Avantage fiscal': a.avantFiscal } : {} ),
  } ) );

  return (
    <div className="bpce-sim__graph">
      <h3 className="bpce-sim__section-title">Évolution de l'investissement</h3>
      <ResponsiveContainer width="100%" height={ 320 }>
        <LineChart data={ data } margin={ { top: 10, right: 30, left: 20, bottom: 10 } }>
          <CartesianGrid strokeDasharray="3 3" stroke="#E0E0E0" />
          <XAxis
            dataKey="name"
            tick={ { fontSize: 12, fill: '#666666' } }
          />
          <YAxis
            tickFormatter={ fmt }
            tick={ { fontSize: 11, fill: '#666666' } }
            width={ 90 }
          />
          <Tooltip formatter={ ( value: number ) => [ fmt( value ), '' ] } />
          <Legend />

          {/* Valeur totale – violet BPCE */}
          <Line
            type="monotone"
            dataKey="Valeur totale"
            stroke="#A0569A"
            strokeWidth={ 3 }
            dot={ false }
            activeDot={ { r: 6 } }
          />

          {/* Valeur des parts – bleu BPCE */}
          <Line
            type="monotone"
            dataKey="Valeur des parts"
            stroke="#6B8BAF"
            strokeWidth={ 2 }
            strokeDasharray="5 5"
            dot={ false }
          />

          {/* Cumul revenus – vert */}
          { mode === 'pleine-propriete' && (
            <Line
              type="monotone"
              dataKey="Cumul revenus"
              stroke="#4CAF50"
              strokeWidth={ 2 }
              dot={ false }
            />
          ) }

          {/* Avantage fiscal Malraux – orange */}
          { isMalraux && (
            <Line
              type="monotone"
              dataKey="Avantage fiscal"
              stroke="#FF9800"
              strokeWidth={ 2 }
              dot={ false }
            />
          ) }
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
