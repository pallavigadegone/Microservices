const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");
const cors = require("cors");

const app = express();
app.use(cors());

app.use((req, res, next) => {
  console.log("Incoming request:", req.method, req.url);
  next();
});

// ✅ User Service Proxy
app.use(
  "/api/users",
  createProxyMiddleware({
    target: "http://localhost:3001",
    changeOrigin: true,
    selfHandleResponse: false,
    proxyTimeout: 5000,
    timeout: 5000,
    onProxyReq: (proxyReq, req, res) => {
      if (req.headers.authorization) {
    proxyReq.setHeader("Authorization", req.headers.authorization);
  }
      if (req.body) {
        const bodyData = JSON.stringify(req.body);
        proxyReq.setHeader("Content-Type", "application/json");
        proxyReq.setHeader("Content-Length", Buffer.byteLength(bodyData));
        proxyReq.write(bodyData);
      }
    },
    pathRewrite: { "^/api/users": "" }
  })
);


// ✅ Order Service Proxy
app.use(
  "/api/orders",
  createProxyMiddleware({
    target: "http://localhost:3002",
    changeOrigin: true,
    selfHandleResponse: false,
    proxyTimeout: 5000,
    timeout: 5000,
    onProxyReq: (proxyReq, req, res) => {
      if (req.headers.authorization) {
    proxyReq.setHeader("Authorization", req.headers.authorization);
  }
      if (req.body) {
        const bodyData = JSON.stringify(req.body);
        proxyReq.setHeader("Content-Type", "application/json");
        proxyReq.setHeader("Content-Length", Buffer.byteLength(bodyData));
        proxyReq.write(bodyData);
      }
    },
    pathRewrite: { "^/api/orders": "" }
  })
);

app.use(
  "/api/products",
  createProxyMiddleware({
    target: "http://localhost:3003",
    changeOrigin: true,
    selfHandleResponse: false,
    proxyTimeout: 5000,
    timeout: 5000,

    onProxyReq: (proxyReq, req, res) => {
      if (req.headers.authorization) {
    proxyReq.setHeader("Authorization", req.headers.authorization);
      }
      if (req.body) {
        const bodyData = JSON.stringify(req.body);
        proxyReq.setHeader("Content-Type", "application/json");
        proxyReq.setHeader("Content-Length", Buffer.byteLength(bodyData));
        proxyReq.write(bodyData);
      }
    },

    pathRewrite: { "^/api/products": "" }
  })
);


const PORT = 3000;
app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
});
