// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import sanity from '@sanity/astro';
import { sanityDataset, sanityProjectId } from './studio/sanity-project';

// https://astro.build/config
export default defineConfig({
	output: 'server',
	adapter: cloudflare(),
	integrations: [
		sanity({
			projectId: sanityProjectId,
			dataset: sanityDataset,
			useCdn: true,
			apiVersion: '2026-12-01',
			studioBasePath: '/studio',
		}),
		react(),
	],
	vite: {
		plugins: [tailwindcss()],
	},
});
