# Multi-Agent Pipeline

Sistema multi-agentes com pipeline sequencial e loop de revisão. Agentes especializados (Pesquisador, Escritor, Revisor) colaboram para produzir artigos técnicos com feedback iterativo.

## O que faz

- Pipeline sequencial: Pesquisador → Escritor → Revisor
- Loop de feedback: Revisor reprova → Escritor corrige → até aprovar
- Output JSON estruturado (nota, aprovado, feedback)
- Max tentativas como guardrail

## Stack

- TypeScript
- OpenAI SDK (via OpenRouter)
- Pattern: Multi-Agent Pipeline + Feedback Loop

## Como rodar

```bash
npm install
cp .env.example .env  # Adicione OPENROUTER_API_KEY

npm run ex1   # Pipeline linear (sem loop)
npm run ex2   # Pipeline com loop de revisão
```

## Demonstração

```
📝 PIPELINE: "WebAssembly e o futuro do backend"

🤖 [Pesquisador] Trabalhando... ✅
🤖 [Escritor] Trabalhando... ✅
🤖 [Revisor] Avaliando...
📊 Nota: 6/10 | Aprovado: false
❌ Feedback: "Falta dados concretos, melhorar transições"

🔄 Tentativa 2
🤖 [Escritor] Corrigindo... ✅
🤖 [Revisor] Avaliando...
📊 Nota: 8/10 | Aprovado: true
🎉 APROVADO na tentativa 2!
```

## Arquitetura

```
[Pesquisador] → dados brutos
       ↓
[Escritor] → artigo (recebe feedback se loop)
       ↓
[Revisor] → JSON {nota, aprovado, feedback}
       ↓
  aprovado? → FIM
  reprovado? → volta pro Escritor com feedback
```

## Aprendizados-chave

- Cada agente é uma função com system prompt específico (role/personality)
- Output de um agente vira input do próximo (pipeline)
- JSON estruturado do revisor controla o loop (condição de parada)
- Não precisa de framework — `async/await` resolve pipeline simples
- System prompt define comportamento: pesquisar ≠ escrever ≠ revisar
