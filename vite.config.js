import { defineConfig } from 'vite';

export default defineConfig({
    base: '/student-space/',

    server: {
        host: '0.0.0.0',
        port: 5173,
    },

    preview: {
        host: '0.0.0.0',
        port: 4173,
    },

    build: {
        target: 'es2020',
        outDir: 'dist',
        emptyOutDir: true,
        cssMinify: true,
    },
});
