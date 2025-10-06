import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, Dimensions, Image, Text } from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { WebView } from 'react-native-webview';

const MediaPlayer = ({ 
  mediaItem, 
  onMediaEnd, 
  autoPlay = true, 
  screenData: propScreenData 
}) => {
  const [status, setStatus] = useState({});
  const video = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [screenData, setScreenData] = useState(propScreenData || Dimensions.get('window'));
  const [imageTimer, setImageTimer] = useState(null);
  const [htmlTimer, setHtmlTimer] = useState(null);

  

  
  /*
   * Estrutura esperada para mediaItem:
   * {
   *   url: 'http://exemplo.com/video.mp4',           // URL da mídia
   *   type: 'video' | 'image' | 'photo' | 'html' | 'custom_screen', // Tipo explícito (opcional)
   *   duration: 10000,                               // Duração em ms para imagens/HTML/custom_screen (opcional)
   *   title: 'Título da mídia',                      // Título (opcional)
   *   description: 'Descrição',                      // Descrição (opcional)
   * }
   * 
   * Tipos suportados:
   * - video: Arquivos de vídeo (MP4, AVI, MOV, etc.)
   * - image/photo: Imagens (JPG, PNG, GIF, etc.) - 'photo' é mapeado para 'image'
   * - html: Conteúdo HTML genérico
   * - custom_screen: Tela personalizada em HTML (tela cheia)
   */
  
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

  // Limpar timers ao desmontar
  useEffect(() => {
    return () => {
      if (imageTimer) {
        clearTimeout(imageTimer);
      }
      if (htmlTimer) {
        clearTimeout(htmlTimer);
      }
    };
  }, [imageTimer, htmlTimer]);

  // Determinar tipo de mídia baseado na URL ou propriedade type
  const getMediaType = (item) => {
    if (!item) return 'unknown';
    
    // Se tem propriedade type explícita, usar ela
    if (item.type) {
      const type = item.type.toLowerCase();
      // Mapear 'photo'/'PHOTO' para 'image' para compatibilidade
      if (type === 'photo') {
        return 'image';
      }
      // Mapear 'custom_screen'/'CUSTOM_SCREEN' para 'custom_screen'
      if (type === 'custom_screen') {
        return 'custom_screen';
      }
      return type;
    }
    
    // Se não, tentar determinar pela URL
    const url = item.url || item.src || '';
    const extension = url.split('.').pop()?.toLowerCase();
    
    if (['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm'].includes(extension)) {
      return 'video';
    }
    
    if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(extension)) {
      return 'image';
    }
    
    if (url.includes('http') && !extension) {
      return 'html';
    }
    
    return 'video'; // default para compatibilidade
  };

  const mediaType = getMediaType(mediaItem);
  const mediaUrl = mediaItem?.url?.replace('localhost:4000', '45.172.160.200:50') || mediaItem?.src;
  const enableLoop = mediaItem?.enableLoop || false;
  

  

   
  // Converter duration de segundos para milissegundos se necessário
  const convertDuration = (duration) => {
    if (!duration) return null;
    // Se o valor for menor que 1000, assumir que está em segundos e converter para ms
    return duration < 1000 ? duration * 1000 : duration;
  };
  
  // Duração padrão para imagens e HTML (em milissegundos)
  const defaultImageDuration = 10000; // 10 segundos
  const defaultHtmlDuration = 15000; // 15 segundos
  


  // Função para lidar com fim de mídia de imagem
  const handleImageEnd = () => {
    if (onMediaEnd) {
      onMediaEnd();
    }
  };

  // Função para lidar com fim de mídia HTML
  const handleHtmlEnd = () => {
    if (onMediaEnd) {
      onMediaEnd();
    }
  };

  // Timer para imagens
  useEffect(() => {
    if (mediaType === 'image' && autoPlay) {
      // Usar duração personalizada se fornecida, senão usar padrão
      const rawDuration = mediaItem?.duration || defaultImageDuration;
      const duration = convertDuration(rawDuration);
      

      
      // Sem animação de progresso para imagens
      
      const timer = setTimeout(() => {

        handleImageEnd();
      }, duration);
      setImageTimer(timer);
      return () => clearTimeout(timer);
    }
  }, [mediaItem?.url, autoPlay, mediaType]);

  // Timer para HTML e Custom Screen
  useEffect(() => {
    if ((mediaType === 'html' || mediaType === 'custom_screen') && autoPlay) {
      // Limpar timer anterior se existir
      if (htmlTimer) {
        clearTimeout(htmlTimer);
        setHtmlTimer(null);
      }
      
      // Usar duração personalizada se fornecida, senão usar padrão
      const rawDuration = mediaItem?.duration || defaultHtmlDuration;
      const duration = convertDuration(rawDuration);
      

      
      // Sem animação de progresso para HTML/Custom Screen
      
      const timer = setTimeout(() => {

        handleHtmlEnd();
      }, duration);
      setHtmlTimer(timer);
      return () => {
        clearTimeout(timer);
      };
    } else {
      // Limpar timer se não for HTML/Custom Screen
      if (htmlTimer) {
        clearTimeout(htmlTimer);
        setHtmlTimer(null);
      }
    }
  }, [mediaItem?.url, autoPlay, mediaType]);

  // Renderizar baseado no tipo de mídia
  const renderMedia = () => {
    switch (mediaType) {
      case 'video':
        return (
          <Video
            ref={video}
            style={[styles.video, { width: screenData.width, height: screenData.height }]}
            source={{ uri: mediaUrl }}
            useNativeControls={false}
            resizeMode={ResizeMode.COVER}
            isLooping={enableLoop}
            shouldPlay={autoPlay}
            volume={0}
            onLoadStart={() => {
        
            }}
            onLoad={(loadStatus) => {
      
              setIsLoaded(true);
            }}
            onPlaybackStatusUpdate={(playbackStatus) => {
              setStatus(playbackStatus);
              
              // Só chamar onMediaEnd se não estiver em loop ou se for erro
              if (playbackStatus.didJustFinish && onMediaEnd && !enableLoop) {
                onMediaEnd();
              }
            }}
            onError={(error) => {
              console.error('MediaPlayer - Video error:', error);
              // Pular automaticamente para a próxima mídia em caso de erro
              if (onMediaEnd) {
                console.log('MediaPlayer - Pulando para próxima mídia devido ao erro de vídeo');
                onMediaEnd();
              }
            }}
          />
        );
        
      case 'image':
        return (
          <View style={[styles.imageContainer, { width: screenData.width, height: screenData.height }]}>
            <Image
              source={{ uri: mediaUrl }}
              style={[styles.image, { width: screenData.width, height: screenData.height }]}
              resizeMode="cover"
              onLoad={() => {
        
                setIsLoaded(true);
              }}
              onError={(error) => {
                console.error('MediaPlayer - Image error:', error);
                // Pular automaticamente para a próxima mídia em caso de erro
                if (onMediaEnd) {
                  console.log('MediaPlayer - Pulando para próxima mídia devido ao erro de imagem');
                  onMediaEnd();
                }
              }}
            />

          </View>
        );
        
      case 'html':
      case 'custom_screen':
        return (
          <View style={[styles.htmlContainer, { width: screenData.width, height: screenData.height }]}>
            <WebView
              source={{ uri: mediaUrl }}
              style={[styles.webview, { width: screenData.width, height: screenData.height }]}
              onLoad={() => {
        
                setIsLoaded(true);
              }}
              onError={(error) => {
                console.error('MediaPlayer - HTML/Custom screen error:', error);
                // Pular automaticamente para a próxima mídia em caso de erro
                if (onMediaEnd) {
                  console.log('MediaPlayer - Pulando para próxima mídia devido ao erro de HTML/WebView');
                  onMediaEnd();
                }
              }}
              javaScriptEnabled={true}
              domStorageEnabled={true}
              startInLoadingState={true}
              scalesPageToFit={true}
            />
          </View>
        );
        
      default:
        return (
          <View style={[styles.errorContainer, { width: screenData.width, height: screenData.height }]}>
            <Text style={styles.errorText}>Tipo de mídia não suportado</Text>
            <Text style={styles.errorSubtext}>Tipo: {mediaType}</Text>
            <Text style={styles.errorSubtext}>URL: {mediaUrl}</Text>
          </View>
        );
    }
  };

  return (
    <View style={[styles.container, { width: screenData.width, height: screenData.height }]}>
      {renderMedia()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  video: {
    flex: 1,
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  image: {
    flex: 1,
  },
  htmlContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  webview: {
    flex: 1,
    backgroundColor: '#000',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    padding: 20,
  },
  errorText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  errorSubtext: {
    color: '#ccc',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 5,
  },

});

export default MediaPlayer;