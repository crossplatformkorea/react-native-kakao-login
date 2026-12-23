import {
  KaKaoLoginWebType,
  KakaoLoginModuleInterface,
  KakaoLoginOptions,
} from './types';

/**
 * Resolves with the body of a successful answer and rejects with an error that
 * has Kakao's message. `status` is the HTTP status and `body` what Kakao sent.
 */
const parseResponse = async (response: Response): Promise<any> => {
  if (response.ok) {
    return response.json();
  }

  // A proxy or an outage may answer with something that is not JSON.
  const body: any = await response.json().catch(() => null);

  // kapi.kakao.com sends `msg`, kauth.kakao.com `error_description`.
  const message =
    body?.msg ||
    body?.error_description ||
    body?.error ||
    `Kakao API request failed (${response.status})`;

  throw Object.assign(new Error(message), {status: response.status, body});
};

const WebKakaoLogins: KakaoLoginModuleInterface = {
  async login(props?: KaKaoLoginWebType | KakaoLoginOptions) {
    if (!props) {
      throw new Error('Web parameters are not provided');
    }

    const {restApiKeyWeb, redirectUrlWeb, codeWeb} = props as KaKaoLoginWebType;

    if (!restApiKeyWeb || !redirectUrlWeb || !codeWeb) {
      throw new Error('Web parameters are not provided');
    }

    const data: any = {
      grant_type: 'authorization_code',
      client_id: restApiKeyWeb,
      redirect_uri: redirectUrlWeb,
      code: codeWeb,
    };

    const queryString = Object.keys(data)
      .map(
        (k: any) => encodeURIComponent(k) + '=' + encodeURIComponent(data[k]),
      )
      .join('&');

    return fetch('https://kauth.kakao.com/oauth/token', {
      method: 'post',
      body: queryString,
      headers: {
        'Content-type': 'application/x-www-form-urlencoded;charset=utf-8',
      },
    }).then(parseResponse);
  },
  logout(tokenWeb?: string) {
    return fetch('https://kapi.kakao.com/v1/user/logout', {
      method: 'post',
      headers: {Authorization: `Bearer ${tokenWeb}`},
    }).then(parseResponse);
  },
  unlink(tokenWeb?: string) {
    return fetch('https://kapi.kakao.com/v1/user/unlink', {
      method: 'post',
      headers: {Authorization: `Bearer ${tokenWeb}`},
    }).then(parseResponse);
  },
  getProfile(tokenWeb?: string) {
    return fetch('https://kapi.kakao.com/v2/user/me', {
      method: 'get',
      headers: {
        Authorization: `Bearer ${tokenWeb}`,
        'Content-type': 'application/x-www-form-urlencoded;charset=utf-8',
      },
    }).then(parseResponse);
  },
  shippingAddresses(tokenWeb?: string) {
    return fetch('https://kapi.kakao.com/v2/user/shipping_address', {
      method: 'get',
      headers: {
        Authorization: `Bearer ${tokenWeb}`,
        'Content-type': 'application/x-www-form-urlencoded;charset=utf-8',
      },
    }).then(parseResponse);
  },
  serviceTerms(tokenWeb?: string) {
    return fetch('https://kapi.kakao.com/v2/user/service_terms', {
      method: 'get',
      headers: {
        Authorization: `Bearer ${tokenWeb}`,
        'Content-type': 'application/x-www-form-urlencoded;charset=utf-8',
      },
    }).then(parseResponse);
  },
  async getAccessToken() {
    throw new Error('Web does not support `getAccessToken`');
  },
  async loginWithKakaoAccount() {
    throw new Error('Web does not support `loginWithKakaoAccount`');
  },
  async loginWithNewScopes() {
    throw new Error('Web does not support `loginWithNewScopes`');
  },
};

export const login = WebKakaoLogins.login;
export const loginWithKakaoAccount = WebKakaoLogins.loginWithKakaoAccount;
export const loginWithNewScopes = WebKakaoLogins.loginWithNewScopes;
export const logout = WebKakaoLogins.logout;
export const unlink = WebKakaoLogins.unlink;
export const getProfile = WebKakaoLogins.getProfile;
export const getAccessToken = WebKakaoLogins.getAccessToken;
export const shippingAddresses = WebKakaoLogins.shippingAddresses;
export const serviceTerms = WebKakaoLogins.serviceTerms;

export * from './types';
