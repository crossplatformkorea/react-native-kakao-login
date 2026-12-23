/** Compiled, not run, by types.test.ts. */
import {
  getProfile,
  type KakaoProfile,
  type KakaoShippingAddresses,
  type KakaoShippingAddressWebType,
  type KakaoUserServiceTerms,
  type KakaoUserServiceTermsWebType,
  logout,
  serviceTerms,
  shippingAddresses,
} from '../index';

export const web = async () => {
  const address: KakaoShippingAddressWebType = await shippingAddresses('token');
  const terms: KakaoUserServiceTermsWebType = await serviceTerms('token');

  return [address.shipping_address?.base_address, terms.service_terms?.length];
};

// What compiled against 7.0.0 has to go on compiling.
export const since700 = async () => {
  const addresses: KakaoShippingAddresses = await shippingAddresses();
  const terms: KakaoUserServiceTerms = await serviceTerms();
  const profile: KakaoProfile = await getProfile();
  const isEmailValid: boolean = profile.isEmailValid;
  const message: string = await logout();

  // `ReturnType` takes the last overload.
  const first: Awaited<ReturnType<typeof shippingAddresses>> = addresses;
  const second: Awaited<ReturnType<typeof serviceTerms>> = terms;

  return [
    first.shippingAddresses.map(({id}) => id),
    second.serviceTerms,
    isEmailValid,
    message,
  ];
};
