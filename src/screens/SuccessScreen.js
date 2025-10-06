import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions
} from 'react-native';
import { useDevice } from '../contexts/DeviceContext';

const screenDimensions = Dimensions.get('window');
const { width, height } = screenDimensions;

const SuccessScreen = ({ navigation }) => {
  const { deviceKey, deviceData, recheckDevice } = useDevice();

  // Navegação automática se há vídeos disponíveis E licença ativa
  useEffect(() => {
    console.log('SuccessScreen - deviceData:', deviceData);
    console.log('SuccessScreen - deviceData?.panel?.medias:', deviceData?.panel?.medias);
    console.log('SuccessScreen - medias length:', deviceData?.panel?.medias?.length);
    console.log('SuccessScreen - licenceActive:', deviceData?.device?.licenceActive);
    
    // Verificar se há vídeos na estrutura correta: deviceData.panel.medias
    const medias = deviceData?.panel?.medias;
    const licenceActive = deviceData?.device?.licenceActive;
    
    // Só navegar se há vídeos E a licença está ativa
    if (medias && medias.length > 0 && licenceActive === true) {
      console.log('SuccessScreen - Navegando para Playlist automaticamente');
      // Navegação automática reativada com correções no PlaylistScreen
      setTimeout(() => {
        navigation.replace('Playlist');
      }, 500);
    } else {
      if (licenceActive === false) {
        console.log('SuccessScreen - Licença inativa, não navegando para Playlist');
      } else {
        console.log('SuccessScreen - Não há vídeos disponíveis, permanecendo na tela');
      }
    }
  }, [deviceData, navigation]);

  const handlePlaylistPress = () => {
    // Verificar se a licença está ativa antes de navegar
    if (deviceData?.device?.licenceActive === true) {
      navigation.navigate('Playlist');
    } else {
      console.log('SuccessScreen - Tentativa de navegar para Playlist com licença inativa');
      // Poderia mostrar um alerta aqui se necessário
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Ícone de sucesso */}
        <View style={styles.successIcon}>
          <Text style={styles.checkmark}>✓</Text>
        </View>
        
        {/* Título */}
        <Text style={styles.title}>Dispositivo Encontrado!</Text>
        
        {/* Subtítulo */}
        <Text style={styles.subtitle}>
          Seu dispositivo foi encontrado com sucesso na base de dados.
        </Text>
        
        {/* Informações do dispositivo */}
        <View style={styles.deviceInfo}>
          <Text style={styles.deviceLabel}>Chave do Dispositivo:</Text>
          <Text style={styles.deviceKey}>{deviceKey}</Text>
          
          {deviceData?.panel?.medias && deviceData.panel.medias.length > 0 && (
            <View style={styles.additionalInfo}>
              <Text style={styles.infoLabel}>Conteúdo Disponível:</Text>
              <Text style={styles.infoText}>
                {deviceData.panel.medias.length} vídeo(s) encontrado(s)
              </Text>
            </View>
          )}
        </View>
        
        {/* Botões de ação */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={styles.recheckButton}
            onPress={recheckDevice}
          >
            <Text style={styles.recheckButtonText}>Verificar Novamente</Text>
          </TouchableOpacity>
          
          {deviceData?.panel?.medias && deviceData.panel.medias.length > 0 && deviceData?.device?.licenceActive === true && (
            <TouchableOpacity 
              style={styles.playlistButton}
              onPress={handlePlaylistPress}
            >
              <Text style={styles.playlistButtonText}>Ver Playlist</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    width: width * 0.9,
    maxWidth: 400,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#28a745',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  checkmark: {
    fontSize: 40,
    color: '#ffffff',
    fontWeight: 'bold',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 22,
  },
  deviceInfo: {
    width: '100%',
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    padding: 20,
    marginBottom: 30,
  },
  deviceLabel: {
    fontSize: 14,
    color: '#6c757d',
    marginBottom: 5,
    fontWeight: '500',
  },
  deviceKey: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007bff',
    textAlign: 'center',
    letterSpacing: 2,
    marginBottom: 15,
  },
  additionalInfo: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#dee2e6',
  },
  infoLabel: {
    fontSize: 14,
    color: '#6c757d',
    marginBottom: 8,
    fontWeight: '500',
  },
  infoText: {
    fontSize: 12,
    color: '#495057',
    backgroundColor: '#ffffff',
    padding: 10,
    borderRadius: 5,
    fontFamily: 'monospace',
  },
  buttonContainer: {
    width: '100%',
    gap: 15,
  },
  recheckButton: {
    backgroundColor: '#007bff',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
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
    textAlign: 'center',
  },
  playlistButton: {
    backgroundColor: '#28a745',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
    shadowColor: '#28a745',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },
  playlistButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default SuccessScreen;