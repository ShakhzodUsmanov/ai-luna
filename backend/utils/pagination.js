function parsePagination(query) {
  const defaultPageSize = Number(process.env.DEFAULT_PAGE_SIZE || 20);
  const maxPageSize = Number(process.env.MAX_PAGE_SIZE || 100);

  const page = Math.max(Number(query.page || 1), 1);
  const limit = Math.min(Math.max(Number(query.limit || defaultPageSize), 1), maxPageSize);
  const offset = (page - 1) * limit;

  return { page, limit, offset };
}

module.exports = {
  parsePagination
};
