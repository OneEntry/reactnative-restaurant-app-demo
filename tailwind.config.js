/** @type {import('tailwindcss').Config} */
const {hairlineWidth} = require("nativewind/theme");
const {Colors} = require("./constants/Colors");

module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      borderWidth: {
        hairline: hairlineWidth(),
        md: 2,
        sm: 1,
      },
      spacing: {
        layout: `20px`,
      },
      colors: Colors,
    },
    borderRadius: {
      none: '0',
      sm: '10px',
      md: '15px',
      lg: '20px',
      full: '9999px',
      xl: '30px',
      xs: '5px',
    },
  },
  plugins: [],
}

