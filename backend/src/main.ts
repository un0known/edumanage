import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule, ObserveInstrument } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  const config = app.get(ConfigService)


  app.setGlobalPrefix('api')
  app.enableCors({
    origin: config.get<string>('FRONTEND_URL', 'http://localhost:3000'),
    Credential: true,
  })

  // await app.listen(process.env.PORT ?? 3001);
  await app.listen(config.get<string>('PORT', '3001'));
}
void bootstrap();
