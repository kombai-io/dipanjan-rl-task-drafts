// /pilot [task] [variant] [model] [effort] [n]: any argument can be left out,
// so each one is recognised by its form, not its position.
import { Stop } from './util.mjs';
import { EFFORTS, configEfforts } from './effort.mjs';

const LOOKS_LIKE_A_MODEL = /claude|sonnet|opus|haiku|fable|mythos|gpt|gemini|llama|o\d|\d\.\d/i;

export function parseArgs(tokens, config) {
  const taskIds = Object.keys(config.tasks);
  const taskById = new Map(taskIds.map((id) => [id.toLowerCase(), id]));
  const models = config.models.map((m) => m.toLowerCase());
  const given = {};
  const set = (key, value, token) => {
    if (given[key] !== undefined && given[key] !== value) {
      throw new Stop(`Two different ${key}s given: "${given[key]}" and "${token}". Give one.`);
    }
    given[key] = value;
  };

  for (const raw of tokens) {
    const token = raw.trim().replace(/[,;]+$/, '');
    if (!token) continue;
    const lower = token.toLowerCase();

    if (taskById.has(lower)) {
      set('task', taskById.get(lower), token);
    } else if (lower.length > 1 && taskById.has(lower.slice(0, -1)) && /[a-z]/.test(lower.at(-1))) {
      // "T1b": a task with its variant attached.
      set('task', taskById.get(lower.slice(0, -1)), token);
      set('variant', lower.at(-1), token);
    } else if (/^[a-z]$/.test(lower)) {
      set('variant', lower, token);
    } else if (lower === 'floor') {
      // The untouched base, with no task-runner: capture, the diff guard, judging and scoring only.
      set('model', 'floor', token);
    } else if (lower === 'oracle') {
      // The task's reference solution applied to the base, with no task-runner (stack tasks).
      set('model', 'oracle', token);
    } else if (models.includes(lower)) {
      set('model', lower, token);
    } else if (EFFORTS.includes(lower)) {
      set('effort', lower, token);
    } else if (/^\d+$/.test(lower)) {
      const n = Number(lower);
      const max = config.maxRuns ?? 12;
      if (n < 1 || n > max) throw new Stop(`The number of runs has to be between 1 and ${max}; got ${n}.`);
      set('n', n, token);
    } else if (/^t\d+[a-z]?$/i.test(token)) {
      throw new Stop(`"${token}" isn't one of the tasks. Tasks: ${taskIds.join(', ')}.`);
    } else if (LOOKS_LIKE_A_MODEL.test(token)) {
      throw new Stop(
        `"${token}" isn't a model this harness runs. Models: ${config.models.join(', ')}. ` +
          'It never substitutes another model, so nothing was started.',
      );
    } else {
      throw new Stop(
        `Didn't recognise "${token}". Usage: /pilot [task] [variant] [model] [effort] [n], ` +
          `with tasks ${taskIds.join(', ')}; a variant letter; models ${config.models.join(', ')}; ` +
          `efforts ${EFFORTS.join(', ')}; and a number of runs.`,
      );
    }
  }

  return {
    task: given.task ?? config.defaults.task,
    variant: given.variant, // resolved against the task file by the caller
    model: given.model ?? config.defaults.model,
    effort: given.effort ?? configEfforts(config).task, // the task-runner's; capture and judge have their own
    n: given.n ?? config.defaults.n ?? 1,
  };
}

/** Picks the variant: the one asked for, else the default, checked against what the task file offers. */
export function resolveVariant(task, asked, variants, config) {
  const letters = Object.keys(variants);
  if (!letters.length) {
    if (asked) throw new Stop(`${task} has no variants, so "${asked}" doesn't apply. Leave the variant out.`);
    return '';
  }
  const variant = asked ?? (letters.includes(config.defaults.variant) ? config.defaults.variant : letters[0]);
  if (!letters.includes(variant)) {
    throw new Stop(`${task} has no variant "${variant}". Its variants: ${letters.map((l) => task + l).join(', ')}.`);
  }
  return variant;
}
