class ApplicationException extends Error {
  constructor(
    message: string,
    public status?: number,
    cause?: any,
  ) {
    super(message, { cause });
    this.name = this.constructor.name;
  }
}

export default ApplicationException;
