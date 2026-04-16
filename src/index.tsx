import { registerBlockType } from '@wordpress/blocks';
import blockJson from './block.json';
import Edit from './edit';
import Save from './save';

registerBlockType( blockJson.name as string, {
  edit: Edit,
  save: Save,
} );
