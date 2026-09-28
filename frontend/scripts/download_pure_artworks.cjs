const fs = require('fs');
const { execSync } = require('child_process');

const UA = 'KalaKathaArtisanArchive/1.0 (contact@kalakatha.org)';

const REPLACEMENTS = [
  {
    path: 'public/images/kalamkari/kalamkari_art_6.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/a/ad/Kalamkari.jpg'
  },
  {
    path: 'public/images/madhubani/madhubani_art_6.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/e/ec/Madhubani_paintings_or_Milithila_Painting-IMG_0103.jpg'
  },
  {
    path: 'public/images/gond/gond_art_3.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/6/69/Gond_art_-peacock.jpg'
  },
  {
    path: 'public/images/gond/gond_art_4.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/c/c2/Gond_art_of_a_tiger.jpg'
  },
  {
    path: 'public/images/gond/gond_art_5.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Gond_art_of_an_elephant_with_tree.jpg'
  },
  {
    path: 'public/images/gond/gond_art_6.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/4/4c/Gond_Ragamala.png'
  },
  {
    path: 'public/images/phad/phad_art_6.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/b/bd/The_Story_of_Pabuji_LACMA_M.82.222.jpg'
  }
];

for (const r of REPLACEMENTS) {
  console.log(`Downloading replacement artwork for ${r.path}...`);
  try {
    execSync(`curl -sL -f -A "${UA}" "${r.url}" -o "${r.path}"`, { timeout: 45000 });
    const stat = fs.statSync(r.path);
    console.log(`  -> Saved ${(stat.size / 1024).toFixed(1)} KB`);
  } catch (e) {
    console.error(`  -> Failed:`, e.message);
  }
}
