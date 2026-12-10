import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import mockApi from './mock-api/plugin.js';

export default defineConfig({
    plugins: [vue(), mockApi()],
    build: {
        rollupOptions: {
            input: {
                index: resolve(__dirname, 'index.html'),
                v1: resolve(__dirname, 'v1.html'),
                v2: resolve(__dirname, 'v2.html'),
            },
        },
    },
    test: {
        environment: 'node',
        include: ['tests/**/*.test.js'],
    },
});
