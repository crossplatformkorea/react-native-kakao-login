export interface KakaoLoginModuleInterface {
  login(): Promise<KakaoOAuthToken>;
  login(props: KakaoLoginOptions): Promise<KakaoOAuthToken>;
  login(props: KaKaoLoginWebType): Promise<KakaoOAuthWebToken>;

  logout(): Promise<string>;
  logout(tokenWeb: string): Promise<string>;

  unlink(): Promise<string>;
  unlink(tokenWeb: string): Promise<string>;

  getProfile(): Promise<KakaoProfile>;
  getProfile(tokenWeb: string): Promise<KakaoProfileWebType>;

  getAccessToken(): Promise<KakaoAccessTokenInfo>;

  loginWithKakaoAccount(): Promise<KakaoOAuthToken>;
  loginWithKakaoAccount(props: KakaoLoginOptions): Promise<KakaoOAuthToken>;

  /**
   * Asks the signed-in user to agree to scopes they have not agreed to yet, and
   * resolves with a new token. See the `*NeedsAgreement` fields of `KakaoProfile`.
   */
  loginWithNewScopes(
    scopes: string[],
    props?: KakaoLoginOptions,
  ): Promise<KakaoOAuthToken>;

  shippingAddresses(): Promise<KakaoShippingAddresses>;

  serviceTerms(): Promise<KakaoUserServiceTerms>;
}

export type KakaoLoginOptions = {
  nonce?: string;
};

export type KakaoOAuthToken = {
  accessToken: string;
  refreshToken: string;
  idToken: string;
  /** `yyyy-MM-dd HH:mm:ss` in the device's time zone. */
  accessTokenExpiresAt: string;
  /** `yyyy-MM-dd HH:mm:ss` in the device's time zone. */
  refreshTokenExpiresAt: string;
  scopes: string[];
};

export type KakaoAccessTokenInfo = {
  accessToken: string;
  expiresIn: string;
};

/** Values the user did not agree to share are `null`. */
export type KakaoProfile = {
  id: number;
  email: string | null;
  name: string | null;
  nickname: string | null;
  profileImageUrl: string | null;
  thumbnailImageUrl: string | null;
  phoneNumber: string | null;
  ageRange: string | null;
  birthday: string | null;
  birthdayType: string | null;
  birthyear: string | null;
  gender: string | null;
  isEmailValid: boolean;
  isEmailVerified: boolean;
  isKorean: boolean;
  ageRangeNeedsAgreement?: boolean;
  birthdayNeedsAgreement?: boolean;
  birthyearNeedsAgreement?: boolean;
  emailNeedsAgreement?: boolean;
  genderNeedsAgreement?: boolean;
  isKoreanNeedsAgreement?: boolean;
  phoneNumberNeedsAgreement?: boolean;
  profileNeedsAgreement?: boolean;
};

export type KakaoProfileNoneAgreement = {
  id: string;
};
export type KakaoOAuthWebToken = {
  access_token: string;
  expires_in: number;
  refresh_token: string;
  refresh_token_expires_in: number;
  scope: string;
  token_type: string;
};

export type KaKaoLoginWebType = {
  restApiKeyWeb?: string;
  redirectUrlWeb?: string;
  codeWeb?: string;
};

export type KakaoProfileWebType = {
  properties: {
    nickname: string;
    profile_image: string;
    thumbnail_image: string;
  };
};

export type KakaoShippingAddresses = {
  userId: string | null;
  needsAgreement: boolean;
  shippingAddresses: KakaoShippingAddress[];
};

/** Values Kakao does not have are `null`. */
export type KakaoShippingAddress = {
  id: string;
  name: string | null;
  isDefault: boolean;
  updatedAt: string | null;
  type: string | null;
  baseAddress: string | null;
  detailAddress: string | null;
  receiverName: string | null;
  receiverPhoneNumber1: string | null;
  receiverPhoneNumber2: string | null;
  zoneNumber: string | null;
  zipCode: string | null;
};

export declare type KakaoAllowedServiceTerms = {
  tag: string;
  agreedAt: string;
};

export declare type KakaoAppServiceTerms = {
  tag: string;
  createdAt: string;
  updatedAt: string;
};

export declare type KakaoServiceTerms = {
  agreed: boolean;
  agreedAt?: string;
  required: boolean;
  revocable: boolean;
  tag: string;
};

export declare type KakaoUserServiceTerms = {
  userId?: number;
  serviceTerms?: KakaoServiceTerms[];
};
