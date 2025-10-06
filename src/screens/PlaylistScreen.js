import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  Text,
  Image,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useDevice } from '../contexts/DeviceContext';
import VideoPlayer from '../components/VideoPlayer';
import MediaPlayer from '../components/MediaPlayer';
import WeatherScreen from '../components/WeatherScreen';
import NewsScreen from '../components/NewsScreen';
import LotteryScreen from '../components/LotteryScreen';
import CustomScreen from '../components/CustomScreen';

// Obter dimensões da tela
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const PlaylistScreen = ({ navigation }) => {
  const { deviceData, deviceKey, status, DEVICE_STATES } = useDevice();
  const currentVideoIndexRef = useRef(0);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [screenData, setScreenData] = useState(Dimensions.get('window'));
  const [videosWatched, setVideosWatched] = useState(0);
  const [showingWeather, setShowingWeather] = useState(false);
  const [weatherTimer, setWeatherTimer] = useState(null);
  const [showingNews, setShowingNews] = useState(false);
  const [newsTimer, setNewsTimer] = useState(null);
  const [showingLottery, setShowingLottery] = useState(false);
  const [lotteryTimer, setLotteryTimer] = useState(null);
  const [showingCustomScreen, setShowingCustomScreen] = useState(false);
  const [customScreenTimer, setCustomScreenTimer] = useState(null);
  const [currentSpecialScreenIndex, setCurrentSpecialScreenIndex] = useState(0);
  const [loopCounter, setLoopCounter] = useState(0);
  
  // Extrair mídias da estrutura correta: deviceData.panel.medias
  const medias = deviceData?.panel?.medias || [];
  

  
  // Definir a mídia atual baseada no ref para evitar resets
   const currentMedia = medias.length > 0 ? medias[currentVideoIndexRef.current] : null;
   
   
  
  // Sincronizar o state com o ref quando necessário
  useEffect(() => {
    if (currentVideoIndexRef.current !== currentVideoIndex) {
      preventReset.current = true;
      setCurrentVideoIndex(currentVideoIndexRef.current);
    }
  }, [currentVideoIndex]);
  
  // Debug: Log dos tipos de mídia na playlist
  
  
  useEffect(() => {
    if (medias.length > 0) {
      // Usar o ref como fonte da verdade para evitar resets
      if (!preventReset.current) {
        currentVideoIndexRef.current = currentVideoIndex;
      }
      preventReset.current = false;
    }
  }, [medias, currentVideoIndex]);
  

  
  // Listener para mudanças de orientação
  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setScreenData(window);
    });

    return () => subscription?.remove();
  }, []);

  // Limpar timers ao desmontar componente
  useEffect(() => {
    return () => {
      if (weatherTimer) {
        clearTimeout(weatherTimer);
      }
      if (newsTimer) {
        clearTimeout(newsTimer);
      }
      if (lotteryTimer) {
        clearTimeout(lotteryTimer);
      }
      if (customScreenTimer) {
        clearTimeout(customScreenTimer);
      }
    };
  }, [weatherTimer, newsTimer, lotteryTimer, customScreenTimer]);
  
  // Monitorar status da licença e navegar de volta se ficar inativa
  useEffect(() => {
    console.log('PlaylistScreen - Status atual:', status);
    console.log('PlaylistScreen - licenceActive:', deviceData?.device?.licenceActive);
    
    // Se o status mudou para LICENSE_INACTIVE, navegar de volta
    if (status === DEVICE_STATES.LICENSE_INACTIVE) {
      console.log('PlaylistScreen - Licença inativa detectada, navegando de volta');
      // Parar reprodução
      setIsPlaying(false);
      // Navegar de volta (o AppNavigator vai mostrar a tela correta baseada no status)
      navigation.replace('LicenseInactive');
    }
  }, [status, deviceData?.device?.licenceActive, navigation, DEVICE_STATES]);

  // Prevenir que o DeviceContext resete o índice
  const preventReset = useRef(false);
  
  // Função para avançar para a próxima mídia automaticamente
  const handleMediaEnd = () => {
    if (medias && medias.length > 0) {
      const newVideosWatched = videosWatched + 1;
      setVideosWatched(newVideosWatched);
      
      // Prevenir reset antes de atualizar
      preventReset.current = true;
      
      // Se há apenas uma mídia, não fazer nada - deixar o loop nativo do vídeo funcionar
      if (medias.length === 1) {
        // Para uma única mídia, não avançar o índice
        // O loop será tratado pelo componente Video com isLooping=true
        return;
      }
      
      // Para múltiplas mídias, avançar normalmente
      const nextIndex = (currentVideoIndexRef.current + 1) % medias.length;
      currentVideoIndexRef.current = nextIndex;
      
      // Atualizar o state para forçar re-render
      setCurrentVideoIndex(nextIndex);
      
      // Criar array de telas especiais habilitadas com suas frequências
      const enabledScreens = [];
      
      if (deviceData?.panel?.showWeather === true && deviceData?.panel?.weatherFrequency) {
        enabledScreens.push({
          type: 'weather',
          frequency: deviceData.panel.weatherFrequency,
          shouldShow: newVideosWatched % deviceData.panel.weatherFrequency === 0
        });
      }
      
      if (deviceData?.panel?.showNews === true && deviceData?.panel?.newsFrequency) {
        enabledScreens.push({
          type: 'news',
          frequency: deviceData.panel.newsFrequency,
          shouldShow: newVideosWatched % deviceData.panel.newsFrequency === 0
        });
      }
      
      if (deviceData?.panel?.showLottery === true && deviceData?.panel?.lotteryFrequency) {
        enabledScreens.push({
          type: 'lottery',
          frequency: deviceData.panel.lotteryFrequency,
          shouldShow: newVideosWatched % deviceData.panel.lotteryFrequency === 0
        });
      }
      
      if (deviceData?.panel?.showCustomScreen === true && deviceData?.panel?.customScreenFrequency) {
        enabledScreens.push({
          type: 'custom',
          frequency: deviceData.panel.customScreenFrequency,
          shouldShow: newVideosWatched % deviceData.panel.customScreenFrequency === 0
        });
      }
      
      // Filtrar telas que devem ser exibidas neste momento
      const screensToShow = enabledScreens.filter(screen => screen.shouldShow);
      
      if (screensToShow.length > 0) {
        // Se múltiplas telas devem ser exibidas, alternar entre elas
        const screenToShow = screensToShow[currentSpecialScreenIndex % screensToShow.length];
        
        // Atualizar índice para próxima alternância
        setCurrentSpecialScreenIndex(prev => (prev + 1) % screensToShow.length);
        
        const showScreen = (screenType) => {
          const timer = setTimeout(() => {
            // Resetar todos os estados de telas especiais
            setShowingWeather(false);
            setShowingNews(false);
            setShowingLottery(false);
            setShowingCustomScreen(false);
            
            const nextIndex = currentVideoIndexRef.current;
            setCurrentVideoIndex(nextIndex);
          }, 10000);
          
          switch (screenType) {
            case 'weather':
              setShowingWeather(true);
              setWeatherTimer(timer);
              break;
            case 'news':
              setShowingNews(true);
              setNewsTimer(timer);
              break;
            case 'lottery':
              setShowingLottery(true);
              setLotteryTimer(timer);
              break;
            case 'custom':
              setShowingCustomScreen(true);
              setCustomScreenTimer(timer);
              break;
          }
        };
        
        showScreen(screenToShow.type);
      } else {
        const nextIndex = currentVideoIndexRef.current;
        setCurrentVideoIndex(nextIndex);
      }
    }
  };

  // Usar URLs originais do JSON da API, corrigindo localhost para IP correto
  const cleanMediaUrl = currentMedia?.url?.replace('localhost:4000', '45.172.160.200:4000');
  
  // Use local server for video files
  const localServerUrl = 'http://localhost:3000';
  

  
  return (
    <View style={styles.container}>
      <StatusBar 
        hidden={true} 
        style="light" 
        backgroundColor="transparent"
        translucent={true}
      />
      {showingWeather ? (
         <WeatherScreen deviceKey={deviceKey} />
       ) : showingNews ? (
         <NewsScreen deviceKey={deviceKey} />
       ) : showingLottery ? (
         <LotteryScreen deviceKey={deviceKey} />
       ) : showingCustomScreen ? (
         <CustomScreen deviceKey={deviceKey} />
       ) : (
        currentMedia && (
          <MediaPlayer
            key={`${currentVideoIndex}-${loopCounter}`}
            mediaItem={{
              ...currentMedia,
              url: cleanMediaUrl,
              // Habilitar loop nativo se há apenas uma mídia
              enableLoop: medias.length === 1
            }}
            onMediaEnd={handleMediaEnd}
            autoPlay={isPlaying}
            screenData={screenData}
          />
        )
      )}
      
      {!showingWeather && !showingNews && !showingLottery && !showingCustomScreen && deviceData?.device?.showClientInfo && (
        <View style={styles.clientInfoBar}>
          <View style={styles.logoContainer}>
            {deviceData?.user?.picture && (
              <Image 
                source={{ uri: deviceData.user.picture }} 
                style={styles.userLogo}
                resizeMode="contain"
              />
            )}
          </View>
          <View style={styles.advertContainer}>
            <Text style={styles.advertText}>Anuncie seu negócio Aqui! (85) 99445-4472</Text>
          </View>
        </View>
      )}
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
    width: '100%',
    height: '100%',
    position: 'absolute',
    top: 0,
    left: 0,
  },
  clientInfoBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '4%', // altura da barra inferior
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 0,
  },
  logoContainer: {
    flex: 0.4,
    justifyContent: 'left',
    alignItems: 'left',
  },
  userLogo: {
    width: '100%',
    height: '100%',
    maxWidth: 100,
    maxHeight: 100,
  },
  advertContainer: {
    flex: 0.6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  advertText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'System',
    textAlign: 'right', // Aligns text to the right
    letterSpacing: 0.5,
  },
});

export default PlaylistScreen;