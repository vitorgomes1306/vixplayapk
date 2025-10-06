import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import axios from 'axios';
import { useDevice } from '../contexts/DeviceContext';

const { width, height } = Dimensions.get('window');

const WeatherScreen = ({ deviceKey }) => {
  const { deviceData } = useDevice();
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Atualizar horário a cada minuto
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    
    return () => clearInterval(timer);
  }, []);
  


  useEffect(() => {
    const fetchWeatherData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Extrair coordenadas do geoLocation (formato: "latitude, longitude")
        const geoLocationString = deviceData?.device?.geoLocation;
        
        if (!geoLocationString) {
          throw new Error('Coordenadas não disponíveis');
        }
        
        // Parse da string de coordenadas
        const [latitude, longitude] = geoLocationString.split(',').map(coord => parseFloat(coord.trim()));
        
        if (isNaN(latitude) || isNaN(longitude)) {
          throw new Error('Formato de coordenadas inválido');
        }
        
        // Configuração da API OpenWeatherMap
        const API_KEY = '7123b26ed3e262ded9c628acc48106d2';
        const BASE_URL = 'https://api.openweathermap.org/data/2.5';
        
        // Buscar dados do clima usando coordenadas
        const response = await axios.get(
          `${BASE_URL}/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric&lang=pt_br`
        );
        
        const data = response.data;
        
        // Mapear ícones do OpenWeatherMap para emojis
        const getWeatherIcon = (iconCode) => {
          const iconMap = {
            '01d': '☀️', '01n': '🌙',
            '02d': '⛅', '02n': '☁️',
            '03d': '☁️', '03n': '☁️',
            '04d': '☁️', '04n': '☁️',
            '09d': '🌧️', '09n': '🌧️',
            '10d': '🌦️', '10n': '🌧️',
            '11d': '⛈️', '11n': '⛈️',
            '13d': '❄️', '13n': '❄️',
            '50d': '🌫️', '50n': '🌫️'
          };
          return iconMap[iconCode] || '🌤️';
        };
        
        const weatherInfo = {
          location: `${data.name}, ${data.sys.country}`,
          temperature: Math.round(data.main.temp),
          condition: data.weather[0].description,
          humidity: data.main.humidity,
          windSpeed: Math.round(data.wind.speed * 3.6), // converter m/s para km/h
          icon: getWeatherIcon(data.weather[0].icon),
          feelsLike: Math.round(data.main.feels_like),
          pressure: data.main.pressure,
          airQuality: 'Boa', // Simulado - seria necessário outra API para dados reais
          lastUpdate: new Date().toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit', 
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })
        };
        
        setWeatherData(weatherInfo);
      } catch (err) {
          let errorMessage = 'Erro ao carregar dados do clima';
          
          if (err.code === 'NETWORK_ERROR' || err.message === 'Network Error') {
            errorMessage = 'Erro de conexão com a internet';
          } else if (err.response?.status === 401) {
            errorMessage = 'Chave da API do clima inválida';
          } else if (err.response?.status === 404) {
             errorMessage = 'Localização não encontrada';
           } else if (err.response?.status === 429) {
             errorMessage = 'Limite de requisições da API excedido';
           } else if (err.code === 'ENOTFOUND' || err.code === 'EAI_AGAIN') {
             errorMessage = 'Servidor da API do clima indisponível';
           } else if (err.code === 'ETIMEDOUT') {
             errorMessage = 'Timeout na conexão com a API do clima';
           }
           
           setError(errorMessage);
           console.error('Erro ao buscar dados do clima:', {
             message: err.message,
             code: err.code,
             status: err.response?.status,
             data: err.response?.data,
             url: err.config?.url
           });
         } finally {
           setLoading(false);
         }
      };

    if (deviceData) {
      fetchWeatherData();
    }
  }, [deviceKey, deviceData]);

  if (loading) {
    return (
      <LinearGradient
        colors={['#1e3c72', '#2a5298', '#0984e3']}
        style={styles.container}
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#ffffff" />
          <Text style={styles.loadingText}>Carregando clima...</Text>
        </View>
      </LinearGradient>
    );
  }

  if (error) {
    return (
      <LinearGradient
        colors={['#1e3c72', '#2a5298', '#0984e3']}
        style={styles.container}
      >
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      </LinearGradient>
    );
  }

  if (!weatherData) {
    return (
      <LinearGradient
        colors={['#1e3c72', '#2a5298', '#0984e3']}
        style={styles.container}
      >
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Dados do clima não disponíveis</Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={['#1e3c72', '#2a5298', '#0984e3']}
      style={styles.container}
    >
      {/* Horário no canto superior direito */}
      <View style={styles.timeContainer}>
        <Text style={styles.timeText}>
          {currentTime.toLocaleTimeString('pt-BR', { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </Text>
      </View>
      
      {/* Layout principal seguindo o design da imagem */}
      <View style={styles.mainContent}>
        {/* Título e localização */}
        <View style={styles.headerSection}>
          <Text style={styles.mainTitle}>clima atual</Text>
          <Text style={styles.locationText}>{weatherData.location}</Text>
        </View>
        
        {/* Ícone do clima centralizado */}
        <View style={styles.iconSection}>
          <View style={styles.weatherIconContainer}>
            {/* Ícone customizado de sol e nuvem */}
            <View style={styles.sunIcon}>
              <View style={styles.sunRays}>
                <View style={[styles.ray, styles.ray1]} />
                <View style={[styles.ray, styles.ray2]} />
                <View style={[styles.ray, styles.ray3]} />
                <View style={[styles.ray, styles.ray4]} />
                <View style={[styles.ray, styles.ray5]} />
                <View style={[styles.ray, styles.ray6]} />
                <View style={[styles.ray, styles.ray7]} />
                <View style={[styles.ray, styles.ray8]} />
              </View>
              <View style={styles.sunCircle} />
            </View>
            <View style={styles.cloudIcon} />
          </View>
        </View>
        
        {/* Temperatura principal */}
        <View style={styles.temperatureContainer}>
          <Text style={styles.mainTemperature}>{weatherData.temperature}°C</Text>
        </View>
        
        {/* Condição do tempo */}
        <Text style={styles.weatherCondition}>{weatherData.condition}</Text>
        
        {/* Sensação térmica */}
        <Text style={styles.thermalSensation}>SENSAÇÃO TÉRMICA {weatherData.feelsLike}°C</Text>
        
        {/* Informações adicionais */}
        <View style={styles.infoSection}>
          <Text style={styles.updateInfo}>*ÚLTIMA ATUALIZAÇÃO DOS DADOS: {weatherData.lastUpdate}</Text>
          <Text style={styles.updateInfo}>ÀS 10:46</Text>
          
          <View style={styles.detailsGrid}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>VENTO:</Text>
              <Text style={styles.detailValue}>{weatherData.windSpeed}km/h</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>UMIDADE:</Text>
              <Text style={styles.detailValue}>{weatherData.humidity}%</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>QUALIDADE DO AR:</Text>
              <Text style={styles.detailValue}>{weatherData.airQuality}</Text>
            </View>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: width,
    height: height,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#ffffff',
    fontSize: 18,
    marginTop: 20,
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#ffffff',
    fontSize: 18,
    textAlign: 'center',
  },
  timeContainer: {
    position: 'absolute',
    top: 40,
    right: 30,
    zIndex: 1,
  },
  timeText: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  mainContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  mainTitle: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 5,
  },
  locationText: {
    fontSize: 24,
    color: '#ffffff',
    textAlign: 'center',
    fontWeight: '500',
  },
  iconSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  weatherIconContainer: {
    position: 'relative',
    width: 200,
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sunIcon: {
    position: 'absolute',
    top: 0,
    right: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sunRays: {
    position: 'absolute',
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ray: {
    position: 'absolute',
    width: 4,
    height: 20,
    backgroundColor: '#FFD700',
    borderRadius: 2,
  },
  ray1: { transform: [{ rotate: '0deg' }], top: -25 },
  ray2: { transform: [{ rotate: '45deg' }], top: -18, right: -18 },
  ray3: { transform: [{ rotate: '90deg' }], right: -25 },
  ray4: { transform: [{ rotate: '135deg' }], bottom: -18, right: -18 },
  ray5: { transform: [{ rotate: '180deg' }], bottom: -25 },
  ray6: { transform: [{ rotate: '225deg' }], bottom: -18, left: -18 },
  ray7: { transform: [{ rotate: '270deg' }], left: -25 },
  ray8: { transform: [{ rotate: '315deg' }], top: -18, left: -18 },
  sunCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFD700',
  },
  cloudIcon: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    width: 120,
    height: 70,
    backgroundColor: '#87CEEB',
    borderRadius: 35,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },
  temperatureContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  mainTemperature: {
    fontSize: 120,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 8,
  },
  weatherCondition: {
    fontSize: 28,
    color: '#ffffff',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 15,
    textTransform: 'capitalize',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  thermalSensation: {
    fontSize: 20,
    color: '#ffffff',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 40,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  infoSection: {
    alignItems: 'flex-start',
    width: '100%',
  },
  updateInfo: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
    marginBottom: 5,
  },
  detailsGrid: {
    marginTop: 20,
    width: '100%',
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 16,
    color: '#ffffff',
    fontWeight: '600',
  },
  detailValue: {
    fontSize: 16,
    color: '#ffffff',
    fontWeight: 'bold',
  },

});

export default WeatherScreen;