import fs from 'fs';
import path from 'path';

// Use /tmp on Vercel serverless (read-only /var/task), local cwd otherwise
const dataPath = process.env.VERCEL
  ? path.join('/tmp', 'b2b-data.json')
  : path.join(process.cwd(), 'b2b-data.json');

let db: Record<string, any> = {
  users: [],
  profiles: [],
  campaigns: [],
  proposals: [],
  reviews: [],
  legal_claims: [],
};

try {
  if (fs.existsSync(dataPath)) {
    db = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
  } else {
    fs.writeFileSync(dataPath, JSON.stringify(db, null, 2));
  }
} catch (error) {
  console.error("Error reading database file", error);
}

export const memoryDB = {
  get: () => db,
  save: () => fs.writeFileSync(dataPath, JSON.stringify(db, null, 2))
};