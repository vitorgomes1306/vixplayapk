import React, { createContext, useContext, useReducer, useEffect, useRef } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { deviceKeyService, deviceService } from '../services/api';

// Estados possíveis
const DEVICE_STATES = {
  LOADING: 'loading',
  KEY_GENERATED: 'key_generated',
  DEVICE_FOUND: 'device_found',
  LICENSE_INACTIVE: 'license_inactive',
  NO_INTERNET: 'no_internet',
  ERROR: 'error'
};

// Actions
const DEVICE_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_KEY_GENERATED: 'SET_KEY_GENERATED',
  SET_DEVICE_FOUND: 'SET_DEVICE_FOUND',
  SET_LICENSE_INACTIVE: 'SET_LICENSE_INACTIVE',
  SET_NO_INTERNET: 'SET_NO_INTERNET',
  SET_ERROR: 'SET_ERROR'
};

// Estado inicial
const initialState = {
  status: DEVICE_STATES.LOADING,
  deviceKey: null,
  deviceData: null,
  error: null,
  isLoading: true,
  isConnected: true
};

// Reducer
const deviceReducer = (state, action) => {
  switch (action.type) {
    case DEVICE_ACTIONS.SET_LOADING:
      return {
        ...state,
        isLoading: true,
        error: null
      };
    
    case DEVICE_ACTIONS.SET_KEY_GENERATED:
      return {
        ...state,
        status: DEVICE_STATES.KEY_GENERATED,
        deviceKey: action.payload.key,
        isLoading: false,
        error: null
      };
    
    case DEVICE_ACTIONS.SET_DEVICE_FOUND:
      return {
        ...state,
        status: DEVICE_STATES.DEVICE_FOUND,
        deviceKey: action.payload.key,
        deviceData: action.payload.data,
        isLoading: false,
        error: null
      };
    
    case DEVICE_ACTIONS.SET_LICENSE_INACTIVE:
      return {
        ...state,
        status: DEVICE_STATES.LICENSE_INACTIVE,
        deviceKey: action.payload.key,
        deviceData: action.payload.data,
        isLoading: false,
        error: null
      };
    
    case DEVICE_ACTIONS.SET_NO_INTERNET:
      return {
        ...state,
        status: DEVICE_STATES.NO_INTERNET,
        isConnected: false,
        isLoading: false,
        error: null
      };
    
    case DEVICE_ACTIONS.SET_ERROR:
      return {
        ...state,
        status: DEVICE_STATES.ERROR,
        error: action.payload.error,
        isLoading: false
      };
    
    default:
      return state;
  }
};

// Context
const DeviceContext = createContext();

// Provider
export const DeviceProvider = ({ children }) => {
  const [state, dispatch] = useReducer(deviceReducer, initialState);
  const pollingIntervalRef = useRef(null);
  const internetCheckIntervalRef = useRef(null);
  const previousStatusRef = useRef(null);

  // Função para inicializar o dispositivo
  const initializeDevice = async () => {
    try {
      dispatch({ type: DEVICE_ACTIONS.SET_LOADING });
      
      // Gerar ou recuperar chave existente
      const deviceKey = await deviceKeyService.generateAndStoreKey();
      
      if (!deviceKey) {
        throw new Error('Erro ao gerar chave do dispositivo');
      }
      
      // Verificar se a chave existe na API
      const verificationResult = await deviceService.verifyDeviceKey(deviceKey);
      
      if (!verificationResult.success) {
        // Se o erro for "dispositivo não encontrado", não tratar como erro
        if (verificationResult.error && (
          verificationResult.error.includes('não encontrado') ||
          verificationResult.error.includes('Dispositivo não encontrado') ||
          verificationResult.error.toLowerCase().includes('device not found')
        )) {
          // Dispositivo não encontrado, mostrar chave gerada (não é um erro)
          dispatch({
            type: DEVICE_ACTIONS.SET_KEY_GENERATED,
            payload: {
              key: deviceKey
            }
          });
          return;
        }
        throw new Error(verificationResult.error);
      }
      
      if (verificationResult.found) {
        // Dispositivo encontrado na API
        console.log('DeviceContext - initializeDevice - Dados recebidos da API:', verificationResult.data);
        console.log('DeviceContext - initializeDevice - licenceActive:', verificationResult.data?.device?.licenceActive);
        console.log('DeviceContext - initializeDevice - Tipo de licenceActive:', typeof verificationResult.data?.device?.licenceActive);
        
        // Verificar se a licença está ativa (campo correto: licenceActive dentro de device)
        if (verificationResult.data && verificationResult.data.device && verificationResult.data.device.licenceActive === false) {
          console.log('DeviceContext - initializeDevice - Licença INATIVA detectada, despachando SET_LICENSE_INACTIVE');
          dispatch({
            type: DEVICE_ACTIONS.SET_LICENSE_INACTIVE,
            payload: {
              key: deviceKey,
              data: verificationResult.data
            }
          });
        } else {
          console.log('DeviceContext - initializeDevice - Licença ATIVA ou não definida, despachando SET_DEVICE_FOUND');
          dispatch({
            type: DEVICE_ACTIONS.SET_DEVICE_FOUND,
            payload: {
              key: deviceKey,
              data: verificationResult.data
            }
          });
        }
      } else {
        // Dispositivo não encontrado, mostrar chave gerada
        dispatch({
          type: DEVICE_ACTIONS.SET_KEY_GENERATED,
          payload: {
            key: deviceKey
          }
        });
      }
    } catch (error) {
      console.error('Erro ao inicializar dispositivo:', error);
      // Não exibir erro na tela, apenas no console
      // Sempre mostrar a tela da chave gerada
      const deviceKey = await deviceKeyService.generateAndStoreKey();
      dispatch({
        type: DEVICE_ACTIONS.SET_KEY_GENERATED,
        payload: {
          key: deviceKey
        }
      });
    }
  };

  // Função para verificar novamente a chave
  const recheckDevice = async () => {
    if (state.deviceKey) {
      try {
        dispatch({ type: DEVICE_ACTIONS.SET_LOADING });
        
        const verificationResult = await deviceService.verifyDeviceKey(state.deviceKey);
        
        if (!verificationResult.success) {
          // Se o erro for "dispositivo não encontrado", não tratar como erro
           if (verificationResult.error && (
             verificationResult.error.includes('não encontrado') ||
             verificationResult.error.includes('Dispositivo não encontrado') ||
             verificationResult.error.toLowerCase().includes('device not found')
           )) {
            // Dispositivo não encontrado, mostrar chave gerada (não é um erro)
            dispatch({
              type: DEVICE_ACTIONS.SET_KEY_GENERATED,
              payload: {
                key: state.deviceKey
              }
            });
            return;
          }
          throw new Error(verificationResult.error);
        }
        
        if (verificationResult.found) {
          // Verificar se a licença está ativa
          if (verificationResult.data && verificationResult.data.device && verificationResult.data.device.licenceActive === false) {
            dispatch({
              type: DEVICE_ACTIONS.SET_LICENSE_INACTIVE,
              payload: {
                key: state.deviceKey,
                data: verificationResult.data
              }
            });
          } else {
            dispatch({
              type: DEVICE_ACTIONS.SET_DEVICE_FOUND,
              payload: {
                key: state.deviceKey,
                data: verificationResult.data
              }
            });
          }
        } else {
          dispatch({
            type: DEVICE_ACTIONS.SET_KEY_GENERATED,
            payload: {
              key: state.deviceKey
            }
          });
        }
      } catch (error) {
        console.error('Erro ao verificar dispositivo:', error);
        // Não exibir erro na tela, apenas no console
        // Manter na tela da chave gerada
        dispatch({
          type: DEVICE_ACTIONS.SET_KEY_GENERATED,
          payload: {
            key: state.deviceKey
          }
        });
      }
    }
  };

  // Função para verificar mudanças no JSON e status da licença
  const checkForUpdates = async () => {
    if (state.deviceKey && state.status === DEVICE_STATES.DEVICE_FOUND) {
      try {
        const verificationResult = await deviceService.verifyDeviceKey(state.deviceKey);
        
        if (verificationResult.success && verificationResult.found) {
          console.log('DeviceContext - checkForUpdates - Verificando status da licença durante reprodução...');
          console.log('DeviceContext - checkForUpdates - licenceActive:', verificationResult.data?.device?.licenceActive);
          
          // Verificar se a licença foi desativada
          if (verificationResult.data && verificationResult.data.device && verificationResult.data.device.licenceActive === false) {
            console.log('DeviceContext - checkForUpdates - Licença DESATIVADA durante reprodução! Parando vídeos e mostrando tela de renovação...');
            dispatch({
              type: DEVICE_ACTIONS.SET_LICENSE_INACTIVE,
              payload: {
                key: state.deviceKey,
                data: verificationResult.data
              }
            });
            return;
          }
          
          // Comparar dados para detectar outras mudanças
          const currentDataString = JSON.stringify(state.deviceData);
          const newDataString = JSON.stringify(verificationResult.data);
          
          if (currentDataString !== newDataString) {
            console.log('Mudanças detectadas no JSON, atualizando dados...');
            dispatch({
              type: DEVICE_ACTIONS.SET_DEVICE_FOUND,
              payload: {
                key: state.deviceKey,
                data: verificationResult.data
              }
            });
          }
        }
      } catch (error) {
        console.error('Erro ao verificar atualizações:', error);
        // Não dispatch de erro para não interromper o fluxo normal
      }
    }
  };

  // Função para verificar se a chave foi registrada (para tela KeyDisplay)
  const checkKeyRegistration = async () => {
    if (state.deviceKey && state.status === DEVICE_STATES.KEY_GENERATED) {
      try {
        const verificationResult = await deviceService.verifyDeviceKey(state.deviceKey);
        
        if (verificationResult.success && verificationResult.found) {
          console.log('Dispositivo encontrado!');
          // Verificar se a licença está ativa
          if (verificationResult.data && verificationResult.data.device && verificationResult.data.device.licenceActive === false) {
            dispatch({
              type: DEVICE_ACTIONS.SET_LICENSE_INACTIVE,
              payload: {
                key: state.deviceKey,
                data: verificationResult.data
              }
            });
          } else {
            console.log('Redirecionando para vídeos...');
            dispatch({
              type: DEVICE_ACTIONS.SET_DEVICE_FOUND,
              payload: {
                key: state.deviceKey,
                data: verificationResult.data
              }
            });
          }
        }
      } catch (error) {
        console.error('Erro ao verificar registro da chave:', error);
        // Não dispatch de erro para não interromper o fluxo normal
      }
    }
  };

  // Função para verificar mudanças na licença (para tela LicenseInactive)
  const checkLicenseStatus = async () => {
    if (state.deviceKey && state.status === DEVICE_STATES.LICENSE_INACTIVE) {
      try {
        const verificationResult = await deviceService.verifyDeviceKey(state.deviceKey);
        
        if (verificationResult.success && verificationResult.found) {
          console.log('DeviceContext - checkLicenseStatus - Verificando status da licença...');
          console.log('DeviceContext - checkLicenseStatus - licenceActive:', verificationResult.data?.device?.licenceActive);
          
          // Se a licença agora está ativa, redirecionar automaticamente
          if (verificationResult.data && verificationResult.data.device && verificationResult.data.device.licenceActive === true) {
            console.log('DeviceContext - checkLicenseStatus - Licença ATIVADA! Redirecionando para vídeos...');
            dispatch({
              type: DEVICE_ACTIONS.SET_DEVICE_FOUND,
              payload: {
                key: state.deviceKey,
                data: verificationResult.data
              }
            });
          }
        }
      } catch (error) {
        console.error('Erro ao verificar status da licença:', error);
        // Não dispatch de erro para não interromper o fluxo normal
      }
    }
  };

  // Função para iniciar o polling de verificação de chave (10 segundos)
  const startKeyPolling = () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }
    
    pollingIntervalRef.current = setInterval(() => {
      checkKeyRegistration();
    }, 10000); // 10 segundos
  };

  // Função para iniciar o polling de atualizações (10 segundos)
  const startUpdatePolling = () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }
    
    pollingIntervalRef.current = setInterval(() => {
      checkForUpdates();
    }, 10000); // 10 segundos
  };

  // Função para iniciar o polling de verificação de licença (10 segundos)
  const startLicensePolling = () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }
    
    pollingIntervalRef.current = setInterval(() => {
      checkLicenseStatus();
    }, 10000); // 10 segundos
  };

  // Função para verificar conexão com internet
  const checkInternetConnection = async () => {
    try {
      const netInfoState = await NetInfo.fetch();
      return netInfoState.isConnected && netInfoState.isInternetReachable;
    } catch (error) {
      console.error('Erro ao verificar conexão:', error);
      return false;
    }
  };

  // Função para iniciar monitoramento de internet
  const startInternetMonitoring = () => {
    // Verificação inicial
    checkInternetConnection().then(isConnected => {
      if (!isConnected && state.status !== DEVICE_STATES.NO_INTERNET) {
        previousStatusRef.current = state.status;
        dispatch({ type: DEVICE_ACTIONS.SET_NO_INTERNET });
      }
    });

    // Listener para mudanças de conectividade
    const unsubscribe = NetInfo.addEventListener(netState => {
      const isConnected = netState.isConnected && netState.isInternetReachable;
      
      if (!isConnected && state.status !== DEVICE_STATES.NO_INTERNET) {
        // Perdeu conexão - salvar estado anterior e mostrar tela de erro
        previousStatusRef.current = state.status;
        dispatch({ type: DEVICE_ACTIONS.SET_NO_INTERNET });
        startInternetRetryLoop();
      } else if (isConnected && state.status === DEVICE_STATES.NO_INTERNET) {
        // Recuperou conexão - voltar ao fluxo normal
        stopInternetRetryLoop();
        if (previousStatusRef.current) {
          // Restaurar estado anterior ou reinicializar
          initializeDevice();
        }
      }
    });

    return unsubscribe;
  };

  // Função para iniciar loop de tentativas de reconexão
  const startInternetRetryLoop = () => {
    if (internetCheckIntervalRef.current) {
      clearInterval(internetCheckIntervalRef.current);
    }

    internetCheckIntervalRef.current = setInterval(async () => {
      const isConnected = await checkInternetConnection();
      if (isConnected) {
        stopInternetRetryLoop();
        // Reinicializar o dispositivo quando a conexão voltar
        initializeDevice();
      }
    }, 10000); // Verificar a cada 10 segundos
  };

  // Função para parar loop de tentativas de reconexão
  const stopInternetRetryLoop = () => {
    if (internetCheckIntervalRef.current) {
      clearInterval(internetCheckIntervalRef.current);
      internetCheckIntervalRef.current = null;
    }
  };

  // Função para parar o polling
  const stopPolling = () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    stopInternetRetryLoop();
  };

  // Inicializar ao montar o componente
  useEffect(() => {
    // Iniciar monitoramento de internet
    const unsubscribeNetInfo = startInternetMonitoring();
    
    // Inicializar dispositivo
    initializeDevice();

    // Cleanup
    return () => {
      if (unsubscribeNetInfo) {
        unsubscribeNetInfo();
      }
      stopPolling();
    };
  }, []);

  // Iniciar polling baseado no status
  useEffect(() => {
    if (state.status === DEVICE_STATES.KEY_GENERATED) {
      // Verificar a cada 10 segundos se a chave foi registrada
      startKeyPolling();
    } else if (state.status === DEVICE_STATES.DEVICE_FOUND) {
      // Verificar a cada 30 segundos por atualizações
      startUpdatePolling();
    } else if (state.status === DEVICE_STATES.LICENSE_INACTIVE) {
      // Verificar a cada 10 segundos se a licença foi ativada
      startLicensePolling();
    } else {
      stopPolling();
    }

    // Cleanup ao desmontar
    return () => {
      stopPolling();
    };
  }, [state.status]);

  const value = {
    ...state,
    initializeDevice,
    recheckDevice,
    checkForUpdates,
    checkKeyRegistration,
    checkLicenseStatus,
    startKeyPolling,
    startUpdatePolling,
    startLicensePolling,
    stopPolling,
    checkInternetConnection,
    startInternetMonitoring,
    startInternetRetryLoop,
    stopInternetRetryLoop,
    DEVICE_STATES
  };

  return (
    <DeviceContext.Provider value={value}>
      {children}
    </DeviceContext.Provider>
  );
};

// Hook para usar o contexto
export const useDevice = () => {
  const context = useContext(DeviceContext);
  if (!context) {
    throw new Error('useDevice deve ser usado dentro de um DeviceProvider');
  }
  return context;
};

export default DeviceContext;