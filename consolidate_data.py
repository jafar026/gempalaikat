import os
import csv

assets_dir = os.path.join(os.getcwd(), 'assets')
output_file = os.path.join(assets_dir, 'data_anggota.csv')

output_rows = [['Type', 'Angkatan', 'Nama', 'Jabatan']]

def process_file(filename, member_type, angkatan):
    file_path = os.path.join(assets_dir, filename)
    if not os.path.exists(file_path):
        print(f"Skipping {filename} (not found)")
        return
    
    print(f"Processing {filename}...")
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            for line in f:
                line = line.strip()
                if not line:
                    continue
                # Split by semicolon
                parts = line.split(';')
                name = parts[0].strip() if len(parts) > 0 else ''
                member_id = parts[1].strip() if len(parts) > 1 else ''
                
                if name:
                    output_rows.append([member_type, str(angkatan), name, member_id])
    except Exception as e:
        print(f"Error processing {filename}: {e}")

# 1. Pendiri, Pembina & Kehormatan
process_file('Pendiri.csv', 'Pendiri', 0)
process_file('Pembina.csv', 'Pembina', 0)
process_file('Anggota Kehormatan.csv', 'Kehormatan', 0)

# 2. Anggota (1-36)
for i in range(1, 37):
    process_file(f"Angkatan {i}.csv", 'Anggota', i)

# Write to CSV
with open(output_file, 'w', encoding='utf-8', newline='') as f:
    writer = csv.writer(f)
    writer.writerows(output_rows)

print(f"\nSuccessfully updated: {output_file}")
print(f"Total rows written: {len(output_rows) - 1}")
