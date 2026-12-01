import { createImzoHandlers, createImzoServer } from '@imzokit/server';
import { imzoFrontendProxy } from '@imzokit/server/express';

const eimzo = createImzoServer({ baseUrl: 'http://e-imzo-server:8080', host: 'example.uz' });
const api = createImzoHandlers(eimzo);

app.use(imzoFrontendProxy({ upstream: 'http://e-imzo-server:8080', host: 'example.uz' }));
app.post('/api/auth/login', express.text({ type: '*/*' }), async (req, res) => {
  const { status, body } = await api.login(req.body, { userIp: req.ip ?? '' }); // 200 · 400 · 401 · 503
  res.status(status).json(body); // body.user = { name, pinfl, tin, … }
});
