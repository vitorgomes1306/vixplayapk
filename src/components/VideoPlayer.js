import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { Video, ResizeMode } from 'expo-av';

const VideoPlayer = ({ videoUri, onVideoEnd, title, autoPlay = true, screenData: propScreenData }) => {
  const [status, setStatus] = useState({});
  const video = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [screenData, setScreenData] = useState(propScreenData || Dimensions.get('window'));
  
  // Debug logs
  console.log('VideoPlayer - Received videoUri:', videoUri);
  console.log('VideoPlayer - autoPlay:', autoPlay);
  console.log('VideoPlayer - title:', title);
  
  // Atualizar dimensões quando recebidas como prop
  useEffect(() => {
    if (propScreenData) {
      setScreenData(propScreenData);
    }
  }, [propScreenData]);
  
  // Listener para mudanças de orientação (fallback)
  useEffect(() => {
    if (!propScreenData) {
      const subscription = Dimensions.addEventListener('change', ({ window }) => {
        setScreenData(window);
      });
      
      return () => subscription?.remove();
    }
  }, [propScreenData]);

  // Reiniciar vídeo quando a URI muda (para suportar loop da mesma mídia)
  useEffect(() => {
    if (video.current && videoUri && autoPlay) {
      console.log('VideoPlayer - Reiniciando vídeo para:', videoUri);
      video.current.replayAsync();
    }
  }, [videoUri, autoPlay]);
  


  return (
    <View style={[styles.container, { width: screenData.width, height: screenData.height }]}>
      <Video
        ref={video}
        style={[styles.video, { width: screenData.width, height: screenData.height }]}
        source={{ uri: videoUri }}
        useNativeControls={false}
        resizeMode={ResizeMode.COVER}
        isLooping={false}
        shouldPlay={autoPlay}
        volume={0}
        onLoadStart={() => {
          console.log('VideoPlayer - onLoadStart: Video started loading');
        }}
        onLoad={(loadStatus) => {
          console.log('VideoPlayer - onLoad: Video loaded successfully', loadStatus);
          setIsLoaded(true);
          if (autoPlay) {
            video.current?.playAsync();
          }
        }}
        onError={(error) => {
          console.error('VideoPlayer - onError: Video failed to load', error);
          
          // Tratamento específico para diferentes tipos de erro
          let errorMessage = 'Erro desconhecido ao carregar vídeo';
          
          if (error && typeof error === 'string') {
            if (error.includes('ConnectException') || error.includes('Failed to connect')) {
              errorMessage = 'Erro de conexão: Servidor indisponível';
              console.error('VideoPlayer - Connection Error: Server unavailable at', videoUri);
            } else if (error.includes('IOException')) {
              errorMessage = 'Erro de E/S: Problema na transmissão do vídeo';
            } else if (error.includes('NetworkError') || error.includes('Network Error')) {
              errorMessage = 'Erro de rede: Verifique a conexão';
            } else if (error.includes('404')) {
              errorMessage = 'Vídeo não encontrado no servidor';
            } else if (error.includes('timeout')) {
              errorMessage = 'Timeout: Servidor demorou para responder';
            }
          }
          
          console.error('VideoPlayer - Error Details:', {
            originalError: error,
            videoUri: videoUri,
            errorMessage: errorMessage,
            timestamp: new Date().toISOString()
          });
          
          // Pular automaticamente para a próxima mídia em caso de erro
          if (onVideoEnd) {
            console.log('VideoPlayer - Pulando para próximo vídeo devido ao erro');
            onVideoEnd();
          }
        }}
        onPlaybackStatusUpdate={status => {
          setStatus(() => status);
          if (status.didJustFinish && onVideoEnd) {
            onVideoEnd();
          }
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  video: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
});

export default VideoPlayer;