export class VendorError extends Error {
  constructor(
    readonly statusCode: number,
    message: string,
    readonly code = 'vendor_request_failed',
    readonly fields?: Record<string, string>,
  ) {
    super(message);
  }
}
