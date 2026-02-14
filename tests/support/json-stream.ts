export async function* toTextStream(value: string): AsyncIterable<string> {
  const midpoint = Math.floor(value.length / 2);
  yield value.slice(0, midpoint);
  yield value.slice(midpoint);
}
