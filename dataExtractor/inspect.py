import argparse
import json
from pathlib import Path


def head_chars(path: Path, n=2000):
    with path.open("rb") as f:
        return f.read(n)


def is_json_array_start(raw: bytes):
    # Ignore whitespace and BOM.
    text = raw.decode("utf-8", errors="ignore").lstrip("\ufeff").lstrip()
    return text.startswith("[")


def inspect_jsonl_lines(path: Path, max_lines=2000):
    ok = 0
    bad = 0
    examples_ok = []
    examples_bad = []

    with path.open("r", encoding="utf-8", errors="ignore") as f:
        for i, line in enumerate(f, 1):
            if i > max_lines:
                break
            line = line.strip()
            if not line:
                continue
            try:
                data = json.loads(line)
                ok += 1
                if len(examples_ok) < 3:
                    examples_ok.append(data)
            except Exception as error:
                bad += 1
                if len(examples_bad) < 3:
                    examples_bad.append((line[:200], str(error)))

    return ok, bad, examples_ok, examples_bad


def parse_args():
    parser = argparse.ArgumentParser(
        description="Inspect a source file to see whether it looks like JSONL and whether lines parse cleanly."
    )
    parser.add_argument("input", help="Path to the file to inspect.")
    parser.add_argument(
        "--max-lines",
        type=int,
        default=2000,
        help="Maximum number of lines to parse during the JSONL check."
    )
    return parser.parse_args()


def main():
    args = parse_args()
    path = Path(args.input)
    if not path.exists():
        raise FileNotFoundError(path.resolve())
    if args.max_lines <= 0:
        raise ValueError("--max-lines must be a positive integer")

    raw = head_chars(path)
    first_char = raw.decode("utf-8", errors="ignore").lstrip()[:1]
    print("First non-whitespace char:", first_char)
    print("Looks like JSON array file? :", is_json_array_start(raw))

    ok, bad, ex_ok, ex_bad = inspect_jsonl_lines(path, max_lines=args.max_lines)
    print(f"\nJSONL parse test (first ~{args.max_lines} lines): ok={ok}, bad={bad}")

    if ex_ok:
        print("\nExample parsed object keys:", list(ex_ok[0].keys())[:20])
        print("Example asin/title:", ex_ok[0].get("asin"), ex_ok[0].get("title"))

    if ex_bad:
        print("\nExample bad line snippet + error:")
        for snippet, err in ex_bad:
            print("----")
            print(snippet)
            print("ERR:", err)


if __name__ == "__main__":
    main()
