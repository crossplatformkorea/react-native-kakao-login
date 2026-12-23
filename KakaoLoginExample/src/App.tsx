import React from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Intro from './pages/Intro';

const App = () => (
  <SafeAreaProvider>
    <SafeAreaView>
      <Intro />
    </SafeAreaView>
  </SafeAreaProvider>
);

export default App;
