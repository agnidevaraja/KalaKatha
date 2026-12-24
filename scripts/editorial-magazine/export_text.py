"""Writes the magazine texts that Ask AI uses to frontend/src/data/magazineText.json."""
import json

import magazine_content as C
from magazine_layout import ROOT

KEYS = [a["key"] for a in C.ARTS]


def main() -> None:
    arts = [
        {
            "key": a["key"],
            "title": a["title"],
            "page": 4 + 2 * i,
            "compactPage": C.COMPACT_PAGE[a["key"]],
            "intro": a["intro"],
            "text": a["text"],
            "motifs": [{"name": m[0], "text": m[4]} for m in a["motifs"]],
            "colours": [{"title": t, "text": x} for t, x in a["colours"]],
            "swatches": [{"label": n, "colour": w, "hex": h} for n, w, h in a["swatches"]],
            "canvasTitle": a["canvas_title"],
            "canvasText": a["canvas_text"],
            "stepsTitle": a["steps_title"],
            "steps": a["steps"],
        }
        for i, a in enumerate(C.ARTS)
    ]
    data = {
        "arts": arts,
        "howTo": [{"title": n, "pages": w, "text": t} for n, _, w, t in C.HOW_TO],
        "compare": [{"title": t, "texts": dict(zip(KEYS, x))} for t, x in C.COMPARE_ROWS],
        "riddles": [{"title": t, "question": q, "answer": a} for t, q, a in C.RIDDLES],
        "quizAnswers": [{"art": a, "letter": "ABCD"[i], "why": w} for a, _, _, i, w in C.QUIZ],
        "sources": C.SOURCES,
        "thanks": C.THANKS,
    }
    out = ROOT / "frontend" / "src" / "data" / "magazineText.json"
    out.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf8", newline="\n")
    print(out)


if __name__ == "__main__":
    main()
