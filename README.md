# MedhaMatrix Website

A modern, responsive website for MedhaMatrix - a comprehensive HIPAA-compliant platform for mental health professionals, built with React, TypeScript, and Tailwind CSS.

## 🚀 Features

- **Modern React Architecture**: Built with React 18 and TypeScript for type safety
- **Beautiful UI Components**: Using shadcn/ui and Radix UI primitives
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **Dark/Light Theme**: Theme switching capability
- **Optimized Build**: Webpack configuration with code splitting and CSS extraction
- **Professional Design**: Medical/healthcare focused design system

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript
- **Styling**: Tailwind CSS, CSS-in-JS
- **UI Components**: shadcn/ui, Radix UI
- **Icons**: Lucide React
- **Forms**: React Hook Form with Zod validation
- **State Management**: TanStack React Query
- **Routing**: React Router DOM
- **Build Tool**: Webpack 5
- **Development**: Hot Module Replacement, ESLint

## 📁 Project Structure

```
medhamatrix/
├── src/
│   ├── components/         # React components
│   ├── assets/            # Images and static assets
│   ├── App.tsx            # Main App component
│   ├── main.tsx           # Application entry point
│   └── index.css          # Global styles and Tailwind imports
├── public/                # Public static files
├── dist/                  # Production build output (Webpack)
├── build/                 # Production build output (Copy of dist)
├── webpack.config.cjs     # Webpack configuration
├── tailwind.config.ts     # Tailwind CSS configuration
└── package.json           # Dependencies and scripts
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/thelegitaashoff/medhamatrix_website.git
   cd medhamatrix_website
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   # or
   npm start
   ```

   The application will be available at `http://localhost:3000`

## 🔧 Available Scripts

- `npm start` / `npm run dev` - Start development server
- `npm run build` - Create production build (creates both `dist` and `build` folders)
- `npm run clean` - Clean build directories
- `npm run build:analyze` - Build with bundle analyzer
- `npm test` - Run tests
- `npm run copy-to-build` - Copy dist folder to build folder

## 🏗️ Build Process

The project uses a custom Webpack configuration that:

- **Extracts CSS** into separate files for production
- **Code splits** vendors and components for optimal loading
- **Optimizes images** and assets
- **Generates source maps** for debugging
- **Compresses files** with gzip for production

### Production Build

```bash
npm run build
```

This command:
1. Builds the project using Webpack
2. Extracts CSS into separate files
3. Creates optimized, minified bundles
4. Copies the build to both `dist` and `build` folders

### Serving Production Build

```bash
# Serve dist folder
npx serve dist -p 3001

# Serve build folder  
npx serve build -p 3002
```

## 🎨 Design System

The project uses a custom design system with:

- **Color Palette**: Medical professional theme with primary blues and secondary teals
- **Typography**: Clean, professional fonts
- **Components**: Accessible, reusable UI components
- **Responsive**: Mobile-first responsive design
- **Dark Mode**: Built-in dark/light theme support

### Key Design Tokens

```css
--primary: 210 79% 46%        /* Professional blue */
--secondary: 184 77% 50%      /* Medical teal */
--accent: 268 83% 58%         /* Accent purple */
```

## 📦 Deployment

Both `dist` and `build` folders contain identical, deployment-ready files:

- **Static hosting**: Deploy the `dist` or `build` folder to any static hosting service
- **CDN**: All assets are optimized for CDN distribution
- **Compression**: Files are pre-compressed for optimal delivery

## 🔧 Configuration Files

- **webpack.config.cjs**: Webpack build configuration
- **tailwind.config.ts**: Tailwind CSS configuration
- **postcss.config.js**: PostCSS configuration
- **eslint.config.js**: ESLint configuration
- **tsconfig.json**: TypeScript configuration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 📞 Contact

For questions or support, please contact the development team.

---

**Built with ❤️ for mental health professionals**
