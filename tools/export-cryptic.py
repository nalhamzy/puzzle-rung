"""Export the studio's cryptic clue of the day for this site, re-proved by the Cryptic validator.

    python -X utf8 tools/export-cryptic.py

Source of truth for WHICH clue runs on which day: the studio clue-of-the-day list that the
Cryptic Daily site publishes (cryptic-site-release/daily/clues.json, day 1 = 2026-12-05, one
clue for everyone). Same clue on both sites, so the "one daily clue for all" idea behind
Cryptic 1.0.4 holds across the studio's web.

For each day the full annotated clue is looked up in the app's clue bank
(apps/cryptic/tool/data/clues.jsonl, read-only) and validated again with
cryptic_engine.validator.validate_clue. Only clues with status "approved" that pass the
validator are written; anything else stops the export.
"""
import json
import re
import sys
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP_TOOL = Path(r"C:/Users/PC/Documents/GitHub/IdealIntelligenceMobileApps/apps/cryptic/tool")
DAILY = Path(r"C:/Users/PC/Documents/GitHub/cryptic-site-release/daily/clues.json")
sys.path.insert(0, str(APP_TOOL))

from cryptic_engine.schema import Clue  # noqa: E402
from cryptic_engine.validator import validate_clue  # noqa: E402

BANK_FIELDS = set(Clue.model_fields)


def letters(s: str) -> str:
    return re.sub(r"[^A-Z]", "", s.upper())


def main() -> None:
    daily = json.loads(DAILY.read_text(encoding="utf-8"))
    start = date.fromisoformat(daily["start"])
    bank = {}
    with (APP_TOOL / "data/clues.jsonl").open(encoding="utf-8") as f:
        for line in f:
            r = json.loads(line)
            if "clue" not in r or "answer" not in r:
                continue
            bank.setdefault((letters(r["answer"]), r["clue"].strip()), []).append(r)

    out = []
    for i, d in enumerate(daily["clues"]):
        day = (start + timedelta(days=i)).isoformat()
        clue_text = "".join(d["parts"]).strip()
        rows = [r for r in bank.get((d["a"], clue_text), []) if r.get("status") == "approved"]
        if not rows:
            raise SystemExit(f"{day}: clue not found as approved in the bank: {clue_text!r}")
        r = rows[-1]
        clue = Clue(**{k: v for k, v in r.items() if k in BANK_FIELDS})
        res = validate_clue(clue)
        if not res.ok:
            raise SystemExit(f"{day}: validator says no: {res.errors}")
        if letters(clue.answer) != d["a"]:
            raise SystemExit(f"{day}: answer mismatch")
        wp = clue.wordplay
        out.append({
            "date": day,
            "id": r["id"],
            "clue": clue.clue,
            "answer": d["answer"],          # display form, e.g. "ICE CREAM"
            "a": d["a"],                    # letters only
            "en": d["en"],                  # enumeration, e.g. "3,5"
            "type": res.primary_type,       # the validator's own classification
            "definition": clue.definition.text,
            "defPos": clue.definition.position,
            "op": wp.op,
            "containerIndicator": wp.container_indicator,
            "pieces": [p.model_dump(by_alias=True) for p in wp.parts],
            "defs": wp.definitions,         # double definitions: both meanings
            "links": wp.link_words,
            "steps": clue.explanation,
            "difficulty": r.get("difficulty"),
            "validated": {"ok": True, "warnings": res.warnings, "needs_judge": res.needs_judge,
                          "judge": r.get("judge", {}).get("fairness")},
        })
    (ROOT / "data").mkdir(exist_ok=True)
    body = ",\n".join(json.dumps(x, ensure_ascii=False, separators=(",", ":")) for x in out)
    (ROOT / "data/cryptic.json").write_text(
        '{"v":1,"source":"cryptic-site-release/daily/clues.json + apps/cryptic bank, validator re-run",'
        f'"start":"{daily["start"]}","days":[\n{body}\n]}}\n', encoding="utf-8")
    types = {}
    for x in out:
        types[x["type"]] = types.get(x["type"], 0) + 1
    print(f"exported {len(out)} clues {out[0]['date']} .. {out[-1]['date']}; types {types}")


if __name__ == "__main__":
    main()
