from eimzo import EimzoServer  # examples/backend/fastapi/eimzo.py — one file, no SDK needed

eimzo = EimzoServer("http://e-imzo-server:8080", host="example.uz")

@app.post("/api/auth/login")
async def login(request: Request):
    result = await eimzo.login((await request.body()).decode(), request.client.host)
    return JSONResponse(result.body, status_code=result.status)  # 200 · 400 · 401 · 503
