/**
 * Farmer Data Template
 * Standardized schema and utilities for farmer data management
 * Registry-friendly format for MRV (Monitoring, Reporting, Verification)
 */

/**
 * JSON Schema for farmer data fields
 * Follows standardized format for carbon registry compatibility
 */
export const farmerSchema = {
  type: "object",
  properties: {
    farmerId: {
      type: "string",
      description: "Unique identifier for farmer",
      pattern: "^[A-Z]{2}[0-9]{6}$",
      example: "IN123456"
    },
    name: {
      type: "string",
      description: "Full name of farmer",
      minLength: 2,
      maxLength: 100,
      example: "Rajesh Kumar"
    },
    location: {
      type: "object",
      properties: {
        lat: {
          type: "number",
          description: "Latitude in decimal degrees",
          minimum: -90,
          maximum: 90,
          example: 28.6139
        },
        lon: {
          type: "number",
          description: "Longitude in decimal degrees",
          minimum: -180,
          maximum: 180,
          example: 77.2090
        },
        district: {
          type: "string",
          description: "Administrative district",
          example: "New Delhi"
        },
        state: {
          type: "string",
          description: "State or province",
          example: "Delhi"
        }
      },
      required: ["lat", "lon"],
      additionalProperties: false
    },
    landSize: {
      type: "number",
      description: "Total cultivated land size in hectares",
      minimum: 0.01,
      maximum: 10000,
      example: 2.5
    },
    cropType: {
      type: "string",
      description: "Primary crop type being cultivated",
      enum: ["rice", "wheat", "maize", "sugarcane", "cotton", "agroforestry", "other"],
      example: "rice"
    },
    practice: {
      type: "string",
      description: "Agricultural practice or system",
      enum: ["conventional", "organic", "agroforestry", "conservation_agriculture", "integrated_farming"],
      example: "organic"
    },
    year: {
      type: "integer",
      description: "Reporting year (YYYY format)",
      minimum: 2020,
      maximum: 2030,
      example: 2025
    },
    carbonSequestration: {
      type: "number",
      description: "Calculated annual carbon sequestration in tons CO2e",
      minimum: 0,
      example: 7.5
    },
    verificationStatus: {
      type: "string",
      description: "Verification status for carbon credits",
      enum: ["pending", "verified", "rejected", "under_review"],
      example: "verified"
    }
  },
  required: ["farmerId", "name", "location", "landSize", "cropType", "practice", "year"],
  additionalProperties: false
};

/**
 * Get sample farmer data for testing and demonstration
 * @returns {Array} Array of sample farmer objects
 */
export function getSampleFarmerData() {
  return [
    {
      farmerId: "IN001234",
      name: "Rajesh Kumar",
      location: {
        lat: 28.6139,
        lon: 77.2090,
        district: "New Delhi",
        state: "Delhi"
      },
      landSize: 2.5,
      cropType: "rice",
      practice: "organic",
      year: 2025,
      carbonSequestration: 7.5,
      verificationStatus: "verified"
    },
    {
      farmerId: "IN005678",
      name: "Priya Sharma",
      location: {
        lat: 26.9124,
        lon: 75.7873,
        district: "Jaipur",
        state: "Rajasthan"
      },
      landSize: 4.2,
      cropType: "agroforestry",
      practice: "agroforestry",
      year: 2025,
      carbonSequestration: 21.0,
      verificationStatus: "verified"
    },
    {
      farmerId: "IN009876",
      name: "Suresh Patel",
      location: {
        lat: 23.0225,
        lon: 72.5714,
        district: "Ahmedabad",
        state: "Gujarat"
      },
      landSize: 1.8,
      cropType: "cotton",
      practice: "conservation_agriculture",
      year: 2025,
      carbonSequestration: 3.6,
      verificationStatus: "under_review"
    },
    {
      farmerId: "IN012345",
      name: "Anita Singh",
      location: {
        lat: 25.5941,
        lon: 85.1376,
        district: "Patna",
        state: "Bihar"
      },
      landSize: 3.1,
      cropType: "wheat",
      practice: "integrated_farming",
      year: 2025,
      carbonSequestration: 6.2,
      verificationStatus: "pending"
    }
  ];
}

/**
 * Export farmer data to CSV format
 * @param {Array|Object} data - Single farmer object or array of farmer objects
 * @returns {string} CSV formatted string
 */
export function exportFarmerDataCSV(data) {
  // Ensure data is an array
  const dataArray = Array.isArray(data) ? data : [data];
  
  if (dataArray.length === 0) {
    return "No data available";
  }

  // CSV Headers
  const headers = [
    'Farmer ID',
    'Name',
    'Latitude',
    'Longitude',
    'District',
    'State',
    'Land Size (ha)',
    'Crop Type',
    'Practice',
    'Year',
    'Carbon Sequestration (tons CO2e)',
    'Verification Status'
  ];

  // Convert data to CSV rows
  const csvRows = dataArray.map(farmer => {
    return [
      farmer.farmerId || '',
      farmer.name || '',
      farmer.location?.lat || '',
      farmer.location?.lon || '',
      farmer.location?.district || '',
      farmer.location?.state || '',
      farmer.landSize || '',
      farmer.cropType || '',
      farmer.practice || '',
      farmer.year || '',
      farmer.carbonSequestration || '',
      farmer.verificationStatus || ''
    ].map(field => {
      // Escape commas and quotes in CSV
      const stringField = String(field);
      if (stringField.includes(',') || stringField.includes('"') || stringField.includes('\n')) {
        return `"${stringField.replace(/"/g, '""')}"`;
      }
      return stringField;
    }).join(',');
  });

  // Combine headers and rows
  return [headers.join(','), ...csvRows].join('\n');
}

/**
 * Export farmer data to JSON format (registry-compatible)
 * @param {Array|Object} data - Single farmer object or array of farmer objects
 * @returns {string} JSON formatted string
 */
export function exportFarmerDataJSON(data) {
  // Ensure data is an array
  const dataArray = Array.isArray(data) ? data : [data];
  
  const exportData = {
    metadata: {
      exportDate: new Date().toISOString(),
      version: "1.0",
      schema: "farmer-carbon-data",
      totalRecords: dataArray.length
    },
    farmers: dataArray
  };

  return JSON.stringify(exportData, null, 2);
}

/**
 * Validate farmer data against schema
 * @param {Object} farmerData - Farmer data object to validate
 * @returns {Object} Validation result with isValid and errors
 */
export function validateFarmerData(farmerData) {
  const errors = [];
  
  // Required fields check
  const requiredFields = ['farmerId', 'name', 'location', 'landSize', 'cropType', 'practice', 'year'];
  requiredFields.forEach(field => {
    if (!farmerData[field]) {
      errors.push(`Missing required field: ${field}`);
    }
  });

  // Validate specific fields
  if (farmerData.farmerId && !/^[A-Z]{2}[0-9]{6}$/.test(farmerData.farmerId)) {
    errors.push('Farmer ID must follow format: AA123456');
  }

  if (farmerData.location) {
    if (typeof farmerData.location.lat !== 'number' || 
        farmerData.location.lat < -90 || 
        farmerData.location.lat > 90) {
      errors.push('Latitude must be a number between -90 and 90');
    }
    
    if (typeof farmerData.location.lon !== 'number' || 
        farmerData.location.lon < -180 || 
        farmerData.location.lon > 180) {
      errors.push('Longitude must be a number between -180 and 180');
    }
  }

  if (farmerData.landSize && (typeof farmerData.landSize !== 'number' || farmerData.landSize <= 0)) {
    errors.push('Land size must be a positive number');
  }

  if (farmerData.year && (typeof farmerData.year !== 'number' || 
      farmerData.year < 2020 || 
      farmerData.year > 2030)) {
    errors.push('Year must be between 2020 and 2030');
  }

  return {
    isValid: errors.length === 0,
    errors: errors
  };
}

/**
 * Generate farmer ID for new registrations
 * @param {string} stateCode - Two letter state code (e.g., "DL" for Delhi)
 * @returns {string} Generated farmer ID
 */
export function generateFarmerId(stateCode = "IN") {
  const randomNum = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
  return `${stateCode.toUpperCase()}${randomNum}`;
}
