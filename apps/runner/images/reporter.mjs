// node:test reporter that writes one JSON object per completed test.
function describe(error) {
  if (!error) return undefined;
  const cause = error.cause ?? error;
  if (cause && typeof cause === 'object' && 'message' in cause) return String(cause.message);
  return String(cause);
}
export default async function* reporter(source) {
  for await (const event of source) {
    if (event.type !== 'test:pass' && event.type !== 'test:fail') continue;
    const data = event.data;
    if (data.details?.type === 'suite') continue;
    const record = { name: data.name, nesting: data.nesting, status: event.type === 'test:pass' ? 'pass' : 'fail' };
    if (event.type === 'test:fail') record.message = describe(data.details?.error)?.slice(0, 4000);
    yield JSON.stringify(record) + '\n';
  }
}
