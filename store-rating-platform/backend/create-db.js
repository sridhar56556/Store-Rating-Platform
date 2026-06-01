const mysql = require('mysql2/promise');

async function run() {
  try {
    const connection = await mysql.createConnection({
      host: '127.0.0.1',
      user: 'root',
      password: 'sridhar123SS'
    });
    console.log('SUCCESS: Connected to MySQL server.');
    await connection.query('CREATE DATABASE IF NOT EXISTS store_rating_db');
    console.log('Database store_rating_db verified/created successfully.');
    await connection.end();
    process.exit(0);
  } catch (err) {
    console.error('Failed to connect to MySQL or create database:', err.message);
    process.exit(1);
  }
}
run();
