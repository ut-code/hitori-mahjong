export function indexesWhere(counts: number[], predicate: (count: number) => boolean): number[] {
  return counts.flatMap((count, i) => (predicate(count) ? [i] : []));
}
