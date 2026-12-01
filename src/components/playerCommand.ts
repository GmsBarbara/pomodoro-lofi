/** Mensagem que o player embutido do YouTube entende (API do iframe). */
export function playerCommand(playing: boolean) {
  return { event: "command", func: playing ? "playVideo" : "pauseVideo", args: [] as unknown[] };
}
