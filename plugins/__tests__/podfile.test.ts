import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {withIosKakaoLogin} from '../ios/withIosKakaoLogin';

describe('Kakao SDK version in the Podfile', () => {
  let iosPath: string;
  let podfilePath: string;

  const prebuild = async (overrideKakaoSDKVersion?: string) => {
    const config: any = withIosKakaoLogin({name: 'app', slug: 'app'}, {
      kakaoAppKey: 'key',
      overrideKakaoSDKVersion,
    } as any);

    await config.mods.ios.xcodeproj({
      ...config,
      modRequest: {
        platformProjectRoot: iosPath,
        nextMod: async (props: any) => props,
      },
      modResults: {},
    });
  };

  beforeEach(() => {
    iosPath = mkdtempSync(join(tmpdir(), 'kakao-login-'));
    podfilePath = join(iosPath, 'Podfile');
  });

  afterEach(() => {
    rmSync(iosPath, {recursive: true});
    jest.restoreAllMocks();
  });

  it('is written, and replaced by the next prebuild', async () => {
    writeFileSync(podfilePath, "target 'app' do\nend\n");

    await prebuild('2.22.6');
    await prebuild('2.22.7');

    expect(readFileSync(podfilePath, 'utf8')).toBe(
      'target \'app\' do\nend\n$KakaoSDKVersion="2.22.7"\n',
    );
  });

  it('is skipped in a Swift Package Manager project, which has no Podfile', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});

    await prebuild();
    expect(warn).not.toHaveBeenCalled();

    await prebuild('2.22.7');
    expect(warn).toHaveBeenCalledTimes(1);
    expect(existsSync(podfilePath)).toBe(false);
  });
});
