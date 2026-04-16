import { createRoot } from '@wordpress/element';
import Simulateur from './components/Simulateur';

function mount() {
  document
    .querySelectorAll<HTMLElement>( '#bpce-sim-root' )
    .forEach( ( el ) => {
      createRoot( el ).render( <Simulateur /> );
    } );
}

if ( document.readyState === 'loading' ) {
  document.addEventListener( 'DOMContentLoaded', mount );
} else {
  mount();
}
