const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function (app) {
  app.use(
    ['/api', '/uploads'],
    createProxyMiddleware({
      target: '[https://api-fasilitas-kampus.vercel.app](https://api-fasilitas-kampus.vercel.app)',
      changeOrigin: true,
    })
  );
};
