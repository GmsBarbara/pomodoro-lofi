import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { SessionTrack } from "../src/components/SessionTrack";
import { PomodoroScreen } from "../src/screens/PomodoroScreen";

jest.mock("../src/lib/alerts", () => ({
  scheduleEndAlert: jest.fn(() => Promise.resolve()),
  cancelEndAlert: jest.fn(() => Promise.resolve()),
  celebrate: jest.fn(),
  keepScreenOn: jest.fn(),
}));

jest.mock("../src/components/LofiPlayer", () => ({
  LofiPlayer: ({ playing }: { playing: boolean }) => {
    const { Text } = jest.requireActual("react-native");
    return <Text>{playing ? "lofi tocando" : "lofi parado"}</Text>;
  },
}));

async function renderScreen() {
  await render(
    <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
      <PomodoroScreen />
    </SafeAreaProvider>,
  );
  // Espera os ajustes salvos carregarem.
  await act(async () => {});
}

describe("tela do pomodoro", () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date(2026, 11, 1, 10) });
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it("mostra o foco de 25 minutos ao abrir", async () => {
    await renderScreen();
    expect(screen.getByText("25:00")).toBeOnTheScreen();
    expect(screen.getByText("Pomodoro 1 de 4")).toBeOnTheScreen();
  });

  it("inicia, conta o tempo e toca o lofi no foco", async () => {
    await renderScreen();
    await fireEvent.press(screen.getByRole("button", { name: /Iniciar/ }));
    await act(async () => {
      jest.advanceTimersByTime(61_000);
    });
    expect(screen.getByText("23:59")).toBeOnTheScreen();
    expect(screen.getByText("lofi tocando")).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: /Pausar$/ }));
    expect(screen.getByText("lofi parado")).toBeOnTheScreen();
  });

  it("troca de modo pelas abas", async () => {
    await renderScreen();
    await fireEvent.press(screen.getByRole("tab", { name: "Pausa curta" }));
    expect(screen.getByText("05:00")).toBeOnTheScreen();
    expect(screen.getByRole("tab", { name: "Pausa curta" })).toBeSelected();
  });

  it("guarda o foco concluído no resumo do dia", async () => {
    await renderScreen();
    await fireEvent.press(screen.getByRole("button", { name: /Iniciar/ }));
    await act(async () => {
      jest.advanceTimersByTime(25 * 60_000 + 500);
    });
    expect(screen.getByText("05:00")).toBeOnTheScreen();
    expect(screen.getByLabelText("1 flores colhidas hoje")).toBeOnTheScreen();
  });
});

describe("trilha do ciclo", () => {
  it("descreve o progresso para leitores de tela", async () => {
    await render(<SessionTrack rounds={4} completed={2} mode="pausaCurta" />);
    expect(screen.getByLabelText("2 de 4 pomodoros concluídos no ciclo")).toBeOnTheScreen();
  });
});
