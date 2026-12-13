const PORT = 4321;
const base = `http://127.0.0.1:${PORT}`;

module.exports = {
  ci: {
    collect: {
      // The standalone server honours PORT over `server.port` (2999) and
      // binds `localhost` (::1) unless HOST is set; pin both so the audited
      // URL (127.0.0.1) is the one being served on every machine.
      startServerCommand: 'HOST=127.0.0.1 PORT=4321 node dist/server/entry.mjs',
      startServerReadyPattern: 'Server listening',
      startServerReadyTimeout: 30000,
      url: ['/', '/about', '/ru/', '/ru/about'].map((path) => `${base}${path}`),
      numberOfRuns: 1,
      settings: {
        // Shared CI runners: no sandbox, no /dev/shm (it is tiny in Docker).
        chromeFlags: '--no-sandbox --disable-dev-shm-usage',
      },
    },
    assert: {
      assertions: {
        'categories:accessibility': ['error', { minScore: 1 }],
        'categories:best-practices': ['error', { minScore: 0.9 }],
        'categories:seo': ['error', { minScore: 0.9 }],
        // CPU contention on the shared runner makes perf unstable; keep it
        // visible in the report without failing the gate.
        'categories:performance': ['warn', { minScore: 0.6 }],
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: '.lighthouseci',
    },
  },
};
