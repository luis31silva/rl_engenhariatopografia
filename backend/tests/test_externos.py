"""Testes CRUD de Externos."""


def test_criar_e_listar_externo(client):
    resp = client.post("/externos", json={"nome": "Nicola"})
    assert resp.status_code == 201
    assert resp.json()["nome"] == "Nicola"

    nomes = [e["nome"] for e in client.get("/externos").json()]
    assert "Nicola" in nomes


def test_externo_total_ganho(client):
    # Cria um externo e dois itens de trabalho com valor_externo associado.
    ext = client.post("/externos", json={"nome": "Externo Totais"}).json()
    client.post(
        "/trabalhos",
        json={"cliente": "T1", "itens": [{"externo_id": ext["id"], "valor_externo": "100.00"}]},
    )
    client.post(
        "/trabalhos",
        json={"cliente": "T2", "itens": [{"externo_id": ext["id"], "valor_externo": "50.00"}]},
    )

    lista = client.get("/externos").json()
    alvo = next(e for e in lista if e["id"] == ext["id"])
    assert float(alvo["total_ganho"]) == 150.0
    # num_trabalhos conta trabalhos distintos (aqui, 2 trabalhos com 1 item cada).
    assert alvo["num_trabalhos"] == 2


def test_nome_duplicado_devolve_409(client):
    client.post("/externos", json={"nome": "Jorge"})
    resp = client.post("/externos", json={"nome": "Jorge"})
    assert resp.status_code == 409


def test_atualizar_externo(client):
    criado = client.post("/externos", json={"nome": "Sergio"}).json()
    resp = client.put(f"/externos/{criado['id']}", json={"nome": "Sérgio"})
    assert resp.status_code == 200
    assert resp.json()["nome"] == "Sérgio"


def test_externo_faturado_sem_despesa(client):
    # Item sem valor_externo (só faturado) + item com valor_externo, mesmo trabalho.
    ext = client.post("/externos", json={"nome": "Externo Faturado"}).json()
    resp = client.post(
        "/trabalhos",
        json={
            "cliente": "Fat",
            "itens": [
                {
                    "externo_id": ext["id"],
                    "valor": "50.00",
                    "data_adjudicacao": "2097-02-01",
                    "data_entrega": "2097-02-10",
                },
                {
                    "externo_id": ext["id"],
                    "valor": "400.00",
                    "valor_externo": "100.00",
                    "data_adjudicacao": "2097-03-01",
                    "data_entrega": "2097-03-10",
                },
            ],
        },
    )
    assert resp.status_code == 201, resp.text

    lista = client.get("/externos", params={"ano": 2097}).json()
    alvo = next(e for e in lista if e["id"] == ext["id"])
    assert float(alvo["faturado"]) == 450.0
    assert float(alvo["faturado_ano"]) == 450.0
    assert float(alvo["total_ganho"]) == 100.0
    assert float(alvo["valor_ano"]) == 100.0
    assert alvo["num_trabalhos"] == 1
    assert alvo["num_trabalhos_ano"] == 1

    # O item sem valor_externo não é despesa: custos de 2097 = só os 100.
    mensal = client.get("/dashboard").json()["resumo_mensal"]
    custos_2097 = sum(float(r["custos"]) for r in mensal if r["ano"] == 2097)
    assert custos_2097 == 100.0


def test_apagar_externo(client):
    criado = client.post("/externos", json={"nome": "Mário"}).json()
    assert client.delete(f"/externos/{criado['id']}").status_code == 204
    assert client.get(f"/externos/{criado['id']}").status_code == 404
