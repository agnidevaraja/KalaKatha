const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const UA = 'KalaKathaArtisanArchive/1.0 (contact@kalakatha.org; https://kalakatha.org)';

const TRADITIONS = {
  kalamkari: [
    {
      filename: 'kalamkari_art_1.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/7/7d/Kalamkari_painting.jpg',
      title: 'Tree of Life with Kalpavriksha Vines',
      periodOrStyle: 'Srikalahasti Classical Sacred Scroll',
      medium: 'Alum mordant, iron acetate and fermented jaggery on buffalo-milk handloom cotton',
      description: 'Srikalahasti temple cloth portraying the Kalpavriksha wishing-tree with sprawling branches, natural madder-root dye registers, and mythic peacocks.',
      palette: ['#94291A', '#CBA035', '#1B3B6F', '#FAF6EE']
    },
    {
      filename: 'kalamkari_art_2.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/0/0e/Dashavatara_de_kalamkari%2C_British_Museum.jpg',
      title: 'Dashavatara Iconographic Register',
      periodOrStyle: 'British Museum Archival Folio (19th c.)',
      medium: 'Natural mineral and vegetable dyes painted with split bamboo reed kalam',
      description: 'The ten incarnations of Lord Vishnu documented in chronological registers, rendered with fine bamboo linework and indigo-alizarin washes.',
      palette: ['#1B3B6F', '#CBA035', '#94291A', '#FAF6EE']
    },
    {
      filename: 'kalamkari_art_3.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/a/ab/KALAMKARI_HAND_PAINTED_CLOTH_SRIKALAHASTI_AP_-_panoramio.jpg',
      title: 'Srikalahasti Temple Wall Hanging',
      periodOrStyle: 'Andhra Pradesh Living Tradition',
      medium: 'Fermented kasimi black ink, harda astringent and natural vegetable colors',
      description: 'Living artisan composition painted inside a traditional workshop courtyard in Srikalahasti, washed in the flowing waters of the Swarnamukhi River.',
      palette: ['#94291A', '#181513', '#EBB146', '#FAF6EE']
    },
    {
      filename: 'kalamkari_art_4.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/5/54/Kalamkari_Painting.JPG',
      title: 'Ramayana Sabha & Celestial Procession',
      periodOrStyle: 'Epic Purana Narrative Style',
      medium: 'Hand-drawn organic pigments on unbleached kora cotton',
      description: 'Expansive ceremonial banner depicting royal assemblies, courtly charioteers, and divine guardians enclosed within floral borders.',
      palette: ['#CBA035', '#94291A', '#2E4057', '#FAF6EE']
    },
    {
      filename: 'kalamkari_art_5.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/2/21/Gita-kalamkari-painting.JPG',
      title: 'Bhagavad Gita Discourse (Kurukshetra)',
      periodOrStyle: 'Mahabharata Epic Register',
      medium: 'Vegetable dyes, bamboo penwork and madder red baths',
      description: 'Sri Krishna delivering the Gita sermon to warrior Arjuna upon the royal chariot, complete with war trumpets and celestial gandharvas.',
      palette: ['#94291A', '#181513', '#CBA035', '#1B3B6F']
    },
    {
      filename: 'kalamkari_art_6.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/b/b6/Kalamkari_painting_in_progress.jpg',
      title: 'Artisan Kalam Reedwork in Progress',
      periodOrStyle: 'Master Artisan Studio Study',
      medium: 'Bamboo stylus with felted wool dye reservoir on prepared cotton canvas',
      description: 'Close-up demonstration showing the master artisan executing precise double-ruled contours using the split bamboo stylus filled with fermented Kasimi.',
      palette: ['#7F5700', '#181513', '#94291A', '#FAF6EE']
    }
  ],

  warli: [
    {
      filename: 'warli_art_1.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/a/a6/A_Warli_painting_by_Jivya_Soma_Mashe%2C_Thane_district.jpg',
      title: 'Cosmic Cycle of Life & Village Harmony',
      periodOrStyle: 'Jivya Soma Mashe Masterwork (Thane District)',
      medium: 'Rice-flour paste and natural plant gum on geru-treated cowdung canvas',
      description: 'Legendary masterwork by Padma Shri Jivya Soma Mashe celebrating agricultural abundance, ancestral memories, and the sacred rhythm of tribal life.',
      palette: ['#FAF6EE', '#7F3E22', '#3D2014', '#D4A373']
    },
    {
      filename: 'warli_art_2.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/a/a3/Warli_painting.jpg',
      title: 'Sacred Lagna Chawk (Nuptial Square)',
      periodOrStyle: 'Ritual Suvasini Wedding Fresco',
      medium: 'Ground white rice paste with acacia tree resin on mud-ochre background',
      description: 'The mother goddess Palghat enshrined at the center of the geometric bridal square, surrounded by auspicious combs, celestial orbs, and wedding musicians.',
      palette: ['#FAF6EE', '#5E2B15', '#C07D53', '#2B140B']
    },
    {
      filename: 'warli_art_3.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/2/27/Warli_art.jpg',
      title: 'Tarpa Dance & Spiral Movement',
      periodOrStyle: 'Sahyadri Tribal Community Celebration',
      medium: 'Chewed bamboo twig brush and natural mineral washes',
      description: 'Dozens of dancers forming an unending concentric spiral around the Tarpa player, mirroring the celestial rotation of the seasons.',
      palette: ['#FAF6EE', '#69361E', '#3D1C06', '#EAD7C5']
    },
    {
      filename: 'warli_art_4.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/b/b9/Warli_art_on_a_house_wall_at_Sanjay_Gandhi_National_Park.jpg',
      title: 'Forest Homestead Mural (SGNP)',
      periodOrStyle: 'Traditional Karvi Wall Architecture',
      medium: 'Cowdung plaster, red soil ochre and powdered rice slurry',
      description: 'Authentic tribal home exterior painted with village chores, deer grazing at forest edge, and birds nesting in the sacred banyan tree.',
      palette: ['#FAF6EE', '#5A2A18', '#A25939', '#1F0F08']
    },
    {
      filename: 'warli_art_5.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/0/05/Warli_Paintings%2C_Mysore.jpg',
      title: 'The Great Grain Harvest & Winnowing',
      periodOrStyle: 'Mysore Archival Exhibition Collection',
      medium: 'Rice flour suspension on terra-cotta coated jute canvas',
      description: 'Farmers harvesting golden paddy sheaves, women winnowing grains on bamboo platters, and bullock carts transporting the bountiful harvest.',
      palette: ['#FAF6EE', '#854224', '#2C1307', '#D19A66']
    },
    {
      filename: 'warli_art_6.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/e/e5/Warli_art_at_Borivali_Stn_01.jpg',
      title: 'Contemporary Sahyadri Mural Panorama',
      periodOrStyle: 'Public Heritage Installation',
      medium: 'Natural white earth pigments on traditional rust red ground',
      description: 'Expansive panorama honoring the biodiversity of the Western Ghats, hunting parties, fishing in river streams, and festive celebration.',
      palette: ['#FAF6EE', '#662D1B', '#3A180E', '#E6C2A0']
    }
  ],

  madhubani: [
    {
      filename: 'madhubani_art_1.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/b/b8/Madhubani_Painting_Exhibition.jpg',
      title: 'Kohbar Ghar Bridal Chamber Sanctum',
      periodOrStyle: 'Mithila Ritual Nuptial Tradition',
      medium: 'Natural vegetal colors (madder, turmeric, indigo, soot) on handmade paper',
      description: 'Sacred wedding sanctum diagram featuring the sacred lotus stalk (Kamaldah), seven auspicious signs, swimming fish, and divine protectors.',
      palette: ['#A11D33', '#1F3A52', '#E09F3E', '#F9F4EB']
    },
    {
      filename: 'madhubani_art_2.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/8/8b/Madhubani_Painting.jpg',
      title: 'Radha Krishna Rasleela in Kadamba Grove',
      periodOrStyle: 'Bharni Style Mithila Fine Art',
      medium: 'Nib-drawn soot lines with filled natural pigment fields',
      description: 'The divine couple surrounded by singing gopis under blooming kadamba branches, framed by geometric and leafy border ribbons.',
      palette: ['#D64045', '#1D3557', '#E9C46A', '#FAF0CA']
    },
    {
      filename: 'madhubani_art_3.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/5/51/Madhubani_painting_by_Bhuvana_Meenakshi.jpg',
      title: 'Matsya Avatar & Sacred Pond Life',
      periodOrStyle: 'Kachni Fine-Line Hatching Style',
      medium: 'Bamboo stylus and iron gall ink on aged sun-dried paper',
      description: 'Intricate monochrome and duo-tone crosshatching delineating dual swimming fish representing fertility, prosperity, and cosmic life waters.',
      palette: ['#1A1A1D', '#950740', '#C3073F', '#F8F1E5']
    },
    {
      filename: 'madhubani_art_4.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/3/3a/Madhubani_paintings_or_Milithila_Painting_-IMG_0028.jpg',
      title: 'Surya Devta (The Radiant Sun God)',
      periodOrStyle: 'Godna & Bharni Sacred Iconography',
      medium: 'Lampblack, bilva leaf extract and natural madder',
      description: 'The blazing solar deity worshipped during Chhath festival, radiating geometric solar flares and flanked by sacred peacocks.',
      palette: ['#C84B31', '#2D4263', '#ECDBBA', '#191919']
    },
    {
      filename: 'madhubani_art_5.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/2/29/Madhubani_paintings_at_Khajuraho_Carnival%2C_India_001.jpg',
      title: 'Mayur Dance & Floral Canopy',
      periodOrStyle: 'Khajuraho Heritage Carnival Showcase',
      medium: 'Organic indigo, soot, and marigold dye on coarse tussar fabric',
      description: 'Twin dancing peacocks intertwined with flowering creepers, showcasing double-contour linework and stippled feather textures.',
      palette: ['#1B4965', '#BEE9E8', '#62B6CB', '#5FA8D3']
    },
    {
      filename: 'madhubani_art_6.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/d/d8/Dilli_Haat_Madhubani_Mithila_Painting_Artist.jpg',
      title: 'Mithila Master Artisan at Work',
      periodOrStyle: 'Living Heritage Demonstration',
      medium: 'Raw cotton rag pulp paper, wooden nib pens and earthen pots',
      description: 'Master woman painter from Madhubani district demonstrating the inherited oral tradition of freehand drawing without preliminary sketching.',
      palette: ['#8B2635', '#2E4057', '#E0A96D', '#EBF2FA']
    }
  ],

  gond: [
    {
      filename: 'gond_art_1.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/0/02/Gond_Painting_of_MP1.JPG',
      title: 'Sacred Banyan & Bird of Song',
      periodOrStyle: 'Pardhan Gond Sacred Forest Series',
      medium: 'Acrylic and natural earth colors on canvas with fine seed-stippling',
      description: 'Vibrant Pardhan Gond composition depicting mythical birds roosting on the Mahua tree, textured with rhythmic micro-dots and lines.',
      palette: ['#E63946', '#F1FAEE', '#A8DADC', '#457B9D']
    },
    {
      filename: 'gond_art_2.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/b/b2/Gond_Painting.JPG',
      title: 'Royal Tiger of the Satpura Range',
      periodOrStyle: 'Jangarh Singh Shyam School of Art',
      medium: 'Natural mineral clays, soot and gum on textured handmade sheet',
      description: 'The forest deity (Bara Dev) in feline form, surrounded by deer and protective forest spirits, with signature wavy Gond hatching.',
      palette: ['#F4A261', '#E76F51', '#2A9D8F', '#264653']
    },
    {
      filename: 'gond_art_3.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/b/b6/Gond_lady.jpg',
      title: 'Tribal Mother & Cosmos of Life',
      periodOrStyle: 'Dindori Tribal Heritage',
      medium: 'Yellow clay (chuna), red iron oxide (geru) and charcoal wash',
      description: 'Gond woman carrying sacred offerings through a stylised forest landscape filled with deer, fish, and flowering boughs.',
      palette: ['#BC6C25', '#DDA15E', '#283618', '#FEFAE0']
    },
    {
      filename: 'gond_art_4.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/4/4c/Gond_Ragamala.png',
      title: 'Song of the Pardhan Bard (Bana Music)',
      periodOrStyle: 'Oral Storytelling Folio',
      medium: 'Gouache on paper with delicate micro-linear stipples',
      description: 'Visual ballad celebrating the Gond bard playing the Bana fiddle to awaken the protective clan ancestors.',
      palette: ['#6B705C', '#A5A58D', '#B7B7A4', '#FFE8D6']
    },
    {
      filename: 'gond_art_5.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/6/6d/Gond_Raja_BakhtBuland_Shah.jpg',
      title: 'Sovereign Clan History & Ancestral Fort',
      periodOrStyle: 'Gondwana Kingdom Archival Record',
      medium: 'Mineral gouache and gold powder accents',
      description: 'Commemorating the legacy of the Gondwana kings who ruled the forested plateaus of central India with wisdom and valour.',
      palette: ['#B8860B', '#4A3B32', '#8B0000', '#F5F5DC']
    },
    {
      filename: 'gond_art_6.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/d/d1/Old_fort%2C_Hindu_temple_and_museum%2C_Lanji%2C_Madhya_Pradesh_54.jpg',
      title: 'Lanji Forest Guardians & Sacred Beasts',
      periodOrStyle: 'Madhya Pradesh Museum Heritage',
      medium: 'Traditional earth pigment and plant resin fresco',
      description: 'Ancient stone and mural iconography of composite guardian beasts from the historical Gond fort in Lanji, Balaghat.',
      palette: ['#3A5A40', '#588157', '#A3B18A', '#DAD7CD']
    }
  ],

  phad: [
    {
      filename: 'phad_art_1.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/WLANL_-_MicheleLovesArt_-_Tropenmuseum_-_Pabuji-Verteldoek_%284669-1%29.jpg/1280px-WLANL_-_MicheleLovesArt_-_Tropenmuseum_-_Pabuji-Verteldoek_%284669-1%29.jpg',
      title: 'Pabuji-Verteldoek (Narrative Epic Scroll)',
      periodOrStyle: 'Tropenmuseum Collection (19th c. Rajasthan)',
      medium: 'Handmade khadi cloth treated with wheat starch, gum and mineral colors',
      description: 'The legendary scroll of hero-deity Pabuji Rathore, measuring over 30 feet in length, used by Bhopa-Bhopi minstrels during nocturnal performances.',
      palette: ['#D62828', '#F77F00', '#FCBF49', '#003049']
    },
    {
      filename: 'phad_art_2.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/WLANL_-_mchangsp_-_Pabuji-verteldoek.jpg/1280px-WLANL_-_mchangsp_-_Pabuji-verteldoek.jpg',
      title: 'Court of Pabuji & The Royal Assembly',
      periodOrStyle: 'Bhilwara Traditional Joshi Gharana',
      medium: 'Cinnabar red, orpiment yellow, indigo, and lampblack on starch-stiffened cotton',
      description: 'Central register showing Pabuji seated upon his throne surrounded by four trusted chieftains (Santho, Dhebo, Salji, Harmal) and his black mare Kesar Kalmi.',
      palette: ['#E63946', '#F4A261', '#2A9D8F', '#264653']
    },
    {
      filename: 'phad_art_3.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/WLANL_-_Pachango_-_Tropenmuseum_-_Pabuji-verteldoek_%28panorama%29.jpg/1280px-WLANL_-_Pachango_-_Tropenmuseum_-_Pabuji-verteldoek_%28panorama%29.jpg',
      title: 'Panorama of the 52 Battles of Pabuji',
      periodOrStyle: 'Tropenmuseum Panoramic Archive',
      medium: 'Natural stone ground pigments and gum arabic on hand-spun coarse cotton',
      description: 'Complete panoramic overview of the heroic odyssey, depicting desert encampments, caravan raids, and battles fought to defend the cattle of Charan lady Deval.',
      palette: ['#9B2226', '#AE2012', '#BB3E03', '#CA6702']
    },
    {
      filename: 'phad_art_4.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Pabuji_ka_phad_02.jpg/1280px-Pabuji_ka_phad_02.jpg',
      title: 'The Black Mare Kesar Kalmi in Battle',
      periodOrStyle: 'Chitorgarh Heroic Ballad Style',
      medium: 'Organic lake red, indigo, raw sienna, and kajal outlines',
      description: 'Pabuji riding his mystical mare Kesar Kalmi into the battlefield against Jindrav Khichi, with heraldic banners fluttering in the desert gale.',
      palette: ['#D62828', '#003049', '#FDF0D5', '#669BBC']
    },
    {
      filename: 'phad_art_5.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Pabuji_ka_phad_01.jpg/1280px-Pabuji_ka_phad_01.jpg',
      title: 'Deval Charani & The Vow of Protection',
      periodOrStyle: 'Shahpura Master Scroll Collection',
      medium: 'Stone minerals ground on granite with acacia nilotica gum',
      description: 'Deval presenting the divine mare to Pabuji in exchange for his solemn warrior vow to protect her cows at any cost, even on his wedding night.',
      palette: ['#780000', '#C1121F', '#FDF0D5', '#003049']
    },
    {
      filename: 'phad_art_6.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Pabuji_ka_phad_03.jpg/1280px-Pabuji_ka_phad_03.jpg',
      title: 'Shri Devnarayan Bhagwan Royal Durbar',
      periodOrStyle: 'Devnarayan Gurjar Phad Tradition',
      medium: 'Natural earthen pigments on burnished mohra cotton scroll',
      description: 'The divine incarnation Devnarayan seated with his royal steed Leelagar, surrounded by cows and devotees in the sacred lotus court.',
      palette: ['#B7094C', '#892B64', '#5C4D7D', '#455E89']
    }
  ]
};

async function downloadAll() {
  const publicDir = path.resolve(__dirname, '../public/images');
  fs.mkdirSync(publicDir, { recursive: true });

  const catalog = {};

  for (const [tradition, items] of Object.entries(TRADITIONS)) {
    console.log(`\n=================== PROCESSING ${tradition.toUpperCase()} ===================`);
    const targetDir = path.join(publicDir, tradition);
    fs.mkdirSync(targetDir, { recursive: true });

    catalog[tradition] = [];

    for (const item of items) {
      const dest = path.join(targetDir, item.filename);
      let needsDownload = true;

      if (fs.existsSync(dest)) {
        const stat = fs.statSync(dest);
        if (stat.size > 20000) {
          console.log(`  ✓ Already have ${item.filename} (${(stat.size / 1024).toFixed(1)} KB)`);
          needsDownload = false;
        } else {
          try { fs.unlinkSync(dest); } catch (_) {}
        }
      }

      if (needsDownload) {
        console.log(`  Downloading ${item.filename} from ${item.url}...`);
        try {
          const cmd = `curl -sL -f -A "${UA}" "${item.url}" -o "${dest}"`;
          execSync(cmd, { timeout: 30000 });
          const stat = fs.statSync(dest);
          if (stat.size < 15000) {
            fs.unlinkSync(dest);
            throw new Error(`Downloaded file too small: ${stat.size} bytes`);
          }
          console.log(`    -> Saved ${(stat.size / 1024).toFixed(1)} KB`);
        } catch (err) {
          console.error(`    ✗ Download error:`, err.message);
          // If thumbnail fails, try raw URL without thumbnail
          const rawUrl = item.url.replace('/thumb/', '/').replace(/\/[^\/]+$/, '');
          console.log(`    Trying alternative raw URL: ${rawUrl}`);
          try {
            const cmd2 = `curl -sL -f -A "${UA}" "${rawUrl}" -o "${dest}"`;
            execSync(cmd2, { timeout: 30000 });
            const stat2 = fs.statSync(dest);
            console.log(`    -> Alternate succeeded: ${(stat2.size / 1024).toFixed(1)} KB`);
          } catch (e2) {
            console.error(`    ✗ Alternative also failed:`, e2.message);
          }
        }
      }

      catalog[tradition].push({
        ...item,
        localPath: `/images/${tradition}/${item.filename}`
      });
    }
  }

  fs.writeFileSync(path.join(publicDir, 'catalog.json'), JSON.stringify(catalog, null, 2));
  console.log('\nAll done! Catalog written to public/images/catalog.json');
}

downloadAll().catch(console.error);
