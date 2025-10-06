import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Platform } from 'react-native';
import { DeviceProvider } from './src/contexts/DeviceContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  useEffect(() => {
    // Suppress unsupported event type errors on Android
    if (Platform.OS === 'android') {
      const originalConsoleError = console.error;
      console.error = (...args) => {
        const message = args[0];
        if (typeof message === 'string' && 
            (message.includes('Unsupported top level event type') ||
             message.includes('topFocus') ||
             message.includes('topBlur') ||
             message.includes('topSelect'))) {
          // Suppress these specific errors
          return;
        }
        originalConsoleError.apply(console, args);
      };
    }
    
    // Global error handler to prevent media errors from crashing the app
    const originalErrorHandler = global.ErrorUtils?.getGlobalHandler();
    
    global.ErrorUtils?.setGlobalHandler((error, isFatal) => {
      const errorMessage = error?.message || error?.toString() || '';
      
      // Suppress media-related errors that should not crash the app
      if (errorMessage.includes('Decoder init failed') ||
          errorMessage.includes('MediaPlayer') ||
          errorMessage.includes('VideoPlayer') ||
          errorMessage.includes('OMX.') ||
          errorMessage.includes('Format(') ||
          errorMessage.includes('video/avc') ||
          errorMessage.includes('ExoPlayer')) {
        console.log('App - Suppressed media error:', errorMessage);
        return; // Don't crash the app for media errors
      }
      
      // For other errors, use the original handler
      if (originalErrorHandler) {
        originalErrorHandler(error, isFatal);
      }
    });
    
    // Handle unhandled promise rejections
    const handleUnhandledRejection = (event) => {
      const error = event.reason || event;
      const errorMessage = error?.message || error?.toString() || '';
      
      // Suppress media-related promise rejections
      if (errorMessage.includes('Decoder init failed') ||
          errorMessage.includes('MediaPlayer') ||
          errorMessage.includes('VideoPlayer') ||
          errorMessage.includes('OMX.') ||
          errorMessage.includes('Format(') ||
          errorMessage.includes('video/avc') ||
          errorMessage.includes('ExoPlayer')) {
        console.log('App - Suppressed media promise rejection:', errorMessage);
        event.preventDefault?.();
        return;
      }
    };
    
    // Add unhandled rejection listener
    if (typeof window !== 'undefined' && window.addEventListener) {
      window.addEventListener('unhandledrejection', handleUnhandledRejection);
    }
    
    // Cleanup
    return () => {
      if (typeof window !== 'undefined' && window.removeEventListener) {
        window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      }
    };
  }, []);

  return (
    <DeviceProvider>
      <AppNavigator />
      <StatusBar hidden={true} />
    </DeviceProvider>
  );
}
