import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitSchema1762763277635 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // ======================
    // 1. VEHICLE
    await queryRunner.query(`
      CREATE TABLE vehicle (
        id BIGSERIAL PRIMARY KEY,
        type TEXT CHECK (type IN ('bus')) NOT NULL,
        plate VARCHAR(10) UNIQUE NOT NULL,
        image TEXT NULL,
        active BOOLEAN NOT NULL DEFAULT TRUE,
        capacity_total INTEGER NOT NULL,
        seats TEXT NOT NULL
      );
    `);

    // ======================
    // 2. DRIVER
    await queryRunner.query(`
      CREATE TABLE driver (
        id BIGSERIAL PRIMARY KEY,
        names TEXT NOT NULL,
        lastnames TEXT NOT NULL,
        ci VARCHAR(20) UNIQUE NOT NULL,
        active BOOLEAN NOT NULL DEFAULT TRUE
      );
    `);

    // ======================
    // 3. LOCATION
    await queryRunner.query(`
      CREATE TABLE location (
        id BIGSERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        address TEXT NOT NULL,
        description TEXT NULL
      );
    `);

    // ======================
    // 4. ROUTE TEMPLATE
    await queryRunner.query(`
      CREATE TABLE route_template (
        id BIGSERIAL PRIMARY KEY,
        origin_id BIGINT NOT NULL,
        destination_id BIGINT NOT NULL,
        hrs INTEGER NOT NULL,
        distance NUMERIC(8,2) NULL
      );
    `);

    // ======================
    // 5. ROUTE
    await queryRunner.query(`
      CREATE TABLE route (
        id BIGSERIAL PRIMARY KEY,
        driver_id BIGINT NOT NULL,
        vehicle_id BIGINT NOT NULL,
        origin_id BIGINT NOT NULL,
        destination_id BIGINT NOT NULL,
        state TEXT CHECK (state IN ('pending','cancelled','on_trip','finished')) NOT NULL DEFAULT 'pending',
        departure_date TIMESTAMP NOT NULL,
        n_seats INTEGER NOT NULL,
        seats TEXT NOT NULL
      );
    `);

    // ======================
    // 6. USER INFO
    await queryRunner.query(`
      CREATE TABLE user_info (
        id BIGSERIAL PRIMARY KEY,
        ci VARCHAR(20) NOT NULL,
        names TEXT NOT NULL,
        lastnames TEXT NOT NULL,
        phone VARCHAR(50) NOT NULL,
        email TEXT NULL,
        operator_id BIGINT NULL
      );
    `);

    // ======================
    // 7. USER
    await queryRunner.query(`
      CREATE TABLE "users" (
        id BIGSERIAL PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT CHECK (role IN ('client','admin','operator','route_admin')) NOT NULL,
        info_id BIGINT NOT NULL
      );
    `);

    // ======================
    // 8. RESERVATION
    await queryRunner.query(`
      CREATE TABLE reservation (
        id BIGSERIAL PRIMARY KEY,
        route_id BIGINT NOT NULL,
        user_id BIGINT NOT NULL,
        employee_id BIGINT NULL,
        seats TEXT NOT NULL,
        state TEXT CHECK (state IN ('pending','paid','cancelled')) NOT NULL
      );
    `);

    // ======================
    // 9. PAYMENT
    await queryRunner.query(`
      CREATE TABLE payment (
        id BIGSERIAL PRIMARY KEY,
        reservation_id BIGINT NOT NULL,
        qr UUID NULL,
        date_payment TIMESTAMP NULL,
        amount NUMERIC(10,2) NOT NULL
      );
    `);

    // ======================
    // INDEXES
    await queryRunner.query(`CREATE INDEX idx_userinfo_ci ON user_info(ci);`);
    await queryRunner.query(
      `CREATE INDEX idx_route_date ON route(departure_date);`,
    );
    await queryRunner.query(`CREATE INDEX idx_users_email ON "users"(email);`);

    // ======================
    // FOREIGN KEYS
    await queryRunner.query(`
      ALTER TABLE route_template
        ADD CONSTRAINT fk_routetemplate_origin FOREIGN KEY (origin_id) REFERENCES location(id),
        ADD CONSTRAINT fk_routetemplate_destination FOREIGN KEY (destination_id) REFERENCES location(id);
    `);

    await queryRunner.query(`
      ALTER TABLE route
        ADD CONSTRAINT fk_route_driver FOREIGN KEY (driver_id) REFERENCES driver(id),
        ADD CONSTRAINT fk_route_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicle(id),
        ADD CONSTRAINT fk_route_origin FOREIGN KEY (origin_id) REFERENCES location(id),
        ADD CONSTRAINT fk_route_destination FOREIGN KEY (destination_id) REFERENCES location(id);
    `);

    await queryRunner.query(`
      ALTER TABLE user_info
        ADD CONSTRAINT fk_userinfo_operator FOREIGN KEY (operator_id) REFERENCES "users"(id);
    `);

    await queryRunner.query(`
      ALTER TABLE "users"
        ADD CONSTRAINT fk_users_info FOREIGN KEY (info_id) REFERENCES user_info(id);
    `);

    await queryRunner.query(`
      ALTER TABLE reservation
        ADD CONSTRAINT fk_reservation_route FOREIGN KEY (route_id) REFERENCES route(id),
        ADD CONSTRAINT fk_reservation_users FOREIGN KEY (user_id) REFERENCES user_info(id),
        ADD CONSTRAINT fk_reservation_employee FOREIGN KEY (employee_id) REFERENCES user_info(id);
    `);

    await queryRunner.query(`
      ALTER TABLE payment
        ADD CONSTRAINT fk_payment_reservation FOREIGN KEY (reservation_id) REFERENCES reservation(id);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Eliminar FK en orden inverso
    await queryRunner.query(
      `ALTER TABLE payment DROP CONSTRAINT fk_payment_reservation`,
    );
    await queryRunner.query(
      `ALTER TABLE reservation DROP CONSTRAINT fk_reservation_route`,
    );
    await queryRunner.query(
      `ALTER TABLE reservation DROP CONSTRAINT fk_reservation_users`,
    );
    await queryRunner.query(
      `ALTER TABLE reservation DROP CONSTRAINT fk_reservation_employee`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT fk_users_info`,
    );
    await queryRunner.query(
      `ALTER TABLE user_info DROP CONSTRAINT fk_userinfo_operator`,
    );
    await queryRunner.query(
      `ALTER TABLE route DROP CONSTRAINT fk_route_driver`,
    );
    await queryRunner.query(
      `ALTER TABLE route DROP CONSTRAINT fk_route_vehicle`,
    );
    await queryRunner.query(
      `ALTER TABLE route DROP CONSTRAINT fk_route_origin`,
    );
    await queryRunner.query(
      `ALTER TABLE route DROP CONSTRAINT fk_route_destination`,
    );
    await queryRunner.query(
      `ALTER TABLE route_template DROP CONSTRAINT fk_routetemplate_origin`,
    );
    await queryRunner.query(
      `ALTER TABLE route_template DROP CONSTRAINT fk_routetemplate_destination`,
    );

    // Eliminar tablas en orden inverso
    await queryRunner.query(`DROP TABLE IF EXISTS payment`);
    await queryRunner.query(`DROP TABLE IF EXISTS reservation`);
    await queryRunner.query(`DROP TABLE IF EXISTS "users"`);
    await queryRunner.query(`DROP TABLE IF EXISTS user_info`);
    await queryRunner.query(`DROP TABLE IF EXISTS route`);
    await queryRunner.query(`DROP TABLE IF EXISTS route_template`);
    await queryRunner.query(`DROP TABLE IF EXISTS location`);
    await queryRunner.query(`DROP TABLE IF EXISTS driver`);
    await queryRunner.query(`DROP TABLE IF EXISTS vehicle`);
  }
}
