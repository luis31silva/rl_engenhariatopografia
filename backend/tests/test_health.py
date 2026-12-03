"""Testes do endpoint de saúde da aplicação."""


def test_health_returns_200(client):
    resp = client.get("/health")
    assert resp.status_code == 200


def test_health_reports_ok_status(client):
    resp = client.get("/health")
    body = resp.json()
    assert body["status"] == "ok"
    assert body["database"] == "ok"


def test_health_aceita_head(anon_client):
    # Monitores como o UptimeRobot podem usar HEAD; não requer autenticação.
    resp = anon_client.head("/health")
    assert resp.status_code == 200


def test_health_sem_autenticacao(anon_client):
    resp = anon_client.get("/health")
    assert resp.status_code == 200


def test_health_devolve_503_quando_a_bd_falha(anon_client, monkeypatch):
    import app.main as main

    class _EngineQuebrado:
        def connect(self):
            raise RuntimeError("BD indisponível")

    monkeypatch.setattr(main, "engine", _EngineQuebrado())

    resp = anon_client.get("/health")
    assert resp.status_code == 503
    assert resp.json()["database"] == "unavailable"

    # HEAD também reflete a falha pelo código HTTP.
    assert anon_client.head("/health").status_code == 503
