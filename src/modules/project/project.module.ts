import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Project } from 'src/database/entity/project.entity';
import { ProjectBudget } from 'src/database/entity/project-budget.entity';
import { User } from 'src/database/entity/user.entity';
import { ProjectController } from './project.controller';
import { ProjectService } from './project.service';
import { JwtModule } from '@nestjs/jwt';
import { configService } from 'src/config/config.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Project, ProjectBudget, User]),
    JwtModule.register({
      secret: configService.jwtSecret,
      signOptions: { expiresIn: configService.jwtExpiration },
    }),
  ],
  controllers: [ProjectController],
  providers: [ProjectService],
  exports: [ProjectService],
})
export class ProjectModule {}
