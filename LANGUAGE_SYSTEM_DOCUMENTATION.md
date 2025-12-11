# Language Change System Documentation
## AstraVeda Medical Tourism Platform

---

## Overview

The platform supports **6 languages** with automatic detection, manual selection, and persistent preferences. The language system is built using React Context API and JSON translation files.

---

## Supported Languages

| Language | Code | Flag | RTL Support | Currency |
|----------|------|------|-------------|----------|
| English | `en` | 🇬🇧 | No | USD |
| Hindi | `hi` | 🇮🇳 | No | INR |
| Arabic | `ar` | 🇸🇦 | Yes | AED |
| Russian | `ru` | 🇷🇺 | No | RUB |
| Spanish | `es` | 🇪🇸 | No | EUR |
| French | `fr` | 🇫🇷 | No | EUR |

---

## How It Works

### 1. **Language Provider Setup**

The `LanguageProvider` is wrapped around the entire application in `src/app/layout.tsx`:

```tsx
<LanguageProvider>
  {/* All app content */}
</LanguageProvider>
```

**Location:** `src/contexts/LanguageContext.tsx`

### 2. **Automatic Language Detection**

When a user first visits the site, the system:

1. **Checks localStorage** for saved preference (`preferred-language`)
2. **If not found**, detects browser language from `navigator.language`
3. **If browser language not supported**, uses timezone-based detection:
   - `Asia/Kolkata` → Hindi (hi)
   - `Asia/Dubai` or `Asia/Riyadh` → Arabic (ar)
   - `Europe/Moscow` → Russian (ru)
   - `Europe/Madrid` or `America/Mexico` → Spanish (es)
   - `Europe/Paris` → French (fr)
4. **Defaults to English** if no match found

### 3. **Manual Language Selection**

Users can change language via the **Language Selector** component in the header:

- Click the globe icon 🌐
- Select desired language from dropdown
- Language changes immediately
- Preference saved to localStorage
- Page content updates automatically

**Location:** `src/components/language/LanguageSelector.tsx`

### 4. **Translation System**

#### Translation Files Structure

Translations are stored in JSON files:
```
public/locales/
  ├── en/common.json
  ├── hi/common.json
  ├── ar/common.json
  ├── ru/common.json
  ├── es/common.json
  └── fr/common.json
```

#### Translation File Format

```json
{
  "header": {
    "home": "Home",
    "treatments": "Treatments",
    "calculator": "Calculator"
  },
  "hero": {
    "title": "World-Class Medical Treatment",
    "subtitle": "Save 60-80% with accredited hospitals"
  },
  "common": {
    "save": "Save",
    "cancel": "Cancel",
    "submit": "Submit"
  }
}
```

#### Using Translations in Components

```tsx
import { useLanguage } from '@/contexts/LanguageContext';

function MyComponent() {
  const { t, locale, currency } = useLanguage();
  
  return (
    <div>
      <h1>{t('hero.title')}</h1>
      <p>{t('hero.subtitle')}</p>
      <button>{t('common.submit')}</button>
    </div>
  );
}
```

### 5. **RTL (Right-to-Left) Support**

For Arabic (RTL language):
- Automatically sets `dir="rtl"` on `<html>` element
- Updates document direction
- CSS automatically adjusts layout
- Text alignment reverses
- Flexbox/grid layouts reverse

**Implementation:**
```tsx
document.documentElement.dir = lang.rtl ? 'rtl' : 'ltr';
document.documentElement.lang = locale;
```

### 6. **Currency Switching**

Each language has an associated currency:
- English → USD
- Hindi → INR
- Arabic → AED
- Russian → RUB
- Spanish/French → EUR

Currency is available via context:
```tsx
const { currency } = useLanguage();
// currency = 'USD', 'INR', 'AED', etc.
```

---

## User Flow

### First Visit
1. User visits website
2. System detects browser language
3. If supported, sets that language
4. If not, uses timezone detection
5. Falls back to English
6. Loads translations from `/locales/{lang}/common.json`
7. Displays content in selected language

### Manual Change
1. User clicks language selector in header
2. Dropdown shows all supported languages
3. User selects new language
4. System:
   - Updates `locale` state
   - Saves to localStorage
   - Loads new translations
   - Updates document direction (if RTL)
   - Updates currency
   - Re-renders all components
5. Page content updates immediately

### Return Visit
1. User returns to website
2. System reads `preferred-language` from localStorage
3. Loads saved language preference
4. Displays content in user's preferred language

---

## Technical Implementation

### LanguageContext API

```tsx
interface LanguageContextType {
  locale: string;           // Current language code (e.g., 'en', 'hi')
  setLocale: (locale: string) => void;  // Change language
  t: (key: string) => string;  // Translation function
  dir: 'ltr' | 'rtl';      // Text direction
  currency: string;        // Currency code
}
```

### Key Functions

#### `setLocale(newLocale: string)`
- Updates current language
- Saves to localStorage
- Triggers translation reload
- Updates document direction
- Updates currency

#### `t(key: string)`
- Translates a key to current language
- Supports nested keys: `t('header.home')`
- Returns key if translation not found
- Example: `t('hero.title')` → "World-Class Medical Treatment"

#### `loadTranslations(lang: string)`
- Fetches translation file from `/locales/{lang}/common.json`
- Updates translations state
- Falls back to English on error

---

## Adding New Languages

### Step 1: Add Language to Context

Edit `src/contexts/LanguageContext.tsx`:

```tsx
export const SUPPORTED_LANGUAGES = [
  // ... existing languages
  { 
    code: 'de', 
    name: 'Deutsch', 
    flag: '🇩🇪', 
    rtl: false, 
    currency: 'EUR' 
  },
];
```

### Step 2: Create Translation File

Create `public/locales/de/common.json`:

```json
{
  "header": {
    "home": "Startseite",
    "treatments": "Behandlungen",
    "calculator": "Rechner"
  },
  "hero": {
    "title": "Weltklasse Medizinische Behandlung",
    "subtitle": "Sparen Sie 60-80% mit akkreditierten Krankenhäusern"
  }
}
```

### Step 3: Update Config (Optional)

Update `next-i18next.config.js`:

```js
module.exports = {
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'hi', 'ar', 'ru', 'es', 'fr', 'de'], // Add 'de'
  },
};
```

---

## Current Translation Coverage

### Translated Sections

✅ **Header Navigation**
- Home, Treatments, Calculator, Destinations, Hospitals
- Login, Sign Up
- Search placeholder

✅ **Hero Section**
- Title, Subtitle
- CTA buttons

✅ **Common Actions**
- Save, Cancel, Submit, Back, Next
- Loading, Search, Filter, Sort
- Download, Share, View Details

✅ **Footer**
- About, Services, Support, Legal
- Copyright

✅ **Chat Widget**
- Welcome message
- Input placeholder
- Send button
- Online/Offline status

✅ **Cost Calculator**
- Title, labels
- Form fields
- Results display

---

## Missing Translations

If a translation key is missing:
- System returns the key itself (e.g., `header.new_feature`)
- Falls back to English if language file fails to load
- Console logs error for debugging

**Best Practice:** Always provide English fallback in translation files.

---

## Browser Storage

### localStorage Key
```
preferred-language: "en" | "hi" | "ar" | "ru" | "es" | "fr"
```

### Persistence
- Saved on language change
- Persists across browser sessions
- Cleared only if user clears browser data
- Works across tabs (same domain)

---

## Performance Considerations

### Translation Loading
- Translations loaded asynchronously
- Cached in React state
- Only reloads on language change
- No page refresh required

### File Size
- Each translation file: ~2-5 KB
- Loaded on-demand
- Not bundled in main JavaScript
- Fetched from `/public/locales/`

### Optimization Tips
1. **Lazy load translations** for large sections
2. **Split translation files** by feature/page
3. **Use dynamic imports** for heavy translations
4. **Cache translations** in service worker (PWA)

---

## Testing Language Changes

### Manual Testing

1. **Clear localStorage:**
   ```javascript
   localStorage.removeItem('preferred-language');
   ```

2. **Test auto-detection:**
   - Change browser language
   - Refresh page
   - Verify correct language loads

3. **Test manual selection:**
   - Click language selector
   - Select different language
   - Verify content updates
   - Check localStorage saved

4. **Test RTL:**
   - Select Arabic
   - Verify layout reverses
   - Check text alignment

5. **Test persistence:**
   - Change language
   - Close browser
   - Reopen website
   - Verify language persists

### Automated Testing

```typescript
// Example test
describe('LanguageContext', () => {
  it('should detect browser language', () => {
    // Mock navigator.language
    // Verify correct language loaded
  });

  it('should save preference to localStorage', () => {
    // Change language
    // Verify localStorage updated
  });

  it('should load translations', async () => {
    // Change language
    // Verify translations loaded
  });
});
```

---

## Common Issues & Solutions

### Issue 1: Translations Not Loading
**Symptom:** Keys show instead of translations

**Solutions:**
- Check translation file exists at `/public/locales/{lang}/common.json`
- Verify JSON is valid
- Check network tab for 404 errors
- Ensure translation key exists in file

### Issue 2: Language Not Persisting
**Symptom:** Language resets on page refresh

**Solutions:**
- Check localStorage is enabled
- Verify `setLocale` saves to localStorage
- Check browser privacy settings
- Clear cache and retry

### Issue 3: RTL Layout Broken
**Symptom:** Arabic layout looks wrong

**Solutions:**
- Verify `dir="rtl"` set on `<html>`
- Check CSS supports RTL
- Test with RTL-specific styles
- Verify flexbox/grid reverse correctly

### Issue 4: Currency Not Updating
**Symptom:** Currency stays same after language change

**Solutions:**
- Verify currency mapped in `SUPPORTED_LANGUAGES`
- Check `useLanguage()` hook returns correct currency
- Ensure components use `currency` from context

---

## Best Practices

### 1. **Always Use Translation Keys**
```tsx
// ❌ Bad
<h1>Welcome</h1>

// ✅ Good
<h1>{t('hero.title')}</h1>
```

### 2. **Use Nested Keys for Organization**
```json
{
  "header": {
    "nav": {
      "home": "Home",
      "treatments": "Treatments"
    }
  }
}
```

### 3. **Provide Context in Keys**
```json
{
  "button": {
    "submit_form": "Submit",
    "submit_quote": "Submit Quote",
    "submit_review": "Submit Review"
  }
}
```

### 4. **Handle Missing Translations**
```tsx
const text = t('new.feature') || 'New Feature'; // Fallback
```

### 5. **Test All Languages**
- Verify all translations exist
- Check text fits in UI
- Test RTL languages separately
- Verify currency displays correctly

---

## Future Enhancements

### Planned Features

1. **Server-Side Translation Loading**
   - Load translations during SSR
   - Reduce client-side fetching
   - Better SEO

2. **Translation Management System**
   - Admin panel for translations
   - In-context editing
   - Version control

3. **Auto-Translation API**
   - Google Translate integration
   - Fallback for missing translations
   - Quality checks

4. **Language-Specific Content**
   - Different images per language
   - Regional pricing
   - Localized testimonials

5. **Translation Analytics**
   - Track most used languages
   - Identify missing translations
   - Usage statistics

---

## API Reference

### `useLanguage()` Hook

```tsx
const {
  locale,      // Current language code: 'en' | 'hi' | 'ar' | ...
  setLocale,   // Function to change language
  t,           // Translation function
  dir,         // Text direction: 'ltr' | 'rtl'
  currency     // Currency code: 'USD' | 'INR' | ...
} = useLanguage();
```

### `t(key: string): string`

Translates a key to current language.

**Parameters:**
- `key`: Translation key (supports dot notation)

**Returns:**
- Translated string or key if not found

**Examples:**
```tsx
t('header.home')           // "Home" (en) or "होम" (hi)
t('hero.title')            // "World-Class Medical Treatment"
t('common.save')           // "Save"
t('nonexistent.key')       // "nonexistent.key" (fallback)
```

### `setLocale(locale: string): void`

Changes the current language.

**Parameters:**
- `locale`: Language code (must be in `SUPPORTED_LANGUAGES`)

**Side Effects:**
- Updates `locale` state
- Saves to localStorage
- Loads new translations
- Updates document direction
- Updates currency

**Example:**
```tsx
setLocale('hi');  // Changes to Hindi
setLocale('ar');  // Changes to Arabic (RTL)
```

---

## Example Usage

### Basic Component

```tsx
'use client';

import { useLanguage } from '@/contexts/LanguageContext';

export default function WelcomeBanner() {
  const { t, locale, currency } = useLanguage();
  
  return (
    <div>
      <h1>{t('hero.title')}</h1>
      <p>{t('hero.subtitle')}</p>
      <button>{t('hero.cta_primary')}</button>
      <p>Current language: {locale}</p>
      <p>Currency: {currency}</p>
    </div>
  );
}
```

### Language Selector Component

```tsx
'use client';

import { useLanguage, SUPPORTED_LANGUAGES } from '@/contexts/LanguageContext';

export default function CustomLanguageSelector() {
  const { locale, setLocale } = useLanguage();
  
  return (
    <select 
      value={locale} 
      onChange={(e) => setLocale(e.target.value)}
    >
      {SUPPORTED_LANGUAGES.map(lang => (
        <option key={lang.code} value={lang.code}>
          {lang.flag} {lang.name}
        </option>
      ))}
    </select>
  );
}
```

### Conditional Content by Language

```tsx
'use client';

import { useLanguage } from '@/contexts/LanguageContext';

export default function RegionalContent() {
  const { locale } = useLanguage();
  
  if (locale === 'hi') {
    return <HindiSpecificContent />;
  }
  
  if (locale === 'ar') {
    return <ArabicSpecificContent />;
  }
  
  return <DefaultContent />;
}
```

---

## Summary

The language system provides:

✅ **6 supported languages** (English, Hindi, Arabic, Russian, Spanish, French)  
✅ **Automatic detection** from browser/timezone  
✅ **Manual selection** via header dropdown  
✅ **Persistent preferences** in localStorage  
✅ **RTL support** for Arabic  
✅ **Currency switching** per language  
✅ **Easy translation** via `t()` function  
✅ **No page refresh** required  
✅ **SEO-friendly** structure  

**Key Files:**
- `src/contexts/LanguageContext.tsx` - Main language logic
- `src/components/language/LanguageSelector.tsx` - UI component
- `public/locales/{lang}/common.json` - Translation files
- `src/app/layout.tsx` - Provider setup

---

**Last Updated:** December 2024  
**Version:** 1.0

