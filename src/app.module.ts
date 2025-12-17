import { Module, ValidationPipe } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { configService } from './config/config.service';
import { AuthModule } from './modules/auth/auth.module';
import { NotificationModule } from './modules/notification/notification.module';
import { ProjectModule } from './modules/project/project.module';
import { ResourceModule } from './modules/resource/resource.module';
import { RiskModule } from './modules/risk/risk.module';
import { TaskManagerModule } from './modules/task-manager/task-manager.module';
import { TaskModule } from './modules/task/task.module';
import { UserModule } from './modules/user/user.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { ScheduleModule as AppScheduleModule } from './modules/schedule/schedule.module';
import { APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { ResponseTransformInterceptor } from './core/interceptors/respone-transform.interceptor';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: async () => await configService.getTypeOrmConfig(),
    }),
    ScheduleModule.forRoot(),
    PassportModule,
    JwtModule.register({
      secret: configService.jwtSecret,
      signOptions: { expiresIn: configService.jwtExpiration },
    }),
    AnalyticsModule,
    AuthModule,
    DashboardModule,
    NotificationModule,
    ProjectModule,
    ResourceModule,
    RiskModule,
    TaskManagerModule,
    AppScheduleModule,
    TaskModule,
    UserModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseTransformInterceptor,
    },
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    },
  ],
})
export class AppModule {}
