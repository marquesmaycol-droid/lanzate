import fs from 'fs';
import path from 'path';

// @ts-ignore
const dataPath = path.join(process.cwd(), 'b2b-data.json');

let db = { users: [], profiles: [], campaigns: [], proposals: [], reviews: [] };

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