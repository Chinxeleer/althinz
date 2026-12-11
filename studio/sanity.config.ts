import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './schema';

export default defineConfig({
	name: 'thinasonke',
	title: 'For Thinasonke',
	projectId: import.meta.env.SANITY_STUDIO_PROJECT_ID,
	dataset: import.meta.env.SANITY_STUDIO_DATASET,
	plugins: [structureTool()],
	schema: { types: schemaTypes },
});
