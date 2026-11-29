import { createHash, randomUUID } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { access, mkdir, readFile, rename, unlink } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { cropQuery, presets } from '@st/shared/contracts/media';
import { localImagePath, missingImages } from '../../office/catalog-records.ts';
import { serverRoot } from '../index.ts';
import { ApiError } from '../../lib/errors.ts';
const execute = promisify(execFile);
const inFlight = new Map<string, Promise<string>>();
async function render(input: string, file: string, width: number, height: number) {
  await mkdir(dirname(file), { recursive: true });
  const temporary = file + '.' + randomUUID() + '.jpg';
  try {
    await execute(
      'ffmpeg',
      [
        '-nostdin',
        '-loglevel',
        'error',
        '-i',
        input,
        '-frames:v',
        '1',
        '-threads',
        '1',
        '-vf',
        'scale=' +
          width +
          ':' +
          height +
          ':force_original_aspect_ratio=increase,crop=' +
          width +
          ':' +
          height,
        '-map_metadata',
        '-1',
        '-q:v',
        '3',
        temporary,
      ],
      { timeout: 20000 },
    );
    await rename(temporary, file);
    return file;
  } catch {
    throw new ApiError(503, 'CROP', 'The photograph could not be cropped. Try again.');
  } finally {
    await unlink(temporary).catch(() => {});
  }
}
export async function cropFile(
  input: unknown,
  directory = process.env.ST_MEDIA_DIR ??
    join(
      process.env.ST_DB_DIR ? dirname(process.env.ST_DB_DIR) : join(serverRoot, '..', '.data'),
      'media',
    ),
) {
  const { path, preset } = cropQuery.parse(input);
  if ((await missingImages([path])).length)
    throw new ApiError(404, 'IMAGE', 'Photograph not found.');
  const original = localImagePath(path),
    { width, height } = presets[preset];
  const identity = createHash('sha256')
    .update(await readFile(original))
    .update('centre-v1/' + preset)
    .digest('hex');
  const output = join(directory, identity + '.jpg');
  if (
    await access(output).then(
      () => true,
      () => false,
    )
  )
    return output;
  let job = inFlight.get(output);
  if (!job) {
    job = render(original, output, width, height).finally(() => inFlight.delete(output));
    inFlight.set(output, job);
  }
  return job;
}
