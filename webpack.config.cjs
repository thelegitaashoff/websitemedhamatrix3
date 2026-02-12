const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const { BundleAnalyzerPlugin } = require("webpack-bundle-analyzer");
const CompressionPlugin = require('compression-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

module.exports = {
  mode: process.env.NODE_ENV === 'production' ? 'production' : 'development',
  entry: {
    main: './src/main.tsx',
    'reset-password-app': './src/reset-password-app.jsx',
  },
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: process.env.NODE_ENV === 'production' ? '[name].[contenthash].js' : '[name].js',
    chunkFilename: process.env.NODE_ENV === 'production' ? '[name].[contenthash].chunk.js' : '[name].chunk.js',
    clean: true,
    publicPath: '/',
  },
  resolve: {
    extensions: ['.tsx', '.ts', '.js', '.jsx'],
    alias: {
  '@': path.resolve(__dirname, './src'),
  'react': path.resolve(__dirname, './node_modules/react'),
  'react-dom': path.resolve(__dirname, './node_modules/react-dom'),
  'react-router': path.resolve(__dirname, './node_modules/react-router'),
  'react-router-dom': path.resolve(__dirname, './node_modules/react-router-dom'),
},

  },
  module: {
    rules: [
      {
        test: /\.(ts|tsx|js|jsx)$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: [
              ['@babel/preset-env', { modules: false }],
              '@babel/preset-react',
              '@babel/preset-typescript',
            ],
            // plugins can be added here if needed
          },
        },
      },
      {
        test: /\.css$/,
        use: [
          process.env.NODE_ENV === 'production' ? MiniCssExtractPlugin.loader : 'style-loader',
          'css-loader',
          {
            loader: 'postcss-loader',
            options: {
              postcssOptions: {
                plugins: [
                  require('tailwindcss'),
                  require('autoprefixer'),
                ],
              },
            },
          },
        ],
      },
      {
        test: /\.(png|svg|jpg|jpeg|gif|webp)$/i,
        type: 'asset',
        parser: {
          dataUrlCondition: {
            maxSize: 4 * 1024, // 4kb - inline only very small images
          },
        },
        generator: {
          filename: 'assets/images/[name].[contenthash][ext]',
        },
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: './public/index.html',
      inject: 'body',
      chunks: ['main'],
      minify: process.env.NODE_ENV === 'production' ? {
        removeComments: true,
        collapseWhitespace: true,
        removeAttributeQuotes: true,
      } : false,
    }),
    new HtmlWebpackPlugin({
      template: './reset-password.html',
      filename: 'reset-password.html',
      chunks: ['reset-password-app'],
      inject: 'body',
      minify: process.env.NODE_ENV === 'production' ? {
        removeComments: true,
        collapseWhitespace: true,
        removeAttributeQuotes: true,
      } : false,
    }),
    // Extract CSS into separate files in production
    ...(process.env.NODE_ENV === 'production' ? [
      new MiniCssExtractPlugin({
        filename: '[name].[contenthash].css',
        chunkFilename: '[id].[contenthash].css',
      })
    ] : []),
    // Only add BundleAnalyzer in development or when explicitly requested
    ...(process.env.ANALYZE === 'true' ? [new BundleAnalyzerPlugin()] : []),
    // Add compression in production
    ...(process.env.NODE_ENV === 'production' ? [
      new CompressionPlugin({
        algorithm: 'gzip',
        test: /\.(js|css|html|svg)$/,
        threshold: 8192,
        minRatio: 0.8,
      })
    ] : []),
  ],
  devServer: {
    static: {
      directory: path.join(__dirname, 'public'),
    },
    compress: true,
    port: 3001,
    historyApiFallback: true,
    hot: true,
    open: true,
    proxy: [
      {
        context: ['/api'],
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    ],
  },
  optimization: {
    usedExports: true,
    sideEffects: false,
    minimize: process.env.NODE_ENV === 'production',
    splitChunks: {
      chunks: 'all',
      minSize: 20000,
      maxSize: 500000, // Limit chunk size to 500KB
      minRemainingSize: 0,
      minChunks: 1,
      maxAsyncRequests: 30,
      maxInitialRequests: 10, // Reduce initial requests
      enforceSizeThreshold: 250000, // Lower threshold to enforce splitting
      cacheGroups: {
        // React and React DOM
        react: {
          test: /[\/\\]node_modules[\/\\](react|react-dom)[\/\\]/,
          name: 'react',
          priority: 20,
          chunks: 'all',
          reuseExistingChunk: true,
          maxSize: 300000,
        },
        // Radix UI components - split into smaller chunks
        radixui: {
          test: /[\/\\]node_modules[\/\\]@radix-ui[\/\\]/,
          name: 'radix-ui',
          priority: 15,
          chunks: 'all',
          reuseExistingChunk: true,
          maxSize: 200000,
        },
        // React Query
        reactquery: {
          test: /[\/\\]node_modules[\/\\]@tanstack[\/\\]/,
          name: 'react-query',
          priority: 15,
          chunks: 'all',
          reuseExistingChunk: true,
          maxSize: 200000,
        },
        // Charts library
        charts: {
          test: /[\/\\]node_modules[\/\\](recharts|d3-)[\/\\]/,
          name: 'charts',
          priority: 15,
          chunks: 'all',
          reuseExistingChunk: true,
          maxSize: 300000,
        },
        // Router
        router: {
          test: /[\/\\]node_modules[\/\\]react-router[\/\\]/,
          name: 'router',
          priority: 15,
          chunks: 'all',
          reuseExistingChunk: true,
          maxSize: 200000,
        },
        // Supabase
        supabase: {
          test: /[\/\\]node_modules[\/\\]@supabase[\/\\]/,
          name: 'supabase',
          priority: 15,
          chunks: 'all',
          reuseExistingChunk: true,
          maxSize: 200000,
        },
        // Other vendor libraries - split more aggressively
        vendor: {
          test: /[\/\\]node_modules[\/\\]/,
          name: 'vendors',
          priority: 10,
          chunks: 'all',
          reuseExistingChunk: true,
          maxSize: 400000,
        },
        // Common chunks
        common: {
          name: 'common',
          minChunks: 2,
          priority: 5,
          chunks: 'all',
          reuseExistingChunk: true,
          maxSize: 200000,
        },
      },
    },
    runtimeChunk: {
      name: 'runtime',
    },
  },
  devtool: process.env.NODE_ENV === 'production' ? 'source-map' : 'eval-source-map',
  performance: {
    // Increase the recommended size limits for modern React apps
    maxAssetSize: 1000000, // 1MB instead of default 244KB
    maxEntrypointSize: 1000000, // 1MB instead of default 244KB
    // Only show warnings for assets that exceed the limit
    hints: process.env.NODE_ENV === 'production' ? 'warning' : false,
    // Filter out image assets from performance budget
    assetFilter: function (assetFilename) {
      return !(/\.(png|jpe?g|gif|svg|ico|webp)$/i.test(assetFilename));
    },
  },
};

