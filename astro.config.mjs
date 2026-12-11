// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import sanity from '@sanity/astro';

function loadLocalEnvFile() {
	try {
		process.loadEnvFile('.env');
	} catch {}
}

loadLocalEnvFile();
const { SANITY_STUDIO_PROJECT_ID, SANITY_STUDIO_DATASET } = process.env;

// https://astro.build/config
export default defineConfig({
	output: 'server',
	adapter: cloudflare(),
	integrations: [
		sanity({
			projectId: SANITY_STUDIO_PROJECT_ID,
			dataset: SANITY_STUDIO_DATASET,
			useCdn: true,
			apiVersion: '2026-12-01',
			studioBasePath: '/studio',
		}),
		react(),
	],
	vite: {
		plugins: [tailwindcss()],
		envPrefix: ['PUBLIC_', 'SANITY_STUDIO_'],
	},
});
