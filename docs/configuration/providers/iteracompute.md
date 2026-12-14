---
title: "IteraCompute"
description: "Set up IteraCompute as an OpenAI-compatible provider in Nanocoder"
sidebar_order: 20
---

# IteraCompute

This preset uses IteraCompute's OpenAI-compatible Chat Completions API at `https://api.iteracompute.com/v1`.

Create an API key from your IteraCompute account. Keep the key out of the project by storing it in the environment.

## Wizard setup

1. Run `/settings providers` in Nanocoder. Choose global configuration to keep your key out of the project.
2. Choose the **IteraCompute** template and enter your API key. The wizard masks the key and fetches the available models.
3. Select one or more models from the list IteraCompute returns for your key. If discovery fails, enter an exact model ID manually. The wizard does not prefill a model.
4. Choose **Done & Save**, then press Enter to confirm.

## Manual setup

Set `ITERACOMPUTE_API_KEY` in your environment before starting Nanocoder. Add this entry to `nanocoder.providers` in [`agents.config.json`](../index.md):

```json
{
  "name": "IteraCompute",
  "baseUrl": "https://api.iteracompute.com/v1",
  "apiKey": "${ITERACOMPUTE_API_KEY}",
  "models": ["YOUR_MODEL_ID"]
}
```

Replace `YOUR_MODEL_ID` with an exact model ID. Keep `/v1` at the end of `baseUrl`; Nanocoder adds `/models` and `/chat/completions` as needed.
