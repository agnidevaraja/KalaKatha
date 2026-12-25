import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, loadEnv, type Plugin } from 'vite';

/**
 * Runs api/ai.js inside `vite dev`, as Vercel does on the live site. The AI key stays in this
 * Node process and never reaches the browser.
 */
function localAiFunction(): Plugin {
  return {
    name: 'local-ai-function',
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv(server.config.mode, server.config.root, '');
      process.env.GEMINI_API_KEY ||= env.GEMINI_API_KEY || '';
      process.env.GEMINI_LINEAGE_API_KEY ||= env.GEMINI_LINEAGE_API_KEY || env.VITE_GEMINI_LINEAGE_API_KEY || '';
      process.env.GEMINI_INTRO_SUPPORT_API_KEY ||=
        env.GEMINI_INTRO_SUPPORT_API_KEY || env.VITE_GEMINI_INTRO_SUPPORT_API_KEY || '';

      server.middlewares.use('/api/ai', async (req: IncomingMessage, res: ServerResponse) => {
        // @ts-expect-error A plain JavaScript file without types
        const { default: handle } = await import('./api/ai.js');
        const reply = Object.assign(res, {
          status(code: number) {
            res.statusCode = code;
            return reply;
          },
          json(data: unknown) {
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify(data));
            return reply;
          },
        });
        await handle(req, reply);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localAiFunction()],
  worker: {
    format: 'es',
  },
  build: {
    chunkSizeWarningLimit: 1600,
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/firebase')) return 'firebase';
        },
      },
    },
  },
});
