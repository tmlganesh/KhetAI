import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit';
import { colors } from '../styles/colors';
import { spacing } from '../styles/layout';
import { getSampleFarmerData } from '../services/FarmerDataTemplate';
import { calculateCarbon, formatCarbonResult } from '../services/CarbonCalculatorService';
import { 
  getNDVIMock, 
  getSatelliteImageMock, 
  getLandUseClassificationMock,
  getWeatherCorrelationMock 
} from '../services/RemoteSensingMockService';

const { width: screenWidth } = Dimensions.get('window');

/**
 * Verification Dashboard Screen
 * Displays current user's verification data including carbon calculations,
 * satellite imagery, and NDVI analysis for MRV demonstration
 */
export default function VerificationDashboardScreen({ navigation }) {
  const [userFarmerData, setUserFarmerData] = useState(null);
  const [carbonData, setCarbonData] = useState(null);
  const [ndviData, setNdviData] = useState(null);
  const [satelliteData, setSatelliteData] = useState(null);
  const [landUseData, setLandUseData] = useState(null);
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load current user's farmer data
    loadUserDashboardData();
  }, []);

  const loadUserDashboardData = async () => {
    setLoading(true);

    try {
      // Get current user's farmer profile data
      // In a real app, this would come from user context or API
      const currentUserData = {
        farmerId: "IN001234",
        name: "Current User", // This would come from user context
        location: {
          lat: 28.6139,
          lon: 77.2090,
          district: "User District",
          state: "User State"
        },
        landSize: 2.5, // This would come from user's profile
        cropType: "rice", // This would come from user's current crop data
        practice: "organic",
        year: 2025,
        carbonSequestration: 0, // Will be calculated
        verificationStatus: "pending"
      };

      setUserFarmerData(currentUserData);

      // Calculate carbon sequestration for user's data
      const carbon = calculateCarbon(currentUserData.landSize, currentUserData.cropType);
      setCarbonData(carbon);

      // Get mock satellite and NDVI data for user's farm
      const ndvi = getNDVIMock(currentUserData.location);
      setNdviData(ndvi);

      const satellite = getSatelliteImageMock(currentUserData.location);
      setSatelliteData(satellite);

      const landUse = getLandUseClassificationMock(currentUserData.location);
      setLandUseData(landUse);

      const weather = getWeatherCorrelationMock(currentUserData.location);
      setWeatherData(weather);

    } catch (error) {
      Alert.alert('Error', 'Failed to load dashboard data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const renderUserProfile = () => (
    <View style={styles.profileContainer}>
      <Text style={styles.sectionTitle}>
        <Ionicons name="person" size={20} color={colors.primary} /> My Farm Profile
      </Text>
      {userFarmerData && (
        <View style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <View style={styles.avatarContainer}>
              <Ionicons name="person-circle" size={50} color={colors.primary} />
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.farmerName}>{userFarmerData.name}</Text>
              <Text style={styles.farmerId}>Farmer ID: {userFarmerData.farmerId}</Text>
              <Text style={styles.farmerLocation}>
                📍 {userFarmerData.location.district}, {userFarmerData.location.state}
              </Text>
            </View>
            <View style={[styles.statusBadge, getStatusBadgeStyle(userFarmerData.verificationStatus)]}>
              <Text style={styles.statusText}>{userFarmerData.verificationStatus}</Text>
            </View>
          </View>
          
          <View style={styles.farmDetails}>
            <View style={styles.detailRow}>
              <View style={styles.detailItem}>
                <Ionicons name="resize" size={16} color={colors.primary} />
                <Text style={styles.detailLabel}>Land Size</Text>
                <Text style={styles.detailValue}>{userFarmerData.landSize} ha</Text>
              </View>
              <View style={styles.detailItem}>
                <Ionicons name="leaf" size={16} color={colors.primary} />
                <Text style={styles.detailLabel}>Crop Type</Text>
                <Text style={styles.detailValue}>{userFarmerData.cropType}</Text>
              </View>
              <View style={styles.detailItem}>
                <Ionicons name="earth" size={16} color={colors.primary} />
                <Text style={styles.detailLabel}>Practice</Text>
                <Text style={styles.detailValue}>{userFarmerData.practice}</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );

  const renderCarbonSummary = () => {
    if (!carbonData || !userFarmerData) return null;

    return (
      <View style={styles.summaryContainer}>
        <Text style={styles.sectionTitle}>
          <Ionicons name="leaf" size={20} color={colors.primary} /> My Carbon Impact
        </Text>
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{carbonData.totalCO2}</Text>
              <Text style={styles.summaryLabel}>tons CO₂e/year</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{userFarmerData.landSize}</Text>
              <Text style={styles.summaryLabel}>hectares</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{carbonData.factor}</Text>
              <Text style={styles.summaryLabel}>factor applied</Text>
            </View>
          </View>
          <Text style={styles.summaryDescription}>
            {formatCarbonResult(carbonData)}
          </Text>
        </View>
      </View>
    );
  };

  const renderSatelliteImage = () => {
    if (!satelliteData) return null;

    return (
      <View style={styles.imageContainer}>
        <Text style={styles.sectionTitle}>
          <Ionicons name="globe" size={20} color={colors.primary} /> My Farm Satellite View
        </Text>
        <View style={styles.imageCard}>
          <Image source={{ uri: satelliteData.imageUrl }} style={styles.satelliteImage} />
          <View style={styles.imageMetadata}>
            <Text style={styles.metadataText}>
              📅 {satelliteData.acquisitionDate} • ☁️ {satelliteData.cloudCover}% cloud cover
            </Text>
            <Text style={styles.metadataText}>
              📍 {userFarmerData?.location.lat.toFixed(4)}, {userFarmerData?.location.lon.toFixed(4)}
            </Text>
            <Text style={styles.metadataSource}>{satelliteData.dataSource}</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderNDVIChart = () => {
    if (!ndviData) return null;

    const chartData = {
      labels: ndviData.timeSeries.map(item => item.month),
      datasets: [{
        data: ndviData.timeSeries.map(item => item.ndvi),
        color: (opacity = 1) => `rgba(46, 125, 50, ${opacity})`,
        strokeWidth: 3
      }]
    };

    return (
      <View style={styles.chartContainer}>
        <Text style={styles.sectionTitle}>
          <Ionicons name="analytics" size={20} color={colors.primary} /> My Crop Health (NDVI)
        </Text>
        <View style={styles.chartCard}>
          <LineChart
            data={chartData}
            width={screenWidth - 40}
            height={220}
            chartConfig={{
              backgroundColor: colors.cardBackground,
              backgroundGradientFrom: colors.cardBackground,
              backgroundGradientTo: colors.cardBackground,
              decimalPlaces: 2,
              color: (opacity = 1) => `rgba(46, 125, 50, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              style: {
                borderRadius: 16
              },
              propsForDots: {
                r: "4",
                strokeWidth: "2",
                stroke: colors.primary
              }
            }}
            bezier
            style={styles.chart}
          />
          <View style={styles.ndviSummary}>
            <View style={styles.ndviStat}>
              <Text style={styles.ndviValue}>{ndviData.averageNDVI}</Text>
              <Text style={styles.ndviLabel}>Average NDVI</Text>
            </View>
            <View style={styles.ndviStat}>
              <Text style={[styles.ndviValue, getHealthStatusColor(ndviData.interpretation.healthStatus)]}>
                {ndviData.interpretation.healthStatus}
              </Text>
              <Text style={styles.ndviLabel}>Health Status</Text>
            </View>
            <View style={styles.ndviStat}>
              <Text style={styles.ndviValue}>{ndviData.interpretation.trend}</Text>
              <Text style={styles.ndviLabel}>Trend</Text>
            </View>
          </View>
          <Text style={styles.interpretationText}>
            {ndviData.interpretation.description}
          </Text>
          
          {ndviData.interpretation.recommendations && (
            <View style={styles.recommendationsContainer}>
              <Text style={styles.recommendationsTitle}>📋 Recommendations for your farm:</Text>
              {ndviData.interpretation.recommendations.map((recommendation, index) => (
                <Text key={index} style={styles.recommendationItem}>
                  • {recommendation}
                </Text>
              ))}
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderLandUseAnalysis = () => {
    if (!landUseData) return null;

    return (
      <View style={styles.landUseContainer}>
        <Text style={styles.sectionTitle}>
          <Ionicons name="map" size={20} color={colors.primary} /> My Land Use Analysis
        </Text>
        <View style={styles.landUseCard}>
          {Object.entries(landUseData.landUseDistribution).map(([landType, percentage]) => (
            <View key={landType} style={styles.landUseItem}>
              <View style={styles.landUseRow}>
                <Text style={styles.landUseType}>{landType.charAt(0).toUpperCase() + landType.slice(1)}</Text>
                <Text style={styles.landUsePercentage}>{percentage}%</Text>
              </View>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${percentage}%` }]} />
              </View>
            </View>
          ))}
          <Text style={styles.dominantText}>
            Your dominant land use: <Text style={styles.dominantValue}>{landUseData.dominantLandUse}</Text>
          </Text>
          <Text style={styles.confidenceText}>
            Analysis confidence: <Text style={styles.confidenceValue}>{landUseData.confidence}%</Text>
          </Text>
        </View>
      </View>
    );
  };

  const renderWeatherCorrelation = () => {
    if (!weatherData) return null;

    return (
      <View style={styles.weatherContainer}>
        <Text style={styles.sectionTitle}>
          <Ionicons name="partly-sunny" size={20} color={colors.primary} /> Weather Impact on My Farm
        </Text>
        <View style={styles.weatherCard}>
          {Object.entries(weatherData.correlationFactors).map(([factor, data]) => (
            <View key={factor} style={styles.correlationItem}>
              <Text style={styles.correlationFactor}>{factor.charAt(0).toUpperCase() + factor.slice(1)}</Text>
              <Text style={styles.correlationValue}>
                {data.correlation > 0 ? '+' : ''}{(data.correlation * 100).toFixed(0)}%
              </Text>
              <Text style={styles.correlationImpact}>{data.impact}</Text>
            </View>
          ))}
          
          <View style={styles.riskAssessment}>
            <Text style={styles.riskTitle}>🚨 Current Risk Assessment for your farm:</Text>
            {Object.entries(weatherData.weatherRisk).map(([risk, level]) => (
              <View key={risk} style={styles.riskItem}>
                <Text style={styles.riskType}>{risk.charAt(0).toUpperCase() + risk.slice(1)}:</Text>
                <Text style={[styles.riskLevel, getRiskLevelColor(level)]}>{level}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    );
  };

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'verified': return { backgroundColor: '#4CAF50' };
      case 'pending': return { backgroundColor: '#FF9800' };
      case 'under_review': return { backgroundColor: '#2196F3' };
      case 'rejected': return { backgroundColor: '#F44336' };
      default: return { backgroundColor: '#9E9E9E' };
    }
  };

  const getHealthStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'excellent': return { color: '#4CAF50' };
      case 'good': return { color: '#8BC34A' };
      case 'moderate': return { color: '#FF9800' };
      case 'poor': return { color: '#FF5722' };
      case 'critical': return { color: '#F44336' };
      default: return { color: colors.text };
    }
  };

  const getRiskLevelColor = (level) => {
    switch (level.toLowerCase()) {
      case 'low': return { color: '#4CAF50' };
      case 'medium': return { color: '#FF9800' };
      case 'high': return { color: '#F44336' };
      default: return { color: colors.text };
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading your dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>My Farm Dashboard</Text>
        <Text style={styles.subtitle}>Personal MRV (Monitoring, Reporting, Verification)</Text>
      </View>

      {renderUserProfile()}
      {renderCarbonSummary()}
      {renderSatelliteImage()}
      {renderNDVIChart()}
      {renderLandUseAnalysis()}
      {renderWeatherCorrelation()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: 16,
    color: colors.textSecondary,
  },
  header: {
    backgroundColor: colors.cardBackground,
    padding: spacing.lg,
    paddingTop: spacing.xl,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  selectorContainer: {
    padding: spacing.lg,
  },
  profileContainer: {
    padding: spacing.lg,
  },
  profileCard: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: spacing.lg,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatarContainer: {
    marginRight: spacing.md,
  },
  profileInfo: {
    flex: 1,
  },
  farmDetails: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  detailItem: {
    alignItems: 'center',
    flex: 1,
  },
  detailLabel: {
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: 2,
    textAlign: 'center',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.primary,
    marginTop: 2,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.md,
  },
  farmerScroll: {
    marginTop: spacing.sm,
  },
  farmerCard: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: spacing.md,
    marginRight: spacing.md,
    minWidth: 160,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  selectedFarmerCard: {
    borderColor: colors.primary,
    transform: [{ scale: 1.02 }],
  },
  farmerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  farmerId: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  farmerLocation: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  statusBadge: {
    borderRadius: 8,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  summaryContainer: {
    padding: spacing.lg,
    paddingTop: 0,
  },
  summaryCard: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: spacing.lg,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary,
  },
  summaryLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  summaryDescription: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  imageContainer: {
    padding: spacing.lg,
    paddingTop: 0,
  },
  imageCard: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  satelliteImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  imageMetadata: {
    padding: spacing.md,
  },
  metadataText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  metadataSource: {
    fontSize: 10,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  chartContainer: {
    padding: spacing.lg,
    paddingTop: 0,
  },
  chartCard: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: spacing.md,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  chart: {
    borderRadius: 16,
  },
  ndviSummary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  ndviStat: {
    alignItems: 'center',
  },
  ndviValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  ndviLabel: {
    fontSize: 10,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  interpretationText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.sm,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  landUseContainer: {
    padding: spacing.lg,
    paddingTop: 0,
  },
  landUseCard: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: spacing.lg,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  landUseItem: {
    marginBottom: spacing.md,
  },
  landUseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  landUseType: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  landUsePercentage: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: 'bold',
  },
  progressBar: {
    height: 6,
    backgroundColor: colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  dominantText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  dominantValue: {
    fontWeight: 'bold',
    color: colors.primary,
  },
  confidenceText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  confidenceValue: {
    fontWeight: 'bold',
    color: colors.primary,
  },
  recommendationsContainer: {
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: `${colors.primary}10`,
    borderRadius: 8,
  },
  recommendationsTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  recommendationItem: {
    fontSize: 11,
    color: colors.text,
    marginBottom: 2,
    lineHeight: 16,
  },
  riskAssessment: {
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: `${colors.primary}05`,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
  riskTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  riskItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  riskType: {
    fontSize: 12,
    color: colors.text,
    fontWeight: '500',
  },
  riskLevel: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  weatherContainer: {
    padding: spacing.lg,
    paddingTop: 0,
  },
  weatherCard: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: spacing.lg,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  correlationItem: {
    marginBottom: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  correlationFactor: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  correlationValue: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: 'bold',
    marginBottom: spacing.xs,
  },
  correlationImpact: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
  },
});
