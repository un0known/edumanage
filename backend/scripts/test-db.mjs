import pg from 'pg';

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });

await client.connect();
const result = await client.query('SELECT current_database(), version()');
console.log(result.rows[0]);
await client.end();