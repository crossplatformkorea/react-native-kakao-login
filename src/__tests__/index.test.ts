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
  it('exports the same functions as native', () => {
    expect(Object.keys(web).sort()).toEqual(Object.keys(native).sort());
  });
});
