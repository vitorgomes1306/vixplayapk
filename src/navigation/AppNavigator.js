import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useDevice } from '../contexts/DeviceContext';

// Importar telas
import LoadingScreen from '../screens/LoadingScreen';
import SuccessScreen from '../screens/SuccessScreen';
import KeyDisplayScreen from '../screens/KeyDisplayScreen';
import ErrorScreen from '../screens/ErrorScreen';
import PlaylistScreen from '../screens/PlaylistScreen';
import LicenseInactiveScreen from '../screens/LicenseInactiveScreen';
import NoInternetScreen from '../screens/NoInternetScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
  const { status, isLoading, DEVICE_STATES } = useDevice();

  if (isLoading) {
    return <LoadingScreen />;
  }

  const getScreenComponent = () => {
    switch (status) {
      case DEVICE_STATES.DEVICE_FOUND:
        return SuccessScreen;
      case DEVICE_STATES.KEY_GENERATED:
        return KeyDisplayScreen;
      case DEVICE_STATES.LICENSE_INACTIVE:
        return LicenseInactiveScreen;
      case DEVICE_STATES.NO_INTERNET:
        return NoInternetScreen;
      case DEVICE_STATES.ERROR:
        return ErrorScreen;
      default:
        return LoadingScreen;
    }
  };

  const getScreenName = () => {
    switch (status) {
      case DEVICE_STATES.DEVICE_FOUND:
        return 'Success';
      case DEVICE_STATES.KEY_GENERATED:
        return 'KeyDisplay';
      case DEVICE_STATES.LICENSE_INACTIVE:
        return 'LicenseInactive';
      case DEVICE_STATES.NO_INTERNET:
        return 'NoInternet';
      case DEVICE_STATES.ERROR:
        return 'Error';
      default:
        return 'Loading';
    }
  };

  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName={getScreenName()}
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: '#f8f9fa' }
        }}
      >
        <Stack.Screen 
          name="Loading"
          component={LoadingScreen}
        />
        <Stack.Screen 
          name="Success"
          component={SuccessScreen}
        />
        <Stack.Screen 
          name="KeyDisplay"
          component={KeyDisplayScreen}
        />
        <Stack.Screen 
          name="LicenseInactive"
          component={LicenseInactiveScreen}
        />
        <Stack.Screen 
          name="NoInternet"
          component={NoInternetScreen}
        />
        <Stack.Screen 
          name="Error"
          component={ErrorScreen}
        />
        <Stack.Screen 
          name="Playlist"
          component={PlaylistScreen}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;