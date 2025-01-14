import { NestFactory } from '@nestjs/core';
import { SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { createDocument } from './core/swagger/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

	app.setGlobalPrefix('/task-management/api/v1');

	SwaggerModule.setup('/task-management/docs/v1', app, createDocument(app));


  await app.listen(3000, () => {
		console.log('====================================');
		console.log("App running on port 3000");
		console.log('====================================');
	});
}
bootstrap();
