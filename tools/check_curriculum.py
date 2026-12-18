"""Inventory embedded Dinolingo exercise IDs without running the web app."""
import collections
import pathlib
import re

source = (pathlib.Path(__file__).resolve().parents[1] / "index.html").read_text(encoding="utf-8")
ids = re.findall(r'"id"\s*:\s*"(S\d+-Q\d+)"', source)
if not ids:
    raise SystemExit("No exercise IDs found. Check the question format.")
duplicates = [key for key, count in collections.Counter(ids).items() if count > 1]
if duplicates:
    raise SystemExit("Repeated IDs: " + ", ".join(duplicates[:10]))
sections = collections.Counter(int(key.split("-")[0][1:]) for key in ids)
for section, count in sorted(sections.items()):
    print(f"Section {section:2}: {count}")
print(f"{len(sections)} sections, {len(ids):,} distinct exercise IDs")
