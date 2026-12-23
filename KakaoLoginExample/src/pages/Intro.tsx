import { Pressable, StyleSheet, Text, View } from 'react-native';
import React, { useState } from 'react';
import {
  login,
  logout,
  getProfile,
  shippingAddresses,
  serviceTerms,
  unlink,
} from '@react-native-seoul/kakao-login';
import ResultView from './IntroView';

const Intro = () => {
  const [result, setResult] = useState<string>('');

  /** Shows what the call resolves with, or the error it rejects with. */
  const show = async (call: () => Promise<unknown>): Promise<void> => {
    try {
      const value = await call();

      setResult(typeof value === 'string' ? value : JSON.stringify(value));
    } catch (err) {
      setResult(String(err));
    }
  };

  return (
    <View style={styles.container}>
      <ResultView result={result} />
      <Pressable style={styles.button} onPress={() => show(() => login())}>
        <Text style={styles.text}>카카오 로그인</Text>
      </Pressable>
      <Pressable style={styles.button} onPress={() => show(() => getProfile())}>
        <Text style={styles.text}>프로필 조회</Text>
      </Pressable>
      <Pressable
        style={styles.button}
        onPress={() => show(() => shippingAddresses())}
      >
        <Text style={styles.text}>배송주소록 조회</Text>
      </Pressable>
      <Pressable
        style={styles.button}
        onPress={() => show(() => serviceTerms())}
      >
        <Text style={styles.text}>서비스 약관 동의 내역 확인</Text>
      </Pressable>
      <Pressable style={styles.button} onPress={() => show(() => unlink())}>
        <Text style={styles.text}>링크 해제</Text>
      </Pressable>
      <Pressable style={styles.button} onPress={() => show(() => logout())}>
        <Text style={styles.text}>카카오 로그아웃</Text>
      </Pressable>
    </View>
  );
};

export default Intro;

const styles = StyleSheet.create({
  container: {
    height: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 100,
  },
  button: {
    backgroundColor: '#FEE500',
    borderRadius: 40,
    borderWidth: 1,
    width: 250,
    height: 40,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginTop: 10,
  },
  text: {
    textAlign: 'center',
  },
});
