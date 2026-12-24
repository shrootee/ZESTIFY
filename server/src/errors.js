export class AuthRequiredError extends Error {
  constructor(authorizationUrl, message = 'Swiggy authorization is required. Visit /api/swiggy/connect to authenticate.') {
    super(message);
    this.name = 'AuthRequiredError';
    this.authorizationUrl = authorizationUrl || null;
  }
}

export class ToolCallError extends Error {
  constructor(message, { reportId, reportHint, raw } = {}) {
    super(message);
    this.name = 'ToolCallError';
    this.reportId = reportId;
    this.reportHint = reportHint;
    this.raw = raw;
  }
}

export class UpstreamHttpError extends Error {
  constructor(message, { upstreamStatus } = {}) {
    super(message);
    this.name = 'UpstreamHttpError';
    this.upstreamStatus = upstreamStatus;
  }
}
