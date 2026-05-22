import { defineConfig } from 'vite';
import solidPlugin from 'vite-plugin-solid';
import { todoManagerPlugin } from '@todo-manager/vite-plugin';

export default defineConfig({
  base: './',
  plugins: [solidPlugin(), todoManagerPlugin()],
});
