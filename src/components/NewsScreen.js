import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Dimensions, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import axios from 'axios';
import { useDevice } from '../contexts/DeviceContext';

const { width, height } = Dimensions.get('window');

const NewsScreen = ({ deviceKey }) => {
  const { deviceData } = useDevice();
  const [newsData, setNewsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [currentNewsIndex, setCurrentNewsIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  
  // Atualizar horário a cada minuto
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    
    return () => clearInterval(timer);
  }, []);

  // Barra de progresso (sem rotação de notícias)
  useEffect(() => {
    if (!newsData || newsData.articles.length === 0) return;

    const progressInterval = setInterval(() => {
      setProgress(prev => {
        const newProgress = prev + (100 / 100); // 100 updates em 10 segundos
        if (newProgress >= 100) {
          return 100; // Manter em 100% sem rotacionar
        }
        return newProgress;
      });
    }, 100); // Atualizar a cada 100ms

    return () => clearInterval(progressInterval);
  }, [newsData]);

  useEffect(() => {
    const fetchNewsData = async () => {
      try {
        // console.log('NewsScreen - Iniciando busca de notícias...');
        setLoading(true);
        setError(null);
        
        // Configuração da API SerpAPI
        const API_KEY = 'b1945eaab427173c7e27daeab6a212b45205811904b2449ae5d4553b90db59ec';
        const BASE_URL = 'https://serpapi.com/search.json';
        
        // Buscar notícias do Brasil
        const response = await axios.get(BASE_URL, {
          params: {
            engine: 'google_news',
            q: 'Brasil',
            gl: 'br',
            hl: 'pt',
            api_key: API_KEY
          }
        });
        
        const data = response.data;
        
        // console.log('NewsScreen - Dados completos da API:', JSON.stringify(data, null, 2));
        
        if (data.news_results && data.news_results.length > 0) {
          // Filtrar notícias válidas (excluir cabeçalhos e entradas inválidas)
          const validNews = data.news_results.filter(news => 
            news.title && 
            news.title.length > 10 && 
            !news.title.includes('•') && 
            !news.title.toLowerCase().includes('notícias sobre')
          );
          
          // Função para formatar data como dia/mês/ano
          const formatDate = (dateString) => {
            if (!dateString || dateString === 'Agora') {
              const today = new Date();
              return today.toLocaleDateString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
              });
            }
            
            try {
              const date = new Date(dateString);
              if (isNaN(date.getTime())) {
                // Se não conseguir parsear, usar data atual
                const today = new Date();
                return today.toLocaleDateString('pt-BR', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric'
                });
              }
              return date.toLocaleDateString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
              });
            } catch (error) {
              // Em caso de erro, usar data atual
              const today = new Date();
              return today.toLocaleDateString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
              });
            }
          };

          // Pegar as primeiras 10 notícias válidas
          const topNews = validNews.slice(0, 10).map(news => ({
            title: news.title,
            source: news.source,
            date: formatDate(news.date),
            snippet: news.snippet || '',
            thumbnail: news.thumbnail || null
          }));
          
          // console.log('NewsScreen - Notícias válidas encontradas:', validNews.length);
           // console.log('NewsScreen - Notícias filtradas:', topNews.length);
           // console.log('NewsScreen - Primeira notícia válida:', topNews[0]);
          
          if (topNews.length > 0) {
            // Selecionar uma notícia aleatória para exibir
            const randomIndex = Math.floor(Math.random() * topNews.length);
            setCurrentNewsIndex(randomIndex);
            
            setNewsData({
              articles: topNews,
              lastUpdate: new Date().toLocaleString('pt-BR', {
                day: '2-digit',
                month: '2-digit', 
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })
            });
          } else {
            throw new Error('Nenhuma notícia válida encontrada após filtragem');
          }
        } else {
          throw new Error('Nenhuma notícia encontrada');
        }
      } catch (err) {
        console.error('NewsScreen - Erro ao buscar notícias:', err);
        setError(`Erro ao carregar notícias: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    if (deviceData) {
      // console.log('NewsScreen - deviceData disponível, buscando notícias...');
       fetchNewsData();
     } else {
       // console.log('NewsScreen - deviceData não disponível ainda');
     }
  }, [deviceKey, deviceData]);

  if (loading) {
    return (
      <LinearGradient
        colors={['#1a1a2e', '#16213e', '#0f3460']}
        style={styles.container}
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#ffffff" />
          <Text style={styles.loadingText}>Carregando notícias...</Text>
        </View>
      </LinearGradient>
    );
  }

  if (error) {
    return (
      <LinearGradient
        colors={['#1a1a2e', '#16213e', '#0f3460']}
        style={styles.container}
      >
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      </LinearGradient>
    );
  }

  if (!newsData || newsData.articles.length === 0) {
    return (
      <LinearGradient
        colors={['#1a1a2e', '#16213e', '#0f3460']}
        style={styles.container}
      >
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Notícias não disponíveis</Text>
        </View>
      </LinearGradient>
    );
  }

  const currentNews = newsData.articles[currentNewsIndex];
  
  // console.log('NewsScreen - Renderizando notícia:', currentNewsIndex, currentNews?.title);

  return (
    <View style={styles.container}>
      {/* Background da imagem da notícia */}
      {currentNews.thumbnail ? (
        <Image 
          source={{ uri: currentNews.thumbnail }}
          style={styles.backgroundImage}
          resizeMode="cover"
        />
      ) : (
        <LinearGradient
          colors={['#1a1a2e', '#16213e', '#0f3460']}
          style={styles.backgroundImage}
        />
      )}
      
      {/* Degradê sobreposto */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.3)', 'rgba(0,0,0,0.8)', '#000000']}
        style={styles.overlay}
      />
      
      {/* Horário no canto superior direito */}
      <View style={styles.timeContainer}>
        <Text style={styles.timeText}>
          {currentTime.toLocaleTimeString('pt-BR', { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </Text>
      </View>
      
      {/* Barra de progresso */}
      <View style={styles.progressBarContainer}>
        <View style={styles.progressBarBackground}>
          <View 
            style={[styles.progressBarFill, { width: `${progress}%` }]}
          />
        </View>
      </View>

      {/* Conteúdo principal */}
      <View style={styles.mainContent}>
        {/* Manchete grande na parte inferior */}
        <View style={styles.headlineContainer}>
          <Text style={styles.headline}>
            {currentNews.title}
          </Text>
          
          {/* Informações da fonte */}
          <View style={styles.sourceContainer}>
            <Text style={styles.source}>{currentNews.source?.name || currentNews.source || 'Fonte não informada'}</Text>
            <Text style={styles.date}>{currentNews.date}</Text>
          </View>
        </View>
        

      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: width,
    height: height,
    position: 'relative',
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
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
    paddingHorizontal: 40,
  },
  errorText: {
    color: '#ffffff',
    fontSize: 18,
    textAlign: 'center',
    fontWeight: '500',
  },
  timeContainer: {
    position: 'absolute',
    top: 50,
    right: 30,
    zIndex: 10,
  },
  timeText: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  progressBarContainer: {
    position: 'absolute',
    top: 20,
    left: 30,
    right: 30,
    zIndex: 10,
  },
  progressBarBackground: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#007bff',
    borderRadius: 2,
  },
  mainContent: {
    flex: 1,
    paddingHorizontal: 40,
    paddingTop: 80,
    justifyContent: 'flex-end',
    paddingBottom: 60,
  },

  headlineContainer: {
    paddingHorizontal: 0,
  },
  headline: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#ffffff',
    lineHeight: 48,
    marginBottom: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    textAlign: 'center',
  },
  sourceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.3)',
  },
  source: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    opacity: 0.8,
  },
  date: {
    color: '#ffffff',
    fontSize: 14,
    opacity: 0.7,
  },
  indicatorContainer: {
    alignItems: 'center',
  },
  indicator: {
    color: '#ffffff',
    fontSize: 16,
    opacity: 0.8,
    fontWeight: '500',
  },
});

export default NewsScreen;