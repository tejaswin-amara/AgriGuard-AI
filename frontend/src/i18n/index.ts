import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const shared = {
  en: {
    navGroups: {
      workspace: "Workspace",
      analysis: "Analysis",
      governance: "Governance",
    },
    nav: {
      overview: "Overview",
      farmPlots: "Farm plots",
      environmental: "Environmental",
      soilHealth: "Soil health",
      cropCondition: "Crop condition",
      advisoryLog: "Advisory log",
      responsibleAI: "Responsible AI",
      aboutPlatform: "About platform",
    },
    shell: {
      workspace: "Workspace",
      fieldOverview: "Field overview",
      language: "Language",
    },
    status: {
      apiLabel: "API status",
      checking: "Checking",
      healthy: "Healthy",
      degraded: "Degraded",
      unavailable: "Unavailable",
    },
    home: "Overview",
    disease: "Crop condition",
    soil: "Soil health",
    about: "About platform",
    responsibleAI: "Responsible AI",
    title: "AgriGuard AI",
    subtitle:
      "Evidence-led field intelligence for practical agricultural decisions.",
  },
  hi: {
    navGroups: {
      workspace: "कार्यस्थल",
      analysis: "विश्लेषण",
      governance: "जिम्मेदार शासन",
    },
    nav: {
      overview: "अवलोकन",
      farmPlots: "खेत के प्लॉट",
      environmental: "पर्यावरण",
      soilHealth: "मृदा स्वास्थ्य",
      cropCondition: "फसल स्थिति",
      advisoryLog: "सलाह लॉग",
      responsibleAI: "जिम्मेदार AI",
      aboutPlatform: "प्लेटफ़ॉर्म के बारे में",
    },
    shell: {
      workspace: "कार्यस्थल",
      fieldOverview: "खेत का अवलोकन",
      language: "भाषा",
    },
    status: {
      apiLabel: "API स्थिति",
      checking: "जाँच जारी",
      healthy: "स्वस्थ",
      degraded: "सीमित",
      unavailable: "उपलब्ध नहीं",
    },
    home: "अवलोकन",
    disease: "फसल स्थिति",
    soil: "मृदा स्वास्थ्य",
    about: "प्लेटफ़ॉर्म के बारे में",
    responsibleAI: "जिम्मेदार AI",
    title: "AgriGuard AI",
    subtitle: "व्यावहारिक कृषि निर्णयों के लिए प्रमाण-आधारित फील्ड इंटेलिजेंस।",
  },
  te: {
    navGroups: { workspace: "వర్క్‌స్పేస్", analysis: "విశ్లేషణ", governance: "పాలన" },
    nav: {
      overview: "అవలోకనం",
      farmPlots: "పొలాల ప్లాట్లు",
      environmental: "పర్యావరణం",
      soilHealth: "నేల ఆరోగ్యం",
      cropCondition: "పంట పరిస్థితి",
      advisoryLog: "సలహా లాగ్",
      responsibleAI: "బాధ్యతాయుతమైన AI",
      aboutPlatform: "ప్లాట్‌ఫారమ్ గురించి",
    },
    shell: { workspace: "వర్క్‌స్పేస్", fieldOverview: "పొలం అవలోకనం", language: "భాష" },
    status: {
      apiLabel: "API స్థితి",
      checking: "తనిఖీ చేస్తోంది",
      healthy: "సక్రమంగా ఉంది",
      degraded: "పరిమితంగా ఉంది",
      unavailable: "అందుబాటులో లేదు",
    },
    home: "అవలోకనం",
    disease: "పంట పరిస్థితి",
    soil: "నేల ఆరోగ్యం",
    about: "ప్లాట్‌ఫారమ్ గురించి",
    responsibleAI: "బాధ్యతాయుతమైన AI",
    title: "AgriGuard AI",
    subtitle: "వ్యవహారిక వ్యవసాయ నిర్ణయాల కోసం ఆధారాలతో కూడిన ఫీల్డ్ ఇంటెలిజెన్స్.",
  },
};

i18n.use(initReactI18next).init({
  resources: Object.fromEntries(
    Object.entries(shared).map(([language, translation]) => [
      language,
      { translation },
    ]),
  ),
  lng: "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export default i18n;
