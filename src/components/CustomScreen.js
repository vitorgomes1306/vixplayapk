import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

const CustomScreen = ({ deviceKey }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [progress, setProgress] = useState(0);
  
  // Atualizar horário a cada minuto
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    
    return () => clearInterval(timer);
  }, []);

  // Barra de progresso
  useEffect(() => {
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        const newProgress = prev + (100 / 100); // 100 updates em 10 segundos
        if (newProgress >= 100) {
          return 100; // Manter em 100%
        }
        return newProgress;
      });
    }, 100); // Atualizar a cada 100ms

    return () => clearInterval(progressInterval);
  }, []);

  return (
    <LinearGradient
      colors={['#2d1b69', '#11998e', '#38ef7d']}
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
        <Text style={styles.title}>Conteúdo Personalizado</Text>
        <Text style={styles.subtitle}>Em desenvolvimento...</Text>
        <Text style={styles.description}>
          Esta tela será personalizada conforme as necessidades específicas do cliente.
        </Text>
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
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 32,
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 30,
    opacity: 0.8,
  },
  description: {
    fontSize: 18,
    color: '#ffffff',
    textAlign: 'center',
    opacity: 0.7,
    lineHeight: 24,
  },
});

export default CustomScreen;