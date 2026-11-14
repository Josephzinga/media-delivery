import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module';

const PORT = process.env.PORT! ?? 8000;

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  await app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}
await bootstrap();
