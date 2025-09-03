import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

// Import translation resources
const resources = {
  en: {
    translation: {
      // App Common
      appName: "KhetAI",
      loading: "Loading...",
      loadingApp: "Loading KhetAI...",
      
      // Navigation
      home: "Home",
      crops: "Crops",
      carbon: "Carbon",
      news: "News",
      settings: "Settings",
      
      // Carbon Calculator
      carbonCalculator: "Carbon Calculator",
      enterLandSize: "Enter Land Size",
      enterCropType: "Enter Crop Type",
      landSizeLabel: "Land Size (hectares)",
      cropTypeLabel: "Crop Type",
      landSizePlaceholder: "Enter size in hectares (e.g., 2.5)",
      cropTypePlaceholder: "Enter crop type (e.g., Rice, Wheat, Agroforestry)",
      calculateCarbonImpact: "Calculate Carbon Impact",
      calculating: "Calculating...",
      results: "Results",
      exportResults: "Export Results",
      reset: "Reset",
      
      // Results and Export
      carbonSequestration: "Carbon Sequestration",
      tonsPerYear: "tons CO₂e/year",
      hectares: "hectares",
      factorUsed: "factor used",
      exportSuccess: "Exported successfully",
      copySuccess: "Copied to clipboard",
      
      // Verification Dashboard
      verificationDashboard: "Verification Dashboard",
      selectFarmer: "Select Farmer",
      carbonAssessment: "Carbon Assessment",
      satelliteImagery: "Satellite Imagery",
      ndviAnalysis: "NDVI Analysis",
      landUseClassification: "Land Use Classification",
      weatherImpactAnalysis: "Weather Impact Analysis",
      
      // Partners
      technologyPartners: "Technology Partners",
      curatedEcosystem: "Curated agriculture technology ecosystem",
      partners: "Partners",
      categories: "Categories",
      verified: "Verified",
      visitWebsite: "Visit Website",
      
      // Authentication
      welcome: "Welcome",
      createAccount: "Create Account",
      login: "Login",
      register: "Register",
      name: "Name",
      phoneNumber: "Phone Number",
      tagline: "Empowering farmers with AI-driven insights",
      
      // Common Actions
      save: "Save",
      cancel: "Cancel",
      confirm: "Confirm",
      delete: "Delete",
      edit: "Edit",
      back: "Back",
      next: "Next",
      done: "Done",
      
      // Error Messages
      errorOccurred: "An error occurred",
      tryAgain: "Please try again",
      invalidInput: "Invalid input",
      requiredField: "This field is required",
      
      // Language
      language: "Language",
      english: "English",
      hindi: "हिंदी"
    }
  },
  hi: {
    translation: {
      // App Common
      appName: "खेतAI",
      loading: "लोड हो रहा है...",
      loadingApp: "खेतAI लोड हो रहा है...",
      
      // Navigation
      home: "मुख्य",
      crops: "फसल",
      carbon: "कार्बन",
      news: "समाचार",
      settings: "सेटिंग्स",
      
      // Carbon Calculator
      carbonCalculator: "कार्बन कैलकुलेटर",
      enterLandSize: "भूमि का आकार दर्ज करें",
      enterCropType: "फसल का प्रकार दर्ज करें",
      landSizeLabel: "भूमि का आकार (हेक्टेयर)",
      cropTypeLabel: "फसल का प्रकार",
      landSizePlaceholder: "हेक्टेयर में आकार दर्ज करें (जैसे, 2.5)",
      cropTypePlaceholder: "फसल का प्रकार दर्ज करें (जैसे, धान, गेहूं, कृषि वानिकी)",
      calculateCarbonImpact: "कार्बन प्रभाव की गणना करें",
      calculating: "गणना की जा रही है...",
      results: "परिणाम",
      exportResults: "परिणाम निर्यात करें",
      reset: "रीसेट",
      
      // Results and Export
      carbonSequestration: "कार्बन अवशोषण",
      tonsPerYear: "टन CO₂e/वर्ष",
      hectares: "हेक्टेयर",
      factorUsed: "उपयोग किया गया कारक",
      exportSuccess: "सफलतापूर्वक निर्यात किया गया",
      copySuccess: "क्लिपबोर्ड पर कॉपी किया गया",
      
      // Verification Dashboard
      verificationDashboard: "सत्यापन डैशबोर्ड",
      selectFarmer: "किसान चुनें",
      carbonAssessment: "कार्बन मूल्यांकन",
      satelliteImagery: "उपग्रह इमेजरी",
      ndviAnalysis: "NDVI विश्लेषण",
      landUseClassification: "भूमि उपयोग वर्गीकरण",
      weatherImpactAnalysis: "मौसम प्रभाव विश्लेषण",
      
      // Partners
      technologyPartners: "प्रौद्योगिकी भागीदार",
      curatedEcosystem: "चुनिंदा कृषि प्रौद्योगिकी पारिस्थितिकी तंत्र",
      partners: "भागीदार",
      categories: "श्रेणियां",
      verified: "सत्यापित",
      visitWebsite: "वेबसाइट देखें",
      
      // Authentication
      welcome: "स्वागत है",
      createAccount: "खाता बनाएं",
      login: "लॉगिन",
      register: "पंजीकरण",
      name: "नाम",
      phoneNumber: "फोन नंबर",
      tagline: "AI संचालित अंतर्दृष्टि के साथ किसानों को सशक्त बनाना",
      
      // Common Actions
      save: "सेव करें",
      cancel: "रद्द करें",
      confirm: "पुष्टि करें",
      delete: "मिटाएं",
      edit: "संपादित करें",
      back: "वापस",
      next: "अगला",
      done: "पूर्ण",
      
      // Error Messages
      errorOccurred: "एक त्रुटि हुई",
      tryAgain: "कृपया पुनः प्रयास करें",
      invalidInput: "अमान्य इनपुट",
      requiredField: "यह फ़ील्ड आवश्यक है",
      
      // Language
      language: "भाषा",
      english: "English",
      hindi: "हिंदी"
    }
  }
};

// Get device locale safely
const getDeviceLocale = () => {
  try {
    if (Localization.locale && typeof Localization.locale === 'string') {
      return Localization.locale.split('-')[0];
    }
    return 'en';
  } catch (error) {
    console.log('Could not get device locale, defaulting to English');
    return 'en';
  }
};

// Initialize i18next
i18n
  .use(initReactI18next)
  .init({
    compatibilityJSON: 'v3',
    resources,
    lng: getDeviceLocale(), // Use device locale or fallback to English
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false, // React already escapes values
    },
    react: {
      useSuspense: false,
    }
  });

export default i18n;
