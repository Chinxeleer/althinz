import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './schema';
import { sanityDataset, sanityProjectId } from './sanity-project';

export default defineConfig({
	name: 'thinasonke',
	title: 'For Thinasonke',
	projectId: sanityProjectId,
	dataset: sanityDataset,
	plugins: [structureTool()],
	schema: { types: schemaTypes },
});
