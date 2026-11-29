import type { ApiResult, ImzoHandlers, RequestContext } from '@imzokit/server';
import { Body, Controller, Get, Inject, Post, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { IMZO } from './imzo.config.ts';

const ctx = (req: Request): RequestContext => ({ userIp: req.ip ?? '' });

/** Copy the status from the handler result and let Nest serialise the body. */
const send = <T>(res: Response, { status, body }: ApiResult<T>) => {
  res.status(status);
  return body;
};

@Controller('api')
export class ImzoController {
  constructor(@Inject(IMZO) private readonly imzo: ImzoHandlers) {}

  /** Login with a key from E-IMZO desktop: the body is the PKCS#7 of the challenge (text/plain). */
  @Post('auth/login')
  async login(
    @Body() pkcs7: unknown,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    // const result = ...; if (result.status === 200) req.session.user = result.body.user;
    return send(res, await this.imzo.login(pkcs7, ctx(req)));
  }

  /** Login with the E-IMZO mobile app (ID card): the body is { documentId }. */
  @Post('auth/mobile')
  async mobile(
    @Body() body: unknown,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return send(res, await this.imzo.mobileLogin(body, ctx(req)));
  }

  /** Verify a signed document: timestamp, verify, compare the signed bytes. */
  @Post('documents/verify')
  async verify(
    @Body() body: unknown,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return send(res, await this.imzo.verifyDocument(body, ctx(req)));
  }

  @Get('health')
  async health(@Res({ passthrough: true }) res: Response) {
    return send(res, await this.imzo.health());
  }
}
