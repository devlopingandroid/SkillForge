module.exports = {
  testDir: "./e2e",
  timeout: 60000,
  use: { channel: "chrome", viewport: { width: 390, height: 810 } },
  webServer: {
    command: "node scripts/serve.cjs",
    url: "http://127.0.0.1:8174",
  },
};
