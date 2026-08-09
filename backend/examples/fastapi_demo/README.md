# FastAPI Feature Flag Integration Demo

## Install

```bash
pip install -r requirements.txt
```

## Run

```bash
uvicorn main:app --reload --port 8001
```

## What this demo shows

1. Creates a FeatureFlagClient.
2. Connects to the Feature Flag Server.
3. Evaluates the `dark_mode` feature.
4. Returns either the new or old UI response.