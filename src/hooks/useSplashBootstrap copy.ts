import {useEffect} from 'react';
import {initCertificatePinning} from '../security/certificatePinning';
import {SecureKeys, secureGet} from '../security/secureStorage';
import {getCurrentIdToken} from '../services/phoneAuth';
import {retryPendingProfileSync} from '../services/profileService';

export type SplashDestination = 'MainTabs' | 'Welcome';

/**
 * Runs start-up work (pinning init, session lookup) in parallel with the splash
 * animation and calls onReady once BOTH the minimum display time and the work are done.
 */
export const useSplashBootstrap = (
  minDurationMs: number,
  onReady: (destination: SplashDestination) => void,
): void => {
  useEffect(() => {
    let cancelled = false;
    const minimum = new Promise<void>(resolve => setTimeout(resolve, minDurationMs));
    const work = (async (): Promise<SplashDestination> => {
      await initCertificatePinning();
      const token = await secureGet(SecureKeys.accessToken);
      if (token) {
        // Best-effort, never blocks launch.
        retryPendingProfileSync(getCurrentIdToken).catch(() => undefined);
      }
      return token ? 'MainTabs' : 'Welcome';
    })().catch((): SplashDestination => 'Welcome');

    Promise.all([minimum, work]).then(([, destination]) => {
      if (!cancelled) {
        onReady(destination);
      }
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minDurationMs]);
};
