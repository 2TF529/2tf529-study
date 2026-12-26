"""Pack the authorized Math Space exercises from a directory or the full ZIP."""
from argparse import ArgumentParser
import json
from pathlib import Path
import re
from zipfile import Path as ZipPath, ZipFile

PAGE_SIZE = 64


def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def export(source, output, check=False):
    index = read(source / "library_index.json")
    tags = read(source / "tags.json")
    competition_file = source / "competitions.json"
    competitions = {entry["id"]: entry["name"] for entry in read(competition_file)} if competition_file.is_file() else {}
    known_tags = {tag["id"] for tag in tags}
    records = []
    groups = []
    seen = set()
    for position, entry in enumerate(index["items"]):
        problem_id = entry["id"]
        if not re.fullmatch(r"[a-z0-9][a-z0-9_-]+", problem_id) or problem_id in seen:
            raise ValueError(f"Invalid or duplicate exercise ID: {problem_id}")
        seen.add(problem_id)
        problem = read(source / "problems" / f"{problem_id}.json")
        if problem["id"] != problem_id or not isinstance(problem["statement"], str):
            raise ValueError(f"Problem mismatch: {problem_id}")
        page = position // PAGE_SIZE
        if page == len(groups):
            groups.append([])
        groups[page].append(problem)
        tag_ids = entry["tagIds"]
        if not set(tag_ids) <= known_tags:
            raise ValueError(f"Unknown tag for {problem_id}")
        years = sorted({appearance["year"] for appearance in problem["appearances"]
                        if isinstance(appearance.get("year"), int)}, reverse=True)
        preview = (entry.get("preview") or {}).get("text") or ""
        competition_ids = sorted({a["competitionId"] for a in problem["appearances"] if a.get("competitionId")})
        records.append([problem_id, problem.get("title"), problem.get("author"), tag_ids, years, preview[:240], page, competition_ids])
    if len(records) != index["total"]:
        raise ValueError("Catalog total differs from the number of exercises")

    def save(name, value):
        content = json.dumps(value, ensure_ascii=False, separators=(",", ":")) + "\n"
        path = output/name
        if check:
            if path.read_text(encoding="utf8") != content:
                raise ValueError(f"Stale or modified shard: {name}")
        else:
            path.parent.mkdir(parents=True,exist_ok=True)
            path.write_text(content,encoding="utf8",newline="\n")

    competition_names = {key: competitions[key] for key in sorted({key for item in records for key in item[7]}) if key in competitions}
    save("catalog.json", {"source":"Math Space", "tags":tags, "competitions":competition_names, "items":records})
    for number, group in enumerate(groups):
        save(f"problems-{number}.json",group)
    print(f"{len(records)} exercises, {len(tags)} topics, {len(groups)} bundles")


if __name__ == "__main__":
    parser=ArgumentParser(description=__doc__)
    parser.add_argument("library",type=Path)
    parser.add_argument("output",type=Path)
    parser.add_argument("--check",action="store_true")
    args=parser.parse_args()
    if args.library.suffix.lower() == ".zip":
        with ZipFile(args.library) as archive:
            source = ZipPath(archive, "olygeo_full/library/")
            export(source, args.output, args.check)
    else:
        export(args.library,args.output,args.check)
