async function fetchDeep(ids, fetcher, maxDepth = 5) {
  const entries = Array.isArray(ids) ? ids.map((value, index) => [index, value]) : Object.entries(ids || {});
  const fetchOne = async initialId => {
    const visited = new Set();
    let current = initialId;
    for (let depth = 0; depth <= maxDepth; depth++) {
      if (visited.has(current)) throw new Error('Max redirect depth exceeded (redirect loop detected)');
      visited.add(current);
      const result = await fetcher(current);
      if (!result || result.redirectId == null) return result;
      current = result.redirectId;
    }
    throw new Error('Max redirect depth exceeded');
  };
  const values = await Promise.all(entries.map(([, id]) => fetchOne(id)));
  if (Array.isArray(ids)) return values;
  return Object.fromEntries(entries.map(([key], index) => [key, values[index]]));
}
module.exports = fetchDeep;
