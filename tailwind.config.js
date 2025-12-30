/** @type {import('tailwindcss').Config} */
module.exports = {
      content: [
            './pages/**/*.{js,ts,jsx,tsx,mdx}',
            './components/**/*.{js,ts,jsx,tsx,mdx}',
            './app/**/*.{js,ts,jsx,tsx,mdx}',
      ],
      theme: {
            extend: {
                  colors: {
                        primary: {
                              50: '#fef3f2',
                              100: '#fee5e2',
                              200: '#fecfca',
                              300: '#fcaea5',
                              400: '#f87f71',
                              500: '#ef5844',
                              600: '#dc3a25',
                              700: '#b92e1b',
                              800: '#99291a',
                              900: '#7f281c',
                        },
                        success: {
                              500: '#10b981',
                              600: '#059669',
                        },
                        warning: {
                              500: '#f59e0b',
                              600: '#d97706',
                        },
                  },
            },
      },
      plugins: [],
};
