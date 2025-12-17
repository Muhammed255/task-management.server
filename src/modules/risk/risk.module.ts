import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RiskCriteria } from 'src/database/entity/risk-criteria.entity';
import { RiskAssessment } from 'src/database/entity/risk-assessment.entity';
import { Project } from 'src/database/entity/project.entity';
import { User } from 'src/database/entity/user.entity';
import { RiskController } from './risk.controller';
import { RiskService } from './risk.service';
import { JwtModule } from '@nestjs/jwt';
import { configService } from 'src/config/config.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([RiskCriteria, RiskAssessment, Project, User]),
    JwtModule.register({
      secret: configService.jwtSecret,
      signOptions: { expiresIn: configService.jwtExpiration },
    }),
  ],
  controllers: [RiskController],
  providers: [RiskService],
  exports: [RiskService],
})
export class RiskModule {}
