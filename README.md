# LoopBreaker

LoopBreaker analyzes looping AI-agent run logs and outputs a concrete STOP/RETRY/ESCALATE decision using a live Compute Community LLM call.

## What it does
- Accepts pasted run logs from repeated-failure agent workflows
- Calls Compute Community (`MiniMaxAI/MiniMax-M2.5`) in real-time
- Returns an operational decision + confidence + action plan

## How to Run (from zero)
1. Prerequisites: Node.js 18+
2. `git clone https://github.com/sundaiclaw/sundai-loopbreaker.git`
3. `cd sundai-loopbreaker`
4. `npm install`
5. Set env vars: `CC_API_KEY`, `CC_BASE_URL`, `CC_MODEL`
6. `npm start`
7. Open `http://localhost:3000`

## Limitations / known gaps
- No auth or persistence
- Single-turn analysis only
- Does not auto-execute rollback commands

## Sundai
Build on Sundai Club on March 8, 2026  
Sundai Project: https://www.sundai.club/projects/3113df3f-56e3-4155-838d-55d22b8eda41
