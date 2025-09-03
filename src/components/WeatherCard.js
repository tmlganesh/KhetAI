import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../styles/colors';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../localization/translations';
import WeatherToolsService from '../services/WeatherToolsService';

const WeatherCard = () => {
  const { user } = useAuth();
  const { t } = useTranslation(user?.language);
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [aiAdvice, setAiAdvice] = useState(null);
  const [loadingAdvice, setLoadingAdvice] = useState(false);

  useEffect(() => {
    fetchWeatherData();
  }, [user?.coordinates]);

  const fetchWeatherData = async () => {
    try {
      setLoading(true);
      setError(null);

      const coords = user?.coordinates;
      if (!coords) {
        setError('Location unavailable');
        setLoading(false);
        return;
      }

      const apiResult = await WeatherToolsService.getAgricultureWeather(
        coords.latitude,
        coords.longitude
      );

      if (!apiResult.success) {
        throw new Error(apiResult.error || 'Weather fetch failed');
      }

      const current = apiResult.current;
      const conditionMain = current.weather?.[0]?.main || 'Unknown';

      const weatherData = {
        location: user?.location || 'Unknown',
        temperature: current.temp,
        condition: conditionMain,
        humidity: current.humidity,
        windSpeed: Math.round(current.wind_speed * 3.6),
        icon: current.weather?.[0]?.icon || 'partly-sunny',
        needsAI: false
      };

      // Process 5-day forecast
      const forecastData = apiResult.daily?.slice(1, 6).map((day, index) => {
        const date = new Date();
        date.setDate(date.getDate() + index + 1);
        
        return {
          date: date.toLocaleDateString('en-US', { weekday: 'short' }),
          temp: {
            max: Math.round(day.temp.max),
            min: Math.round(day.temp.min)
          },
          condition: day.weather?.[0]?.main || 'Unknown',
          icon: day.weather?.[0]?.icon || 'partly-sunny',
          rain: day.rain?.['1h'] || 0
        };
      }) || [];

      setWeather(weatherData);
      setForecast(forecastData);
      await getWeatherBasedAdvice(weatherData);
      setLoading(false);
    } catch (err) {
      console.error('Weather fetch error:', err);
      setError(err.message || 'Failed to fetch weather data');
      setLoading(false);
    }
  };

  const getWeatherBasedAdvice = async (weatherData) => {
    try {
      setLoadingAdvice(true);
      
      // Use real weather tools service for irrigation advice
      const WeatherToolsService = (await import('../services/WeatherToolsService')).default;
      
      if (user?.coordinates) {
        const { latitude, longitude } = user.coordinates;
        const cropType = user?.crops?.[0] || 'wheat';
        
        const advice = await WeatherToolsService.getIrrigationAdvice(
          latitude, 
          longitude, 
          cropType, 
          'loam'
        );
        
        if (advice.success) {
          setAiAdvice({
            analysis: advice.recommendation.message,
            source: 'weather-tools-service',
            data: advice.data
          });
        } else {
          throw new Error(advice.error);
        }
      } else {
        // If no coordinates, get weather alerts based on location
        const alerts = await WeatherToolsService.getFarmingAlerts(28.6139, 77.2090, user?.crops || []);
        if (alerts.success) {
          setAiAdvice({
            analysis: alerts.summary,
            source: 'weather-alerts-service'
          });
        } else {
          throw new Error(alerts.error);
        }
      }
    } catch (error) {
      console.error('Error getting weather advice:', error);
  setAiAdvice(null);
    } finally {
      setLoadingAdvice(false);
    }
  };

  const getWeatherIcon = (condition) => {
    switch (condition?.toLowerCase()) {
      case 'sunny':
      case 'clear':
        return 'sunny-outline';
      case 'partly cloudy':
      case 'few clouds':
        return 'partly-sunny-outline';
      case 'cloudy':
      case 'clouds':
      case 'overcast':
        return 'cloud-outline';
      case 'rain':
      case 'light rain':
      case 'moderate rain':
        return 'rainy-outline';
      case 'heavy rain':
        return 'rainy';
      case 'thunderstorm':
      case 'storm':
        return 'thunderstorm-outline';
      case 'snow':
      case 'light snow':
        return 'snow-outline';
      case 'mist':
      case 'fog':
      case 'haze':
        return 'cloud-outline';
      case 'drizzle':
        return 'rainy-outline';
      case 'windy':
        return 'cloudy-outline';
      default:
        return 'partly-sunny-outline';
    }
  };

  const getWeatherColor = (condition) => {
    switch (condition?.toLowerCase()) {
      case 'sunny':
      case 'clear':
        return '#FFD700'; // Gold
      case 'partly cloudy':
      case 'few clouds':
        return '#FFA500'; // Orange
      case 'cloudy':
      case 'clouds':
      case 'overcast':
        return '#708090'; // Slate Gray
      case 'rain':
      case 'light rain':
      case 'moderate rain':
      case 'drizzle':
        return '#4682B4'; // Steel Blue
      case 'heavy rain':
        return '#1E90FF'; // Dodger Blue
      case 'thunderstorm':
      case 'storm':
        return '#483D8B'; // Dark Slate Blue
      case 'snow':
      case 'light snow':
        return '#B0E0E6'; // Powder Blue
      case 'mist':
      case 'fog':
      case 'haze':
        return '#A9A9A9'; // Dark Gray
      case 'windy':
        return '#87CEEB'; // Sky Blue
      default:
        return '#FFA500'; // Default Orange
    }
  };

  const getWeatherBackground = (condition) => {
    switch (condition?.toLowerCase()) {
      case 'sunny':
      case 'clear':
        return 'rgba(255, 215, 0, 0.1)'; // Light gold
      case 'partly cloudy':
      case 'few clouds':
        return 'rgba(255, 165, 0, 0.1)'; // Light orange
      case 'cloudy':
      case 'clouds':
      case 'overcast':
        return 'rgba(112, 128, 144, 0.1)'; // Light gray
      case 'rain':
      case 'light rain':
      case 'moderate rain':
      case 'drizzle':
      case 'heavy rain':
        return 'rgba(70, 130, 180, 0.1)'; // Light blue
      case 'thunderstorm':
      case 'storm':
        return 'rgba(72, 61, 139, 0.1)'; // Light purple
      case 'snow':
      case 'light snow':
        return 'rgba(176, 224, 230, 0.1)'; // Light powder blue
      case 'mist':
      case 'fog':
      case 'haze':
        return 'rgba(169, 169, 169, 0.1)'; // Light gray
      default:
        return 'rgba(255, 165, 0, 0.1)'; // Default light orange
    }
  };

  const getWeatherEmoji = (condition) => {
    switch (condition?.toLowerCase()) {
      case 'sunny':
      case 'clear':
        return '☀️';
      case 'partly cloudy':
      case 'few clouds':
        return '⛅';
      case 'cloudy':
      case 'clouds':
      case 'overcast':
        return '☁️';
      case 'rain':
      case 'light rain':
      case 'moderate rain':
      case 'drizzle':
        return '🌧️';
      case 'heavy rain':
        return '🌦️';
      case 'thunderstorm':
      case 'storm':
        return '⛈️';
      case 'snow':
      case 'light snow':
        return '❄️';
      case 'mist':
      case 'fog':
      case 'haze':
        return '🌫️';
      case 'windy':
        return '💨';
      default:
        return '🌤️';
    }
  };

  const formatDate = (dateString) => {
    const today = new Date().toDateString();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (dateString === today) return 'Today';
    if (dateString === tomorrow.toDateString()) return 'Tomorrow';
    return dateString;
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>{t('loading')}</Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="cloud-offline" size={48} color={colors.textSecondary} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchWeatherData}>
            <Text style={styles.retryText}>{t('retry')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Ionicons name="partly-sunny" size={20} color={colors.primary} />
          <Text style={styles.title}>{t('weather')}</Text>
          {weather?.needsAI && (
            <View style={styles.aiTag}>
              <Text style={styles.aiTagText}>{t('needsAI')}</Text>
            </View>
          )}
        </View>
        <TouchableOpacity onPress={fetchWeatherData}>
          <Ionicons name="refresh" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={[styles.weatherContent, { backgroundColor: getWeatherBackground(weather?.condition) }]}>
        <View style={styles.mainWeather}>
          <View style={styles.temperatureContainer}>
            <View style={styles.weatherIconContainer}>
              <Text style={styles.weatherEmoji}>{getWeatherEmoji(weather?.condition)}</Text>
              <Ionicons
                name={getWeatherIcon(weather?.condition)}
                size={32}
                color={getWeatherColor(weather?.condition)}
                style={styles.weatherIcon}
              />
            </View>
            <Text style={styles.temperature}>{weather?.temperature}°C</Text>
          </View>
          <View style={styles.weatherDetails}>
            <Text style={styles.condition}>{weather?.condition}</Text>
            <Text style={styles.location}>{weather?.location}</Text>
          </View>
        </View>

        <View style={styles.weatherStats}>
          <View style={styles.statItem}>
            <Ionicons name="water" size={16} color={colors.info} />
            <Text style={styles.statLabel}>{t('humidity')}</Text>
            <Text style={styles.statValue}>{weather?.humidity}%</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="leaf" size={16} color={colors.success} />
            <Text style={styles.statLabel}>{t('windSpeed')}</Text>
            <Text style={styles.statValue}>{weather?.windSpeed} km/h</Text>
          </View>
        </View>
      </View>

      {/* 5-Day Forecast */}
      {forecast.length > 0 && (
        <View style={styles.forecastSection}>
          <Text style={styles.forecastTitle}>{t('fiveDayForecast') || '5-Day Forecast'}</Text>
          <View style={styles.forecastContainer}>
            {forecast.map((day, index) => (
              <View key={index} style={styles.forecastItem}>
                <Text style={styles.forecastDay}>{day.date}</Text>
                <View style={styles.forecastIconContainer}>
                  <Text style={styles.forecastEmoji}>{getWeatherEmoji(day.condition)}</Text>
                  <Ionicons
                    name={getWeatherIcon(day.condition)}
                    size={16}
                    color={getWeatherColor(day.condition)}
                    style={styles.forecastIcon}
                  />
                </View>
                <View style={styles.forecastTemps}>
                  <Text style={styles.forecastTempMax}>{day.temp.max}°</Text>
                  <Text style={styles.forecastTempMin}>{day.temp.min}°</Text>
                </View>
                {day.rain > 0 && (
                  <View style={styles.rainIndicator}>
                    <Ionicons name="water" size={10} color={colors.info} />
                    <Text style={styles.rainText}>{Math.round(day.rain)}mm</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>
      )}

      {/* AI-Powered Farming Advice */}
      <View style={styles.farmingTip}>
  <Ionicons name={aiAdvice?.source === 'groq-weather-agent' ? 'hardware-chip' : 'bulb'} size={16} color={colors.warning} />
        <View style={styles.tipContent}>
          {loadingAdvice ? (
            <Text style={styles.tipText}>{t('processing')}</Text>
          ) : aiAdvice ? (
            <>
              <Text style={styles.tipText}>
                {aiAdvice.analysis || aiAdvice.recommendations?.join('. ') || 'AI analysis complete'}
              </Text>
              {aiAdvice.source === 'groq-weather-agent' && (
                <Text style={styles.aiSourceText}>🤖 Powered by Groq AI</Text>
              )}
            </>
          ) : null}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: colors.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginLeft: 8,
  },
  aiTag: {
    backgroundColor: colors.warning,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginLeft: 8,
  },
  aiTagText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    marginTop: 8,
    color: colors.textSecondary,
  },
  errorContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  errorText: {
    color: colors.danger,
    marginTop: 8,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 8,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  weatherContent: {
    marginBottom: 16,
    borderRadius: 12,
    padding: 8,
  },
  mainWeather: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  temperatureContainer: {
    alignItems: 'center',
    marginRight: 16,
  },
  weatherIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  weatherEmoji: {
    fontSize: 32,
    position: 'absolute',
    top: -8,
    left: -8,
    zIndex: 1,
  },
  weatherIcon: {
    opacity: 0.7,
  },
  temperature: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginTop: 8,
  },
  weatherDetails: {
    flex: 1,
  },
  condition: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  location: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  weatherStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: 2,
  },
  forecastSection: {
    marginBottom: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.08)',
  },
  forecastTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  forecastContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  forecastItem: {
    alignItems: 'center',
    flex: 1,
    paddingVertical: 8,
  },
  forecastDay: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '500',
    marginBottom: 6,
  },
  forecastIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: 6,
    height: 24,
  },
  forecastEmoji: {
    fontSize: 18,
    position: 'absolute',
    top: -2,
    left: -2,
    zIndex: 1,
  },
  forecastIcon: {
    opacity: 0.6,
  },
  forecastTemps: {
    alignItems: 'center',
  },
  forecastTempMax: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  forecastTempMin: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  rainIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    backgroundColor: 'rgba(135, 206, 235, 0.1)',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  rainText: {
    fontSize: 9,
    color: colors.info,
    marginLeft: 2,
    fontWeight: '500',
  },
  farmingTip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 202, 58, 0.1)',
    padding: 12,
    borderRadius: 8,
  },
  tipContent: {
    flex: 1,
    marginLeft: 8,
  },
  tipText: {
    fontSize: 12,
    color: colors.textPrimary,
    lineHeight: 16,
  },
  aiSourceText: {
    fontSize: 10,
    color: colors.success,
    marginTop: 4,
    fontWeight: '600',
  },
});

export default WeatherCard;