import 'dotenv/config';
import OpenAI from 'openai';

const client = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
});

const MODEL = 'tencent/hy3:free';

async function runAgent(
  role: string,
  systemPrompt: string,
  userInput: string
): Promise<string> {
  console.log(`\n🤖 [${role}] Trabalhando...`);

  const response = await client.chat.completions.create({
    model: MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userInput },
    ],
    temperature: 0.7,
    max_tokens: 2000,
  });

  const output = response.choices[0].message.content || '';
  console.log(`✅ [${role}] Concluído (${output.length} chars)`);
  return output;
}

async function pesquisador(topic: string): Promise<string> {
  return runAgent(
    'Pesquisador',
    `Você é um pesquisador técnico sênior.
Sua tarefa: reunir informações-chave sobre um tema.
Output: lista de 5-7 pontos importantes com dados concretos.
Seja factual e objetivo. Sem introdução, vá direto aos pontos.`,
    `Pesquise sobre: ${topic}`
  );
}

async function escritor(pesquisa: string, topic: string): Promise<string> {
  return runAgent(
    'Escritor',
    `Você é um escritor técnico premiado.
Sua tarefa: transformar pesquisa bruta em artigo claro e bem estruturado.
Regras:
- Use a pesquisa fornecida como base (não invente dados)
- Estrutura: título, introdução (2 frases), 3-4 seções, conclusão
- Tom: técnico mas acessível
- Tamanho: ~300 palavras`,
    `Tema: ${topic}\n\nPesquisa base:\n${pesquisa}`
  );
}

async function revisor(artigo: string): Promise<string> {
  return runAgent(
    'Revisor',
    `Você é um editor revisor rigoroso.
Sua tarefa: revisar artigo técnico e melhorá-lo.
Faça:
1. Corrija erros factuais, gramaticais e de clareza
2. Melhore transições entre parágrafos
3. Dê uma nota de 1-10 com justificativa

Output formato:
## Artigo Revisado
[artigo corrigido]

## Avaliação
- Nota: X/10
- Pontos fortes: ...
- Melhorias aplicadas: ...`,
    artigo
  );
}

async function pipeline(topic: string) {
  console.log('═'.repeat(60));
  console.log(`📝 PIPELINE: Gerando artigo sobre "${topic}"`);
  console.log('═'.repeat(60));

  // Etapa 1: Pesquisa
  const pesquisa = await pesquisador(topic);
  console.log('\n--- Pesquisa ---');
  console.log(pesquisa);

  // Etapa 2: Escrita (recebe pesquisa como input)
  const artigo = await escritor(pesquisa, topic);
  console.log('\n--- Artigo ---');
  console.log(artigo);

  // Etapa 3: Revisão (recebe artigo como input)
  const revisao = await revisor(artigo);
  console.log('\n--- Revisão Final ---');
  console.log(revisao);

  return revisao;
}

// Executar
await pipeline('Model Context Protocol (MCP) e como está mudando integrações com IA');


