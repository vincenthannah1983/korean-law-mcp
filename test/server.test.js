const { test, describe, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { createApp, searchKoreanLaw } = require("../server");

const MCP_HEADERS = {
  "content-type": "application/json",
  accept: "application/json, text/event-stream",
};

function startApp(options) {
  return new Promise((resolve) => {
    const server = createApp(options).listen(0, () => {
      resolve({ server, base: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

function rpc(base, body, headers = {}) {
  return fetch(`${base}/mcp`, {
    method: "POST",
    headers: { ...MCP_HEADERS, ...headers },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, ...body }),
  });
}

function fakeLawApi(calls, { status = 200, body = '{"LawSearch":{"totalCnt":"1"}}' } = {}) {
  return async (url) => {
    calls.push(new URL(url));
    return new Response(body, { status, statusText: status === 200 ? "OK" : "Bad" });
  };
}

describe("searchKoreanLaw", () => {
  test("OC 키가 없으면 오류", async () => {
    await assert.rejects(
      searchKoreanLaw({ query: "민법" }, { oc: "", fetch: async () => {} }),
      /LAW_API_OC/
    );
  });

  test("검색 파라미터를 올바르게 구성", async () => {
    const calls = [];
    const text = await searchKoreanLaw(
      { query: "근로기준법", display: 5, page: 2 },
      { oc: "test-oc", fetch: fakeLawApi(calls) }
    );
    assert.match(text, /LawSearch/);
    const url = calls[0];
    assert.equal(url.origin + url.pathname, "https://www.law.go.kr/DRF/lawSearch.do");
    assert.equal(url.searchParams.get("OC"), "test-oc");
    assert.equal(url.searchParams.get("query"), "근로기준법");
    assert.equal(url.searchParams.get("display"), "5");
    assert.equal(url.searchParams.get("page"), "2");
    assert.equal(url.searchParams.get("type"), "JSON");
  });

  test("HTTP 오류 상태를 전달", async () => {
    await assert.rejects(
      searchKoreanLaw(
        { query: "민법" },
        { oc: "x", fetch: fakeLawApi([], { status: 500 }) }
      ),
      /500/
    );
  });

  test("시간 초과를 알기 쉬운 메시지로 변환", async () => {
    // AbortSignal.timeout 타이머는 unref 상태라, 테스트 중 이벤트 루프가
    // 먼저 끝나지 않도록 별도 타이머로 붙잡아 둔다.
    const slowFetch = (url, { signal }) =>
      new Promise((_, reject) => {
        const keepAlive = setTimeout(() => {}, 5_000);
        signal.addEventListener("abort", () => {
          clearTimeout(keepAlive);
          reject(signal.reason);
        });
      });
    await assert.rejects(
      searchKoreanLaw({ query: "민법" }, { oc: "x", timeoutMs: 20, fetch: slowFetch }),
      /시간 초과/
    );
  });
});

describe("searchKoreanLaw 방어 로직", () => {
  test("응답에 섞인 OC 값은 가린다", async () => {
    const text = await searchKoreanLaw(
      { query: "민법" },
      { oc: "my-oc", fetch: fakeLawApi([], { body: '{"echo":"OC=my-oc"}' }) }
    );
    assert.equal(text, '{"echo":"OC=***"}');
  });

  test("잘못된 타임아웃 값은 기본값으로 대체", async () => {
    const text = await searchKoreanLaw(
      { query: "민법" },
      { oc: "x", timeoutMs: "abc", fetch: fakeLawApi([]) }
    );
    assert.match(text, /LawSearch/);
  });

  test("연결 실패 시 내부 오류 문구를 노출하지 않음", async () => {
    const original = console.error;
    console.error = () => {};
    try {
      await assert.rejects(
        searchKoreanLaw(
          { query: "민법" },
          { oc: "x", fetch: async () => { throw new Error("secret internal detail"); } }
        ),
        (err) => err.message === "국가법령정보 API 연결 실패"
      );
    } finally {
      console.error = original;
    }
  });
});

describe("HTTP / MCP 엔드포인트", () => {
  let ctx;
  const calls = [];

  before(async () => {
    ctx = await startApp({ oc: "test-oc", authToken: "", fetch: fakeLawApi(calls) });
  });
  after(() => ctx.server.close());

  test("GET / 와 /health", async () => {
    assert.equal((await fetch(`${ctx.base}/`)).status, 200);
    assert.deepEqual(await (await fetch(`${ctx.base}/health`)).json(), { status: "ok" });
  });

  test("GET /mcp 는 SSE 요청에 405, 일반 요청에 안내 문구", async () => {
    const sse = await fetch(`${ctx.base}/mcp`, { headers: { accept: "text/event-stream" } });
    assert.equal(sse.status, 405);
    const plain = await fetch(`${ctx.base}/mcp`);
    assert.equal(plain.status, 200);
  });

  test("tools/list 에 search_korean_law 노출", async () => {
    const res = await rpc(ctx.base, { method: "tools/list", params: {} });
    assert.equal(res.status, 200);
    const json = await res.json();
    const names = json.result.tools.map((t) => t.name);
    assert.deepEqual(names, ["search_korean_law"]);
  });

  test("tools/call 이 법령 API 결과를 반환", async () => {
    const res = await rpc(ctx.base, {
      method: "tools/call",
      params: { name: "search_korean_law", arguments: { query: "민법" } },
    });
    const json = await res.json();
    assert.equal(json.result.isError, undefined);
    assert.match(json.result.content[0].text, /LawSearch/);
    assert.equal(calls.at(-1).searchParams.get("query"), "민법");
  });

  test("빈 검색어는 거부", async () => {
    const res = await rpc(ctx.base, {
      method: "tools/call",
      params: { name: "search_korean_law", arguments: { query: "   " } },
    });
    const json = await res.json();
    assert.ok(json.error || json.result?.isError, "빈 검색어가 통과되면 안 됨");
  });

  test("잘못된 JSON은 JSON-RPC Parse error(400)", async () => {
    const res = await fetch(`${ctx.base}/mcp`, {
      method: "POST",
      headers: MCP_HEADERS,
      body: "{bad",
    });
    assert.equal(res.status, 400);
    assert.equal((await res.json()).error.code, -32700);
  });
});

describe("허용 호스트(ALLOWED_HOSTS)", () => {
  let ctx;
  before(async () => {
    ctx = await startApp({ oc: "x", authToken: "", allowedHosts: ["localhost"], fetch: fakeLawApi([]) });
  });
  after(() => ctx.server.close());

  test("허용되지 않은 Host 헤더는 거부", async () => {
    // 127.0.0.1 로 접속하면 Host 헤더가 127.0.0.1 이므로 허용 목록(localhost)에 없다.
    const res = await rpc(ctx.base, { method: "tools/list", params: {} });
    assert.equal(res.status, 403);
  });

  test("허용된 Host 헤더는 통과", async () => {
    const res = await rpc(ctx.base.replace("127.0.0.1", "localhost"), {
      method: "tools/list",
      params: {},
    });
    assert.equal(res.status, 200);
  });
});

describe("Bearer 토큰 인증", () => {
  let ctx;
  before(async () => {
    ctx = await startApp({ oc: "x", authToken: "s3cret", fetch: fakeLawApi([]) });
  });
  after(() => ctx.server.close());

  test("토큰 없으면 401", async () => {
    const res = await rpc(ctx.base, { method: "tools/list", params: {} });
    assert.equal(res.status, 401);
  });

  test("토큰 없이 잘못된 JSON을 보내도 본문 파싱 전에 401", async () => {
    const res = await fetch(`${ctx.base}/mcp`, {
      method: "POST",
      headers: MCP_HEADERS,
      body: "{bad",
    });
    assert.equal(res.status, 401);
  });

  test("틀린 토큰이면 401", async () => {
    const res = await rpc(
      ctx.base,
      { method: "tools/list", params: {} },
      { authorization: "Bearer wrong" }
    );
    assert.equal(res.status, 401);
  });

  test("맞는 토큰이면 통과", async () => {
    const res = await rpc(
      ctx.base,
      { method: "tools/list", params: {} },
      { authorization: "Bearer s3cret" }
    );
    assert.equal(res.status, 200);
  });
});
