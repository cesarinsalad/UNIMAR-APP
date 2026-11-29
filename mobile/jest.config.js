/** Configuración de Jest para el proyecto mobile (preset jest-expo). */
module.exports = {
  preset: 'jest-expo',
  // El orden importa: '@/(.*)$' capturaría también '@/assets/*' si fuera primero.
  moduleNameMapper: {
    '^@/assets/(.*)$': '<rootDir>/assets/$1',
    // Reanimated 4 exige el runtime nativo de Worklets. Jest usa el mock
    // oficial (hooks síncronos, presets y Easing reales) salvo que un test
    // declare uno local más pequeño.
    '^react-native-reanimated$': '<rootDir>/__mocks__/react-native-reanimated.ts',
    // Sheets (true-sheet) al mock oficial: el módulo nativo no existe en el
    // runtime de test — wirse por API declarativa (present/dismiss noops).
    '^@lodev09/react-native-true-sheet$': '@lodev09/react-native-true-sheet/mock',
    // La capa de teclado es nativa; Jest usa su mock oficial.
    '^react-native-keyboard-controller$':
      '<rootDir>/node_modules/react-native-keyboard-controller/jest',
    // MapLibre es nativo; Jest usa mock ligero para pruebas unitarias/UI.
    '^@maplibre/maplibre-react-native$': '<rootDir>/__mocks__/maplibre.ts',
    // WebView es nativo; Jest usa mock ligero para pruebas unitarias/UI.
    '^react-native-webview$': '<rootDir>/__mocks__/react-native-webview.ts',
    // AsyncStorage es nativo; Jest usa su mock oficial en memoria.
    '^@react-native-async-storage/async-storage$':
      '@react-native-async-storage/async-storage/jest/async-storage-mock',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
};
