const mockNative = {
  login: jest.fn(),
  loginWithKakaoAccount: jest.fn(),
  loginWithNewScopes: jest.fn(),
};

jest.mock('react-native', () => ({NativeModules: {RNKakaoLogins: mockNative}}));

import * as native from '../index';
import * as web from '../index.web';

beforeEach(() => jest.clearAllMocks());

describe('native', () => {
  it('passes the nonce of every login call', async () => {
    await native.login({nonce: 'n'});
    await native.loginWithKakaoAccount({nonce: 'n'});
    await native.loginWithNewScopes(['account_email'], {nonce: 'n'});

    expect(mockNative.login).toHaveBeenCalledWith('n');
    expect(mockNative.loginWithKakaoAccount).toHaveBeenCalledWith('n');
    expect(mockNative.loginWithNewScopes).toHaveBeenCalledWith(
      ['account_email'],
      'n',
    );
  });

  it('passes null when there is no nonce', async () => {
    await native.login();
    await native.loginWithNewScopes(['birthyear']);

    expect(mockNative.login).toHaveBeenCalledWith(null);
    expect(mockNative.loginWithNewScopes).toHaveBeenCalledWith(
      ['birthyear'],
      null,
    );
  });

  it('rejects an empty scope list before it reaches the SDK', async () => {
    await expect(native.loginWithNewScopes([])).rejects.toThrow(
      'at least one scope',
    );
    expect(mockNative.loginWithNewScopes).not.toHaveBeenCalled();
  });
});

describe('web', () => {
  const answer = (response: Partial<Response>) => {
    globalThis.fetch = jest.fn().mockResolvedValue(response);
  };

  it('exports the same functions as native', () => {
    expect(Object.keys(web).sort()).toEqual(Object.keys(native).sort());
  });

  it('resolves with the body of a successful answer', async () => {
    answer({ok: true, json: async () => ({id: 1})});

    await expect(web.logout('token')).resolves.toEqual({id: 1});
  });

  it.each([
    'logout',
    'unlink',
    'getProfile',
    'shippingAddresses',
    'serviceTerms',
  ] as const)('%s rejects with the message of Kakao', async (name) => {
    const body = {msg: 'this access token does not exist', code: -401};
    answer({ok: false, status: 401, json: async () => body});

    await expect(web[name]('expired')).rejects.toMatchObject({
      message: 'this access token does not exist',
      status: 401,
      body,
    });
  });

  it('login rejects with the message of Kakao', async () => {
    const body = {
      error: 'invalid_grant',
      error_description: 'authorization code not found',
      error_code: 'KOE320',
    };
    answer({ok: false, status: 400, json: async () => body});

    await expect(
      web.login({restApiKeyWeb: 'k', redirectUrlWeb: 'u', codeWeb: 'c'}),
    ).rejects.toMatchObject({
      message: 'authorization code not found',
      status: 400,
      body,
    });
  });

  it('rejects with the HTTP status when the body is not JSON', async () => {
    answer({
      ok: false,
      status: 502,
      json: async () => {
        throw new SyntaxError('Unexpected token <');
      },
    });

    await expect(web.getProfile('token')).rejects.toMatchObject({
      message: 'Kakao API request failed (502)',
      status: 502,
    });
  });

  it('login rejects instead of throwing without its parameters', async () => {
    await expect(web.login({})).rejects.toThrow('parameters are not provided');
  });
});
