const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, 'assets');
const outputFile = path.join(assetsDir, 'data_anggota.csv');

let output = 'Type,Angkatan,Nama,Jabatan\n';

function processFile(filename, type, angkatan) {
    const filePath = path.join(assetsDir, filename);
    if (!fs.existsSync(filePath)) {
        console.log(`Skipping ${filename} (not found)`);
        return;
    }

    console.log(`Processing ${filename}...`);
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');

    lines.forEach(line => {
        if (!line.trim()) return;
        // The files use ; as separator. Some lines end with ;
        const parts = line.split(';');
        const name = parts[0] ? parts[0].trim() : '';
        const id = parts[1] ? parts[1].trim() : '';

        if (name && name !== ';') {
            // Escape commas for CSV safety
            const escapedName = name.includes(',') ? `"${name}"` : name;
            const escapedId = id.includes(',') ? `"${id}"` : id;
            output += `${type},${angkatan},${escapedName},${escapedId}\n`;
        }
    });
}

// 1. Process Pendiri & Pembina
processFile('Pendiri.csv', 'Pendiri', 0);
processFile('Pembina.csv', 'Pembina', 0);

// 2. Process Anggota (Angkatan 1-36)
for (let i = 1; i <= 36; i++) {
    processFile(`Angkatan ${i}.csv`, 'Anggota', i);
}

fs.writeFileSync(outputFile, output);
console.log(`\nSuccessfully updated: ${outputFile}`);
console.log(`Total rows written: ${output.split('\n').length - 2}`);
