# Memory

Routes only, written by a program from the notes: under each kind, every note by its name, with what it is about. The note is `docs/agent/memory/<kind>/<name>.md`. Before you work on files, print what the memory knows about them. Put their paths, from the root of the project, in `files`, or `.` for all of it:

```bash
find docs/agent/memory -path '*/superseded' -prune -o -name '*.md' -exec awk -v files='src/money.rs src/adapters' '
function plain(path) { sub(/^\.\//, "", path); sub(/\/$/, "", path); return path }
FNR == 1 { note = FILENAME; sub(/.*\//, "", note); sub(/\.md$/, "", note); notes[++count] = note; head = 0 }
/^---$/ && head < 2 { head++; next }
head == 1 && /^description: / { says[note] = substr($0, 14) }
head == 1 && /^source: user/ { says[note] = says[note] " (the user said so)" }
head == 1 && /^about: / {
  n = split(substr($0, 8), part, /, */); m = split(files, file, " ")
  for (i = 1; i <= n; i++) for (j = 1; j <= m; j++) {
    about = plain(part[i]); mine = plain(file[j])
    if (mine == "" || mine == "." || index(about "/", mine "/") == 1) close_by[note]
    else if (about == "everywhere" || index(mine "/", about "/") == 1) around[note]
  }
}
head == 2 && NF { text[note] = text[note] $0 "\n" }
END {
  for (i = 1; i <= count; i++) if (notes[i] in close_by) {
    print "== " notes[i] ": " says[notes[i]] "\n" text[notes[i]]
    rest = text[notes[i]]
    while (match(rest, /\[\[[^]]*\]\]/)) { around[substr(rest, RSTART + 2, RLENGTH - 4)]; rest = substr(rest, RSTART + RLENGTH) }
  }
  for (i = 1; i <= count; i++) if (notes[i] in around && !(notes[i] in close_by)) lines = lines "- " notes[i] ": " says[notes[i]] "\n"
  if (lines) print "== Also true here. Open one with: cat docs/agent/memory/*/<name>.md\n" lines
}' {} + 2>/dev/null
```

The notes about those files come whole, the others that hold there as one line each. Open the ones that bear on your job, all in one go. When you do not know the files yet, search the notes by word: `grep -rli 'refund' docs/agent/memory`.

A note is a hint: when it and the code disagree, the code wins, and you say so under `Learned`. The user's word outranks both. Only the step that closes a version writes notes: the close planner in `/vibe`, the Record stage in `/manual`. Nobody edits this file by hand.

## Decisions

## Conventions

## Traps

## Facts
