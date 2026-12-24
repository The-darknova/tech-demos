import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import null3d from '@null3d/vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [react(), tailwindcss(), null3d()],
	resolve: {
		alias: {
			'@': path.resolve(import.meta.dirname, './src'),
		},
	},
});
