const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, 'b2b-data.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

// Arrays of dummy images (Unsplash)
const dummyImages = [
  "https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?q=80&w=200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1521119989659-a83eee488004?q=80&w=200&auto=format&fit=crop"
];

function getRandomImages(count) {
  const imgs = [...dummyImages].sort(() => 0.5 - Math.random());
  return imgs.slice(0, count);
}

data.profiles.forEach(p => {
  if (!p.photos || p.photos.length === 0) {
    p.photos = getRandomImages(3);
  }
  // Inject price based on followers if not present
  if (!p.price_per_publication) {
    const mainPlatform = p.social_accounts[0];
    const followers = mainPlatform ? mainPlatform.followers : 5000;
    p.price_per_publication = Math.max(100, Math.floor(followers * 0.005));
  }
  if (!p.campaigns_completed) {
    p.campaigns_completed = Math.floor(Math.random() * 50) + 1;
  }
});

fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
console.log("Seed actualizado con fotos y precios.");
