import { useBlockProps } from '@wordpress/block-editor';

/**
 * Le rendu côté serveur est géré par view.tsx (React monté sur #bpce-sim-root).
 * save() retourne uniquement le conteneur HTML statique.
 */
export default function Save() {
  const blockProps = useBlockProps.save( { className: 'bpce-simulateur-block' } );
  return (
    <div { ...blockProps }>
      <div id="bpce-sim-root" />
    </div>
  );
}
