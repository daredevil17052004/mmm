// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        // adjust to your project
        "./src/**/*.{js,ts,jsx,tsx,html}"
    ],
    theme: {
        extend: {
            colors: {
                /* using function form so Tailwind's opacity utilities (e.g. bg-primary-1/50) work */
                "primary-1": ({ opacityValue }) => {
                    if (opacityValue !== undefined) {
                        return `rgba(var(--primary-1-rgb), ${opacityValue})`;
                    }
                    return `rgb(var(--primary-1-rgb))`;
                },
                "primary-2": ({ opacityValue }) => {
                    if (opacityValue !== undefined) {
                        return `rgba(var(--primary-2-rgb), ${opacityValue})`;
                    }
                    return `rgb(var(--primary-2-rgb))`;
                },
                "primary-3": ({ opacityValue }) => {
                    if (opacityValue !== undefined) {
                        return `rgba(var(--primary-3-rgb), ${opacityValue})`;
                    }
                    return `rgb(var(--primary-3-rgb))`;
                },
                background: {
                    DEFAULT: 'rgb(var(--bg-rgb))',
                },
                foreground: {
                    DEFAULT: 'rgb(var(--text-rgb))',
                },

                "global-bg": ({ opacityValue }) => {
                    if (opacityValue !== undefined) {
                        return `rgba(var(--bg-rgb), ${opacityValue})`;
                    }
                    return `rgb(var(--bg-rgb))`;
                },

                "global-text": ({ opacityValue }) => {
                    if (opacityValue !== undefined) {
                        return `rgba(var(--text-rgb), ${opacityValue})`;
                    }
                    return `rgb(var(--text-rgb))`;
                },
            },
            extend: {
                // ... other extends
                textColor: {
                    'primary-1': 'rgb(var(--primary-1-rgb))',
                    'primary-2': 'rgb(var(--primary-2-rgb))',
                    'primary-3': 'rgb(var(--primary-3-rgb))',
                },
            },

      /* if you want a named gradient in theme (optional) */
      backgroundImage: {
                "primary-linear": "linear-gradient(90deg, rgb(var(--primary-1-rgb)), rgb(var(--primary-2-rgb)), rgb(var(--primary-3-rgb)))",
            }
        },
    },
    plugins: [],
};
