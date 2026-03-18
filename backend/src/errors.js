export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const notFound = () => new HttpError(404, "Resource not found");
export const unauthorized = (msg = "Unauthorized") => new HttpError(401, msg);
export const badRequest = (msg = "Bad request", details) => new HttpError(400, msg, details);
export const serverError = (msg = "Internal server error") => new HttpError(500, msg);
