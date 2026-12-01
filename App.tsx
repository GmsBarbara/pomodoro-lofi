import { BodoniModa_500Medium, BodoniModa_500Medium_Italic } from "@expo-google-fonts/bodoni-moda";
import { Manrope_400Regular, Manrope_600SemiBold, Manrope_700Bold, useFonts } from "@expo-google-fonts/manrope";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { PomodoroScreen } from "./src/screens/PomodoroScreen";
import { View } from "react-native";
import { colors } from "./src/theme";

export default function App() {
  const [loaded] = useFonts({
    BodoniModa_500Medium,
    BodoniModa_500Medium_Italic,
    Manrope_400Regular,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {loaded ? <PomodoroScreen /> : <View style={{ flex: 1, backgroundColor: colors.bg }} />}
    </SafeAreaProvider>
  );
}
