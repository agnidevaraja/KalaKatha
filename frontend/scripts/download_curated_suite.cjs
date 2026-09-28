const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const UA = 'KalaKathaArtisanArchive/1.0 (contact@kalakatha.org; https://kalakatha.org)';

const ASSETS = [
  // KALAMKARI
  {
    folder: 'kalamkari',
    filename: 'kalamkari_hero.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/7/7d/Kalamkari_painting.jpg'
  },
  {
    folder: 'kalamkari',
    filename: 'kalamkari_decoder.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/7/7d/Kalamkari_painting.jpg'
  },
  {
    folder: 'kalamkari',
    filename: 'kalamkari_art_1.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/7/7d/Kalamkari_painting.jpg'
  },
  {
    folder: 'kalamkari',
    filename: 'kalamkari_art_2.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/0/0e/Dashavatara_de_kalamkari%2C_British_Museum.jpg'
  },
  {
    folder: 'kalamkari',
    filename: 'kalamkari_art_3.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/a/ab/KALAMKARI_HAND_PAINTED_CLOTH_SRIKALAHASTI_AP_-_panoramio.jpg'
  },
  {
    folder: 'kalamkari',
    filename: 'kalamkari_art_4.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/5/54/Kalamkari_Painting.JPG'
  },
  {
    folder: 'kalamkari',
    filename: 'kalamkari_art_5.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/2/21/Gita-kalamkari-painting.JPG'
  },
  {
    folder: 'kalamkari',
    filename: 'kalamkari_art_6.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Kalamkari_Rumal_MET_DT11759.jpg/1280px-Kalamkari_Rumal_MET_DT11759.jpg'
  },

  // WARLI
  {
    folder: 'warli',
    filename: 'warli_hero.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/a/a6/A_Warli_painting_by_Jivya_Soma_Mashe%2C_Thane_district.jpg'
  },
  {
    folder: 'warli',
    filename: 'warli_decoder.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/a/a3/Warli_painting.jpg'
  },
  {
    folder: 'warli',
    filename: 'warli_art_1.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/a/a6/A_Warli_painting_by_Jivya_Soma_Mashe%2C_Thane_district.jpg'
  },
  {
    folder: 'warli',
    filename: 'warli_art_2.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/a/a3/Warli_painting.jpg'
  },
  {
    folder: 'warli',
    filename: 'warli_art_3.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/2/27/Warli_art.jpg'
  },
  {
    folder: 'warli',
    filename: 'warli_art_4.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/b/b9/Warli_art_on_a_house_wall_at_Sanjay_Gandhi_National_Park.jpg'
  },
  {
    folder: 'warli',
    filename: 'warli_art_5.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/0/05/Warli_Paintings%2C_Mysore.jpg'
  },
  {
    folder: 'warli',
    filename: 'warli_art_6.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/e/ea/Warli_art_-_acrylic_painting_on_canvas.jpg'
  },

  // MADHUBANI
  {
    folder: 'madhubani',
    filename: 'madhubani_hero.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/5/51/Madhubani_painting_by_Bhuvana_Meenakshi.jpg'
  },
  {
    folder: 'madhubani',
    filename: 'madhubani_decoder.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/b/b8/Madhubani_Painting_Exhibition.jpg'
  },
  {
    folder: 'madhubani',
    filename: 'madhubani_art_1.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/b/b8/Madhubani_Painting_Exhibition.jpg'
  },
  {
    folder: 'madhubani',
    filename: 'madhubani_art_2.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Little_world%2C_Aichi_prefecture_-_Main_exhibition_hall_-_Mithila_Painting%2C_India_-_Krishna_and_Radha.jpg/1280px-Little_world%2C_Aichi_prefecture_-_Main_exhibition_hall_-_Mithila_Painting%2C_India_-_Krishna_and_Radha.jpg'
  },
  {
    folder: 'madhubani',
    filename: 'madhubani_art_3.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/5/51/Madhubani_painting_by_Bhuvana_Meenakshi.jpg'
  },
  {
    folder: 'madhubani',
    filename: 'madhubani_art_4.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/3/3a/Madhubani_paintings_or_Milithila_Painting_-IMG_0028.jpg'
  },
  {
    folder: 'madhubani',
    filename: 'madhubani_art_5.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/2/29/Madhubani_paintings_at_Khajuraho_Carnival%2C_India_001.jpg'
  },
  {
    folder: 'madhubani',
    filename: 'madhubani_art_6.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/e/ec/Madhubani_paintings_or_Milithila_Painting-IMG_0103.jpg'
  },

  // GOND
  {
    folder: 'gond',
    filename: 'gond_hero.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/0/02/Gond_Painting_of_MP1.JPG'
  },
  {
    folder: 'gond',
    filename: 'gond_decoder.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/b/b2/Gond_Painting.JPG'
  },
  {
    folder: 'gond',
    filename: 'gond_art_1.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/0/02/Gond_Painting_of_MP1.JPG'
  },
  {
    folder: 'gond',
    filename: 'gond_art_2.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/b/b2/Gond_Painting.JPG'
  },
  {
    folder: 'gond',
    filename: 'gond_art_3.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/6/69/Gond_art_-peacock.jpg'
  },
  {
    folder: 'gond',
    filename: 'gond_art_4.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/c/c2/Gond_art_of_a_tiger.jpg'
  },
  {
    folder: 'gond',
    filename: 'gond_art_5.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Gond_art_of_an_elephant_with_tree.jpg'
  },
  {
    folder: 'gond',
    filename: 'gond_art_6.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/4/4c/Gond_Ragamala.png'
  },

  // PHAD
  {
    folder: 'phad',
    filename: 'phad_hero.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/WLANL_-_mchangsp_-_Pabuji-verteldoek.jpg/1280px-WLANL_-_mchangsp_-_Pabuji-verteldoek.jpg'
  },
  {
    folder: 'phad',
    filename: 'phad_decoder.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/e/e2/Pabuji_ka_phad_02.JPG'
  },
  {
    folder: 'phad',
    filename: 'phad_art_1.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/4/45/WLANL_-_MicheleLovesArt_-_Tropenmuseum_-_Pabuji-Verteldoek_%284669-1%29.jpg'
  },
  {
    folder: 'phad',
    filename: 'phad_art_2.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/WLANL_-_mchangsp_-_Pabuji-verteldoek.jpg/1280px-WLANL_-_mchangsp_-_Pabuji-verteldoek.jpg'
  },
  {
    folder: 'phad',
    filename: 'phad_art_3.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/WLANL_-_Pachango_-_Tropenmuseum_-_Pabuji-verteldoek_%28panorama%29.jpg/1280px-WLANL_-_Pachango_-_Tropenmuseum_-_Pabuji-verteldoek_%28panorama%29.jpg'
  },
  {
    folder: 'phad',
    filename: 'phad_art_4.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/e/e2/Pabuji_ka_phad_02.JPG'
  },
  {
    folder: 'phad',
    filename: 'phad_art_5.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/d/d9/Pabuji_ka_phad_01.JPG'
  },
  {
    folder: 'phad',
    filename: 'phad_art_6.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/The_Story_of_Pabuji_LACMA_M.82.222.jpg/1280px-The_Story_of_Pabuji_LACMA_M.82.222.jpg'
  }
];

async function run() {
  console.log(`Verifying and downloading ${ASSETS.length} curated assets...`);
  for (const item of ASSETS) {
    const dir = path.join('public/images', item.folder);
    fs.mkdirSync(dir, { recursive: true });
    const target = path.join(dir, item.filename);

    if (fs.existsSync(target) && fs.statSync(target).size > 20000) {
      console.log(`  ✓ Already present: ${item.folder}/${item.filename} (${(fs.statSync(target).size/1024).toFixed(1)} KB)`);
      continue;
    }

    console.log(`  Downloading ${item.folder}/${item.filename}...`);
    try {
      execSync(`curl -sL -f -A "${UA}" "${item.url}" -o "${target}"`, { timeout: 35000 });
      const stat = fs.statSync(target);
      if (stat.size < 15000) {
        fs.unlinkSync(target);
        throw new Error(`File too small (${stat.size} bytes)`);
      }
      console.log(`    -> Success: ${(stat.size/1024).toFixed(1)} KB`);
    } catch (err) {
      console.error(`    ✗ Download failed for ${item.url}:`, err.message);
      // Try raw without /thumb/
      if (item.url.includes('/thumb/')) {
        const raw = item.url.replace('/thumb/', '/').replace(/\/[^\/]+$/, '');
        console.log(`    Trying raw: ${raw}`);
        try {
          execSync(`curl -sL -f -A "${UA}" "${raw}" -o "${target}"`, { timeout: 35000 });
          const stat2 = fs.statSync(target);
          console.log(`    -> Raw success: ${(stat2.size/1024).toFixed(1)} KB`);
        } catch (e2) {
          console.error(`    ✗ Raw failed too: ${e2.message}`);
        }
      }
    }
  }
  console.log('\nAll asset downloads completed.');
}

run().catch(console.error);
