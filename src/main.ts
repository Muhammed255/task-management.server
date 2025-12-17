import { NestFactory } from '@nestjs/core';
import { SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { createDocument } from './core/swagger/swagger';
import { HttpExceptionFilter } from './core/exceptions/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

	// add cors
	app.enableCors();
	// add cors options
	app.useGlobalFilters(new HttpExceptionFilter());

	app.setGlobalPrefix('/task-management/api/v1');

	SwaggerModule.setup('/task-management/docs/v1', app, createDocument(app));


  await app.listen(3000, () => {
		console.log('====================================');
		console.log("App running on port 3000");
		console.log('====================================');
	});
}
bootstrap();
