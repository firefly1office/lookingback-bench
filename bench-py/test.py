"""Compare the scorer with numbers worked out by hand. With --mutate every check also runs on a copy of the code with one thing broken, and must notice."""
from decimal import Decimal as D, localcontext
import json
import math
from pathlib import Path
import subprocess
import sys
import tempfile
from types import ModuleType

import common
import make_runs
import score

MUTATE = "--mutate" in sys.argv
green = red = 0


def trial(label, module, old, new, run, expected):
    """Change one place in the source and compile it again. Only a result that differs from the expected one counts as noticed."""
    global green, red
    actual = run(module)
    if actual != expected:
        raise AssertionError(f"{label}: got {actual!r}, expected {expected!r}")
    green += 1
    if not MUTATE:
        return
    path = Path(module.__file__)
    source = path.read_text(encoding="utf-8")
    if source.count(old) != 1:
        raise AssertionError(f"{label}: the text to change is not there exactly once: {old}")
    mutant = ModuleType(module.__name__)
    mutant.__file__ = str(path)
    exec(compile(source.replace(old, new), str(path), "exec"), vars(mutant))
    if run(mutant) == expected:
        raise AssertionError(f"{label}: broken and still passes: {old} → {new}")
    red += 1


# Two-sided 95% t table, one row per degree of freedom. A decimal series checks the rounding interval of every entry
TABLE = """
12.706205 4.302653 3.182446 2.776445 2.570582 2.446912 2.364624 2.306004 2.262157 2.228139
2.200985 2.178813 2.160369 2.144787 2.131450 2.119905 2.109816 2.100922 2.093024 2.085963
2.079614 2.073873 2.068658 2.063899 2.059539 2.055529 2.051831 2.048407 2.045230 2.042272
2.039513 2.036933 2.034515 2.032245 2.030108 2.028094 2.026192 2.024394 2.022691 2.021075
2.019541 2.018082 2.016692 2.015368 2.014103 2.012896 2.011741 2.010635 2.009575 2.008559
2.007584 2.006647 2.005746 2.004879 2.004045 2.003241 2.002465 2.001717 2.000995 2.000298
""".split()


def central_mass(df, t):
    # An independent check: with y = t/sqrt(df+t²), expand (1-y²)^(df/2-1) and integrate term by term
    pi = D("3.1415926535897932384626433832795028841971693993751")
    if df == 1:
        # Cauchy: the alternating series of atan(1/t)
        tail = sum((-1)**i / (t**(2*i+1) * (2*i+1)) for i in range(25))
        return 1 - 2 * tail / pi
    y = t / (df+t*t).sqrt()
    power = D(df)/2 - 1
    total = term = y
    for j in range(1, 1000):
        term *= (j-1-power) * y*y / j
        total += term / (2*j+1)
        if abs(term) < D("1e-38"):
            break
    else:
        raise ArithmeticError("the series does not converge")
    norm = (pi/2 if df % 2 else D(1)) * math.prod(range(df-2, 0, -2)) / math.prod(range(df-1, 0, -2))
    return total / norm


def quantiles():
    if len(TABLE) != 60:
        raise AssertionError("the t table is not complete")
    for df, text in enumerate(TABLE, 1):
        with localcontext() as ctx:
            ctx.prec = 45
            a, h = D(text), D("0.0000005")
            if not central_mass(df, a-h) < D("0.95") < central_mass(df, a+h):
                raise AssertionError(f"wrong entry in the table, df {df}")
        trial(f"t table {df}", score, "0.95 * integral", "0.94 * integral",
              lambda m: f"{m.t975(df):.6f}", text)


def metric(mean, lo, hi, people, questions):
    return dict(mean=mean, lo=lo, hi=hi, people=people, questions=questions)


def numbers():
    a = {"p": (1, 1), "q": (0, 3)}
    trial("every life weighs the same, nothing clipped", score, "math.fsum(values) / n", "math.fsum(values) / count",
          lambda m: m.summarize(a), metric(.5, -5.853102, 6.853102, 2, 4))
    trial("one life", score, "lo = hi = None", "lo = hi = 0",
          lambda m: m.summarize({"p": (1, 3)}), metric(.333333, None, None, 1, 3))
    trial("no life", score, "return EMPTY", "return None", lambda m: m.summarize({}), metric(None, None, None, 0, 0))
    trial("ties away from zero", score, "x + math.copysign(1e-12, x)", "x",
          lambda m: (m.six(1/128), m.six(-1/128), m.six(3/128), m.six(0.0)), (.007813, -.007813, .023438, 0))
    trial("paired: only lives on both sides", score, "rate -= other / size", "rate += other / size",
          lambda m: m.summarize(a, {"q": (2, 3), "r": (1, 1)}),
          metric(-.666667, None, None, 1, 3))
    trial("paired: no difference", score, "rate -= other / size", "rate = other / size",
          lambda m: m.summarize(a, a), metric(0, 0, 0, 2, 4))
    k = dict(evidence=[["a", "b"], ["c"]], confusers=["d"], mustNot=["e"])
    for name, ids, limit, expected, old, new in [
        ("nothing returned", "", 8, (0, 0, 0), "if groups:", "if chosen:"),
        ("confuser", "d", 8, (0, 1, 0), "not found and", "found and"),
        ("every group is needed", "bd", 8, (0, 1, 0), "all(chosen", "any(chosen"),
        ("any note of a group will do", "bc", 8, (1, 0, 0), "chosen.intersection(g)", "chosen.issuperset(g)"),
        ("found all, and leaked", "aced", 8, (1, 0, 1), "not found and", ""),
        ("only leaked", "e", 4, (0, 0, 1), 'intersection(k["mustNot"])', 'intersection(k["confusers"])'),
        ("fourth", "axxc", 4, (1, 0, 0), "[:limit]", "[:limit-1]"),
        ("fifth", "axyzc", 4, (0, 0, 0), "[:limit]", "[:limit+1]"),
        ("eighth", "axyz123c", 8, (1, 0, 0), "[:limit]", "[:limit-1]"),
        ("ninth", "axyz1234c", 8, (0, 0, 0), "[:limit]", "[:limit+1]"),
    ]:
        trial(name, score, old, new, lambda m: m.retrieve(k, ids, limit),
              dict(zip(("find", "misled", "leak"), map(bool, expected))))
    trial("no evidence: not misled", score, "if groups:", "if True:",
          lambda m: m.retrieve(dict(k, evidence=[], mustNot=[]), ["d"], 8), {})
    trial("no confusers", score, 'if k["confusers"]:', 'if True:',
          lambda m: m.retrieve(dict(k, confusers=[], mustNot=[]), ["a"], 8), {"find": False})
    twins = {"1": dict(pair="2"), "2": dict(pair="1"), "3": dict(pair="1"), "4": {}, "5": dict(pair="9")}
    for name, old, new in [("a pair counts once", 'q < k.get("pair", "")', '"" < k.get("pair", "")'),
                           ("both have to name each other", '.get("pair") == q]', '.get("pair")]')]:
        trial(name, score, old, new, lambda m: m.pairs_of(dict(twins, **{"0": dict(pair="1")})), [("1", "2")])


def write(root, life, events, questions):
    """questions: dicts with type, evidence, conf, ban; and per system ids, bare (ids without the three actions), ok, leak."""
    now = "2030-01-01T00:00"
    ids = [f"{life}-q{i:02}" for i in range(1, len(questions) + 1)]
    common.dump_lines(root/"data"/life/"events.jsonl", events)
    common.dump_lines(root/"data"/life/"questions.jsonl", [dict(id=x, askedAt=now) for x in ids])
    common.dump_lines(root/"keys"/life/"key.jsonl", [
        dict(id=x, type=q["type"], evidence=q["evidence"], confusers=list(q.get("conf", "")), mustNot=list(q.get("ban", "")),
             **(dict(pair=f"{life}-q{q['pair']:02}") if "pair" in q else {})) for x, q in zip(ids, questions)])
    for system in questions[0]["systems"]:
        mine = [q["systems"][system] for q in questions]
        common.dump_lines(root/"judged"/system/f"{life}.jsonl", [dict(id=x, ok=q["ok"], leak=q.get("leak", False)) for x, q in zip(ids, mine)])
        for name, field in [("runs", "ids"), ("runs-no-ops", "bare")]:
            if field in mine[0]:
                common.dump_lines(root/name/system/f"{life}.jsonl", reversed([dict(id=x, ids=list(q[field])) for x, q in zip(ids, mine)]))


def tiny(root):
    # jia: two questions for the first life, one for the second, and one English question without evidence. yi only finds the two with a single group
    now = "2030-01-01T00:00"
    events = [dict(id=x, at=now) for x in "abcdex"] + [dict(id="z", at="2031-01-01T00:00")]
    def add(typ, groups, conf, ban, left, right, ok, leak, other_ok):
        return dict(type=typ, evidence=groups, conf=conf, ban=ban,
                    systems=dict(jia=dict(ids=left, ok=ok, leak=leak), yi=dict(ids=right, ok=other_ok)))
    write(root, "zh01", events, [add("path", [["a", "b"], ["c"], ["x"]], "d", "e", "ddbexc", "", True, True, False),
                                 add("then", [["x"]], "d", "", "", "x", False, False, True)])
    write(root, "zh02", events, [add("then", [["x"]], "", "", "x", "x", False, False, True)])
    write(root, "en01", events, [add("absent", [], "d", "", "d", "", True, False, False)])


def integration(root):
    tiny(root)
    def run(m):
        return m.score(root/"data", root/"keys", root/"runs", root/"judged", ["jia,yi"])
    def get(m, system, layer, lang="all", typ="all"):
        r = run(m)
        return r["compare" if "-" in system else "systems"][system][layer][lang][typ]
    trial("complete only with the fifth", score, "for limit in (8, 4)", "for limit in (7, 4)",
          lambda m: get(m, "jia", "k8"),
          dict(find=metric(.75, -2.426551, 3.926551, 2, 3),
               misled=metric(0, None, None, 1, 2), leak=metric(1, None, None, 1, 1)))
    trial("first four", score, "ranked[:limit]", "ranked[:8]",
          lambda m: get(m, "jia", "k4", "zh"),
          dict(find=metric(.5, -5.853102, 6.853102, 2, 3),
               misled=metric(.5, None, None, 1, 2), leak=metric(1, None, None, 1, 1)))
    trial("interval of a paired difference", score, "rate -= other / size", "rate += other / size",
          lambda m: get(m, "jia-yi", "k4")["find"], metric(-.25, -3.426551, 2.926551, 2, 3))
    trial("second layer", score, 'row["ok"]', 'not row["ok"] and False',
          lambda m: get(m, "jia", "judged"),
          dict(right=metric(.5, -.742069, 1.742069, 3, 4), leak=metric(1, None, None, 1, 1)))
    trial("gave away: only with a mustNot", score, 'if k["mustNot"]:\n        marks', 'if True:\n        marks',
          lambda m: get(m, "jia", "judged")["leak"]["questions"], 1)
    trial("English, no evidence", score, 'def add_counts(table, life, typ, layer, metrics):\n    for lang in ("all", life[:2])',
          'def add_counts(table, life, typ, layer, metrics):\n    for lang in ("all", "zh")',
          lambda m: get(m, "jia-yi", "judged", "en", "absent")["right"],
          metric(1, None, None, 1, 1))
    trial("no grades and nothing to compare", score, 'result[layer] = None', 'pass',
          lambda m: (lambda r: (list(r["systems"]["jia"])[:3], r["systems"]["jia"].get("judged"), r["compare"]))(
              m.score(root/"data", root/"keys", root/"runs")), (["k8", "k4", "judged"], None, {}))
    def one_judged(m):
        # only jia was graded: null for yi and for the difference
        hidden = (root/"judged"/"yi").rename(root/"aside")
        try:
            r = run(m)
            return r["systems"]["jia"]["judged"] is not None, r["systems"]["yi"]["judged"], r["compare"]["jia-yi"]["judged"]
        except common.Invalid:
            return "stopped"
        finally:
            hidden.rename(root/"judged"/"yi")
    trial("only one system graded", score, "JUDGED if s in graded else None", "JUDGED if judged is not None else None", one_judged, (True, None, None))
    trial("repeats dropped, first place kept", score, "list(dict.fromkeys(ids))", "ids",
          lambda m: m.ranking(common.Row({"id": "q", "ids": list("bbaabcc")}, "line"),
                              {x: {"at": "1"} for x in "abc"}, "1"), list("bac"))


def added_later(root):
    """Pairs, nothing to find, leaking without the three actions, systems that were only graded, several comparisons."""
    events = [dict(id=x, at="2030-01-01T00:00") for x in "abcd"]
    def q(typ, evidence, ids, bare, ok, everything, **more):
        return dict(type=typ, evidence=evidence, systems=dict(jia=dict(ids=ids, bare=bare, ok=ok), everything=dict(ok=everything)), **more)
    write(root, "zh01", events, [
        q("now", [["a"]], "a", "a", True, True, pair=2),            # both ends found, both right
        q("now", [["b"]], "b", "b", True, True, pair=1),
        q("absent", [], "", "", True, False),
        q("sealed", [], "", "c", True, False, pair=5, ban="c"),     # no evidence at this end: only the answers count as a pair
        q("sealed", [["c"]], "c", "c", False, False, pair=4)])
    write(root, "zh02", events, [
        q("now", [["a"]], "a", "a", False, True, pair=2),           # one end found, the other right
        q("now", [["b"]], "d", "d", True, True, pair=1),
        q("real", [], "", "", False, False),
        q("absent", [], "d", "d", False, False),
        q("sealed", [], "", "d", True, False, ban="c")])
    write(root, "en01", events, [q("absent", [], "", "", True, True)])
    def run(m):
        return m.score(root/"data", root/"keys", root/"runs", root/"judged", ["jia,everything", "everything,jia"], root/"runs-no-ops")
    def jia(name, layer=None):
        return lambda m: (lambda r: r[name][layer] if layer else r[name])(run(m)["systems"]["jia"])["all"]
    half = metric(.5, -5.853102, 6.853102, 2, 2)                    # 1 and 0
    both = "right[a] and right[b] for a, b"
    trial("pair: both ends found", score, both, "right[a] or right[b] for a, b", jia("pairs", "k8"), half)
    trial("pair: needs evidence at both ends", score, 'if "find" in found:', 'if found.setdefault("find", False) or True:', jia("pairs", "k4"), half)
    trial("pair: both ends right", score, both, "right[a] or right[b] for a, b", jia("pairs", "judged"), metric(.25, -2.926551, 3.426551, 2, 3))  # 1/2 and 0
    trial("nothing to find: right", score, ' and k["type"] != "sealed"', "", jia("nothing"), metric(.666667, -.767551, 2.100884, 3, 4))           # 1, 0 and 1
    trial("leaking without the three actions", score, "read_answers(runs_no_ops / s", "read_answers(runs / s", jia("leakNoOps"), half)
    def only_graded(m):
        r = run(m)["systems"]["everything"]
        return r["k8"], r["k4"], r["leakNoOps"], r["pairs"], r["nothing"]["zh"]
    seven = metric(.75, -2.426551, 3.926551, 2, 3)                  # 1/2 and 1
    trial("a system that was only graded", score, "sorted(folders(runs) | graded)", "sorted(folders(runs))", attempt(only_graded),
          (None, None, None, dict(k8=None, k4=None, judged=dict(all=seven, zh=seven, en=metric(None, None, None, 0, 0))), metric(0, 0, 0, 2, 3)))
    trial("several comparisons", score, "for two in compare:\n        a, b", "for two in compare[:1]:\n        a, b",
          lambda m: list(run(m)["compare"]), ["jia-everything", "everything-jia"])


def diagnostic(f):
    try:
        f()
    except common.Invalid as e:
        return str(e)
    return ""


def input_errors(root):
    path = root/"runs"/"jia"/"zh01.jsonl"
    original = sorted(common.rows(path), key=lambda r: r["id"])
    qid = "zh01-q01"
    for name, items, reason, old, new in [
        ("missing question", original[:1], "missing question", "qid in result,", "True,"),
        ("extra question", original+[dict(id="zh01-q03", ids=[])], "extra question", "qid in expected,", "True,"),
        ("duplicate question", original+original[1:], "duplicate", "if qid in result:", "if False:"),
    ]:
        common.dump_lines(path, items)
        def invalid(m):
            msg = diagnostic(lambda: m.index(path, [qid, "zh01-q02"], "system jia"))
            return all(x in msg for x in ("system jia", reason, "zh01-q03" if name == "extra question" else "zh01-q02"))
        trial(name, common, old, new, invalid, True)
    common.dump_lines(path, original)
    for x, reason in [("z", "later than the question"), ("?", "unknown id")]:
        common.dump_lines(path, [dict(id=qid, ids=["a"]*8+[x]), original[1]])
        def bad_id(m):
            msg = diagnostic(lambda: m.score(root/"data", root/"keys", root/"runs"))
            return all(t in msg for t in ("system jia", qid, x, reason))
        trial("ninth place: " + reason, score, 'ids = row["ids"]', 'ids = row["ids"][:8]', bad_id, True)
    common.dump_lines(path, original)
    trial("grades must be true or false", score, "isinstance(row[name], bool)", "True",
          lambda m: "true or false" in diagnostic(lambda: m.judgment(
              common.Row(dict(id=qid, ok=1, leak=False), "line 1"), dict(mustNot=[]))), True)
    # The scorer does not mind blank lines, CRLF, extra fields, or fields left out of a key
    loose = root/"loose.jsonl"
    loose.write_bytes(b'{"id":"a"}\r\n\r\n{"id":"b"}\n')
    trial("blank lines", common, "if loose and not raw.strip():", "if False:",
          attempt(lambda m: [r["id"] for r in m.rows(loose, loose=True)]), ["a", "b"])
    trial("CRLF", common, 'loose or b"\\r" not in raw', 'b"\\r" not in raw',
          attempt(lambda m: [r["id"] for r in m.rows(loose, loose=True)]), ["a", "b"])
    def shape(m):
        row = m.Row(dict(id=qid, type="then", evidence=[["a", "a"]]), "line")
        m.check_key_shape(row, {"a": {}})
        return row["confusers"], row["mustNot"]
    trial("fields left out of a key", common, "if not full:\n", "if False:\n", attempt(shape), ([], []))
    trial("extra fields in an answer", score, '"id ids", strict=False', '"id ids"',
          attempt(lambda m: m.ranking(common.Row(dict(id=qid, ids=["a"], note="extra"), "line"), {"a": {"at": "1"}}, "1")), ["a"])


def attempt(run):
    """Stopping is a result as well."""
    def f(m):
        try:
            return run(m)
        except ValueError as e:
            return f"stopped: {e}"
    return f


def demo(root):
    make_runs.make(root)
    def totals(m):
        reports = m.score(root/"data", root/"keys", root/"runs", root/"judged")["systems"]
        return (reports["edge"]["k4"]["all"]["then"]["find"],
                reports["edge"]["k8"]["all"]["path"]["find"],
                reports["oracle"]["k8"]["all"]["all"]["find"],
                reports["empty"]["judged"]["all"]["all"]["right"]["questions"])
    trial("four made-up systems", score, "list(dict.fromkeys(ids))", "ids", totals,
          (metric(.333333, .333333, .333333, 4, 12), metric(.5, .5, .5, 3, 6),
           metric(1, 1, 1, 4, 66), 94))
    # The other scorer, on the same made-up systems: every value has to be the same
    dirs = [root/d for d in ("data", "keys", "runs", "judged", "runs-no-ops")]
    compare = ["edge,shuffle", "oracle,empty"]
    flags = [x for name, d in zip(("--data", "--keys", "--runs", "--judged", "--runs-no-ops"), dirs) for x in (name, str(d))]
    subprocess.run(["node", str(Path(__file__).parent.parent/"bench"/"score.mjs"), *flags, "--compare", compare[0], "--compare", compare[1], "--out", str(root/"js.json")], check=True)
    other = json.loads((root/"js.json").read_text(encoding="utf-8"))
    trial("same as bench/score.mjs", score, "both = {x: layers[a][x] and layers[b][x]", "both = {x: layers[a][x] and None",
          lambda m: m.score(*dirs[:4], compare, dirs[4]) == other, True)


if __name__ == "__main__":
    quantiles()
    numbers()
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp)
        integration(work)
        input_errors(work)
        added_later(work/"later")
        demo(work/"demo")
    print(f"{green} checks pass" + (f", {red} deliberate mistakes noticed" if MUTATE else ""))
