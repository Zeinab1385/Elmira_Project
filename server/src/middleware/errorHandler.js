export class ApiError extends Error {
  constructor(status, message, code = 'API_ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const errorHandler = (err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || 'خطای داخلی سرور رخ داد.';
  if (status >= 500) console.error(err);
  res.status(status).json({ message, code: err.code || 'API_ERROR' });
};
