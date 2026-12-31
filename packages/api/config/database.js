const path = require('path');
const { Sequelize } = require('sequelize');
const { Client } = require('pg');

// Ensure .env is loaded from packages/api/.env
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = process.env.DB_PORT || 5432;
const DB_NAME = process.env.DB_NAME || 'botica_db';
const DB_USER = process.env.DB_USER || 'cris';
const DB_PASS = process.env.DB_PASS || '123456';

const isTestEnv = process.env.NODE_ENV === 'test';

let sequelize;

if (isTestEnv && process.env.USE_SQLITE === 'true') {
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: ':memory:',
    logging: false,
  });
} else {
  sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASS, {
    host: DB_HOST,
    port: DB_PORT,
    dialect: 'postgres',
    logging: false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  });
}

/**
 * Creates the PostgreSQL database if it does not exist yet.
 */
const initDatabase = async () => {
  if (isTestEnv && process.env.USE_SQLITE === 'true') {
    return;
  }

  const client = new Client({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASS,
    database: 'postgres',
  });

  try {
    await client.connect();
    const res = await client.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [DB_NAME]
    );
    if (res.rows.length === 0) {
      await client.query(`CREATE DATABASE "${DB_NAME}"`);
      console.log(`[Database] Database "${DB_NAME}" created successfully.`);
    } else {
      console.log(`[Database] Database "${DB_NAME}" ready.`);
    }
    await client.end();
  } catch (error) {
    console.warn('[Database] Database verification warning:', error.message);
    try {
      await client.end();
    } catch (_) {}
  }
};

module.exports = {
  sequelize,
  initDatabase,
};
