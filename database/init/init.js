db = db.getSiblingDB("pictionary-db");

db.createUser({
  user: "pictionary",
  pwd: "security",
  roles: [{ role: "readWrite", db: "pictionary-db" }]
});

// Collections
db.createCollection("users");
db.createCollection("drawings");
db.createCollection("predictions");
db.createCollection("words");

// Indexes
db.users.createIndex({ "username": 1 }, { unique: true });
db.users.createIndex({ "email": 1 }, { unique: true });
db.drawings.createIndex({ "user_id": 1, "word_id": 1 });
db.predictions.createIndex({ "drawing_id": 1 });
db.words.createIndex({ "word": 1 }, { unique: true });

// Add default words from words.txt
const fs = require('fs');
const path = '/docker-entrypoint-initdb.d/words.txt';
let categories = [];
try {
  const data = fs.readFileSync(path, 'utf8');
  categories = data
    .split(',')
    .map(w => w.trim())
    .filter(w => w.length > 0);
} catch (err) {
  print('Erreur lors de la lecture de words.txt, utilisation des valeurs par défaut.');
  categories = [
    'airplane','apple','banana','ice cream','cat','clock','drums','television','guitar','light bulb'
  ];
}

categories.forEach(word => {
  db.words.updateOne(
    { word: word },
    { $setOnInsert: { word: word } },
    { upsert: true }
  );
});
