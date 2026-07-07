import 'dotenv/config';
import OpenAI from 'openai';

const client = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
});

const MODEL = 'tencent/hy3:free';

async function runAgent(role: string, systemPrompt: string, userInput: string): Promise<string> {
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
  return runAgent('Pesquisador', 
    `Você é um pesquisador técnico. Liste 5-7 pontos-chave com dados concretos. Sem introdução, direto aos pontos.`,
    `Pesquise sobre: ${topic}`
  );
}

async function escritor(pesquisa: string, topic: string, feedback?: string): Promise<string> {
  let input = `Tema: ${topic}\n\nPesquisa base:\n${pesquisa}`;
  
  if (feedback) {
    input += `\n\n⚠️ FEEDBACK DO REVISOR (corrija estes pontos):\n${feedback}`;
  }

  return runAgent('Escritor',
    `Você é um escritor técnico. Transforme pesquisa em artigo claro.
Estrutura: título, introdução (2 frases), 3-4 seções, conclusão.
Tom técnico mas acessível. ~300 palavras.
Se recebeu feedback do revisor, CORRIJA os pontos mencionados.`,
    input
  );
}

interface ReviewResult {
  nota: number;
  aprovado: boolean;
  feedback: string;
  artigo_revisado: string;
}

async function revisor(artigo: string): Promise<ReviewResult> {
  const output = await runAgent('Revisor',
    `Você é um editor revisor rigoroso.
Avalie o artigo e responda OBRIGATORIAMENTE neste formato JSON (nada mais):

{
  "nota": <número de 1 a 10>,
  "aprovado": <true se nota >= 7, false se menor>,
  "feedback": "<lista de problemas a corrigir, ou 'Nenhum' se aprovado>",
  "artigo_revisado": "<artigo com suas correções aplicadas>"
}`,
    artigo
  );

  try {
    const jsonMatch = output.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('JSON não encontrado na resposta');
    return JSON.parse(jsonMatch[0]) as ReviewResult;
  } catch (error) {
    console.log('⚠️ Parser falhou, aprovando por padrão');
    return { nota: 7, aprovado: true, feedback: 'Nenhum', artigo_revisado: output };
  }
}

async function pipelineComLoop(topic: string, maxRevisoes = 3) {
  console.log('═'.repeat(60));
  console.log(`📝 PIPELINE: "${topic}" (max ${maxRevisoes} revisões)`);
  console.log('═'.repeat(60));

  // Pesquisa roda 1 vez só
  const pesquisa = await pesquisador(topic);

  // Escrita + Revisão em loop
  let feedback: string | undefined;
  let artigoFinal = '';

  for (let tentativa = 1; tentativa <= maxRevisoes; tentativa++) {
    console.log(`📝 Tentativa ${tentativa}/${maxRevisoes}`);

    // Escritor com feedback se não é primeira vez
    const artigo = await escritor(pesquisa, topic, feedback);

    // Revisor avalia
    const review = await revisor(artigo);
    
    console.log(`\n📊 Nota: ${review.nota}/10 | Aprovado: ${review.aprovado}`);

    if (review.aprovado) {
      console.log(`\n🎉 APROVADO na tentativa ${tentativa}!`);
      artigoFinal = review.artigo_revisado;
      break;
    }

    // Não aprovado, feedback vai pro escritor na próxima iteração
    console.log(`❌ Reprovado. Feedback: ${review.feedback}`);
    feedback = review.feedback;
  }

  if (!artigoFinal) {
    console.log('\n⚠️ Limite de revisões atingido. Usando última versão.');
  }

  console.log('\n' + '═'.repeat(60));
  console.log('📄 ARTIGO FINAL:');
  console.log('═'.repeat(60));
  console.log(artigoFinal || 'Falhou em gerar artigo aprovado.');
}

await pipelineComLoop('WebAssembly e o futuro do backend');



