export default defineNitroConfig({
  devServer: {
    https: {
      key: "./example.com+5-key.pem",
      cert: "./example.com+5.pem",
    },
    http2: false,   // ← THIS FIXES THE ERROR
  }
});
