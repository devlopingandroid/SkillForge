from fastapi.testclient import TestClient
from app import create_app
def test_auth(tmp_path):
    with TestClient(create_app("sqlite:///"+str(tmp_path/"auth.db"))) as c:
        user={"email":"Example@example.com","password":"testing-password","name":"Student"}
        assert c.get("/auth/me").status_code==401
        r=c.post("/auth/signup",json=user)
        assert r.status_code==201
        token=r.json()["token"]
        assert c.get("/auth/me").json()["email"]=="example@example.com"
        assert c.post("/auth/signup",json=user).status_code==409
        assert c.post("/auth/login",json={**user,"password":"wrong-password"}).status_code==401
        assert c.post("/auth/logout").status_code==200
        assert c.get("/auth/me").status_code==401
        assert c.get("/auth/me",headers={"Authorization":"Bearer "+token}).status_code==401
        assert c.post("/auth/login",json=user).status_code==200
        assert c.post("/auth/login",json=user,headers={"Origin":"https://evil.example"}).status_code==403
        assert c.patch("/auth/me",json={"name":"Updated"}).json()["name"]=="Updated"
        assert c.post("/auth/forgot-password").status_code==503
def test_rate_limit(tmp_path):
    with TestClient(create_app("sqlite:///"+str(tmp_path/"limits.db"))) as c:
        for _ in range(20): assert c.post("/auth/login",json={"email":"a@b.co","password":"incorrect-pass"}).status_code==401
        assert c.post("/auth/login",json={"email":"a@b.co","password":"incorrect-pass"}).status_code==429

