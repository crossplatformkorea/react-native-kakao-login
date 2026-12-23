import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import {
  login,
  getProfile as getKakaoProfile,
  logout,
  unlink,
} from '@react-native-seoul/kakao-login';
import ResultViewWeb from './ResultViewWeb';

const RestApiKey = 'aa0293e157b3b865a943deade9a3c1a8';
const redirectUrl = 'http://localhost:3000';
const kakaoUrl = `https://kauth.kakao.com/oauth/authorize?client_id=${RestApiKey}&redirect_uri=${redirectUrl}&response_type=code`;

function Login() {
  const [token, setToken] = useState<string>('');
  const [type, setType] = useState<'login' | 'profile' | 'logout' | 'unlink'>();
  const [state, setState] = useState<any>();
  const [error, setError] = useState('');

  /** Runs a call and shows why it failed. */
  const run = async (call: () => Promise<void>): Promise<void> => {
    setError('');

    try {
      await call();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const withToken = (call: () => Promise<void>): void => {
    if (!token) {
      setError('로그인을 먼저 진행해 주세요');
      return;
    }

    run(call);
  };

  const signOutWithKakao = () =>
    withToken(async () => {
      setState(await logout(token));
      setType('logout');
      setToken('');
    });

  const getProfile = () =>
    withToken(async () => {
      const data = await getKakaoProfile(token);
      setType('profile');
      setState(data.properties);
    });

  const unlinkKakao = () =>
    withToken(async () => {
      setState(await unlink(token));
      setType('unlink');
      setToken('');
    });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const codeWeb = params.get('code');

    // A code works once, so a reload must not send it again
    window.history.replaceState(null, '', window.location.pathname);

    if (!codeWeb) {
      setError(params.get('error_description') ?? params.get('error') ?? '');
      return;
    }

    run(async () => {
      const { access_token } = await login({
        restApiKeyWeb: RestApiKey,
        redirectUrlWeb: redirectUrl,
        codeWeb,
      });
      setType('login');
      setState(access_token);
      setToken(access_token);
    });
  }, []);

  return (
    <View
      style={{
        width: 786,
        height: '100vh',
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
      }}
    >
      <ResultViewWeb type={type} state={state} />
      {error ? (
        <p role="alert" style={{ color: '#C62828' }}>
          {error}
        </p>
      ) : null}
      <a
        href={kakaoUrl}
        style={{
          minWidth: 250,
          padding: '10px 0px',
          borderRadius: 5,
          backgroundColor: '#F1DC11',
          fontSize: 20,
          textDecoration: 'none',
          textAlign: 'center',
        }}
      >
        카카오 로그인
      </a>
      <button
        onClick={getProfile}
        style={{
          minWidth: 250,
          marginTop: 10,
          padding: '10px 20px',
          borderRadius: 5,
          backgroundColor: '#F1DC11',
          fontSize: 20,
          border: 'none',
          cursor: 'pointer',
        }}
      >
        프로필 조회
      </button>
      <button
        onClick={unlinkKakao}
        style={{
          minWidth: 250,
          marginTop: 10,
          padding: '10px 20px',
          borderRadius: 5,
          backgroundColor: '#F1DC11',
          fontSize: 20,
          border: 'none',
          cursor: 'pointer',
        }}
      >
        링크 해제
      </button>
      <button
        onClick={signOutWithKakao}
        style={{
          minWidth: 250,
          marginTop: 10,
          padding: '10px 20px',
          borderRadius: 5,
          backgroundColor: '#F1DC11',
          fontSize: 20,
          border: 'none',
          cursor: 'pointer',
        }}
      >
        로그아웃
      </button>
    </View>
  );
}

export default Login;
