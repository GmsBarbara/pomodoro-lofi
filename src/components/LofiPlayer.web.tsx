import { createElement, useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import { embedUrl, type YoutubeSource } from "../domain/timer";
import { playerCommand } from "./playerCommand";

type Props = { source: YoutubeSource; playing: boolean; width: number };

/** No navegador o iframe do YouTube entra direto; play e pause vão por mensagem. */
export function LofiPlayer({ source, playing, width }: Props) {
  const frame = useRef<HTMLIFrameElement | null>(null);
  const height = Math.round((width * 9) / 16);

  useEffect(() => {
    const send = () => frame.current?.contentWindow?.postMessage(JSON.stringify(playerCommand(playing)), "*");
    send();
    // O iframe pode ainda estar carregando; tenta de novo logo depois.
    const retry = setTimeout(send, 1200);
    return () => clearTimeout(retry);
  }, [playing, source.id]);

  return (
    <View style={[styles.frame, { width, height }]}>
      {createElement("iframe", {
        ref: frame,
        title: "Player de lofi",
        src: `${embedUrl(source)}&origin=${encodeURIComponent(window.location.origin)}`,
        width,
        height,
        allow: "autoplay; encrypted-media; picture-in-picture",
        style: { border: 0, display: "block" },
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { borderRadius: 16, overflow: "hidden", backgroundColor: "#000" },
});
