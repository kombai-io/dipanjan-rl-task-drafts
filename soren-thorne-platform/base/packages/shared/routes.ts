import { generatePath, matchPath } from 'react-router-dom';

export function routeRegistry<const T extends Record<string, string>>(paths: T) {
  const entries = Object.entries(paths) as [keyof T, string][];
  return {
    paths,
    url<K extends keyof T>(key: K, params: Record<string, string> = {}) {
      return generatePath<string>(paths[key], params);
    },
    match(path: string) {
      for (const [key, pattern] of entries) {
        const match = matchPath({ path: pattern, end: true }, path);
        if (match) return { key, params: match.params };
      }
      return null;
    },
  };
}
