// app/api/auth/login/route.ts
import { createImzoHandlers, createImzoServer } from '@imzokit/server';

const api = createImzoHandlers(
  createImzoServer({ baseUrl: process.env.IMZO_SERVER_URL!, host: process.env.IMZO_HOST! }),
);

export async function POST(request: Request) {
  const userIp = request.headers.get('x-real-ip') ?? '';
  const { status, body } = await api.login(await request.text(), { userIp });
  return Response.json(body, { status });
}
