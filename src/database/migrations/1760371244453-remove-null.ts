import { MigrationInterface, QueryRunner } from "typeorm";

export class RemoveNull1760371244453 implements MigrationInterface {
    name = 'RemoveNull1760371244453'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "plan" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "plan" SET NOT NULL`);
    }

}
