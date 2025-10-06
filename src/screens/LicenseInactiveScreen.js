import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Image
} from 'react-native';
import { useDevice } from '../contexts/DeviceContext';

const screenDimensions = Dimensions.get('window');
const { width, height } = screenDimensions;

const LicenseInactiveScreen = () => {
  const { recheckDevice, deviceData } = useDevice();

  // Verificação automática a cada 10 segundos
  useEffect(() => {
    console.log('LicenseInactiveScreen - Iniciando verificação automática a cada 10 segundos');
    
    const interval = setInterval(() => {
      console.log('LicenseInactiveScreen - Verificando licença automaticamente...');
      recheckDevice();
    }, 10000); // 10 segundos

    // Limpar intervalo quando componente for desmontado
    return () => {
      console.log('LicenseInactiveScreen - Limpando intervalo de verificação');
      clearInterval(interval);
    };
  }, [recheckDevice]);

  const handleRetryPress = () => {
    console.log('LicenseInactiveScreen - Verificação manual solicitada');
    recheckDevice();
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Logo */}
        <Image 
          source={require('../../assets/vixplay2.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        
        {/* Ícone de aviso */}
        <View style={styles.warningIcon}>
          <Text style={styles.warningSymbol}>⚠</Text>
        </View>
        
        {/* Título */}
        <Text style={styles.title}>Dispositivo não licenciado</Text>
        
        {/* Mensagem */}
        <Text style={styles.message}>
          Acesse a plataforma e ative ou renove a licença
        </Text>
        
        {/* Botão para tentar novamente */}
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={handleRetryPress}
        >
          <Text style={styles.retryButtonText}>Verificar Novamente</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    alignItems: 'center',
    maxWidth: width * 0.8,
  },
  logo: {
    width: width > height ? 550 : 650,   // aumentei de 270/375 para 350/450
    height: width > height ? 350 : 450,  // mesma proporção, só valores maiores
    marginBottom: width > height ? 0 : 0, // mais espaço abaixo da logo
  },
  warningIcon: {
    width: width > height ? 80 : 100,
    height: width > height ? 80 : 100,
    borderRadius: (width > height ? 80 : 100) / 2,
    backgroundColor: '#ff6b35',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: width > height ? 20 : 30,
  },
  warningSymbol: {
    fontSize: width > height ? 40 : 50,
    color: '#fff',
    fontWeight: 'bold',
  },
  title: {
    fontSize: width > height ? 24 : 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: width > height ? 15 : 20,
  },
  message: {
    fontSize: width > height ? 16 : 18,
    color: '#ccc',
    textAlign: 'center',
    lineHeight: width > height ? 22 : 26,
    marginBottom: width > height ? 25 : 35,
  },
  retryButton: {
    backgroundColor: '#007bff',
    paddingHorizontal: width > height ? 25 : 30,
    paddingVertical: width > height ? 12 : 15,
    borderRadius: 8,
    marginTop: width > height ? 10 : 15,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: width > height ? 14 : 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default LicenseInactiveScreen;