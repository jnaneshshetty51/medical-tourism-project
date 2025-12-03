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
                primary: 'var(--color-primary)',
                'primary-light': 'var(--color-primary-light)',
                'primary-dark': 'var(--color-primary-dark)',
                secondary: 'var(--color-secondary)',
                'secondary-light': 'var(--color-secondary-light)',
                accent: 'var(--color-accent)',
                'accent-light': 'var(--color-accent-light)',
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
