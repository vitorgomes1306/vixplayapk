import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Alert,
  Image,
  ScrollView
} from 'react-native';
import { useDevice } from '../contexts/DeviceContext';

const screenDimensions = Dimensions.get('window');
const { width, height } = screenDimensions;

// Função para calcular tamanhos responsivos
const getResponsiveSize = () => {
  const isTablet = width > 768;
  const isLargeScreen = width > 1024;
  const isLandscape = width > height;
  
  return {
    logoSize: isLandscape ? (isLargeScreen ? 5500 : 650) : (isLargeScreen ? 300 : isTablet ? 550 : 680),
    titleSize: isLandscape ? (isLargeScreen ? 32 : 24) : (isLargeScreen ? 42 : isTablet ? 46 : 30),
    keyLabelSize: isLandscape ? (isLargeScreen ? 18 : 16) : (isLargeScreen ? 24 : isTablet ? 20 : 18),
    keyTextSize: isLandscape ? (isLargeScreen ? 36 : 28) : (isLargeScreen ? 50 : isTablet ? 74 : 38),
    containerPadding: isLandscape ? (isLargeScreen ? 30 : 20) : (isLargeScreen ? 60 : isTablet ? 50 : 40),
    contentWidth: isLandscape ? width * 0.85 : (isLargeScreen ? 700 : isTablet ? 600 : width * 0.95),
    spacing: isLandscape ? (isLargeScreen ? 20 : 15) : (isLargeScreen ? 40 : isTablet ? 35 : 25)
  };
};

const responsiveSize = getResponsiveSize();

const KeyDisplayScreen = () => {
  const { deviceKey, recheckDevice, isLoading } = useDevice();

  // Verificação automática a cada 10 segundos
  useEffect(() => {
    console.log('KeyDisplayScreen - Iniciando verificação automática a cada 10 segundos');
    
    const interval = setInterval(() => {
      console.log('KeyDisplayScreen - Verificando chave automaticamente...');
      recheckDevice();
    }, 10000); // 10 segundos

    // Cleanup do intervalo quando o componente for desmontado
    return () => {
      console.log('KeyDisplayScreen - Limpando intervalo de verificação');
      clearInterval(interval);
    };
  }, [recheckDevice]);

  const handleCopyKey = () => {
    // Em um app real, você usaria Clipboard.setString(deviceKey)
    Alert.alert(
      'Chave Copiada',
      `Chave ${deviceKey} foi copiada para a área de transferência.`,
      [{ text: 'OK' }]
    );
  };

  const handleRecheckDevice = async () => {
    Alert.alert(
      'Verificar Dispositivo',
      'Deseja verificar novamente se este dispositivo foi registrado?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Verificar', onPress: recheckDevice }
      ]
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.container}>
        <View style={styles.content}>
          {/* Logo */}
          <Image 
            source={require('../../assets/vixplay2.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          
          {/* Título */}
          <Text style={styles.title}>Dispositivo não encontrado</Text>
          
          {/* Chave do dispositivo */}
          <View style={styles.keyContainer}>
            <Text style={styles.keyLabel}>Utilize essa chave para cadastrar seu dispositivo</Text>
            <TouchableOpacity 
              style={styles.keyDisplay}
              onPress={handleCopyKey}
              activeOpacity={0.7}
            >
              <Text style={styles.keyText}>{deviceKey}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: '#000',
    minHeight: height,
  },
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: width > height ? 10 : 20,
  },
  content: {
    backgroundColor: '#000',
    borderRadius: 20,
    padding: responsiveSize.containerPadding,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    width: responsiveSize.contentWidth,
    maxWidth: responsiveSize.contentWidth,
  },
  logo: {
    width: responsiveSize.logoSize,
    height: responsiveSize.logoSize,
    marginBottom: responsiveSize.spacing,
  },
  title: {
    fontSize: responsiveSize.titleSize,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: responsiveSize.spacing / 2,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 22,
  },
  keyContainer: {
    width: '100%',
    marginBottom: responsiveSize.spacing * 1.5,
  },
  keyLabel: {
    fontSize: responsiveSize.keyLabelSize,
    color: '#ffffff',
    marginBottom: responsiveSize.spacing / 2,
    textAlign: 'center',
    fontWeight: '500',
  },
  keyDisplay: {
    backgroundColor: '#e3f2fd',
    borderRadius: 15,
    padding: width > height ? 15 : 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#2196f3',
    borderStyle: 'dashed',
    minHeight: width > height ? 60 : 80,
    justifyContent: 'center',
  },
  keyText: {
    fontSize: responsiveSize.keyTextSize,
    fontWeight: 'bold',
    color: '#1976d2',
    letterSpacing: width > height ? 2 : 4,
    textAlign: 'center',
    flexWrap: 'wrap',
  },
  copyHint: {
    fontSize: 12,
    color: '#1976d2',
    opacity: 0.7,
  },

  buttonContainer: {
    width: '100%',
    gap: 15,
  },
  copyButton: {
    backgroundColor: '#28a745',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: 'center',
    shadowColor: '#28a745',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },
  copyButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  recheckButton: {
    backgroundColor: '#007bff',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: 'center',
    shadowColor: '#007bff',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },
  recheckButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    backgroundColor: '#6c757d',
    shadowColor: '#6c757d',
  },
});

export default KeyDisplayScreen;