# i18n Setup for Hospital App

## Installation

✅ **The i18n packages have been installed!**

The required packages (`i18next` and `react-i18next`) are now in the dependencies.

## Implementation

The i18n infrastructure includes:

1. **Translation Configuration** (`src/i18n/index.ts`)
   - Supports English (en), Spanish (es), French (fr), and German (de)
   - Auto-detects device language
   - Persists language preference in AsyncStorage

2. **Translation Hook** (`src/hooks/useTranslation.ts`)
   - Provides `t()` function for translations
   - `changeLanguage()` function to switch languages
   - `currentLanguage` to get current language

3. **Usage Example**

```typescript
import { useTranslation } from '../../hooks/useTranslation';

function MyComponent() {
  const { t, changeLanguage } = useTranslation();
  
  return (
    <View>
      <Text>{t('common.loading')}</Text>
      <Button onPress={() => changeLanguage('es')}>
        Switch to Spanish
      </Button>
    </View>
  );
}
```

## Translation Keys

The translation structure follows this pattern:
- `common.*` - Common UI elements (buttons, labels, etc.)
- `auth.*` - Authentication related
- `dashboard.*` - Dashboard related
- `cases.*` - Case management
- `appointments.*` - Appointments
- `team.*` - Team management
- `settings.*` - Settings
- `availability.*` - Availability management
- `quotes.*` - Quotes

## Adding New Translations

To add new translations:

1. Add the English translation in `src/i18n/index.ts` under the appropriate section
2. Add corresponding translations for other languages (es, fr, de)
3. Use the translation key in your components with `t('section.key')`

## Language Selection

The language selector is integrated in the Settings screen and automatically syncs with i18n.
