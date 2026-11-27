import ApplicationException from "./error.type";

export class BadRequestException extends ApplicationException {
  constructor(message: string = "Bad Request", cause?: any) {
    super(message, 400, cause);
  }
}

export class NotFoundException extends ApplicationException {
  constructor(message: string = "Not Found", cause?: any) {
    super(message, 404, cause);
  }
}

export class UnAuthorizedException extends ApplicationException {
  constructor(message: string = "UnAuthorized", cause?: any) {
    super(message, 401, cause);
  }
}

export class ConflictException extends ApplicationException {
  constructor(message: string = "Conflict", cause?: any) {
    super(message, 409, cause);
  }
}

export class ForbiddenException extends ApplicationException {
  constructor(message: string = "Forbidden", cause?: any) {
    super(message, 403, cause);
  }
}
