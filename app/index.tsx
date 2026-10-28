import { useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { VideoView, useVideoPlayer } from 'expo-video';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { resolveRoute } from '@/utils/routing';

/** The 5-second brand video lives at assets/splash.mp4 (replace the file, keep the name, to change it). */
const SPLASH_VIDEO = require('../assets/splash.mp4');
const MUTED = true; //            set to false if your splash video has sound you want to play
const MAX_WAIT_MS = 15000; //     never keep people on the splash longer than this, even if the video stalls

export default function SplashRoute() {
  const router = useRouter();
  const auth = useAuth();
  const { status } = auth;
  const [videoDone, setVideoDone] = useState(false);
  const hidden = useRef(false);

  const hideNative = () => {
    if (hidden.current) return;
    hidden.current = true;
    SplashScreen.hideAsync().catch(() => undefined);
  };

  const player = useVideoPlayer(SPLASH_VIDEO, (p) => {
    p.loop = false;
    p.muted = MUTED;
    p.play();
  });

  useEffect(() => {
    const done = () => setVideoDone(true);
    const end = player.addListener('playToEnd', done);
    const st = player.addListener('statusChange', ({ status: s }) => {
      if (s === 'error') {
        hideNative();
        done(); // a broken/missing video must never block the app
      }
    });
    const safety = setTimeout(done, MAX_WAIT_MS);
    const fallbackHide = setTimeout(hideNative, 2000);
    return () => {
      end.remove();
      st.remove();
      clearTimeout(safety);
      clearTimeout(fallbackHide);
    };
  }, [player]);

  useEffect(() => {
    if (status === 'ready' && videoDone) router.replace(resolveRoute(auth));
  }, [status, videoDone, auth, router]);

  return (
    <View style={styles.root}>
      <StatusBar style="light" hidden />
      <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} allowsPictureInPicture={false} onFirstFrameRender={hideNative} />
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: '#260000' } });
