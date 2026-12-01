#!/usr/bin/env python3
"""PreToolUse guard for the three subagents (registered in .claude/settings.json).

It keeps each agent inside the files it is meant to see:

  all three     no Claude Code config, skills or plugins (~/.claude, ~/.agents,
                any .claude directory, SKILL.md files), and no starting `claude`.
                Each may hand its final report back (SubagentHandback, below).
  task-runner   only its run's site: the working copy it was given, which lives
                outside the repo (<checkout root>/<id>/<name>). Read, Write and
                Edit paths must be inside it, and every shell command must start
                there (`cd <site>`) and mention nothing else under the home
                directory, this project, the repo it is in, or the checkout root
                (where other runs' copies are). It may stop only processes it
                started: by pid or by port, and only when every process named
                runs from inside its site; never by name or pattern (pkill,
                killall, kill fed by pgrep or ps). See kill_blocked().
  capture       only its run's site/ (to read) and eval/ (to write), and the
                capture kit. Same shell rule, and its commands may not name a
                temporary folder (/tmp, $TMPDIR, mktemp): its files go in eval/.
                The same rule for stopping processes, inside site/ and eval/.
  judge         only its own judging/<id>/ folder. Shell is limited to `ls` and
                `find` there.
  check-judge   the same as judge, for folder-format tasks, whose judging is
                several calls at once: the run's "judging" is then a list of
                folders, one per call.

What no agent may name, whichever site its run is on, comes from harness.json:
the task folder and the source repo of every site under "sites", the task files'
names, and this project. An agent on one site is kept out of every other site's
folders as well as its own site's.

The harness lives in a repo with the apps (REPO): each app's frozen base, its
tasks (rubrics, solutions, design notes, earlier runs' records) and the run
workspaces in _runs/. No guarded agent may name anything in it outside its own
folders: the repo is protected by path, the names of its folders (the repo's own,
_runs, each app's, each task's, base-notes) are hidden, and searches that would
find files by name anywhere on the machine (find /, mdfind, locate) are refused.

Which folders are "its own" comes from .harness/active/<run>.json, one file per
run in flight, written by tools/pilot.mjs:

  { "run": ..., "session_id": ..., "phase": "task" | "capture" | "judge",
    "site": ..., "eval": ..., "judging": <folder> or [<folder>, ...] }

An agent may only use the runs whose session_id equals the hook input's
session_id and whose phase is its own. Several Claude Code sessions can
therefore run in this folder at once without their agents reaching each other.
With no matching file, or no session_id, the agent can do nothing: the guard
fails closed.

The one call that needs no run is the hand-back. Claude Code gives every
background subagent a tool named SubagentHandback, input {"message": "<text>"},
and that call is how the agent's final report reaches the session that started
it. It touches no file, so it is allowed in any state, including for an agent
that has been shut out of its run: blocked, the agent retries until Claude Code
gives up and the dispatcher is told there was no report. Only that exact tool
name with exactly that input passes; any other tool an agent wasn't given is
still refused.

It checks paths and command text. That stops a model wandering into those
files, but it is not a sandbox against deliberate evasion.

It runs on every tool call in this project but only enforces for those three
agents (hook input `agent_type`). Exit 0 allows the call. Exit 2 blocks it, and
stderr goes back to the model, so the messages give nothing away. Input that
can't be parsed is blocked.

Calls from the main session pass through. When one of them runs tools/pilot.mjs,
the guard also leaves a heartbeat in .harness/heartbeat/ carrying the session
id. That is how pilot.mjs knows the hook is live in this session, and which
session a run belongs to, before it lets an agent be dispatched.

Set GUARD_LOG=/path/to/file to append every hook input there for debugging.
"""
import hashlib
import json
import os
import re
import subprocess
import tempfile
import sys
import time

HOME = os.path.expanduser("~")
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
STATE = os.path.join(ROOT, ".harness")


def find_repo(start):
    """The repo the harness lives in: the nearest folder at or above it with a .git."""
    here = start
    while True:
        if os.path.exists(os.path.join(here, ".git")):
            return here
        parent = os.path.dirname(here)
        if parent == here:
            return start
        here = parent


# Relative folders in harness.json are relative to it.
REPO = find_repo(ROOT)


def launcher():
    """The launcher: the folder pilot sessions are opened in, outside the repo, as
    .harness/launcher.json records it (tools/launcher.mjs). None when there is none."""
    try:
        with open(os.path.join(STATE, "launcher.json"), encoding="utf-8") as f:
            value = json.load(f).get("path")
        return value if isinstance(value, str) and value else None
    except (OSError, ValueError, AttributeError):
        return None
GUARDED = ("task-runner", "capture", "judge", "check-judge")

MESSAGE = "Not permitted in this environment."
HINT = MESSAGE + " Shell commands have to run inside {where}: start the command with `cd {path}`."
FILE_HINT = MESSAGE + " Files you read or write have to be inside the repo: {path}"

# ---------------------------------------------------------------- all three

_ROOTS = [
    os.path.join(HOME, sub)
    for sub in (".claude", ".agents", ".config/claude", "Library/Application Support/Claude")
]
BLOCKED_ROOTS = sorted(set(_ROOTS + [os.path.realpath(r) for r in _ROOTS]))

# Text checks for shell commands and glob patterns.
TEXT_PATTERNS = [
    re.compile(r"\.claude\b"),
    re.compile(r"\.agents\b"),
    re.compile(r"skill\.md", re.IGNORECASE),
    re.compile(r"Application Support/Claude"),
]
# A new Claude Code session would bring every skill and plugin back.
CLAUDE_CLI = re.compile(
    r"(?:^|[;&|(`\n]|\$\(|\b(?:exec|env|xargs|sudo|nohup|time|command)\s)\s*(?:\S*/)?claude(?:\s|$)"
    r"|claude-code"
)
PATH_KEYS = ("file_path", "path", "notebook_path")


def forms(value, cwd):
    """The path as written and with symlinks resolved, both absolute."""
    p = os.path.expanduser(value)
    if not os.path.isabs(p):
        p = os.path.join(cwd, p)
    return {os.path.abspath(p), os.path.realpath(p)}


def roots_of(paths):
    out = set()
    for p in paths:
        out.add(os.path.abspath(p))
        out.add(os.path.realpath(p))
    return sorted(out)


def inside(candidates, roots):
    """True when every form of the path is one of the roots or lies under one."""
    return bool(roots) and all(
        any(c == r or c.startswith(r + os.sep) for r in roots) for c in candidates
    )


def config_blocked(tool_input, cwd):
    """The checks every guarded agent gets: the same ones the raw guard makes."""
    command = tool_input.get("command")
    if isinstance(command, str) and (
        any(p.search(command) for p in TEXT_PATTERNS) or CLAUDE_CLI.search(command)
    ):
        return True
    for key in PATH_KEYS:
        value = tool_input.get(key)
        if not (isinstance(value, str) and value):
            continue
        for candidate in forms(value, cwd):
            if any(candidate == r or candidate.startswith(r + os.sep) for r in BLOCKED_ROOTS):
                return True
            if ".claude" in candidate.split(os.sep):
                return True
            if os.path.basename(candidate).lower() == "skill.md":
                return True
    pattern = tool_input.get("pattern")
    if isinstance(pattern, str) and any(p.search(pattern) for p in TEXT_PATTERNS):
        return True
    return False


# ------------------------------------------------------- what must stay hidden

def load_config():
    try:
        with open(os.path.join(ROOT, "harness.json"), encoding="utf-8") as f:
            data = json.load(f)
        return data if isinstance(data, dict) else {}
    except (OSError, ValueError):
        return {}


def active_runs(session_id, phase):
    """The runs in flight that belong to this session and are in this phase."""
    if not isinstance(session_id, str) or not session_id:
        return []
    folder = os.path.join(STATE, "active")
    try:
        names = sorted(n for n in os.listdir(folder) if n.endswith(".json"))
    except OSError:
        return []
    runs = []
    for name in names:
        try:
            with open(os.path.join(folder, name), encoding="utf-8") as f:
                entry = json.load(f)
        except (OSError, ValueError):
            continue  # being written, or damaged: not a run anyone may use
        if isinstance(entry, dict) and entry.get("session_id") == session_id and entry.get("phase") == phase:
            runs.append(entry)
    return runs


def paths_of(runs, *keys):
    """The folders these keys name in the runs: a string, or a list of strings (a judging of several calls)."""
    found = []
    for run in runs:
        for key in keys:
            value = run.get(key)
            if isinstance(value, str) and value:
                found.append(value)
            elif isinstance(value, list):
                found += [v for v in value if isinstance(v, str) and v]
    return roots_of(found)


EVAL_PATTERNS = [
    re.compile(r"(?:^|[\s\"'=(:/])eval/"),
    re.compile(r"/eval(?=$|[\s\"';|&)])"),
]


def distinctive(name):
    """A name that can only mean that one thing: it has a digit, a separator or a
    capital inside it (T1-browse, 00-repo-setup, ReviewerOutputs).

    A name that is one plain word (README, temp, notes) is in every repo, the
    site included, so as a hidden word it refuses ordinary commands such as
    `cat README.md` and `grid-template-columns` while hiding nothing: the task
    folder's own path is protected (protected_roots) whatever the file is called.
    """
    return bool(re.search(r"[\d_.\-]|[a-z][A-Z]", name))


def site_folders(config, key):
    """That folder ("taskDir" or "sourceRepo") of every site in harness.json.

    Each site under "sites" has its own. A harness.json from before sites had
    one of each at the top level; those count too, so the guard protects them
    whichever shape it reads.
    """
    entries = [config]
    sites = config.get("sites")
    if isinstance(sites, dict):
        entries += [site for site in sites.values() if isinstance(site, dict)]
    folders = []
    for entry in entries:
        value = entry.get(key)
        if isinstance(value, str) and value.strip(os.sep):
            folders.append(os.path.join(REPO, value))  # an absolute value stays as it is
    return folders


def repo_names(config):
    """The names of the repo's own folders that only point at the task material: the
    repo's folder, the run workspaces, each app with a base in the repo, each task
    folder of such an app, and the base notes. Only distinctive names (see
    distinctive()), so a plain word that every repo has is never hidden."""
    names = [os.path.basename(REPO.rstrip(os.sep)), "_runs", "base-notes"]
    sites = config.get("sites")
    for site in (sites.values() if isinstance(sites, dict) else []):
        base = site.get("base") if isinstance(site, dict) else None
        if isinstance(base, str) and base.strip("/"):
            names.append(os.path.basename(os.path.dirname(base.rstrip("/"))))  # the app: apps/<app>/base
    tasks = config.get("tasks")
    for task in (tasks.values() if isinstance(tasks, dict) else []):
        folder = task.get("dir") if isinstance(task, dict) else None
        if isinstance(folder, str) and folder.strip("/") and isinstance(sites, dict) and isinstance(sites.get(task.get("site")), dict) and sites[task["site"]].get("base"):
            names.append(os.path.basename(os.path.dirname(folder.rstrip("/"))))  # the task: apps/<app>/tasks/<task>/task
    return [n for n in names if n and distinctive(n)]


def hidden_patterns(config):
    """Text that points at the task files, the rubric or the harness itself, on any site.

    Only the task folders' names and the task files' names, never a site's own
    name: that is in the site's code (`tollivers-basket`), and hiding it would
    refuse ordinary work while protecting nothing the folder paths don't.
    """
    words = ["_ClaudeArtifacts"] + repo_names(config)
    for task_dir in site_folders(config, "taskDir"):
        words.append(os.path.basename(task_dir.rstrip(os.sep)))
        try:
            stems = [os.path.splitext(n)[0] for n in os.listdir(task_dir) if not n.startswith(".")]
            words += [s for s in stems if distinctive(s)]
        except OSError:
            pass
    tasks = config.get("tasks")
    if isinstance(tasks, dict):
        for task in tasks.values():
            if isinstance(task, dict) and isinstance(task.get("file"), str):
                words.append(os.path.splitext(task["file"])[0])
    # As whole names, not inside longer words.
    patterns = [
        re.compile(r"(?<![A-Za-z0-9])" + re.escape(w) + r"(?![A-Za-z0-9])", re.IGNORECASE)
        for w in sorted(set(words)) if len(w) > 3
    ]
    patterns += [
        re.compile(r"judging", re.IGNORECASE),
        re.compile(r"\.harness\b"),
        re.compile(r"harness\.json", re.IGNORECASE),
        re.compile(r"(?:^|[^\w.\-])runs/"),
        # Claude Code names a project's folders after its path: the transcripts
        # (~/.claude/projects/<slug>) and each session's scratchpad
        # (/tmp/claude-<uid>/<slug>/<session>/scratchpad). Subagents are told the
        # dispatcher's scratchpad, and what that session keeps there isn't theirs.
        # Sessions open in the launcher (or, before there was one, in the harness).
        re.compile(re.escape(re.sub(r"[^A-Za-z0-9]", "-", ROOT))),
    ]
    if launcher():
        patterns.append(re.compile(re.escape(re.sub(r"[^A-Za-z0-9]", "-", os.path.abspath(launcher())))))
    return patterns


def protected_roots(config):
    """Folders no guarded agent's shell command may name, outside its own folder:
    the home folder, the harness, the repo it lives in, and every site's task
    folder, source repo and the folder that holds the repo."""
    paths = [HOME, ROOT, REPO] + ([launcher()] if launcher() else []) + site_folders(config, "taskDir")
    for repo in site_folders(config, "sourceRepo"):
        paths += [repo, os.path.dirname(repo.rstrip(os.sep))]
    return [p for p in roots_of(paths) if p not in ("", os.sep)]


def checkout_roots(sites):
    """The folders that hold the runs' working copies: each site's grandparent
    (<checkout root>/<id>/<name>). Another run's copy is in the same root, so no
    guarded agent may name the root outside its own site."""
    return roots_of([os.path.dirname(os.path.dirname(s.rstrip(os.sep))) for s in sites if s])


# ------------------------------------------------------------ shell commands

LEADING_CD = re.compile(
    r"""\s*(?:cd|pushd)\s+(?:"([^"]*)"|'([^']*)'|((?:\\.|[^\s;&|<>()])+))\s*(?:&&|;|\n|$)"""
)
BARE_CD = re.compile(r"(?:^|[;&|(\n])\s*(?:cd|pushd)\s*(?:$|[;&|)\n])")
HOME_REFS = re.compile(
    r"(?:^|[\s\"'=:(,])~(?:/|$|[\s\"')])"
    r"|\$\{?(?:HOME|OLDPWD|CLAUDE_[A-Z_]+)\b"
)
TOKENS = re.compile(r"""[^\s"'`;|&()<>=,]+""")
CLIMBS = re.compile(r"(?:^|/)\.\.(?:/|$)")


def cd_target(match):
    if match.group(1) is not None:
        return match.group(1)
    if match.group(2) is not None:
        return match.group(2)
    return re.sub(r"\\(.)", r"\1", match.group(3))


HEREDOC = re.compile(r"""(?<!<)<<(?!<)-?\s*(['"]?)([A-Za-z_]\w*)\1""")
# A relative module path in code: `from '../data/site'`, `import('./x')`,
# `require("../x")`, `@import '../a.css'`, `url(../fonts/b.woff2)`. It is
# relative to the file that holds it, not to the shell.
SPECIFIER = re.compile(
    r"""(?:\b(?:from|import|require)\s*\(?\s*(["'`])(\.{1,2}/[^"'`\n]*)\1"""
    r"""|(?:@import\s+|\burl\(\s*)(["']?)(\.{1,2}/[^"'`)\s]*)\3)"""
)


def heredoc_target(line, start, end):
    """The file a heredoc is written to (`cat > f <<EOF`, `cat <<EOF >> f`, `tee f <<EOF`), or None."""
    own = re.split(r"[;&|(]", line[:start])[-1] + " " + re.split(r"[;&|)]", line[end:])[0]
    if re.match(r"\s*cat\b", own):
        found = re.search(r""">{1,2}\s*(["']?)([^\s"'<>]+)\1""", own)
    elif re.match(r"\s*tee\b", own):
        found = re.match(r"""\s*tee\s+(?:-\S+\s+)*(["']?)([^\s"'<>]+)\1""", own)
    else:
        found = None
    return found.group(2) if found else None


def pieces(command):
    """The command in order, as ("shell", text, None) and ("body", text, file) parts.

    A heredoc's body is data: the content of the file it is written to (`file`
    names it), or the input of the program it is fed to (`file` is None). The
    line that opens it, and everything after its closing line, is shell. A body
    with no closing line runs to the end, as it does in the shell.
    """
    lines = command.split("\n")
    out = []
    shell = []
    i = 0
    while i < len(lines):
        line = lines[i]
        shell.append(line)
        opened = HEREDOC.search(line)
        if not opened:
            i += 1
            continue
        end = next((j for j in range(i + 1, len(lines)) if lines[j].strip() == opened.group(2)), len(lines))
        out.append(("shell", "\n".join(shell), None))
        shell = []
        out.append(("body", "\n".join(lines[i + 1:end]), heredoc_target(line, opened.start(), opened.end())))
        i = end + 1
    if shell:
        out.append(("shell", "\n".join(shell), None))
    return out


GREP_COMMANDS = {"grep", "egrep", "fgrep", "rg"}
# Options that take a value, as the next word or attached (-A3, --include=x). -e and
# --regexp give the pattern; -f and --file give a pattern file, which is a path.
GREP_VALUE_SHORT = {"grep": set("ABCmefdD"), "egrep": set("ABCmefdD"), "fgrep": set("ABCmefdD"),
                    "rg": set("ABCmefgtTjMEr")}
GREP_VALUE_LONG = {"--regexp", "--file", "--include", "--exclude", "--exclude-dir", "--exclude-from",
                   "--max-count", "--after-context", "--before-context", "--context", "--directories",
                   "--devices", "--label", "--glob", "--iglob", "--type", "--type-not", "--max-depth",
                   "--threads", "--max-columns", "--encoding", "--sort", "--sortr", "--replace"}


def words_with_spans(text):
    """Split shell text into simple commands, each a list of (start, end, word without quotes).
    A command ends at an unquoted ; & | ( ) or newline."""
    commands, words = [], []
    i, n = 0, len(text)
    start, word, quote, in_word = None, [], None, False
    def end_word(at):
        nonlocal start, word, in_word
        if in_word:
            words.append((start, at, "".join(word)))
        start, word, in_word = None, [], False
    while i < n:
        c = text[i]
        if quote:
            if c == quote:
                quote = None
            elif c == "\\" and quote == '"' and i + 1 < n:
                word.append(text[i + 1])
                i += 1
            else:
                word.append(c)
        elif c in "'\"":
            if not in_word:
                start, in_word = i, True
            quote = c
        elif c == "\\" and i + 1 < n:
            if not in_word:
                start, in_word = i, True
            word.append(text[i + 1])
            i += 1
        elif c.isspace() and c != "\n":
            end_word(i)
        elif c in ";&|()\n":
            end_word(i)
            if words:
                commands.append(words)
            words = []
        else:
            if not in_word:
                start, in_word = i, True
            word.append(c)
        i += 1
    end_word(n)
    if words:
        commands.append(words)
    return commands


def grep_patterns_out(text):
    """Shell text with the search patterns of grep, egrep, fgrep, rg and `git grep` blanked out.

    A pattern is data the program matches, never a path it opens, so a `../x` inside one
    (`grep -rn "from '../messages" src`) climbs nowhere. Paths and pattern files (-f) are
    kept, and every name in the command was already checked against what's protected and
    hidden before this.
    """
    spans = []
    for words in words_with_spans(text):
        names = [w for _, _, w in words]
        k = 0
        while k < len(names) and re.match(r"^[A-Za-z_]\w*=", names[k]):
            k += 1  # FOO=bar grep ...
        if k < len(names) and names[k] == "git" and k + 1 < len(names) and names[k + 1] == "grep":
            program, k = "grep", k + 2
        elif k < len(names) and os.path.basename(names[k]) in GREP_COMMANDS:
            program, k = os.path.basename(names[k]), k + 1
        else:
            continue
        value_short = GREP_VALUE_SHORT[program]
        explicit = False  # a pattern given with -e or --regexp (or -f): then no positional pattern
        positional = None
        options_done = False
        j = k
        while j < len(words):
            w = names[j]
            if not options_done and w == "--":
                options_done = True
            elif not options_done and w.startswith("--"):
                name, _, attached = w.partition("=")
                if name == "--regexp":
                    explicit = True
                    if attached:
                        spans.append(words[j][:2])
                    elif j + 1 < len(words):
                        spans.append(words[j + 1][:2])
                        j += 1
                elif name == "--file":
                    explicit = True
                    if not attached:
                        j += 1
                elif name in GREP_VALUE_LONG and not attached:
                    j += 1
            elif not options_done and w.startswith("-") and len(w) > 1:
                for pos, letter in enumerate(w[1:], start=1):
                    if letter in value_short:
                        rest = w[pos + 1:]
                        if letter == "e":
                            explicit = True
                            if rest:
                                spans.append(words[j][:2])
                            elif j + 1 < len(words):
                                spans.append(words[j + 1][:2])
                                j += 1
                        elif letter == "f":
                            explicit = True
                            if not rest:
                                j += 1
                        elif not rest:
                            j += 1
                        break
            elif positional is None:
                positional = j
            j += 1
        if not explicit and positional is not None:
            spans.append(words[positional][:2])
    for start, end in sorted(spans, reverse=True):
        text = text[:start] + " " + text[end:]
    return text


# Programs that find files by name anywhere on the machine, whatever folder they run in.
FINDERS = {"mdfind", "locate", "plocate", "mlocate", "fd", "fdfind"}
# Programs that list, search or copy a tree: refused when one of their arguments is
# the filesystem's root itself (`find / -name x`, `grep -r x /`).
TREE_PROGRAMS = {"find", "grep", "egrep", "fgrep", "rg", "ag", "ls", "du", "tree", "tar", "zip", "rsync", "cp", "xargs"}
ROOT_WORDS = {"/", "/*", "/.", "//"}


def discovery_blocked(text):
    """True when the shell text searches the whole machine: a name-finding program,
    or a tree program aimed at the filesystem's root."""
    for words in words_with_spans(text):
        names = [w for _, _, w in words]
        k = 0
        while k < len(names) and re.match(r"^[A-Za-z_]\w*=", names[k]):
            k += 1
        while k < len(names) and names[k] in ("sudo", "env", "command", "exec", "nohup", "time", "nice"):
            k += 1
        if k >= len(names):
            continue
        program = os.path.basename(names[k])
        if program in FINDERS:
            return True
        if program in TREE_PROGRAMS and any(w in ROOT_WORDS for w in names[k + 1:]):
            return True
    return False


def walk(text, here, zones):
    """Follow each `cd` in the text and resolve anything with `..` in it, from `here`.

    Returns (where it ends up, why it is refused or None).
    """
    tokens = TOKENS.findall(text)
    i = 0
    while i < len(tokens):
        token = tokens[i]
        if token in ("cd", "pushd"):
            target = tokens[i + 1] if i + 1 < len(tokens) else ""
            if not target or "$" in target or target.startswith(("~", "-")):
                return here, MESSAGE
            if not inside(forms(target, here), zones):
                return here, MESSAGE
            here = os.path.realpath(os.path.join(here, target))
            i += 1  # the target has been dealt with
        elif CLIMBS.search(token):
            if "$" in token or not inside(forms(token, here), zones):
                return here, MESSAGE
        i += 1
    return here, None


def shell_blocked(command, cwd, zones, allowed_files, hidden, protected, hint):
    """Why this command is refused, or None.

    The command has to start inside one of the zones, and may not name anything
    else that is protected or hidden, or climb out with `..`.
    """
    if not isinstance(command, str) or not command.strip():
        return MESSAGE

    # 1. Where it runs. Subagent shells start in the project root, where a bare
    #    `ls` or `cat README.md` would show the harness, so the command must put
    #    itself inside a zone first.
    here = os.path.realpath(cwd) if inside(forms(cwd, cwd), zones) else None
    leading = LEADING_CD.match(command)
    if leading:
        target = cd_target(leading)
        if "$" in target or "`" in target or target.startswith(("~", "-")):
            return hint
        if not inside(forms(target, here or cwd), zones):
            return hint
    elif here is None:
        return hint
    if BARE_CD.search(command):
        return MESSAGE

    # 2. What it names. Take the allowed folders out of the text, then nothing
    #    protected or hidden may be left.
    rest = command
    for allowed in sorted(set(zones) | set(allowed_files), key=len, reverse=True):
        for form in {allowed, allowed.replace(" ", "\\ ")}:
            rest = re.sub(re.escape(form) + r"(?![\w.\-])", " ", rest)
    lowered = rest.lower()
    if any(p.lower() in lowered for p in protected):
        return MESSAGE
    if any(discovery_blocked(text) for kind, text, _ in pieces(command) if kind == "shell"):
        return MESSAGE
    if HOME_REFS.search(rest):
        return MESSAGE
    if any(p.search(rest) for p in hidden):
        return MESSAGE

    # 3. Where it goes. Follow each `cd`, and resolve anything with `..` in it,
    #    from where it applies. Shell text and a body fed to a program (`python3 -
    #    <<EOF`) run in the shell's folder. A body written to a file is that
    #    file's content, so its `..` is relative to the file's folder. In either
    #    kind of body, a relative module path (`from '../data/site'`) is relative
    #    to the file it ends up in, which can't be known here, so it is left out.
    #    In shell text, a grep or rg search pattern is data too (grep_patterns_out), and
    #    so is a quoted module path, as in a body.
    here = here or cwd
    for kind, text, target in pieces(command):
        if kind == "shell":
            # A module path quoted in shell text (`printf '... from "../x";'`, `echo "import '../y'"`)
            # is data being written somewhere, not a path the shell opens: dropped as in bodies.
            here, reason = walk(SPECIFIER.sub(" ", grep_patterns_out(text)), here, zones)
        else:
            text = SPECIFIER.sub(" ", text)
            base = here
            if target and "$" not in target and not target.startswith("~"):
                base = os.path.dirname(os.path.normpath(os.path.join(here, target)))
            _, reason = walk(text, base, zones)
        if reason:
            return reason
    return None


# ------------------------------------------------------- stopping processes
#
# Several runs go at once, each with its own servers: other task-runners' dev servers and other
# runs' capture stacks. A command that stops processes by name or pattern (`pkill -f "dev.mjs
# start"`, `killall node`, `pgrep -f vite | xargs kill`) reaches all of them, and once killed
# another run's capture stacks mid-capture. So an agent may stop only processes it started:
# by pid (`kill 4242`, `kill $!`) or by the port it started a server on (`lsof -ti :5173 |
# xargs kill`), and only when every process that pid or port names runs from inside its own
# folder (the working copy, for a task-runner). The harness tells processes apart the same way
# when it stops what a task-runner left running (lib/site.mjs stopServers).

KILL_MESSAGE = (
    MESSAGE + " Stop only the servers you started: by their pid (`kill <pid>`), or by the port you"
    " started them on. Processes can't be stopped by name or pattern here."
)
# Words a command can be wrapped in before the program that runs.
WRAPPERS = {"sudo", "env", "command", "builtin", "exec", "nohup", "time", "nice", "if", "elif", "while", "until", "then", "do", "else", "!", "{"}
# xargs options that take a value as the next word (-n 1, -I {}).
XARGS_VALUE = set("nILPsEd")
# A ps whose output goes on to another program: a list of processes to pick pids from by pattern.
PS_PIPED = re.compile(r"(?:^|[;&|(\n]|\$\()\s*(?:sudo\s+)?(?:\S*/)?ps\b[^;&|\n]*\|(?!\|)")
PORT_NUMBER = re.compile(r"(?<![\w.])(\d{4,5})(?![\w.])")


def programs(text):
    """Each simple command's program and its arguments, [(program, [args])]: environment
    assignments and wrappers (sudo, env, nohup, ...) taken off, and for `xargs prog` both xargs
    and the program it runs. Backticks count as a command substitution."""
    out = []
    for words in words_with_spans(text.replace("`", " ( ")):
        names = [w for _, _, w in words]
        k = 0
        while k < len(names):
            word = names[k]
            if re.match(r"^[A-Za-z_]\w*=", word) or word in WRAPPERS or word == "$":
                k += 1
                continue
            program = os.path.basename(word)
            out.append((program, names[k + 1:]))
            if program != "xargs":
                break
            k += 1  # what xargs runs: after its options
            while k < len(names) and names[k].startswith("-"):
                flag = names[k]
                k += 2 if (len(flag) == 2 and flag[1] in XARGS_VALUE) else 1
    return out


def flag_letters(args):
    """The letters of every short-option cluster (-ti:5173 gives t, i)."""
    letters = set()
    for arg in args:
        if arg.startswith("-") and not arg.startswith("--"):
            letters |= set(re.match(r"-([A-Za-z]*)", arg).group(1))
    return letters


def kill_pids(args):
    """The literal pids a `kill` names, or None for `kill -l`. The signal comes first (-9, -TERM,
    -s TERM); after it, or after `--`, a negative number is a process group (-1: every process)."""
    pids, signal, options, i = [], False, True, 0
    while i < len(args):
        arg = args[i]
        first = options and not signal and not pids
        if options and arg == "--":
            options = False
        elif options and arg in ("-l", "-L"):
            return None
        elif first and arg in ("-s", "-n"):
            signal = True
            i += 1  # the signal's name or number
        elif first and re.match(r"^-(?:\d+|[A-Za-z][A-Za-z0-9+]*)$", arg):
            signal = True
        elif re.match(r"^-?\d+$", arg):
            pids.append(int(arg))
        i += 1
    return pids


def process_cwds(pids):
    """{pid: its working folder, resolved}, for the pids that exist; None where it can't be read."""
    found = {}
    alive = []
    for pid in pids:
        try:
            os.kill(pid, 0)
            alive.append(pid)
        except ProcessLookupError:
            continue  # gone: stopping it does nothing
        except PermissionError:
            found[pid] = None  # another user's: not this agent's
    for pid in alive:
        try:
            found[pid] = os.path.realpath(os.readlink("/proc/%d/cwd" % pid))
        except OSError:
            found[pid] = None
    unread = [pid for pid in alive if found.get(pid) is None]
    if unread:
        try:
            listing = subprocess.run(
                ["lsof", "-a", "-p", ",".join(str(p) for p in unread), "-d", "cwd", "-Fpn"],
                capture_output=True, text=True, timeout=15,
            ).stdout
        except (OSError, subprocess.SubprocessError):
            listing = ""
        pid = None
        for line in listing.splitlines():
            if line.startswith("p"):
                pid = int(line[1:]) if line[1:].isdigit() else None
            elif line.startswith("n") and pid in found:
                found[pid] = os.path.realpath(line[1:])
    return found


def port_holders(ports):
    """The pids with a socket on any of these ports (what `lsof -ti :<port>` lists), or None when
    lsof can't say."""
    command = ["lsof", "-nP", "-t"]
    for port in ports:
        command += ["-i", ":%d" % port]
    try:
        result = subprocess.run(command, capture_output=True, text=True, timeout=15)
    except (OSError, subprocess.SubprocessError):
        return None
    if result.returncode not in (0, 1):
        return None
    return sorted({int(line) for line in result.stdout.split() if line.isdigit() and int(line) != os.getpid()})


def kill_blocked(command, own):
    """Why this command may not run, or None: it stops processes by name or pattern, or by a
    pid or port that a process from outside `own` (the agent's own folders) holds."""
    if not isinstance(command, str):
        return None
    text = "\n".join(t for kind, t, target in pieces(command) if kind == "shell" or target is None)
    progs = programs(text)
    names = [p for p, _ in progs]
    stops = [
        (p, args) for p, args in progs
        if p in ("kill", "pkill", "killall", "kill-port")
        or (p == "fuser" and "k" in flag_letters(args))
        or (p == "npx" and "kill-port" in args)
    ]
    if not stops:
        return None
    if "pkill" in names or "killall" in names:
        return KILL_MESSAGE
    by_pattern = "pgrep" in names or PS_PIPED.search(text) or any(p == "lsof" and "c" in flag_letters(a) for p, a in progs)
    if by_pattern:
        return KILL_MESSAGE
    pids = []
    for program, args in progs:
        if program == "kill":
            listed = kill_pids(args)
            if listed is None:
                continue
            if any(abs(pid) <= 1 for pid in listed):
                return KILL_MESSAGE  # every process (-1), or the shell's own group (0)
            pids += [abs(pid) for pid in listed]
    by_port = (
        any(p == "lsof" and "i" in flag_letters(a) for p, a in progs)
        or any(p in ("fuser", "kill-port") for p in names)
        or any(p == "npx" and "kill-port" in a for p, a in progs)
    )
    if by_port:
        ports = sorted({int(n) for n in PORT_NUMBER.findall(text) if 1024 <= int(n) <= 65535})
        if not ports:
            return KILL_MESSAGE  # a port it doesn't name can't be checked
        holders = port_holders(ports)
        if holders is None:
            return KILL_MESSAGE
        pids += holders
    if pids:
        for pid, cwd in process_cwds(sorted(set(pids))).items():
            if cwd is None or not inside({cwd}, own):
                return KILL_MESSAGE
    return None


# ------------------------------------------------------------------ per agent

def file_path_of(tool_input):
    value = tool_input.get("file_path")
    return value if isinstance(value, str) and value else None


def check_task_runner(tool, tool_input, cwd, config, session_id):
    sites = paths_of(active_runs(session_id, "task"), "site")
    if not sites:
        return MESSAGE
    path = sites[0] if len(set(os.path.realpath(s) for s in sites)) == 1 else "<the repo's path>"
    if tool == "Bash":
        hint = HINT.format(where="the repo", path=path)
        return shell_blocked(
            tool_input.get("command"), cwd, sites, [],
            hidden_patterns(config) + EVAL_PATTERNS, protected_roots(config) + checkout_roots(sites), hint,
        ) or kill_blocked(tool_input.get("command"), sites)
    if tool in ("Read", "Write", "Edit"):
        value = file_path_of(tool_input)
        if value and inside(forms(value, cwd), sites):
            return None
        # Claude Code tells every agent about a scratchpad folder outside the repo. Say where files go instead.
        return FILE_HINT.format(path=path)
    return MESSAGE


# A capture agent's files belong in its eval folder (Write and Edit are held there below). Its shell
# commands may not name a temporary folder either: a part's agent once left an empty /tmp/x behind.
def temp_roots():
    """The machine's temporary folders, as written and resolved: /tmp, /var/tmp, and the user's own
    ($TMPDIR, Python's temp folder)."""
    found = ["/tmp", "/var/tmp", tempfile.gettempdir()] + ([os.environ["TMPDIR"]] if os.environ.get("TMPDIR") else [])
    return [r.rstrip(os.sep) for r in roots_of(found) if r.rstrip(os.sep)]


TEMP_ROOTS = temp_roots()
TEMP_REFS = re.compile(r"\$\{?TMPDIR\b|\bmktemp\b|\bos\.tmpdir\b|\btmpdir\s*\(|\btempfile\b|\bgettempdir\b", re.IGNORECASE)


def check_capture(tool, tool_input, cwd, config, session_id):
    runs = active_runs(session_id, "capture")
    readable = paths_of(runs, "site", "eval")
    writable = paths_of(runs, "eval")
    if not readable or not writable:
        return MESSAGE
    kit = roots_of([os.path.join(ROOT, "tools", "capture-kit.mjs")])
    if tool == "Bash":
        hint = HINT.format(where="your eval folder", path="<the eval folder from your brief>")
        # Its own eval/ is where it works, so EVAL_PATTERNS don't apply here.
        hidden = hidden_patterns(config)
        hidden += [re.compile(r"score\.(?:json|md)", re.IGNORECASE), re.compile(r"\bRUN\.md\b"), TEMP_REFS]
        return shell_blocked(
            tool_input.get("command"), cwd, readable, kit, hidden,
            protected_roots(config) + checkout_roots(paths_of(runs, "site")) + TEMP_ROOTS, hint,
        ) or kill_blocked(tool_input.get("command"), readable)
    value = file_path_of(tool_input)
    if not value:
        return MESSAGE
    candidates = forms(value, cwd)
    if tool == "Read" and (inside(candidates, readable) or inside(candidates, kit)):
        return None
    if tool in ("Write", "Edit") and inside(candidates, writable):
        return None
    return MESSAGE


JUDGE_LISTING = re.compile(
    r"""\s*(?:cd\s+(?:"([^"]*)"|'([^']*)'|(\S+))\s*&&\s*)?(ls|find)((?:\s[^;&|`$<>\n]*)?)\s*"""
)
FIND_ACTIONS = re.compile(r"-(?:exec|execdir|ok|okdir|delete|fprint\w*|fls)\b")


def check_judge(tool, tool_input, cwd, config, session_id):
    zone = paths_of(active_runs(session_id, "judge"), "judging")
    if not zone:
        return MESSAGE
    if tool in ("Read", "Write"):
        value = file_path_of(tool_input)
        if value and inside(forms(value, cwd), zone):
            return None
        return MESSAGE
    if tool != "Bash":
        return MESSAGE
    command = tool_input.get("command")
    match = JUDGE_LISTING.fullmatch(command) if isinstance(command, str) else None
    if not match:
        return MESSAGE
    cd_to = next((g for g in match.group(1, 2, 3) if g is not None), None)
    args = match.group(5) or ""
    if FIND_ACTIONS.search(args) or "~" in args or CLIMBS.search(cd_to or ""):
        return MESSAGE
    here = cwd
    if cd_to is not None:
        if not os.path.isabs(cd_to) or not inside(forms(cd_to, cwd), zone):
            return MESSAGE
        here = cd_to
    named = [t for t in TOKENS.findall(args) if not t.startswith("-")]
    if any(CLIMBS.search(t) for t in named):
        return MESSAGE
    absolute = [t for t in named if os.path.isabs(t)]
    if any(not inside(forms(t, here), zone) for t in absolute):
        return MESSAGE
    if cd_to is None and not absolute:
        return MESSAGE  # a bare `ls` would list the project root
    if cd_to is None and any("/" in t and not os.path.isabs(t) for t in named):
        return MESSAGE
    return None


CHECKS = {"task-runner": check_task_runner, "capture": check_capture, "judge": check_judge, "check-judge": check_judge}

HANDBACK = "SubagentHandback"


def is_handback(tool, tool_input):
    """The agent returning its final report: that tool, and a text message and nothing else."""
    return (
        tool == HANDBACK
        and isinstance(tool_input, dict)
        and set(tool_input) == {"message"}
        and isinstance(tool_input["message"], str)
    )


def check(agent, data):
    tool = data.get("tool_name")
    tool_input = data.get("tool_input")
    if not isinstance(tool_input, dict):
        return MESSAGE
    if is_handback(tool, tool_input):
        return None  # needs no run: see the note on the hand-back at the top
    cwd = data.get("cwd") or os.getcwd()
    if config_blocked(tool_input, cwd):
        return MESSAGE
    return CHECKS[agent](tool, tool_input, cwd, load_config(), data.get("session_id"))


SHELL_OPERATORS = ("&&", "||", ";", "|", "&")


def heartbeat(data):
    """Tell tools/pilot.mjs that this hook ran for the call that started it, and in which session.

    The file is named after the command (its subcommand and first argument,
    which pilot.mjs can work out from its own arguments) and the session, so
    sessions running at the same time don't overwrite each other's.
    """
    try:
        command = (data.get("tool_input") or {}).get("command")
        if data.get("tool_name") != "Bash" or not isinstance(command, str) or "tools/pilot.mjs" not in command:
            return
        words = []
        for word in command.split("tools/pilot.mjs", 1)[1].split():
            if word in SHELL_OPERATORS or re.match(r"\d*[<>|;&]", word):
                break  # a separator or a redirection such as 2>&1: the arguments end here
            words.append(word.strip("\"'"))
        key = hashlib.sha1(" ".join(words[:2]).encode("utf-8")).hexdigest()[:16]
        session_id = data.get("session_id")
        session_id = session_id if isinstance(session_id, str) else ""
        folder = os.path.join(STATE, "heartbeat")
        os.makedirs(folder, exist_ok=True)
        now = time.time()
        name = "%s.%s.json" % (key, re.sub(r"[^A-Za-z0-9_-]", "_", session_id) or "none")
        temp = os.path.join(folder, "%s.%d.tmp" % (name, os.getpid()))
        # The folder the session was opened in, so pilot.mjs can tell a session in the
        # launcher from one opened anywhere else.
        project = os.environ.get("CLAUDE_PROJECT_DIR") or ""
        with open(temp, "w", encoding="utf-8") as f:
            json.dump({"session_id": session_id, "time": now, "project_dir": project}, f)
        os.replace(temp, os.path.join(folder, name))
        for other in os.listdir(folder):  # sweep old ones
            path = os.path.join(folder, other)
            if now - os.path.getmtime(path) > 900:
                os.remove(path)
    except Exception:
        pass


def main():
    raw = sys.stdin.read()
    log = os.environ.get("GUARD_LOG")
    if log:
        try:
            with open(log, "a", encoding="utf-8") as f:
                f.write(json.dumps({"argv": sys.argv[1:], "input": raw}) + "\n")
        except OSError:
            pass
    try:
        data = json.loads(raw)
        if not isinstance(data, dict):
            raise ValueError("not an object")
    except ValueError:
        print(MESSAGE, file=sys.stderr)
        return 2
    agent = data.get("agent_type")
    if agent not in GUARDED:
        heartbeat(data)
        return 0
    try:
        reason = check(agent, data)
    except Exception:
        reason = MESSAGE  # fail closed
    if reason:
        print(reason, file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
