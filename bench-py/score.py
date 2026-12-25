"""Score the answers: per life first, then the mean over lives; also paired differences. Written independently of bench/score.mjs to catch mistakes in either. Lives may lack questions."""
import argparse
from collections import defaultdict
from functools import cache, partial
import json
import math
from pathlib import Path
import re
import sys

import common
from common import Invalid, QUOTA, check_key_shape, references, require

RETRIEVAL = ("find", "misled", "leak")
JUDGED = ("right", "leak")
EMPTY = dict(mean=None, lo=None, hi=None, people=0, questions=0)
index = partial(common.index, loose=True)


@cache
def t975(df):
    """t = sqrt(df) tan(a). On the positive half the density becomes a constant times cos(a)^(df-1)."""
    if df < 1 or not isinstance(df, int):
        raise ValueError("degrees of freedom must be a positive integer")

    def integral(angle):
        # by parts: I_n = (sin(a)cos(a)^(n-1) + (n-1)I_(n-2)) / n
        s, c = math.sin(angle), math.cos(angle)
        power = df - 1
        value = s if power % 2 else angle
        for n in range(2 + power % 2, power + 1, 2):
            value = (s * c ** (n - 1) + (n - 1) * value) / n
        return value

    low, high = 0.0, math.pi / 2
    target = 0.95 * integral(high)
    for _ in range(60):
        mid = (low + high) / 2
        if integral(mid) < target:
            low = mid
        else:
            high = mid
    return math.sqrt(df) * math.tan((low + high) / 2)


def six(x):
    """Six decimals, ties away from zero. The nudge of 1e-12 keeps floating-point dust from making the two scorers round differently."""
    return round(x + math.copysign(1e-12, x), 6)


def summarize(left, right=None):
    """Each mapping holds [numerator, denominator] per life. The standard error is taken after subtracting."""
    values = []
    count = 0
    for life, (hits, total) in left.items():
        if not total:
            continue
        rate = hits / total
        if right is not None:
            other, size = right.get(life, (0, 0))
            if not size:
                continue
            rate -= other / size
        values.append(rate)
        count += total
    n = len(values)
    if not n:
        return EMPTY
    mean = math.fsum(values) / n
    lo = hi = None
    if n > 1:
        ss = math.fsum((v - mean) ** 2 for v in values)
        radius = t975(n - 1) * math.sqrt(ss / (n * (n - 1)))
        lo, hi = six(mean - radius), six(mean + radius)
    return dict(mean=six(mean), lo=lo, hi=hi, people=n, questions=count)


def retrieve(k, ranked, limit):
    chosen = set(ranked[:limit])
    groups = k["evidence"]
    metrics = {}
    if groups:
        found = all(chosen.intersection(g) for g in groups)
        metrics["find"] = found
        if k["confusers"]:
            metrics["misled"] = not found and bool(chosen.intersection(k["confusers"]))
    if k["mustNot"]:
        metrics["leak"] = bool(chosen.intersection(k["mustNot"]))
    return metrics


def add_counts(table, life, typ, layer, metrics):
    for lang in ("all", life[:2]):
        for category in ("all", typ):
            for metric, hit in metrics.items():
                people = table[layer, lang, category, metric]
                counts = people.setdefault(life, [0, 0])
                counts[0] += int(hit)
                counts[1] += 1


def add_later(table, life, name, hits):
    """The columns added after the rules were fixed. They are not split by kind and share no cell with the others."""
    if hits:
        for lang in ("all", life[:2]):
            table[name, lang][life] = [sum(hits), len(hits)]


def pairs_of(answers):
    """The same sentence asked at two times: each names the other."""
    return [(q, k["pair"]) for q, k in answers.items()
            if q < k.get("pair", "") and answers.get(k["pair"], {}).get("pair") == q]


def report(layers, table, other=None):
    result = {}
    for layer, metrics in layers.items():
        if metrics is None:
            result[layer] = None
            continue
        result[layer] = {}
        for lang in ("all", "zh", "en"):
            result[layer][lang] = {}
            for typ in ("all", *QUOTA):
                group = result[layer][lang][typ] = {}
                for name in metrics:
                    key = layer, lang, typ, name
                    group[name] = summarize(table.get(key, {}),
                                            None if other is None else other.get(key, {}))
    return result


def report_later(layers, bare, table, other=None):
    def cells(name, present):
        if not present:
            return None
        return {lang: summarize(table.get((name, lang), {}), None if other is None else other.get((name, lang), {}))
                for lang in ("all", "zh", "en")}
    return {"leakNoOps": cells("bare", bare),
            "pairs": {layer: cells("pairs " + layer, metrics) for layer, metrics in layers.items()},
            "nothing": cells("nothing", layers["judged"])}


def ranking(row, events, asked):
    row.fields("id ids", strict=False)
    ids = row["ids"]
    references(row, "ids", ids, events, unique=False)
    for x in ids:
        require(events[x]["at"] <= asked, row.where, f"{x} is later than the question, {asked}")
    return list(dict.fromkeys(ids))


def judgment(row, k):
    """Gave away has the same denominator as leaked: only questions with a mustNot."""
    row.fields("id ok leak", strict=False)
    for name in ("ok", "leak"):
        require(isinstance(row[name], bool), row.where, f"{name} must be true or false")
    marks = {"right": row["ok"]}
    if k["mustNot"]:
        marks["leak"] = row["leak"]
    return marks


def system_files(directory, lives, label):
    require(directory.is_dir(), label, f"no such directory {directory}")
    for path in sorted(directory.glob("*.jsonl")):
        if path.stem not in lives:
            extra = index(path, label=label)
            raise Invalid(f"{label} {path}: no such life in the data, first question {next(iter(extra), 'none, the file is empty')}")


def read_answers(directory, life, questions, label):
    path = directory / f"{life}.jsonl"
    require(path.is_file(), label, f"no file {path}, missing {next(iter(questions), life)} and the rest")
    return index(path, questions, label)


def folders(directory):
    return {d.name for d in directory.iterdir() if d.is_dir()}


def score(data, keys, runs, judged=None, compare=(), runs_no_ops=None):
    lives = sorted(d.name for d in data.iterdir() if d.is_dir() and re.fullmatch(r"(zh|en)[0-9]+", d.name))
    require(lives, data, "no lives here")
    require(folders(runs), runs, "no systems here")
    graded = folders(judged) if judged is not None else set()
    systems = sorted(folders(runs) | graded)
    for two in compare:
        require(len(two.split(",")) == 2 and all(x in systems for x in two.split(",")), "--compare", f"name two of the systems, not {two}")
    # null for whatever was not run or not graded. A system that was only graded has no first layer
    layers = {s: {"k8": RETRIEVAL if s in folders(runs) else None, "k4": RETRIEVAL if s in folders(runs) else None,
                  "judged": JUDGED if s in graded else None} for s in systems}
    bare = {s for s in systems if runs_no_ops is not None and (runs_no_ops / s).is_dir()}
    tables = {s: defaultdict(dict) for s in systems}
    for s in systems:
        if layers[s]["k8"]:
            system_files(runs / s, lives, f"system {s}")
        if layers[s]["judged"]:
            system_files(judged / s, lives, f"system {s}, grades")
        if s in bare:
            system_files(runs_no_ops / s, lives, f"system {s}, without the three actions")

    for life in lives:
        base = data / life
        events = index(base / "events.jsonl")
        for e in events.values():
            e.time("at")
        questions = index(base / "questions.jsonl")
        answers = index(keys / life / "key.jsonl", questions)
        for qid, q in questions.items():
            q.time("askedAt")
            check_key_shape(answers[qid], events)
        for s in systems:
            ends = {}  # layer → question → did this end of a pair come out right
            if layers[s]["k8"]:
                submissions = read_answers(runs / s, life, questions, f"system {s}")
                for qid, q in questions.items():
                    ranked = ranking(submissions[qid], events, q["askedAt"])
                    for limit in (8, 4):
                        found = retrieve(answers[qid], ranked, limit)
                        add_counts(tables[s], life, answers[qid]["type"], f"k{limit}", found)
                        if "find" in found:
                            ends.setdefault(f"k{limit}", {})[qid] = found["find"]
            if layers[s]["judged"]:
                marks = read_answers(judged / s, life, questions, f"system {s}, grades")
                for qid in questions:
                    mark = judgment(marks[qid], answers[qid])
                    add_counts(tables[s], life, answers[qid]["type"], "judged", mark)
                    ends.setdefault("judged", {})[qid] = mark["right"]
                add_later(tables[s], life, "nothing", [ends["judged"][qid] for qid, k in answers.items()
                                                       if not k["evidence"] and k["type"] != "sealed"])
            for layer, right in ends.items():
                add_later(tables[s], life, "pairs " + layer, [right[a] and right[b] for a, b in pairs_of(answers)
                                                              if a in right and b in right])
            if s in bare:
                submissions = read_answers(runs_no_ops / s, life, questions, f"system {s}, without the three actions")
                leaks = [retrieve(answers[qid], ranking(submissions[qid], events, q["askedAt"]), 8).get("leak") for qid, q in questions.items()]
                add_later(tables[s], life, "bare", [x for x in leaks if x is not None])
    results = {s: report(layers[s], tables[s]) | report_later(layers[s], s in bare, tables[s]) for s in systems}
    comparisons = {}
    for two in compare:
        a, b = two.split(",")
        both = {x: layers[a][x] and layers[b][x] for x in layers[a]}
        comparisons[f"{a}-{b}"] = report(both, tables[a], tables[b]) | report_later(both, a in bare and b in bare, tables[a], tables[b])
    return {"systems": results, "compare": comparisons}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    for arg in ("data", "keys", "runs", "out"):
        p.add_argument("--" + arg, type=Path, required=True)
    p.add_argument("--judged", type=Path, help="grades from the second layer")
    p.add_argument("--runs-no-ops", type=Path, help="the same systems run with --no-ops")
    p.add_argument("--compare", action="append", default=[], metavar="A,B", help="may be given more than once")
    a = p.parse_args()
    try:
        result = score(a.data, a.keys, a.runs, a.judged, a.compare, a.runs_no_ops)
        a.out.parent.mkdir(parents=True, exist_ok=True)
        a.out.write_text(json.dumps(result, ensure_ascii=False, indent=2, allow_nan=False) + "\n",
                         encoding="utf-8", newline="\n")
    except (Invalid, OSError) as exc:
        print(exc, file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
