import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  app.enableCors();
  await app.listen(3000, '0.0.0.0');
  console.log('Server running on http://0.0.0.0:3000');
}
bootstrap().catch(error => {
  console.error('Failed to start server:', error);
  process.exit(1);
});