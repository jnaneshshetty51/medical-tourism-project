/**
 * i18n Configuration
 * Multi-language support for the patient app
 */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LANGUAGE_STORAGE_KEY = 'app_language';

// Translation resources
const resources = {
  en: {
    translation: {
      // Common
      common: {
        loading: 'Loading...',
        error: 'Error',
        success: 'Success',
        cancel: 'Cancel',
        save: 'Save',
        delete: 'Delete',
        edit: 'Edit',
        back: 'Back',
        next: 'Next',
        submit: 'Submit',
        search: 'Search',
        filter: 'Filter',
        sort: 'Sort',
        refresh: 'Refresh',
      },
      // Auth
      auth: {
        login: 'Login',
        logout: 'Logout',
        email: 'Email',
        password: 'Password',
        phone: 'Phone',
        forgotPassword: 'Forgot Password?',
        signUp: 'Sign Up',
        biometricLogin: 'Use Biometric Login',
        biometricPrompt: 'Authenticate to continue',
      },
      // Dashboard
      dashboard: {
        title: 'Dashboard',
        welcome: 'Welcome',
        cases: 'Cases',
        appointments: 'Appointments',
        messages: 'Messages',
        notifications: 'Notifications',
      },
      // Cases
      cases: {
        title: 'Cases',
        newCase: 'New Case',
        caseDetails: 'Case Details',
        status: 'Status',
        treatmentType: 'Treatment Type',
        destination: 'Destination',
      },
      // Appointments
      appointments: {
        title: 'Appointments',
        newAppointment: 'New Appointment',
        upcoming: 'Upcoming',
        past: 'Past',
        all: 'All',
        joinVideoCall: 'Join Video Call',
        reschedule: 'Reschedule',
        cancel: 'Cancel',
      },
      // Messages
      messages: {
        title: 'Messages',
        newMessage: 'New Message',
        noMessages: 'No messages',
        send: 'Send',
        typeMessage: 'Type a message...',
      },
      // Settings
      settings: {
        title: 'Settings',
        notifications: 'Notifications',
        privacy: 'Privacy',
        language: 'Language',
        biometric: 'Biometric Authentication',
        enableBiometric: 'Enable Biometric Login',
        disableBiometric: 'Disable Biometric Login',
      },
    },
  },
  es: {
    translation: {
      common: {
        loading: 'Cargando...',
        error: 'Error',
        success: 'Éxito',
        cancel: 'Cancelar',
        save: 'Guardar',
        delete: 'Eliminar',
        edit: 'Editar',
        back: 'Atrás',
        next: 'Siguiente',
        submit: 'Enviar',
        search: 'Buscar',
        filter: 'Filtrar',
        sort: 'Ordenar',
        refresh: 'Actualizar',
      },
      auth: {
        login: 'Iniciar sesión',
        logout: 'Cerrar sesión',
        email: 'Correo electrónico',
        password: 'Contraseña',
        phone: 'Teléfono',
        forgotPassword: '¿Olvidaste tu contraseña?',
        signUp: 'Registrarse',
        biometricLogin: 'Usar inicio de sesión biométrico',
        biometricPrompt: 'Autenticar para continuar',
      },
      dashboard: {
        title: 'Panel de control',
        welcome: 'Bienvenido',
        cases: 'Casos',
        appointments: 'Citas',
        messages: 'Mensajes',
        notifications: 'Notificaciones',
      },
      cases: {
        title: 'Casos',
        newCase: 'Nuevo caso',
        caseDetails: 'Detalles del caso',
        status: 'Estado',
        treatmentType: 'Tipo de tratamiento',
        destination: 'Destino',
      },
      appointments: {
        title: 'Citas',
        newAppointment: 'Nueva cita',
        upcoming: 'Próximas',
        past: 'Pasadas',
        all: 'Todas',
        joinVideoCall: 'Unirse a videollamada',
        reschedule: 'Reprogramar',
        cancel: 'Cancelar',
      },
      messages: {
        title: 'Mensajes',
        newMessage: 'Nuevo mensaje',
        noMessages: 'Sin mensajes',
        send: 'Enviar',
        typeMessage: 'Escribe un mensaje...',
      },
      settings: {
        title: 'Configuración',
        notifications: 'Notificaciones',
        privacy: 'Privacidad',
        language: 'Idioma',
        biometric: 'Autenticación biométrica',
        enableBiometric: 'Habilitar inicio de sesión biométrico',
        disableBiometric: 'Deshabilitar inicio de sesión biométrico',
      },
    },
  },
  hi: {
    translation: {
      common: {
        loading: 'लोड हो रहा है...',
        error: 'त्रुटि',
        success: 'सफल',
        cancel: 'रद्द करें',
        save: 'सहेजें',
        delete: 'हटाएं',
        edit: 'संपादित करें',
        back: 'वापस',
        next: 'अगला',
        submit: 'जमा करें',
        search: 'खोजें',
        filter: 'फ़िल्टर',
        sort: 'क्रमबद्ध करें',
        refresh: 'ताज़ा करें',
      },
      auth: {
        login: 'लॉगिन',
        logout: 'लॉगआउट',
        email: 'ईमेल',
        password: 'पासवर्ड',
        phone: 'फोन',
        forgotPassword: 'पासवर्ड भूल गए?',
        signUp: 'साइन अप करें',
        biometricLogin: 'बायोमेट्रिक लॉगिन का उपयोग करें',
        biometricPrompt: 'जारी रखने के लिए प्रमाणित करें',
      },
      dashboard: {
        title: 'डैशबोर्ड',
        welcome: 'स्वागत है',
        cases: 'मामले',
        appointments: 'अपॉइंटमेंट',
        messages: 'संदेश',
        notifications: 'सूचनाएं',
      },
      cases: {
        title: 'मामले',
        newCase: 'नया मामला',
        caseDetails: 'मामले का विवरण',
        status: 'स्थिति',
        treatmentType: 'उपचार का प्रकार',
        destination: 'गंतव्य',
      },
      appointments: {
        title: 'अपॉइंटमेंट',
        newAppointment: 'नया अपॉइंटमेंट',
        upcoming: 'आगामी',
        past: 'पिछले',
        all: 'सभी',
        joinVideoCall: 'वीडियो कॉल में शामिल हों',
        reschedule: 'पुनर्निर्धारित करें',
        cancel: 'रद्द करें',
      },
      messages: {
        title: 'संदेश',
        newMessage: 'नया संदेश',
        noMessages: 'कोई संदेश नहीं',
        send: 'भेजें',
        typeMessage: 'एक संदेश टाइप करें...',
      },
      settings: {
        title: 'सेटिंग्स',
        notifications: 'सूचनाएं',
        privacy: 'गोपनीयता',
        language: 'भाषा',
        biometric: 'बायोमेट्रिक प्रमाणीकरण',
        enableBiometric: 'बायोमेट्रिक लॉगिन सक्षम करें',
        disableBiometric: 'बायोमेट्रिक लॉगिन अक्षम करें',
      },
    },
  },
};

// Initialize i18n
i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: Localization.locale.split('-')[0] || 'en',
    fallbackLng: 'en',
    compatibilityJSON: 'v3',
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  });

// Load saved language preference
AsyncStorage.getItem(LANGUAGE_STORAGE_KEY).then((savedLanguage) => {
  if (savedLanguage && resources[savedLanguage as keyof typeof resources]) {
    i18n.changeLanguage(savedLanguage);
  }
});

// Save language preference when changed
i18n.on('languageChanged', (lng) => {
  AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, lng);
});

export default i18n;
