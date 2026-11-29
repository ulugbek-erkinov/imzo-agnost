import { createImzoHandlers, createImzoServer, type ImzoHandlers } from '@imzokit/server';
import { Module } from '@nestjs/common';
import { IMZO, IMZO_HOST, IMZO_SERVER_URL } from './imzo.config.ts';
import { ImzoController } from './imzo.controller.ts';

@Module({
  controllers: [ImzoController],
  providers: [
    {
      provide: IMZO,
      useFactory: (): ImzoHandlers =>
        createImzoHandlers(createImzoServer({ baseUrl: IMZO_SERVER_URL, host: IMZO_HOST })),
    },
  ],
})
export class ImzoModule {}
