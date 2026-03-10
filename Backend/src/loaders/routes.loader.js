import router from '../routes/index.js';

export default function routesLoader(app) {
  // ========== 3.4 — API Versioning ==========
  // Canonical versioned path: /api/v1
  app.use('/api/v1', router);

  // Legacy path: /api — still works but returns a deprecation header
  app.use('/api', (req, res, next) => {
    res.set('Deprecation', 'true');
    res.set('Link', `</api/v1${req.url}>; rel="successor-version"`);
    next();
  }, router);
}
