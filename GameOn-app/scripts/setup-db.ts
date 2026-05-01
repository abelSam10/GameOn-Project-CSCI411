import { readFileSync } from 'fs';
import { join } from 'path';
import { pool } from '../src/server/db';

async function setup() {
  const tablesSql = readFileSync(join(__dirname, '../../GameOn_TableCreations.sql'), 'utf8');
  const indexesSql = readFileSync(join(__dirname, '../../GameOn_IndexesViews.sql'), 'utf8');

  console.log('Creating tables...');
  await pool.query(tablesSql);
  console.log('Tables created.');

  console.log('Creating indexes and views...');
  await pool.query(indexesSql);
  console.log('Indexes and views created.');

  await pool.end();
  console.log('Done!');
}

setup().catch((err) => {
  console.error('Setup failed:', err.message);
  process.exit(1);
});
