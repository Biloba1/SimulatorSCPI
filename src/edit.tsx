import { useBlockProps } from '@wordpress/block-editor';
import Simulateur from './components/Simulateur';

export default function Edit() {
  const blockProps = useBlockProps( { className: 'bpce-simulateur-block' } );
  return (
    <div { ...blockProps }>
      <Simulateur />
    </div>
  );
}
