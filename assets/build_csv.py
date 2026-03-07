import os

with open('data_anggota.csv', 'w', encoding='utf-8') as fout:
    fout.write("nama,npa,type,angkatan,jabatan\n")
    
    # Pendiri
    if os.path.exists('Pendiri.csv'):
        with open('Pendiri.csv', 'r', encoding='utf-8') as f:
            for line in f:
                line = line.strip()
                if not line or line == ';': continue
                parts = line.split(';')
                if len(parts) >= 2:
                    fout.write(f"{parts[0].strip()},{parts[1].strip()},Pendiri,,\n")
                    
    # Pembina
    if os.path.exists('Pembina.csv'):
        with open('Pembina.csv', 'r', encoding='utf-8') as f:
            for line in f:
                line = line.strip()
                if not line or line == ';': continue
                parts = line.split(';')
                if len(parts) >= 2:
                    fout.write(f"{parts[0].strip()},{parts[1].strip()},Pembina,,\n")
                    
    # Kehormatan
    if os.path.exists('Anggota Kehormatan.csv'):
        with open('Anggota Kehormatan.csv', 'r', encoding='utf-8') as f:
            for line in f:
                line = line.strip()
                if not line or line == ';': continue
                parts = line.split(';')
                if len(parts) >= 2:
                    fout.write(f"{parts[0].strip()},{parts[1].strip()},Kehormatan,,\n")
                    
    # Angkatan 1 to 36
    for i in range(1, 37):
        fname = f"Angkatan {i}.csv"
        if os.path.exists(fname):
            with open(fname, 'r', encoding='utf-8', errors='ignore') as f:
                for line in f:
                    # Clean the line: remove whitespace and trailing semicolons
                    line = line.strip()
                    if not line: continue
                    
                    # Split by semicolon
                    parts = [p.strip() for p in line.split(';')]
                    
                    # We need at least the name. NPA might be empty in some records.
                    if len(parts) >= 1 and parts[0]:
                        name = parts[0]
                        npa = parts[1] if len(parts) > 1 else ""
                        
                        # Avoid writing lines that are just semicolons or empty after cleaning
                        if name and name != ";":
                            fout.write(f"{name},{npa},Anggota,{i},\n")
