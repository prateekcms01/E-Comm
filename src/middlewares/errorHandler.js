export const notFound = (req, res, next) => {
  res.status(404).json({ code: 'NOT_FOUND', message: 'Route not found' });
};

export const errorHandler = (err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const message = err.message || 'Something went wrong';
  const details = err.details || undefined;
  res.status(status).json({ code, message, details });
};
