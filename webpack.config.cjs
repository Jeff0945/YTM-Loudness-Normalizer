const path = require("path");
const CopyPlugin = require("copy-webpack-plugin");

module.exports = [
  {
    name: "chrome",
    mode: "development",
    devtool: "source-map",
    entry: {
      "content/content": "./src/content/content.js",
      "popup/popup": "./src/popup/popup.js",
    },
    output: {
      filename: "[name].js",
      path: path.resolve(__dirname, "dist/chrome"),
    },
    plugins: [
      new CopyPlugin({
        patterns: [
          {
            from: "src/manifest-chrome.json",
            to: "manifest.json",
          },
          { from: "src/content/inject.js", to: "content/inject.js" },
          { from: "src/popup/popup.html", to: "popup/popup.html" },
          { from: "src/popup/popup.css", to: "popup/popup.css" },
        ],
      }),
    ],
  },
  {
    name: "firefox",
    mode: "development",
    devtool: "source-map",
    entry: {
      "content/content": "./src/content/content.js",
      "popup/popup": "./src/popup/popup.js",
    },
    output: {
      filename: "[name].js",
      path: path.resolve(__dirname, "dist/firefox"),
    },
    plugins: [
      new CopyPlugin({
        patterns: [
          {
            from: "src/manifest-firefox.json",
            to: "manifest.json",
          },
          { from: "src/content/inject.js", to: "content/inject.js" },
          { from: "src/popup/popup.html", to: "popup/popup.html" },
          { from: "src/popup/popup.css", to: "popup/popup.css" },
        ],
      }),
    ],
  },
];
