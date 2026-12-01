import { type ComponentType, type Ref, useEffect, useRef } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { WebView } from "react-native-webview";
import { embedUrl, type YoutubeSource } from "../domain/timer";
import { playerCommand } from "./playerCommand";

type Props = { source: YoutubeSource; playing: boolean; width: number };

/** Só o que este player usa da WebView (os tipos do pacote não batem com o React 19). */
type WebHandle = { injectJavaScript: (script: string) => void };
type WebProps = {
  ref?: Ref<WebHandle>;
  source: { html: string; baseUrl: string };
  allowsInlineMediaPlayback?: boolean;
  mediaPlaybackRequiresUserAction?: boolean;
  scrollEnabled?: boolean;
  style?: ViewStyle;
};
const Web = WebView as unknown as ComponentType<WebProps>;

/** O YouTube exige uma página de origem; por isso o iframe vai dentro de um HTML com baseUrl. */
const ORIGIN = "https://gmsbarbara.github.io";

/** Player do YouTube no celular: WebView com o iframe oficial dentro. */
export function LofiPlayer({ source, playing, width }: Props) {
  const view = useRef<WebHandle | null>(null);
  const height = Math.round((width * 9) / 16);
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;background:#000;height:100%}iframe{border:0;width:100%;height:100%}</style></head>
<body><iframe id="player" src="${embedUrl(source)}&origin=${ORIGIN}" allow="autoplay; encrypted-media"></iframe></body></html>`;

  useEffect(() => {
    const message = JSON.stringify(playerCommand(playing));
    const send = `document.getElementById('player').contentWindow.postMessage(${JSON.stringify(message)}, '*'); true;`;
    view.current?.injectJavaScript(send);
    const retry = setTimeout(() => view.current?.injectJavaScript(send), 1200);
    return () => clearTimeout(retry);
  }, [playing, source.id]);

  return (
    <View style={[styles.frame, { width, height }]}>
      <Web
        ref={view}
        source={{ html, baseUrl: ORIGIN }}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        scrollEnabled={false}
        style={styles.web}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { borderRadius: 16, overflow: "hidden", backgroundColor: "#000" },
  web: { backgroundColor: "#000" },
});
