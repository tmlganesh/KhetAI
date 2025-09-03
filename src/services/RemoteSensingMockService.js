/**
 * Remote Sensing Mock Service
 * Provides mock satellite data for MRV (Monitoring, Reporting, Verification) demonstration
 * Note: This is a prototype service with placeholder data only
 */

/**
 * Generate mock NDVI (Normalized Difference Vegetation Index) data
 * @param {Object} farmLocation - Farm location with lat, lon coordinates
 * @returns {Object} Mock NDVI data with time series values
 */
export function getNDVIMock(farmLocation) {
  // Validate input
  if (!farmLocation || typeof farmLocation.lat !== 'number' || typeof farmLocation.lon !== 'number') {
    throw new Error('Valid farm location with lat and lon coordinates required');
  }

  // Generate mock NDVI values (0.0 to 1.0 scale)
  // Higher values indicate healthier vegetation
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  // Simulate seasonal NDVI pattern for agricultural areas
  const baseNDVI = [
    0.3, 0.35, 0.5, 0.7, 0.85, 0.9,  // Jan-Jun (growing season)
    0.95, 0.85, 0.7, 0.5, 0.4, 0.32  // Jul-Dec (harvest/post-harvest)
  ];

  // Add some location-based variation
  const latVariation = Math.sin(farmLocation.lat * Math.PI / 180) * 0.1;
  const lonVariation = Math.cos(farmLocation.lon * Math.PI / 180) * 0.05;

  const ndviData = baseNDVI.map((value, index) => {
    // Add variation and ensure values stay within 0-1 range
    const adjustedValue = Math.max(0, Math.min(1, 
      value + latVariation + lonVariation + (Math.random() * 0.1 - 0.05)
    ));
    
    return {
      month: months[index],
      ndvi: Number(adjustedValue.toFixed(3)),
      date: `2025-${String(index + 1).padStart(2, '0')}-15`
    };
  });

  return {
    farmLocation: farmLocation,
    dataSource: "Mock Satellite Data",
    resolution: "30m (Landsat-like)",
    acquisitionPeriod: "2025",
    averageNDVI: Number((ndviData.reduce((sum, item) => sum + item.ndvi, 0) / ndviData.length).toFixed(3)),
    maxNDVI: Math.max(...ndviData.map(item => item.ndvi)),
    minNDVI: Math.min(...ndviData.map(item => item.ndvi)),
    timeSeries: ndviData,
    interpretation: getNDVIInterpretation(ndviData)
  };
}

/**
 * Get satellite image URL (mock/placeholder)
 * @param {Object} farmLocation - Farm location with lat, lon coordinates
 * @param {number} zoomLevel - Zoom level for the image (default: 15)
 * @returns {Object} Mock satellite image data
 */
export function getSatelliteImageMock(farmLocation, zoomLevel = 15) {
  // Validate input
  if (!farmLocation || typeof farmLocation.lat !== 'number' || typeof farmLocation.lon !== 'number') {
    throw new Error('Valid farm location with lat and lon coordinates required');
  }

  // Use placeholder services for demonstration
  // In production, this would connect to actual satellite imagery APIs
  const placeholderImages = [
    "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&h=600", // Farm field
    "https://images.unsplash.com/photo-1586771107445-d3ca888129ff?w=800&h=600", // Agricultural land
    "https://images.unsplash.com/photo-1560493676-04071c5f467b?w=800&h=600", // Rice fields
    "https://images.unsplash.com/photo-1592982175005-75709b8db636?w=800&h=600", // Green farmland
  ];

  // Select image based on location (deterministic)
  const imageIndex = Math.floor(Math.abs(farmLocation.lat + farmLocation.lon) * 1000) % placeholderImages.length;

  return {
    imageUrl: placeholderImages[imageIndex],
    location: farmLocation,
    zoomLevel: zoomLevel,
    dataSource: "Mock Satellite Imagery",
    resolution: "High Resolution (1m per pixel)",
    acquisitionDate: "2025-08-15",
    cloudCover: Math.floor(Math.random() * 20), // 0-20% cloud cover
    metadata: {
      satellite: "Mock-Sat-1",
      sensor: "Multispectral Imager",
      bands: ["Red", "Green", "Blue", "Near-Infrared"],
      coordinateSystem: "WGS84"
    },
    analysisReady: true
  };
}

/**
 * Generate mock land use classification data
 * @param {Object} farmLocation - Farm location with lat, lon coordinates
 * @returns {Object} Mock land use analysis
 */
export function getLandUseClassificationMock(farmLocation) {
  // Validate input
  if (!farmLocation || typeof farmLocation.lat !== 'number' || typeof farmLocation.lon !== 'number') {
    throw new Error('Valid farm location with lat and lon coordinates required');
  }

  // Generate mock land use percentages
  const landUseClasses = {
    cropland: 65 + Math.random() * 20,
    grassland: 10 + Math.random() * 10,
    forest: 5 + Math.random() * 15,
    water: 2 + Math.random() * 5,
    settlement: 3 + Math.random() * 8,
    barren: 2 + Math.random() * 5
  };

  // Normalize to 100%
  const total = Object.values(landUseClasses).reduce((sum, value) => sum + value, 0);
  Object.keys(landUseClasses).forEach(key => {
    landUseClasses[key] = Number((landUseClasses[key] / total * 100).toFixed(1));
  });

  return {
    farmLocation: farmLocation,
    dataSource: "Mock Land Use Classification",
    classificationDate: "2025-08-15",
    accuracy: "85%",
    landUseDistribution: landUseClasses,
    dominantLandUse: Object.keys(landUseClasses).reduce((a, b) => 
      landUseClasses[a] > landUseClasses[b] ? a : b
    ),
    confidence: Number((80 + Math.random() * 15).toFixed(1))
  };
}

/**
 * Get interpretation of NDVI values
 * @param {Array} ndviData - Array of NDVI data points
 * @returns {Object} NDVI interpretation and health assessment
 */
function getNDVIInterpretation(ndviData) {
  const avgNDVI = ndviData.reduce((sum, item) => sum + item.ndvi, 0) / ndviData.length;
  
  let healthStatus, description, recommendations;
  
  if (avgNDVI > 0.8) {
    healthStatus = "Excellent";
    description = "Very healthy vegetation with dense canopy coverage";
    recommendations = ["Maintain current practices", "Monitor for optimal harvest timing"];
  } else if (avgNDVI > 0.6) {
    healthStatus = "Good";
    description = "Healthy vegetation with good growth patterns";
    recommendations = ["Continue monitoring", "Consider nutrient management optimization"];
  } else if (avgNDVI > 0.4) {
    healthStatus = "Moderate";
    description = "Moderate vegetation health, may need attention";
    recommendations = ["Check soil moisture", "Consider fertilizer application", "Monitor pest activity"];
  } else if (avgNDVI > 0.2) {
    healthStatus = "Poor";
    description = "Low vegetation health, intervention needed";
    recommendations = ["Investigate soil conditions", "Check irrigation systems", "Consider crop protection measures"];
  } else {
    healthStatus = "Critical";
    description = "Very low vegetation activity, immediate action required";
    recommendations = ["Emergency assessment needed", "Check for drought stress", "Consider replanting if necessary"];
  }

  return {
    healthStatus,
    description,
    recommendations,
    averageValue: Number(avgNDVI.toFixed(3)),
    trend: calculateNDVITrend(ndviData)
  };
}

/**
 * Calculate NDVI trend over time
 * @param {Array} ndviData - Array of NDVI data points
 * @returns {string} Trend description
 */
function calculateNDVITrend(ndviData) {
  if (ndviData.length < 2) return "Insufficient data";
  
  const firstHalf = ndviData.slice(0, Math.floor(ndviData.length / 2));
  const secondHalf = ndviData.slice(Math.floor(ndviData.length / 2));
  
  const firstAvg = firstHalf.reduce((sum, item) => sum + item.ndvi, 0) / firstHalf.length;
  const secondAvg = secondHalf.reduce((sum, item) => sum + item.ndvi, 0) / secondHalf.length;
  
  const difference = secondAvg - firstAvg;
  
  if (difference > 0.1) return "Improving";
  if (difference < -0.1) return "Declining";
  return "Stable";
}

/**
 * Generate mock weather correlation data
 * @param {Object} farmLocation - Farm location with lat, lon coordinates
 * @returns {Object} Mock weather impact analysis
 */
export function getWeatherCorrelationMock(farmLocation) {
  // Validate input
  if (!farmLocation || typeof farmLocation.lat !== 'number' || typeof farmLocation.lon !== 'number') {
    throw new Error('Valid farm location with lat and lon coordinates required');
  }

  return {
    farmLocation: farmLocation,
    analysisDate: "2025-08-15",
    correlationFactors: {
      rainfall: {
        correlation: 0.75,
        impact: "High positive correlation with vegetation health"
      },
      temperature: {
        correlation: -0.45,
        impact: "Moderate negative correlation with extreme temperatures"
      },
      humidity: {
        correlation: 0.62,
        impact: "Moderate positive correlation with growth periods"
      }
    },
    weatherRisk: {
      drought: "Low",
      flood: "Medium",
      heatStress: "Low",
      pest: "Medium"
    },
    recommendations: [
      "Monitor rainfall patterns during critical growth phases",
      "Consider heat-resistant crop varieties for future seasons",
      "Implement water conservation practices"
    ]
  };
}
