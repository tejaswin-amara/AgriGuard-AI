import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
  en: {
    translation: {
      home: "Overview",
      disease: "Crop condition",
      soil: "Soil health",
      about: "About platform",
      responsibleAI: "Responsible AI",
      title: "AgriGuard AI",
      subtitle: "Evidence-led field intelligence for practical agricultural decisions.",
    },
  },
  hi: {
    translation: {
      home: "अवलोकन",
      disease: "फसल स्थिति",
      soil: "मृदा स्वास्थ्य",
      about: "प्लेटफ़ॉर्म के बारे में",
      responsibleAI: "जिम्मेदार AI",
      title: "AgriGuard AI",
      subtitle: "व्यावहारिक कृषि निर्णयों के लिए प्रमाण-आधारित फील्ड इंटेलिजेंस।",
    },
  },
  te: {
    translation: {
      home: "అవలోకనం",
      disease: "పంట పరిస్థితి",
      soil: "నేల ఆరోగ్యం",
      about: "ప్లాట్‌ఫారమ్ గురించి",
      responsibleAI: "బాధ్యతాయుతమైన AI",
      title: "AgriGuard AI",
      subtitle: "వ్యవసాయ నిర్ణయాల కోసం ఆధారాలతో కూడిన ఫీల్డ్ ఇంటెలిజెన్స్.",
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export default i18n;
