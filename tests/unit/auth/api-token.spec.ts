import { NextFunction, Request, Response } from 'express';
import { createVerifyToken } from '../../../src/auth/api-token';

describe('createVerifyToken', () => {
  const apiToken = '12345678901234567890123456789012';

  let req: Request;
  let res: Response;
  let next: jest.MockedFunction<NextFunction>;

  beforeEach(() => {
    req = {
      headers: {},
    } as Request;
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    } as unknown as Response;
    next = jest.fn();
  });

  it('throws when API token is not configured', () => {
    expect(() => createVerifyToken(undefined)).toThrow(
      'API_TOKEN must be set and have at least 32 characters',
    );
  });

  it('throws when API token has fewer than 32 characters', () => {
    expect(() => createVerifyToken('short-token')).toThrow(
      'API_TOKEN must be set and have at least 32 characters',
    );
  });

  it('returns Unauthorized when authorization header is missing', () => {
    const verifyToken = createVerifyToken(apiToken);

    verifyToken(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Unauthorized' });
    expect(next).not.toHaveBeenCalled();
  });

  it('returns Unauthorized when authorization header is not a string', () => {
    req.headers.authorization = ['Bearer', apiToken] as unknown as string;
    const verifyToken = createVerifyToken(apiToken);

    verifyToken(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Unauthorized' });
    expect(next).not.toHaveBeenCalled();
  });

  it.each([
    '',
    'Basic ' + apiToken,
    'Bearer',
    'Bearer ',
    'Bearer ' + apiToken + ' extra',
    'bearer ' + apiToken,
  ])('returns Unauthorized for malformed header "%s"', (authorization) => {
    req.headers.authorization = authorization;
    const verifyToken = createVerifyToken(apiToken);

    verifyToken(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Unauthorized' });
    expect(next).not.toHaveBeenCalled();
  });

  it('returns Unauthorized when token is invalid', () => {
    req.headers.authorization = 'Bearer invalid-token';
    const verifyToken = createVerifyToken(apiToken);

    verifyToken(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Unauthorized' });
    expect(next).not.toHaveBeenCalled();
  });

  it('returns Unauthorized when token has the correct length but a different value', () => {
    req.headers.authorization = 'Bearer ' + apiToken.slice(0, -1) + 'X';
    const verifyToken = createVerifyToken(apiToken);

    verifyToken(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Unauthorized' });
    expect(next).not.toHaveBeenCalled();
  });

  it('calls next when Bearer token is valid', () => {
    req.headers.authorization = 'Bearer ' + apiToken;
    const verifyToken = createVerifyToken(apiToken);

    verifyToken(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });

  it('accepts valid Bearer token with surrounding and extra whitespace', () => {
    req.headers.authorization = '  Bearer   ' + apiToken + '  ';
    const verifyToken = createVerifyToken(apiToken);

    verifyToken(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
  });
});
