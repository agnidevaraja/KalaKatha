const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const UA = 'KalaKathaArtisanArchive/1.0 (contact@kalakatha.org)';

// Download helper with error handling
function downloadFile(url, dest) {
  try {
    const cmd = `curl -sL -f -A "${UA}" "${url}" -o "${dest}"`;
    execSync(cmd, { timeout: 35000 });
    const stat = fs.statSync(dest);
    if (stat.size < 25000) {
      fs.unlinkSync(dest);
      throw new Error(`File too small (${stat.size} bytes)`);
    }
    return true;
  } catch (e) {
    console.error(`Failed to download ${url}: ${e.message}`);
    return false;
  }
}

// Ensure target directories
['kalamkari', 'warli', 'madhubani', 'gond', 'phad'].forEach(t => {
  fs.mkdirSync(`public/images/${t}`, { recursive: true });
});

console.log('Target directories ready.');
