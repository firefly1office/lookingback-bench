"""Reading the files and checking their format. Shared by the scorer, its tests and make_runs.py."""
import json
import re
from datetime import datetime
from pathlib import Path

QUOTA = dict(then=3, now=3, path=2, real=4, whose=3, which=3, sealed=3, absent=3)


class Invalid(ValueError):
    pass


def require(condition, where, reason):
    if not condition:
        raise Invalid(f"{where}: {reason}")


def unique_object(entries):
    obj = {}
    for k, v in entries:
        if k in obj:
            raise ValueError(f"field {k!r} appears twice")
        obj[k] = v
    return obj


def invalid_number(s):
    raise ValueError(f"{s} is not allowed in JSON")


class Row(dict):
    def __init__(self, data, where):
        super().__init__(data)
        self.where = f"{where} [{self.get('id', 'no id')}]"

    def fields(self, required, optional='', *, strict=True):
        names = set(required.split())
        missing = names - self.keys()
        require(not missing, self.where, f"missing fields {sorted(missing)}")
        if strict:
            extra = self.keys() - names - set(optional.split())
            require(not extra, self.where, f"fields not allowed here {sorted(extra)}")

    def string(self, key):
        s = self.get(key)
        require(isinstance(s, str) and s.strip(), self.where, f"{key} must be a non-empty string")
        return s

    def time(self, key):
        s = self.string(key)
        try:
            if not re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}", s):
                raise ValueError
            datetime.fromisoformat(s)
        except ValueError:
            raise Invalid(f"{self.where}: {key} is not a valid local time {s!r}") from None
        return s


def rows(path, label="", loose=False):
    """loose: blank lines and CRLF are no error. The scorer uses it; being strict about format is not its job."""
    path = Path(path)
    prefix = f"{label} {path}".strip()
    try:
        with path.open("rb") as f:
            for i, raw in enumerate(f, 1):
                if loose and not raw.strip():
                    continue
                where = f"{prefix} line {i}"
                try:
                    data = json.loads(raw.decode("utf-8"), object_pairs_hook=unique_object,
                                      parse_constant=invalid_number)
                    json.dumps(data, ensure_ascii=False).encode("utf-8")
                except (ValueError, RecursionError) as exc:
                    raise Invalid(f"{where}: not valid UTF-8 or JSON, {exc}") from None
                require(isinstance(data, dict), where, "must be one JSON object")
                row = Row(data, where)
                require(loose or b"\r" not in raw, row.where, "line ends must be LF")
                yield row
    except OSError as exc:
        raise Invalid(f"{prefix}: cannot be read, {exc}") from None


def index(path, expected=None, label="", loose=False):
    result = {}
    for row in rows(path, label, loose):
        qid = row.string("id")
        if qid in result:
            raise Invalid(f"{row.where}: duplicate id, first at {result[qid].where}")
        if expected is not None:
            require(qid in expected, row.where, "extra question, not in the data")
        result[qid] = row
    if expected is not None:
        for qid in expected:
            require(qid in result, f"{label} {path} after line {len(result)}", f"missing question {qid}")
    return result


def references(row, key, values, events, *, unique=True):
    require(isinstance(values, list), row.where, f"{key} must be a list")
    seen = set()
    for i, ref in enumerate(values, 1):
        require(isinstance(ref, str) and ref in events, row.where,
                f"{key} item {i}, unknown id {ref!r}")
        if unique:
            require(ref not in seen, row.where, f"{key} names {ref} twice")
        seen.add(ref)
    return seen


def check_key_shape(row, events, *, full=False):
    """The scorer is content with what it needs. full also asks for answer and why, and for nothing beyond the known fields."""
    fields = "id type evidence confusers mustNot"
    if not full:
        row.update({key: row.get(key, []) for key in ("confusers", "mustNot")})
    row.fields(fields + (" answer why" if full else ""), "pair", strict=full)
    require(row.string("type") in QUOTA, row.where, "unknown type")
    if full:
        row.string("answer")
        row.string("why")
        if "pair" in row:
            row.string("pair")
    groups = row["evidence"]
    require(isinstance(groups, list), row.where, "evidence must be a list of groups")
    for i, g in enumerate(groups, 1):
        references(row, f"evidence group {i}", g, events, unique=full)
        require(g, row.where, f"evidence group {i} is empty")
    for key in ("confusers", "mustNot"):
        references(row, key, row[key], events, unique=full)


def dump_lines(path, items):
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8", newline="\n") as out:
        for obj in items:
            out.write(json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + "\n")
