# Local Markdown issue tracker

Keep each feature in `.scratch/<feature-slug>/`.

- Save the feature specification as `spec.md`.
- Save each implementation issue as `issues/<NN>-<slug>.md`. Start numbering at `01`.
- Record the triage label on a `Status:` line near the top of each issue.
- Append discussion under `## Comments` to preserve its history.

To publish a spec or issue, create its file at the corresponding path.
To fetch an issue, read the referenced file or find its number within the feature.

## Wayfinding

For a wayfinding effort, keep the map in `map.md` and each question in a numbered file under `issues/`.
Record the ticket type on a `Type:` line. Use `research`, `prototype`, `grilling`, or `task`.
List dependencies by ticket number on a `Blocked by:` line.

Choose the lowest-numbered open, unclaimed ticket whose dependencies are all resolved.
Set `Status: claimed` before starting work.
When finished, append the answer under `## Answer` and set `Status: resolved`.
Add a short summary and a link to the answer under `## Decisions so far` in the map.
