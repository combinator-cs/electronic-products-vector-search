import argparse
import json
from collections import Counter
from pathlib import Path

DEFAULT_OUTPUT_JSONL = "electronics_sample_3000.local.jsonl"
DEFAULT_TARGET = 3000

MIN_TITLE_LEN = 3
MIN_TEXT_LEN = 20  # applies to final chosen text blob (desc/feature/title)


def to_str(value):
    return str(value).strip() if value is not None else ""


def pick_text(record):
    title = to_str(record.get("title"))

    desc = record.get("description")
    if isinstance(desc, list):
        desc = " ".join(to_str(item) for item in desc if to_str(item))
    desc = to_str(desc)

    feat = record.get("feature")
    if isinstance(feat, list):
        feat = " ".join(to_str(item) for item in feat if to_str(item))
    feat = to_str(feat)

    # Prefer description, then features, then title.
    if len(desc) >= 5:
        chosen = desc
        source = "description"
    elif len(feat) >= 5:
        chosen = feat
        source = "feature"
    else:
        chosen = title
        source = "title"

    return title, chosen, source


def parse_args():
    parser = argparse.ArgumentParser(
        description="Sample product rows from an input JSON/JSONL file into a smaller JSONL file."
    )
    parser.add_argument("input_json", help="Path to the source dataset file.")
    parser.add_argument(
        "--output",
        default=DEFAULT_OUTPUT_JSONL,
        help=f"Path to the generated JSONL output. Default: {DEFAULT_OUTPUT_JSONL}"
    )
    parser.add_argument(
        "--target",
        type=int,
        default=DEFAULT_TARGET,
        help=f"Maximum number of records to keep. Default: {DEFAULT_TARGET}"
    )
    return parser.parse_args()


def main():
    args = parse_args()
    in_path = Path(args.input_json)
    out_path = Path(args.output)
    if not in_path.exists():
        raise FileNotFoundError(f"Not found: {in_path.resolve()}")
    if args.target <= 0:
        raise ValueError("--target must be a positive integer")

    kept = 0
    read = 0
    bad_json = 0
    reasons = Counter()

    with in_path.open("r", encoding="utf-8", errors="ignore") as f_in, out_path.open(
        "w", encoding="utf-8"
    ) as f_out:
        for line in f_in:
            read += 1
            line = line.strip()
            if not line:
                continue

            try:
                record = json.loads(line)
            except Exception:
                bad_json += 1
                continue

            asin = record.get("asin")
            if not asin or not isinstance(asin, str):
                reasons["missing_asin"] += 1
                continue

            title, text, text_source = pick_text(record)
            if len(title) < MIN_TITLE_LEN:
                reasons["short_title"] += 1
                continue

            if len(text) < MIN_TEXT_LEN:
                reasons["short_text_after_fallback"] += 1
                continue

            # Categories in this version are often missing or inconsistent.
            # Keep them if present, but do not drop rows if absent.
            categories = record.get("category")
            main_cat = record.get("main_cat")
            brand = to_str(record.get("brand")) or None

            # Price may be a number, "$19.99", "19.99", or an empty string.
            price_raw = record.get("price")
            price = None
            if isinstance(price_raw, (int, float)):
                price = float(price_raw)
            elif isinstance(price_raw, str):
                normalized = price_raw.strip().replace("$", "").replace(",", "")
                if normalized:
                    try:
                        price = float(normalized)
                    except Exception:
                        price = None

            out = {
                "product_id": asin,
                "title": title,
                "text": text,
                "text_source": text_source,
                "brand": brand,
                "main_cat": to_str(main_cat) or None,
                "category": to_str(categories) or None,
                "price": price,
            }

            f_out.write(json.dumps(out, ensure_ascii=False) + "\n")
            kept += 1

            if kept >= args.target:
                break

    print("Sampling complete")
    print(f"Lines read     : {read}")
    print(f"Bad JSON lines : {bad_json}")
    print(f"Records kept   : {kept}")
    print("\nTop skip reasons:")
    for reason, count in reasons.most_common(10):
        print(f"  {reason}: {count}")
    print(f"\nOutput file    : {out_path.resolve()}")


if __name__ == "__main__":
    main()
