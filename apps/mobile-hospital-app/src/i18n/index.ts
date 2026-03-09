/**
 * i18n Configuration
 * Multi-language support for the hospital app
 */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LANGUAGE_STORAGE_KEY = 'hospital_app_language';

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
        add: 'Add',
        create: 'Create',
        update: 'Update',
        remove: 'Remove',
        close: 'Close',
        confirm: 'Confirm',
        yes: 'Yes',
        no: 'No',
        ok: 'OK',
        retry: 'Retry',
      },
      // Auth
      auth: {
        login: 'Login',
        logout: 'Logout',
        email: 'Email',
        password: 'Password',
        phone: 'Phone',
        forgotPassword: 'Forgot Password?',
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
        revenue: 'Revenue',
        activeCases: 'Active Cases',
        quotes: 'Quotes',
        satisfaction: 'Satisfaction',
      },
      // Cases
      cases: {
        title: 'Cases',
        newCase: 'New Case',
        caseDetails: 'Case Details',
        status: 'Status',
        treatmentType: 'Treatment Type',
        destination: 'Destination',
        patient: 'Patient',
        reference: 'Reference',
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
        confirm: 'Confirm',
        pending: 'Pending',
        completed: 'Completed',
        cancelled: 'Cancelled',
      },
      // Team
      team: {
        title: 'Team',
        members: 'Team Members',
        doctors: 'Doctors',
        surgeons: 'Surgeons',
        invite: 'Invite Member',
        roles: 'Roles',
        performance: 'Performance',
      },
      // Settings
      settings: {
        title: 'Settings',
        notifications: 'Notifications',
        privacy: 'Privacy',
        language: 'Language',
        profile: 'Profile',
        account: 'Account',
        preferences: 'Preferences',
        english: 'English',
        spanish: 'Español',
        french: 'Français',
        german: 'Deutsch',
      },
      // Availability
      availability: {
        title: 'Availability',
        add: 'Add Availability',
        edit: 'Edit Availability',
        resourceType: 'Resource Type',
        date: 'Date',
        startTime: 'Start Time',
        endTime: 'End Time',
        available: 'Available',
        booked: 'Booked',
      },
      // Quotes
      quotes: {
        title: 'Quotes',
        newQuote: 'New Quote',
        quoteDetails: 'Quote Details',
        status: 'Status',
        amount: 'Amount',
        currency: 'Currency',
        create: 'Create Quote',
        edit: 'Edit Quote',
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
        add: 'Agregar',
        create: 'Crear',
        update: 'Actualizar',
        remove: 'Quitar',
        close: 'Cerrar',
        confirm: 'Confirmar',
        yes: 'Sí',
        no: 'No',
        ok: 'OK',
        retry: 'Reintentar',
      },
      auth: {
        login: 'Iniciar sesión',
        logout: 'Cerrar sesión',
        email: 'Correo electrónico',
        password: 'Contraseña',
        phone: 'Teléfono',
        forgotPassword: '¿Olvidaste tu contraseña?',
        biometricLogin: 'Usar inicio de sesión biométrico',
        biometricPrompt: 'Autenticar para continuar',
      },
      dashboard: {
        title: 'Panel',
        welcome: 'Bienvenido',
        cases: 'Casos',
        appointments: 'Citas',
        messages: 'Mensajes',
        notifications: 'Notificaciones',
        revenue: 'Ingresos',
        activeCases: 'Casos activos',
        quotes: 'Cotizaciones',
        satisfaction: 'Satisfacción',
      },
      cases: {
        title: 'Casos',
        newCase: 'Nuevo caso',
        caseDetails: 'Detalles del caso',
        status: 'Estado',
        treatmentType: 'Tipo de tratamiento',
        destination: 'Destino',
        patient: 'Paciente',
        reference: 'Referencia',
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
        confirm: 'Confirmar',
        pending: 'Pendiente',
        completed: 'Completada',
        cancelled: 'Cancelada',
      },
      team: {
        title: 'Equipo',
        members: 'Miembros del equipo',
        doctors: 'Doctores',
        surgeons: 'Cirujanos',
        invite: 'Invitar miembro',
        roles: 'Roles',
        performance: 'Rendimiento',
      },
      settings: {
        title: 'Configuración',
        notifications: 'Notificaciones',
        privacy: 'Privacidad',
        language: 'Idioma',
        profile: 'Perfil',
        account: 'Cuenta',
        preferences: 'Preferencias',
        english: 'Inglés',
        spanish: 'Español',
        french: 'Francés',
        german: 'Alemán',
      },
      availability: {
        title: 'Disponibilidad',
        add: 'Agregar disponibilidad',
        edit: 'Editar disponibilidad',
        resourceType: 'Tipo de recurso',
        date: 'Fecha',
        startTime: 'Hora de inicio',
        endTime: 'Hora de finalización',
        available: 'Disponible',
        booked: 'Reservado',
      },
      quotes: {
        title: 'Cotizaciones',
        newQuote: 'Nueva cotización',
        quoteDetails: 'Detalles de cotización',
        status: 'Estado',
        amount: 'Cantidad',
        currency: 'Moneda',
        create: 'Crear cotización',
        edit: 'Editar cotización',
      },
    },
  },
  fr: {
    translation: {
      common: {
        loading: 'Chargement...',
        error: 'Erreur',
        success: 'Succès',
        cancel: 'Annuler',
        save: 'Enregistrer',
        delete: 'Supprimer',
        edit: 'Modifier',
        back: 'Retour',
        next: 'Suivant',
        submit: 'Soumettre',
        search: 'Rechercher',
        filter: 'Filtrer',
        sort: 'Trier',
        refresh: 'Actualiser',
        add: 'Ajouter',
        create: 'Créer',
        update: 'Mettre à jour',
        remove: 'Retirer',
        close: 'Fermer',
        confirm: 'Confirmer',
        yes: 'Oui',
        no: 'Non',
        ok: 'OK',
        retry: 'Réessayer',
      },
      auth: {
        login: 'Connexion',
        logout: 'Déconnexion',
        email: 'E-mail',
        password: 'Mot de passe',
        phone: 'Téléphone',
        forgotPassword: 'Mot de passe oublié?',
        biometricLogin: 'Utiliser la connexion biométrique',
        biometricPrompt: 'Authentifier pour continuer',
      },
      dashboard: {
        title: 'Tableau de bord',
        welcome: 'Bienvenue',
        cases: 'Cas',
        appointments: 'Rendez-vous',
        messages: 'Messages',
        notifications: 'Notifications',
        revenue: 'Revenus',
        activeCases: 'Cas actifs',
        quotes: 'Devis',
        satisfaction: 'Satisfaction',
      },
      cases: {
        title: 'Cas',
        newCase: 'Nouveau cas',
        caseDetails: 'Détails du cas',
        status: 'Statut',
        treatmentType: 'Type de traitement',
        destination: 'Destination',
        patient: 'Patient',
        reference: 'Référence',
      },
      appointments: {
        title: 'Rendez-vous',
        newAppointment: 'Nouveau rendez-vous',
        upcoming: 'À venir',
        past: 'Passé',
        all: 'Tous',
        joinVideoCall: 'Rejoindre l\'appel vidéo',
        reschedule: 'Reprogrammer',
        cancel: 'Annuler',
        confirm: 'Confirmer',
        pending: 'En attente',
        completed: 'Terminé',
        cancelled: 'Annulé',
      },
      team: {
        title: 'Équipe',
        members: 'Membres de l\'équipe',
        doctors: 'Médecins',
        surgeons: 'Chirurgiens',
        invite: 'Inviter un membre',
        roles: 'Rôles',
        performance: 'Performance',
      },
      settings: {
        title: 'Paramètres',
        notifications: 'Notifications',
        privacy: 'Confidentialité',
        language: 'Langue',
        profile: 'Profil',
        account: 'Compte',
        preferences: 'Préférences',
        english: 'Anglais',
        spanish: 'Espagnol',
        french: 'Français',
        german: 'Allemand',
      },
      availability: {
        title: 'Disponibilité',
        add: 'Ajouter la disponibilité',
        edit: 'Modifier la disponibilité',
        resourceType: 'Type de ressource',
        date: 'Date',
        startTime: 'Heure de début',
        endTime: 'Heure de fin',
        available: 'Disponible',
        booked: 'Réservé',
      },
      quotes: {
        title: 'Devis',
        newQuote: 'Nouveau devis',
        quoteDetails: 'Détails du devis',
        status: 'Statut',
        amount: 'Montant',
        currency: 'Devise',
        create: 'Créer un devis',
        edit: 'Modifier le devis',
      },
    },
  },
  de: {
    translation: {
      common: {
        loading: 'Laden...',
        error: 'Fehler',
        success: 'Erfolg',
        cancel: 'Abbrechen',
        save: 'Speichern',
        delete: 'Löschen',
        edit: 'Bearbeiten',
        back: 'Zurück',
        next: 'Weiter',
        submit: 'Senden',
        search: 'Suchen',
        filter: 'Filtern',
        sort: 'Sortieren',
        refresh: 'Aktualisieren',
        add: 'Hinzufügen',
        create: 'Erstellen',
        update: 'Aktualisieren',
        remove: 'Entfernen',
        close: 'Schließen',
        confirm: 'Bestätigen',
        yes: 'Ja',
        no: 'Nein',
        ok: 'OK',
        retry: 'Wiederholen',
      },
      auth: {
        login: 'Anmelden',
        logout: 'Abmelden',
        email: 'E-Mail',
        password: 'Passwort',
        phone: 'Telefon',
        forgotPassword: 'Passwort vergessen?',
        biometricLogin: 'Biometrische Anmeldung verwenden',
        biometricPrompt: 'Authentifizieren, um fortzufahren',
      },
      dashboard: {
        title: 'Dashboard',
        welcome: 'Willkommen',
        cases: 'Fälle',
        appointments: 'Termine',
        messages: 'Nachrichten',
        notifications: 'Benachrichtigungen',
        revenue: 'Einnahmen',
        activeCases: 'Aktive Fälle',
        quotes: 'Angebote',
        satisfaction: 'Zufriedenheit',
      },
      cases: {
        title: 'Fälle',
        newCase: 'Neuer Fall',
        caseDetails: 'Falldetails',
        status: 'Status',
        treatmentType: 'Behandlungstyp',
        destination: 'Ziel',
        patient: 'Patient',
        reference: 'Referenz',
      },
      appointments: {
        title: 'Termine',
        newAppointment: 'Neuer Termin',
        upcoming: 'Bevorstehend',
        past: 'Vergangen',
        all: 'Alle',
        joinVideoCall: 'Videoanruf beitreten',
        reschedule: 'Neu planen',
        cancel: 'Stornieren',
        confirm: 'Bestätigen',
        pending: 'Ausstehend',
        completed: 'Abgeschlossen',
        cancelled: 'Storniert',
      },
      team: {
        title: 'Team',
        members: 'Teammitglieder',
        doctors: 'Ärzte',
        surgeons: 'Chirurgen',
        invite: 'Mitglied einladen',
        roles: 'Rollen',
        performance: 'Leistung',
      },
      settings: {
        title: 'Einstellungen',
        notifications: 'Benachrichtigungen',
        privacy: 'Datenschutz',
        language: 'Sprache',
        profile: 'Profil',
        account: 'Konto',
        preferences: 'Einstellungen',
        english: 'Englisch',
        spanish: 'Spanisch',
        french: 'Französisch',
        german: 'Deutsch',
      },
      availability: {
        title: 'Verfügbarkeit',
        add: 'Verfügbarkeit hinzufügen',
        edit: 'Verfügbarkeit bearbeiten',
        resourceType: 'Ressourcentyp',
        date: 'Datum',
        startTime: 'Startzeit',
        endTime: 'Endzeit',
        available: 'Verfügbar',
        booked: 'Gebucht',
      },
      quotes: {
        title: 'Angebote',
        newQuote: 'Neues Angebot',
        quoteDetails: 'Angebotsdetails',
        status: 'Status',
        amount: 'Betrag',
        currency: 'Währung',
        create: 'Angebot erstellen',
        edit: 'Angebot bearbeiten',
      },
    },
  },
};

// Initialize i18n
// Get locale safely - handle cases where locale might be undefined
const getInitialLanguage = (): string => {
  try {
    // Use getLocales() which is the recommended API (locale property is deprecated)
    const locales = Localization.getLocales();
    if (locales && locales.length > 0) {
      const locale = locales[0];
      // Use languageCode if available, otherwise extract from languageTag
      const language = locale.languageCode || (locale.languageTag ? locale.languageTag.split('-')[0] : null);
      if (language) {
        return language;
      }
    }
    // Fallback: try deprecated locale property for older versions
    const LocalizationAny = Localization as any;
    if (LocalizationAny.locale) {
      return LocalizationAny.locale.split('-')[0] || 'en';
    }
  } catch (error) {
    console.warn('Error getting locale:', error);
  }
  return 'en';
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: getInitialLanguage(),
    fallbackLng: 'en',
    compatibilityJSON: 'v3' as any,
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
