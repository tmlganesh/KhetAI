import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActionSheetIOS
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import * as Clipboard from 'expo-clipboard';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { colors } from '../styles/colors';
import { spacing } from '../styles/layout';
import { calculateCarbon, formatCarbonResult, getCropFactors } from '../services/CarbonCalculatorService';
import { exportFarmerDataJSON, exportFarmerDataCSV, generateFarmerId } from '../services/FarmerDataTemplate';

export default function CarbonCalculatorScreen({ navigation }) {
  const { t } = useTranslation();
  const [landSize, setLandSize] = useState('');
  const [cropType, setCropType] = useState('');
  const [result, setResult] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const handleCalculate = async () => {
    try {
      setIsCalculating(true);
      
      // Validate inputs
      if (!landSize.trim()) {
        Alert.alert('Input Required', 'Please enter the land size in hectares.');
        return;
      }
      
      if (!cropType.trim()) {
        Alert.alert('Input Required', 'Please enter the crop type.');
        return;
      }

      const parsedLandSize = parseFloat(landSize);
      if (isNaN(parsedLandSize) || parsedLandSize <= 0) {
        Alert.alert('Invalid Input', 'Please enter a valid positive number for land size.');
        return;
      }

      // Calculate carbon impact
      const calculationResult = calculateCarbon(parsedLandSize, cropType);
      setResult(calculationResult);

    } catch (error) {
      Alert.alert('Calculation Error', error.message || 'An error occurred during calculation.');
    } finally {
      setIsCalculating(false);
    }
  };

  const handleReset = () => {
    setLandSize('');
    setCropType('');
    setResult(null);
  };

  const handleExportResults = () => {
    if (!result) {
      Alert.alert('No Results', 'Please calculate carbon impact first before exporting.');
      return;
    }

    const options = ['Export as JSON', 'Export as CSV', 'Copy to Clipboard', 'Cancel'];
    
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options,
          cancelButtonIndex: 3,
        },
        (buttonIndex) => {
          switch (buttonIndex) {
            case 0:
              exportAsJSON();
              break;
            case 1:
              exportAsCSV();
              break;
            case 2:
              copyToClipboard();
              break;
          }
        }
      );
    } else {
      Alert.alert(
        'Export Results',
        'Choose export format:',
        [
          { text: 'JSON', onPress: exportAsJSON },
          { text: 'CSV', onPress: exportAsCSV },
          { text: 'Copy to Clipboard', onPress: copyToClipboard },
          { text: 'Cancel', style: 'cancel' }
        ]
      );
    }
  };

  const createFarmerDataObject = () => {
    return {
      farmerId: generateFarmerId(),
      name: "Sample Farmer",
      location: {
        lat: 28.6139,
        lon: 77.2090,
        district: "Sample District",
        state: "Sample State"
      },
      landSize: parseFloat(landSize),
      cropType: cropType.toLowerCase(),
      practice: "conventional",
      year: new Date().getFullYear(),
      carbonSequestration: result.totalCO2,
      verificationStatus: "calculated"
    };
  };

  const exportAsJSON = async () => {
    try {
      const farmerData = createFarmerDataObject();
      const jsonContent = exportFarmerDataJSON(farmerData);
      
      const fileName = `carbon_calculation_${new Date().toISOString().split('T')[0]}.json`;
      const fileUri = FileSystem.documentDirectory + fileName;
      
      await FileSystem.writeAsStringAsync(fileUri, jsonContent);
      
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'application/json',
          dialogTitle: 'Export Carbon Calculation (JSON)'
        });
      } else {
        Alert.alert('Success', `File saved as ${fileName}`);
      }
    } catch (error) {
      Alert.alert('Export Error', 'Failed to export as JSON: ' + error.message);
    }
  };

  const exportAsCSV = async () => {
    try {
      const farmerData = createFarmerDataObject();
      const csvContent = exportFarmerDataCSV(farmerData);
      
      const fileName = `carbon_calculation_${new Date().toISOString().split('T')[0]}.csv`;
      const fileUri = FileSystem.documentDirectory + fileName;
      
      await FileSystem.writeAsStringAsync(fileUri, csvContent);
      
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'text/csv',
          dialogTitle: 'Export Carbon Calculation (CSV)'
        });
      } else {
        Alert.alert('Success', `File saved as ${fileName}`);
      }
    } catch (error) {
      Alert.alert('Export Error', 'Failed to export as CSV: ' + error.message);
    }
  };

  const copyToClipboard = async () => {
    try {
      const farmerData = createFarmerDataObject();
      const exportText = `Carbon Calculation Results
      
Land Size: ${farmerData.landSize} hectares
Crop Type: ${farmerData.cropType}
Carbon Sequestration: ${farmerData.carbonSequestration} tons CO₂e/year
Factor Applied: ${result.factor} tons CO₂e/hectare/year
Calculation Date: ${new Date().toLocaleDateString()}

${formatCarbonResult(result)}`;

      await Clipboard.setStringAsync(exportText);
      Alert.alert('Copied!', 'Carbon calculation results copied to clipboard.');
    } catch (error) {
      Alert.alert('Copy Error', 'Failed to copy to clipboard: ' + error.message);
    }
  };

  const navigateToVerificationDashboard = () => {
    navigation.navigate('VerificationDashboard');
  };

  const cropFactors = getCropFactors();

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons name="leaf" size={32} color={colors.primary} />
          </View>
          <Text style={styles.title}>Carbon Calculator</Text>
          <Text style={styles.subtitle}>
            Estimate your farm's annual carbon sequestration potential
          </Text>
        </View>

        {/* Input Form */}
        <View style={styles.formContainer}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>
              <Ionicons name="map" size={16} color={colors.primary} /> Land Size
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Enter size in hectares (e.g., 2.5)"
              value={landSize}
              onChangeText={setLandSize}
              keyboardType="numeric"
              placeholderTextColor={colors.textSecondary}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>
              <Ionicons name="nutrition" size={16} color={colors.primary} /> Crop Type
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Enter crop type (e.g., Rice, Wheat, Agroforestry)"
              value={cropType}
              onChangeText={setCropType}
              placeholderTextColor={colors.textSecondary}
            />
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.calculateButton]}
              onPress={handleCalculate}
              disabled={isCalculating}
            >
              <Text style={styles.buttonText}>
                {isCalculating ? 'Calculating...' : 'Calculate Carbon Impact'}
              </Text>
              <Ionicons 
                name="calculator" 
                size={18} 
                color="#fff" 
                style={styles.buttonIcon} 
              />
            </TouchableOpacity>

            {result && (
              <>
                <TouchableOpacity
                  style={[styles.button, styles.exportButton]}
                  onPress={handleExportResults}
                >
                  <Text style={styles.exportButtonText}>Export Results</Text>
                  <Ionicons 
                    name="download" 
                    size={16} 
                    color={colors.primary} 
                    style={styles.buttonIcon} 
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.button, styles.resetButton]}
                  onPress={handleReset}
                >
                  <Text style={styles.resetButtonText}>Reset</Text>
                  <Ionicons 
                    name="refresh" 
                    size={16} 
                    color={colors.primary} 
                    style={styles.buttonIcon} 
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.button, styles.verificationButton]}
                  onPress={navigateToVerificationDashboard}
                >
                  <Text style={styles.verificationButtonText}>View Verification Dashboard</Text>
                  <Ionicons 
                    name="analytics" 
                    size={16} 
                    color="#fff" 
                    style={styles.buttonIcon} 
                  />
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        {/* Results */}
        {result && (
          <View style={styles.resultContainer}>
            <Text style={styles.resultTitle}>
              <Ionicons name="analytics" size={20} color={colors.primary} /> Results
            </Text>
            <View style={styles.resultCard}>
              <Text style={styles.resultText}>
                {formatCarbonResult(result)}
              </Text>
              <View style={styles.resultStats}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{result.totalCO2}</Text>
                  <Text style={styles.statLabel}>tons CO₂e/year</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{result.landSize}</Text>
                  <Text style={styles.statLabel}>hectares</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{result.factor}</Text>
                  <Text style={styles.statLabel}>factor used</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Reference Information */}
        <View style={styles.referenceContainer}>
          <Text style={styles.referenceTitle}>
            <Ionicons name="information-circle" size={18} color={colors.primary} /> 
            {' '}Reference Factors
          </Text>
          {cropFactors.map((crop, index) => (
            <View key={index} style={styles.referenceItem}>
              <Text style={styles.referenceCrop}>{crop.name}</Text>
              <Text style={styles.referenceFactor}>{crop.factor} tons CO₂e/hectare/year</Text>
              <Text style={styles.referenceDescription}>{crop.description}</Text>
            </View>
          ))}
          <Text style={styles.disclaimer}>
            * These are simplified estimates for demonstration purposes. 
            Actual carbon sequestration varies based on soil type, climate, farming practices, and other factors.
          </Text>
        </View>

        {/* MRV Dashboard Access */}
        <View style={styles.mrvContainer}>
          <TouchableOpacity
            style={styles.mrvButton}
            onPress={() => navigation.navigate('VerificationDashboard')}
          >
            <View style={styles.mrvButtonContent}>
              <Ionicons name="analytics" size={24} color={colors.primary} />
              <View style={styles.mrvTextContainer}>
                <Text style={styles.mrvButtonTitle}>Verification Dashboard</Text>
                <Text style={styles.mrvButtonSubtitle}>
                  View detailed MRV analysis with satellite data and NDVI insights
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.primary} />
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  headerIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: `${colors.primary}15`,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  formContainer: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...Platform.select({
      web: {
        boxShadow: `0px 2px 8px rgba(46, 125, 50, 0.1)`,
      },
      default: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
      },
    }),
  },
  inputContainer: {
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.background,
  },
  buttonContainer: {
    gap: spacing.md,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: 12,
    minHeight: 48,
  },
  calculateButton: {
    backgroundColor: colors.primary,
  },
  exportButton: {
    backgroundColor: colors.cardBackground,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  resetButton: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  verificationButton: {
    backgroundColor: colors.secondary || '#2E7D32',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  exportButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  verificationButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  buttonIcon: {
    marginLeft: spacing.sm,
  },
  resultContainer: {
    marginBottom: spacing.lg,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.md,
  },
  resultCard: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: spacing.lg,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    ...Platform.select({
      web: {
        boxShadow: `0px 2px 8px rgba(46, 125, 50, 0.1)`,
      },
      default: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
      },
    }),
  },
  resultText: {
    fontSize: 16,
    color: colors.text,
    lineHeight: 24,
    marginBottom: spacing.lg,
  },
  resultStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  referenceContainer: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: spacing.lg,
    ...Platform.select({
      web: {
        boxShadow: `0px 2px 8px rgba(46, 125, 50, 0.1)`,
      },
      default: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
      },
    }),
  },
  referenceTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.md,
  },
  referenceItem: {
    marginBottom: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  referenceCrop: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  referenceFactor: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  referenceDescription: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  disclaimer: {
    fontSize: 12,
    color: colors.textSecondary,
    fontStyle: 'italic',
    lineHeight: 16,
    marginTop: spacing.sm,
  },
  mrvContainer: {
    padding: spacing.lg,
    paddingTop: 0,
  },
  mrvButton: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: spacing.lg,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  mrvButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mrvTextContainer: {
    flex: 1,
    marginLeft: spacing.md,
  },
  mrvButtonTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  mrvButtonSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
  },
});
