from fastapi.testclient import TestClient
from app import create_app
from io import BytesIO
def test_tools(tmp_path,monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY",raising=False)
    with TestClient(create_app("sqlite:///"+str(tmp_path/"tools.db"))) as c:
        assert c.post("/interview/generate",json={}).status_code==401
        c.post("/auth/signup",json={"name":"Tools","email":"tools@example.com","password":"testing-password"})
        assert c.post("/interview/generate",json={"role":"DSA","difficulty":"Easy"}).status_code==503
        assert c.post("/interview/evaluate",json={}).status_code==503
        assert c.post("/resume/extract",files={"file":("a.pdf",b"not a pdf","application/pdf")}).status_code==422
        from reportlab.pdfgen.canvas import Canvas
        out=BytesIO();canvas=Canvas(out);canvas.drawString(40,700,"Education Projects Skills Python improved 20%");canvas.save()
        r=c.post("/resume/extract",files={"file":("resume.pdf",out.getvalue(),"application/pdf")})
        assert r.status_code==200
        assert "Education" in r.json()["text"]

def test_ai_contracts(tmp_path,monkeypatch):
    import httpx,json
    monkeypatch.setenv("GEMINI_API_KEY","test-server-secret")
    monkeypatch.setenv("GEMINI_MODEL","test-model")
    questions=[{"prompt":"Explain an invariant "+str(i),"rubric":"Describe a preserved condition.","type":"technical"} for i in range(10)]
    output={"text":json.dumps({"questions":questions})}
    class FakeResponse:
        def raise_for_status(self): pass
        def json(self): return {"candidates":[{"content":{"parts":[{"text":output["text"]}]}}]}
    class FakeClient:
        def __init__(self,**kwargs): pass
        async def __aenter__(self): return self
        async def __aexit__(self,*args): pass
        async def post(self,*args,**kwargs):
            assert kwargs["headers"]["x-goog-api-key"]=="test-server-secret"
            return FakeResponse()
    with TestClient(create_app("sqlite:///"+str(tmp_path/"ai.db"))) as c:
        c.post("/auth/signup",json={"name":"AI Tools","email":"ai@example.com","password":"testing-password"})
        monkeypatch.setattr(httpx,"AsyncClient",FakeClient)
        settings={"role":"DSA","difficulty":"Easy"}
        r=c.post("/interview/generate",json=settings)
        assert r.status_code==200
        assert len(r.json()["questions"])==10
        assert c.post("/interview/generate",json={**settings,"role":"unknown"}).status_code==422
        output["text"]='{"questions":[]}'
        assert c.post("/interview/generate",json=settings).status_code==502
        output["text"]="Use a smaller example to explain your invariant."
        assert c.post("/interview/evaluate",json={**settings,"answers":[{"prompt":"Explain","answer":"My answer"}]}).status_code==200

