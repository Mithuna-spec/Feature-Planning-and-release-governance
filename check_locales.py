import os
import json

locales_dir = r"d:\Infosys\Infosys Project\feature-governance\frontend\src\locales"
languages = sorted([d for d in os.listdir(locales_dir) if os.path.isdir(os.path.join(locales_dir, d))])
english_dir = os.path.join(locales_dir, "en")
files = sorted([f for f in os.listdir(english_dir) if f.endswith(".json")])

report = []
report.append(f"Checking {len(languages)} languages for {len(files)} locale files...")

for f in files:
    en_path = os.path.join(english_dir, f)
    with open(en_path, "r", encoding="utf-8") as file:
        en_keys = set(json.load(file).keys())
    
    report.append(f"\n--- File: {f} (English keys: {len(en_keys)}) ---")
    for lang in languages:
        if lang == "en":
            continue
        lang_path = os.path.join(locales_dir, lang, f)
        if not os.path.exists(lang_path):
            report.append(f"  [{lang}]: File does not exist!")
            continue
        with open(lang_path, "r", encoding="utf-8") as file:
            lang_keys = set(json.load(file).keys())
        missing = en_keys - lang_keys
        if missing:
            report.append(f"  [{lang}]: Missing {len(missing)} keys: {sorted(list(missing))}")
        else:
            report.append(f"  [{lang}]: OK")

with open("locale_report.txt", "w", encoding="utf-8") as out:
    out.write("\n".join(report))
print("Wrote locale_report.txt successfully.")
