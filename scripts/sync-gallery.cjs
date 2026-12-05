const fs = require('fs');
const path = require('path');

// UPDATE THIS to match the exact path of your JSON file inside src/ (e.g., 'src/data/gallery.json')
const JSON_PATH = 'src/Gallery.json';
const TECH_FEST_DIR = 'public/Images/Tech_Fest';
const TARGET_KEY = 'photo-tech_fest';

if (!fs.existsSync(JSON_PATH)) {
    console.error(`Error: Could not find ${JSON_PATH}`);
    process.exit(1);
}

if (!fs.existsSync(TECH_FEST_DIR)) {
    console.error(`Error: Could not find ${TECH_FEST_DIR}`);
    process.exit(1);
}

const gallery = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));

if (!gallery[TARGET_KEY]) {
    console.error(`Error: Key "${TARGET_KEY}" not found in ${JSON_PATH}`);
    process.exit(1);
}

// 1. Preserve existing custom descriptions for Tech Fest photos
const existingDescriptions = new Map(
    (gallery[TARGET_KEY].media || []).map(item => [item.url, item.description])
);

// 2. Read all valid image files currently inside public/Images/Tech Fest
const files = fs.readdirSync(TECH_FEST_DIR)
    .filter(file => /\.(jpg|jpeg|png|webp|gif)$/i.test(file))
    .sort();

// 3. Rebuild only the photo-tech_fest media array
gallery[TARGET_KEY].media = files.map(file => {
    const url = `/Images/Tech Fest/${file}`;
    const cleanCaption = path.parse(file).name.replace(/[_-]/g, ' ');
    return {
        url: url,
        description: existingDescriptions.get(url) || cleanCaption
    };
});

fs.writeFileSync(JSON_PATH, JSON.stringify(gallery, null, 4) + '\n', 'utf8');
console.log(`Synced ${files.length} Tech Fest images successfully!`);
