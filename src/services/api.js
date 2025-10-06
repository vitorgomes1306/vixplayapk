import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configuração base da API
// Para desenvolvimento local
const DEV_BASE_URL = 'https://vixplay.altersoft.dev.br';
// Para produção
const PROD_BASE_URL = 'http://45.172.160.50:4000';

// Detecta se está em desenvolvimento ou produção
const __DEV__ = typeof __DEV__ !== 'undefined' ? __DEV__ : process.env.NODE_ENV === 'development';

// Seleciona a URL baseada no ambiente
const BASE_URL = __DEV__ ? DEV_BASE_URL : PROD_BASE_URL;

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Interceptor para tratar respostas e erros
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Silenciar logs de erro da API para evitar alertas na tela
    // console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Function to generate unique 6-character device key using hexadecimal (A-F, 0-9)
export const generateDeviceKey = () => {
  const characters = '0123456789ABCDEF';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
};

// Função para salvar/recuperar chave do dispositivo
export const deviceKeyService = {
  getStoredKey: async () => {
    try {
      return await AsyncStorage.getItem('deviceKey');
    } catch (error) {
      console.error('Erro ao recuperar chave:', error);
      return null;
    }
  },

  storeKey: async (key) => {
    try {
      await AsyncStorage.setItem('deviceKey', key);
      return true;
    } catch (error) {
      console.error('Erro ao salvar chave:', error);
      return false;
    }
  },

  generateAndStoreKey: async () => {
    try {
      const existingKey = await AsyncStorage.getItem('deviceKey');
      if (existingKey) {
        return existingKey;
      }
      
      const newKey = generateDeviceKey();
      await AsyncStorage.setItem('deviceKey', newKey);
      return newKey;
    } catch (error) {
      console.error('Erro ao gerar/salvar chave:', error);
      return null;
    }
  }
};

// Serviço para verificar chave na API
export const deviceService = {
  verifyDeviceKey: async (deviceKey) => {
    try {
      const response = await api.get(`/public/device/${deviceKey}`);
      return { 
        success: true, 
        found: true, 
        data: response.data 
      };
    } catch (error) {
      // Silenciar logs de erro para evitar alertas na tela
      // console.error('DeviceService - verifyDeviceKey Error:', {
      //   deviceKey,
      //   error: error.message,
      //   response: error.response?.data,
      //   status: error.response?.status,
      //   code: error.code,
      //   timestamp: new Date().toISOString()
      // });
      
      // Dispositivo não encontrado (404)
      if (error.response?.status === 404 || error.response?.data?.error === 'Dispositivo não encontrado.') {
        return { 
          success: true, 
          found: false, 
          message: 'Dispositivo não encontrado' 
        };
      }
      
      // Tratamento específico para diferentes tipos de erro
       let errorMessage = 'Erro ao buscar o dispositivo.';
       
       if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
         errorMessage = 'Erro de rede: Não foi possível conectar ao servidor. Verifique sua conexão de internet e se o servidor está acessível.';
       } else if (error.code === 'ECONNREFUSED' || error.message.includes('connect ECONNREFUSED')) {
         errorMessage = 'Servidor indisponível. Verifique se o servidor está rodando.';
       } else if (error.code === 'ENOTFOUND' || error.message.includes('getaddrinfo ENOTFOUND')) {
         errorMessage = 'Servidor não encontrado. Verifique o endereço da API.';
       } else if (error.code === 'ETIMEDOUT' || error.message.includes('timeout')) {
         errorMessage = 'Timeout na conexão. Servidor demorou para responder.';
       } else if (error.code === 'ECONNABORTED') {
         errorMessage = 'Conexão abortada. Timeout na requisição.';
       } else if (error.response?.status === 500) {
         errorMessage = 'Erro interno do servidor.';
       } else if (error.response?.status === 401) {
         errorMessage = 'Não autorizado. Verifique as credenciais.';
       } else if (error.response?.data?.error) {
         errorMessage = error.response.data.error;
       }
      
      return { 
        success: false, 
        error: errorMessage
      };
    }
  }
};

export default api;