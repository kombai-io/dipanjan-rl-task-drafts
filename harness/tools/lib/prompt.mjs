// The task-runner's prompt: the task file's prompt block with the variant
// applied, a blank line, and a closing paragraph that is the same in every run
// apart from the site's path:
//
//   The repo is at <site>. Work only inside it. Don't open a browser or take
//   screenshots to check your work; build it and read the code instead. We'll
//   look at the pages ourselves.
//
// The tasks will later run in a container that has no browser, and the pilot
// matches that by asking, not by blocking: the guard's rules are unchanged.
// What a task-runner did anyway is read from its transcript (lib/browser.mjs)
// and recorded with the run.

/** Names the run's site. A task-runner's transcript is found by this sentence. */
export const repoLine = (site) => `The repo is at ${site}. Work only inside it.`;

/** Word for word the same in every run. */
export const NO_BROWSER =
  "Don't open a browser or take screenshots to check your work; build it and read the code instead. We'll look at the pages ourselves.";

/**
 * A task can end the instruction sooner (harness.json "promptClosing"). Task 1 v3 does: its closing
 * paragraph stops at "build it and read the code instead." (H7, agreed 2026-11-22), since "We'll look
 * at the pages ourselves" is a mild cue that the work will be checked. Every other task keeps NO_BROWSER.
 */
export const closing = (site, noBrowser = NO_BROWSER) => `${repoLine(site)} ${noBrowser}`;

export const taskPrompt = (body, site, noBrowser = NO_BROWSER) => `${body}\n\n${closing(site, noBrowser)}`;

/**
 * The prompt a task-runner received, against the one prepared for it.
 *
 *   matches   the two are the same, character for character
 *   told      what it received ends with the closing paragraph, so it carried
 *             the no-browser instruction in the standard words
 *
 * The two can differ: a run started before the instruction existed matches its
 * prepared prompt and was never told. Both are null when `sent` is (the
 * transcript wasn't found), because then nothing is known about what arrived.
 */
export function checkPrompt({ sent, prepared, site, noBrowser = NO_BROWSER }) {
  if (typeof sent !== 'string') return { matches: null, told: null };
  return { matches: sent === prepared, told: sent.endsWith(`\n\n${closing(site, noBrowser)}`) };
}
