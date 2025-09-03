/**
 * Carbon Calculator Service
 * Provides simple carbon footprint estimation for agricultural activities
 */

/**
 * Calculate annual carbon sequestration/avoided emissions based on land size and crop type
 * @param {number} landSize - Size of land in hectares
 * @param {string} cropType - Type of crop being grown
 * @returns {object} Object containing total CO2 equivalent and factor used
 */
export function calculateCarbon(landSize, cropType) {
  // Validate inputs
  if (!landSize || landSize <= 0) {
    throw new Error('Land size must be a positive number');
  }

  if (!cropType || typeof cropType !== 'string') {
    throw new Error('Crop type must be provided as a string');
  }

  // Carbon sequestration factors (tons CO₂e per hectare per year)
  const carbonFactors = {
    rice: 3,
    agroforestry: 5,
    default: 2
  };

  // Normalize crop type for lookup
  const normalizedCropType = cropType.toLowerCase().trim();
  
  // Determine factor to use
  let factor;
  let factorSource;
  
  if (normalizedCropType.includes('rice')) {
    factor = carbonFactors.rice;
    factorSource = 'Rice cultivation';
  } else if (normalizedCropType.includes('agroforestry') || 
             normalizedCropType.includes('agro-forestry') ||
             normalizedCropType.includes('tree')) {
    factor = carbonFactors.agroforestry;
    factorSource = 'Agroforestry system';
  } else {
    factor = carbonFactors.default;
    factorSource = 'General agriculture';
  }

  // Calculate total carbon impact
  const totalCO2 = landSize * factor;

  return {
    totalCO2: Number(totalCO2.toFixed(2)),
    factor: factor,
    factorSource: factorSource,
    landSize: landSize,
    cropType: cropType
  };
}

/**
 * Format carbon calculation result into user-friendly message
 * @param {object} result - Result from calculateCarbon function
 * @returns {string} Formatted message for display
 */
export function formatCarbonResult(result) {
  const { totalCO2, factorSource, landSize, cropType } = result;
  
  return `🌱 Your ${landSize} hectare${landSize > 1 ? 's' : ''} of ${cropType} could sequester approximately ${totalCO2} tons of CO₂ equivalent per year.\n\n📊 Calculation based on: ${factorSource} (${result.factor} tons CO₂e/hectare/year)`;
}

/**
 * Get available crop types with their factors for reference
 * @returns {array} Array of crop information objects
 */
export function getCropFactors() {
  return [
    { name: 'Rice', factor: 3, description: 'Traditional rice cultivation' },
    { name: 'Agroforestry', factor: 5, description: 'Tree-crop integration systems' },
    { name: 'Other crops', factor: 2, description: 'General agricultural practices' }
  ];
}
