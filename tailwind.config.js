/** @type {import('tailwindcss').Config} */
module.exports = {

    content: [
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                heading: ['var(--font-inter)', 'sans-serif'],
                body: ['var(--font-inter)', 'sans-serif'],
                sans: ['var(--font-inter)', 'sans-serif'],
            },
            colors: {
                // Marketing site colors
                primary: {
                    DEFAULT: '#0d4f6e',
                    light: '#1a7a9b',
                    dark: '#083a52',
                    50: '#e6f3f8',
                    100: '#cce7f1',
                    200: '#99cfe3',
                    300: '#66b7d5',
                    400: '#339fc7',
                    500: '#0087b9',
                    600: '#006c94',
                    700: '#00516f',
                    800: '#00364a',
                    900: '#001b25',
                },
                secondary: {
                    DEFAULT: '#f7b32b',
                    light: '#f9c55a',
                    dark: '#d99a1c',
                },
                // Dashboard accent colors (CSS variables)
                accent: {
                    admin: 'var(--accent-admin)',
                    hospital: 'var(--accent-hospital)',
                    patient: 'var(--accent-patient)',
                    doctor: 'var(--accent-doctor)',
                },
                status: {
                    success: 'var(--color-success)',
                    warning: 'var(--color-warning)',
                    error: 'var(--color-error)',
                    info: 'var(--color-info)',
                },
                bg: {
                    primary: 'var(--bg-primary)',
                    card: 'var(--bg-card)',
                },
                border: 'var(--border-primary)',
            },
            borderRadius: {
                DEFAULT: 'var(--radius)',
                lg: 'var(--radius-lg)',
                xl: 'var(--radius-xl)',
            },
        },
    },
    plugins: [],
}
