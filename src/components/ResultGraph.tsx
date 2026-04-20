import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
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
  duree:     number;
  prixAchat: number;
}

const fmtK = ( v: number ) => {
  if ( v === 0 ) return '0€';
  if ( v >= 1000 ) return `${ Math.round( v / 1000 ) }k€`;
  return `${ v }€`;
};

const fmtEur = ( v: number ) =>
  new Intl.NumberFormat( 'fr-FR', {
    style:                'currency',
    currency:             'EUR',
    maximumFractionDigits: 0,
  } ).format( v );

export default function ResultGraph( { annees, mode, isMalraux, duree, prixAchat }: Props ) {
  const data = annees.map( ( a ) => {
    const base: Record<string, number | string> = {
      name:              a.annee % 2 === 1 || a.annee === duree
        ? `${ a.annee } an${ a.annee > 1 ? 's' : '' }`
        : '',
      'Montant investi': prixAchat,
      'Capital potentiel': a.valeurTotale,
    };
    if ( mode === 'pleine-propriete' ) {
      base[ 'Cumul revenus' ] = a.cumulRevenus;
    }
    if ( isMalraux ) {
      base[ 'Avantage fiscal' ] = a.avantFiscal;
    }
    return base;
  } );

  return (
    <div className="ald-sim__graph">
      <div className="ald-sim__result-section-title">
        ÉVOLUTION DE L'INVESTISSEMENT <span className="ald-info">ⓘ</span>
      </div>
      <ResponsiveContainer width="100%" height={ 240 }>
        <ComposedChart data={ data } margin={ { top: 6, right: 10, left: 0, bottom: 0 } }>
          <CartesianGrid strokeDasharray="3 3" stroke="#E0E6EE" vertical={ false } />
          <XAxis
            dataKey="name"
            tick={ { fontSize: 10, fill: '#6B7B8D' } }
            axisLine={ false }
            tickLine={ false }
          />
          <YAxis
            tickFormatter={ fmtK }
            tick={ { fontSize: 10, fill: '#6B7B8D' } }
            axisLine={ false }
            tickLine={ false }
            width={ 50 }
          />
          <Tooltip
            formatter={ ( value: number, name: string ) => [ fmtEur( value ), name ] }
            contentStyle={ { fontSize: 12, borderRadius: 6, border: '1px solid #DDE3EC' } }
          />
          <Legend iconType="circle" iconSize={ 8 } wrapperStyle={ { fontSize: 11, paddingTop: 8 } } />

          <Bar dataKey="Montant investi"  stackId="a" fill="#C8D8E8" radius={ [ 0, 0, 4, 4 ] } />
          { mode === 'pleine-propriete' && (
            <Bar dataKey="Cumul revenus"  stackId="a" fill="#8FBCDB" radius={ [ 4, 4, 0, 0 ] } />
          ) }
          { isMalraux && (
            <Bar dataKey="Avantage fiscal" stackId="a" fill="#F4A261" radius={ [ 4, 4, 0, 0 ] } />
          ) }
          <Line
            type="monotone"
            dataKey="Capital potentiel"
            stroke="#2BBFB8"
            strokeWidth={ 2.5 }
            dot={ false }
            activeDot={ { r: 5, fill: '#2BBFB8' } }
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
