require("dotenv").config();

const crypto = require("node:crypto");
const express = require("express");
const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const {
  StreamableHTTPServerTransport,
} = require("@modelcontextprotocol/sdk/server/streamableHttp.js");
const {
  hostHeaderValidation,
} = require("@modelcontextprotocol/sdk/server/middleware/hostHeaderValidation.js");
const { z } = require("zod");
const { version } = require("./package.json");

const LAW_SEARCH_URL = "https://www.law.go.kr/DRF/lawSearch.do";
const DEFAULT_TIMEOUT_MS = 10_000;
const MAX_RESPONSE_BYTES = 2 * 1024 * 1024;

function resolveTimeout(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_TIMEOUT_MS;
}

function parseList(value) {
  return (value || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * 국가법령정보 공동활용 API로 현행 법령을 검색한다.
 * @returns {Promise<string>} API 응답 본문(JSON 문자열)
 */
async function searchKoreanLaw({ query, display = 20, page = 1 }, options = {}) {
  const oc = options.oc ?? process.env.LAW_API_OC;
  const timeoutMs = resolveTimeout(options.timeoutMs ?? process.env.LAW_API_TIMEOUT_MS);
  const fetchImpl = options.fetch ?? fetch;

  if (!oc) {
    throw new Error("LAW_API_OC가 설정되지 않았습니다.");
  }

  const url = new URL(LAW_SEARCH_URL);
  url.searchParams.set("OC", oc);
  url.searchParams.set("target", "law");
  url.searchParams.set("type", "JSON");
  url.searchParams.set("query", query);
  url.searchParams.set("display", String(display));
  url.searchParams.set("page", String(page));

  let response;
  let text;
  try {
    response = await fetchImpl(url, {
      signal: AbortSignal.timeout(timeoutMs),
      redirect: "error",
    });
    if (response.ok) text = await response.text();
  } catch (error) {
    if (error.name === "TimeoutError" || error.name === "AbortError") {
      throw new Error(`국가법령정보 API 응답 시간 초과 (${timeoutMs}ms)`);
    }
    // 상세 원인은 서버 로그에만 남기고, 클라이언트에는 고정 문구를 돌려준다.
    console.error("law.go.kr fetch failed:", error.message);
    throw new Error("국가법령정보 API 연결 실패");
  }

  if (!response.ok) {
    throw new Error(
      `국가법령정보 API 오류: ${response.status} ${response.statusText}`
    );
  }

  if (Buffer.byteLength(text) > MAX_RESPONSE_BYTES) {
    throw new Error("국가법령정보 API 응답이 너무 큽니다. display 값을 줄여 주세요.");
  }

  // 혹시 응답에 인증값(OC)이 그대로 실려 와도 클라이언트에 노출되지 않게 가린다.
  return text.split(oc).join("***");
}

function createServer(options = {}) {
  const server = new McpServer({
    name: "Korean Law MCP",
    version,
  });

  server.registerTool(
    "search_korean_law",
    {
      title: "대한민국 현행 법령 검색",
      description:
        "국가법령정보 공동활용 API를 이용하여 대한민국 현행 법령을 검색합니다.",
      inputSchema: {
        query: z
          .string()
          .trim()
          .min(1)
          .max(100)
          .describe("검색할 법령명 또는 검색어"),
        display: z
          .number()
          .int()
          .min(1)
          .max(100)
          .optional()
          .describe("한 번에 가져올 결과 수 (1~100, 기본 20)"),
        page: z
          .number()
          .int()
          .min(1)
          .optional()
          .describe("결과 페이지 번호 (기본 1)"),
      },
    },
    async ({ query, display, page }) => {
      try {
        const text = await searchKoreanLaw({ query, display, page }, options);
        return { content: [{ type: "text", text }] };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `법령 검색 중 오류가 발생했습니다: ${error.message}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  return server;
}

function safeEqual(a, b) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

/** MCP_AUTH_TOKEN이 설정된 경우에만 Bearer 토큰을 요구한다. */
function bearerAuth(token) {
  return (req, res, next) => {
    if (!token) return next();
    const header = req.get("authorization") || "";
    const match = header.match(/^Bearer\s+(.+)$/i);
    if (match && safeEqual(match[1], token)) return next();
    res.set("WWW-Authenticate", "Bearer");
    return res.status(401).json({
      jsonrpc: "2.0",
      error: { code: -32001, message: "Unauthorized" },
      id: null,
    });
  };
}

function jsonRpcError(res, status, code, message) {
  return res.status(status).json({
    jsonrpc: "2.0",
    error: { code, message },
    id: null,
  });
}

function createApp(options = {}) {
  const authToken = options.authToken ?? process.env.MCP_AUTH_TOKEN;
  const allowedHosts = options.allowedHosts ?? parseList(process.env.ALLOWED_HOSTS);
  const app = express();
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    res.set("X-Content-Type-Options", "nosniff");
    next();
  });

  // DNS 리바인딩 방어: ALLOWED_HOSTS가 설정되면 그 호스트 이름만 받는다.
  if (allowedHosts.length > 0) {
    app.use(hostHeaderValidation(allowedHosts));
  }

  // 인증을 본문 파싱보다 먼저 검사해, 인증 없는 요청은 본문을 읽지 않는다.
  app.post("/mcp", bearerAuth(authToken));
  app.use(express.json({ limit: "1mb" }));

  app.get("/", (req, res) => {
    res.send("Korean Law MCP Server is running.");
  });

  app.get("/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/mcp", async (req, res) => {
    try {
      const server = createServer(options);
      const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
        enableJsonResponse: true,
      });

      res.on("close", () => {
        transport.close();
        server.close();
      });

      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch (error) {
      console.error(error);
      if (!res.headersSent) {
        jsonRpcError(res, 500, -32603, "Internal server error");
      }
    }
  });

  // 무상태(stateless) 서버라 SSE 스트림을 열지 않는다. MCP 클라이언트가 SSE를
  // 요청하면 규격대로 405를 돌려주고, 브라우저 등 일반 요청에는 안내 문구를 보여준다.
  app.get("/mcp", (req, res) => {
    if ((req.get("accept") || "").includes("text/event-stream")) {
      res.set("Allow", "POST");
      return jsonRpcError(res, 405, -32000, "Method not allowed.");
    }
    res.send("Korean Law MCP endpoint is ready. Send MCP requests via POST.");
  });

  app.delete("/mcp", (req, res) => {
    res.set("Allow", "POST");
    jsonRpcError(res, 405, -32000, "Method not allowed.");
  });

  // 잘못된 JSON·너무 큰 본문 등은 스택 트레이스 대신 JSON-RPC 오류로 응답한다.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
      return jsonRpcError(res, 400, -32700, "Parse error");
    }
    if (err.type === "entity.too.large") {
      return jsonRpcError(res, 413, -32600, "Request body too large");
    }
    console.error(err);
    return jsonRpcError(res, err.status || 500, -32603, "Internal server error");
  });

  return app;
}

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  createApp().listen(PORT, () => {
    console.log("---------------------------------------");
    console.log("Korean Law MCP Server");
    console.log(`http://localhost:${PORT}/mcp`);
    if (!process.env.MCP_AUTH_TOKEN) {
      console.log("주의: MCP_AUTH_TOKEN 미설정 — 인증 없이 공개됩니다.");
    }
    console.log("---------------------------------------");
  });
}

module.exports = { createApp, createServer, searchKoreanLaw };
