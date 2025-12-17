import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Resource } from 'src/database/entity/resource.entity';
import { ProjectResource } from 'src/database/entity/project-resource.entity';
import { Project } from 'src/database/entity/project.entity';
import { ResourceController } from './resource.controller';
import { ResourceService } from './resource.service';
import { JwtModule } from '@nestjs/jwt';
import { configService } from 'src/config/config.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Resource, ProjectResource, Project]),
    JwtModule.register({
      secret: configService.jwtSecret,
      signOptions: { expiresIn: configService.jwtExpiration },
    }),
  ],
  controllers: [ResourceController],
  providers: [ResourceService],
  exports: [ResourceService],
})
export class ResourceModule {}
