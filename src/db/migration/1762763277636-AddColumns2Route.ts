import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddColumns2Route1762763277636 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE route
      ADD COLUMN hrs INTEGER NOT NULL DEFAULT 1;
    `);

    await queryRunner.query(`
      ALTER TABLE route
      ADD COLUMN distance NUMERIC(8,2) NULL;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE route
      DROP COLUMN distance;
    `);

    await queryRunner.query(`
      ALTER TABLE route
      DROP COLUMN hrs;
    `);
  }
}
