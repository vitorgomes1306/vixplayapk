import React from 'react';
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

const ErrorScreen = () => {
  const { error, initializeDevice, isLoading } = useDevice();

  const handleRetry = () => {
    initializeDevice();
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Ícone de erro */}
        <View style={styles.errorIcon}>
          <Text style={styles.errorSymbol}>!</Text>
        </View>
        
        {/* Título */}
        <Text style={styles.title}>Ops! Algo deu errado</Text>
        
        {/* Mensagem de erro */}
        <Text style={styles.subtitle}>
          Ocorreu um erro ao processar sua solicitação.
        </Text>
        
        {/* Detalhes do erro */}
        {error && (
          <View style={styles.errorDetails}>
            <Text style={styles.errorLabel}>Detalhes do erro:</Text>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}
        
        {/* Sugestões */}
        <View style={styles.suggestions}>
          <Text style={styles.suggestionsTitle}>Possíveis soluções:</Text>
          <Text style={styles.suggestionItem}>• Verifique sua conexão com a internet</Text>
          <Text style={styles.suggestionItem}>• Tente novamente em alguns instantes</Text>
          <Text style={styles.suggestionItem}>• Reinicie o aplicativo se o problema persistir</Text>
        </View>
        
        {/* Botão de tentar novamente */}
        <TouchableOpacity 
          style={[styles.retryButton, isLoading && styles.disabledButton]}
          onPress={handleRetry}
          disabled={isLoading}
        >
          <Text style={styles.retryButtonText}>
            {isLoading ? 'Tentando...' : 'Tentar Novamente'}
          </Text>
        </TouchableOpacity>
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
  errorIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#dc3545',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  errorSymbol: {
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
    marginBottom: 20,
    lineHeight: 22,
  },
  errorDetails: {
    width: '100%',
    backgroundColor: '#f8d7da',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#dc3545',
  },
  errorLabel: {
    fontSize: 14,
    color: '#721c24',
    marginBottom: 8,
    fontWeight: '600',
  },
  errorText: {
    fontSize: 14,
    color: '#721c24',
    lineHeight: 20,
  },
  suggestions: {
    width: '100%',
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    padding: 20,
    marginBottom: 30,
  },
  suggestionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 15,
  },
  suggestionItem: {
    fontSize: 14,
    color: '#495057',
    marginBottom: 8,
    lineHeight: 20,
  },
  retryButton: {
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
  retryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    backgroundColor: '#6c757d',
    shadowColor: '#6c757d',
  },
});

export default ErrorScreen;