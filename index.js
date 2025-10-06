import { registerRootComponent } from 'expo';
import { Platform, NativeModules } from 'react-native';

import App from './App';

// Fix for "Unsupported top level event type 'topFocus' dispatched" error on Android
if (Platform.OS === 'android') {
  const { UIManager } = NativeModules;
  if (UIManager && UIManager.genericDirectEventTypes) {
    // Register focus events to prevent crashes on Android devices
    const focusEvents = {
      topFocus: { registrationName: 'onFocus' },
      topBlur: { registrationName: 'onBlur' },
      topFocusIn: { registrationName: 'onFocusIn' },
      topFocusOut: { registrationName: 'onFocusOut' },
      topFocusChange: { registrationName: 'onFocusChange' },
      topSelect: { registrationName: 'onSelect' },
      topSelectionChange: { registrationName: 'onSelectionChange' },
    };
    
    // Only add events that don't already exist
    Object.keys(focusEvents).forEach(eventName => {
      if (!UIManager.genericDirectEventTypes[eventName]) {
        UIManager.genericDirectEventTypes[eventName] = focusEvents[eventName];
      }
    });
  }
}

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
