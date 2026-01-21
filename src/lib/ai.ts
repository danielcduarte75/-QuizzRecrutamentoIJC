// AI Service using DeepSeek R1 via OpenRouter

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '';

// IJC Company Culture - embedded for AI context
const IJC_CULTURE = `Na Iscte Junior Consulting, não nos contentamos com o "suficiente". Acreditamos que a excelência nasce da intersecção entre a ambição jovem e o profissionalismo sénior.

O nosso ADN assenta em quatro pilares fundamentais:

Rigor e Dedicação: A nossa entrega é o nosso cartão de visita. Seja num relatório complexo ou numa tarefa simples, exigimos atenção ao detalhe e um compromisso inabalável com a qualidade. O "feito" não chega; tem de estar bem feito.

Inovação e Criatividade: Respeitamos os processos, mas desafiamos o status quo. Procuramos mentes inquietas que tragam soluções criativas para problemas reais. Aqui, a tua ideia pode mudar a forma como trabalhamos.

Transparência Total: A confiança é a base da nossa equipa. Valorizamos a honestidade acima da perfeição. Errar faz parte do processo de aprendizagem, mas reportar o erro e procurar a solução é o que define um profissional da IJC.

Compromisso com o Resultado: Sabemos que a vida académica é exigente, mas a nossa dedicação ao cliente é prioritária. Somos resilientes, organizados e focados em acrescentar valor real.

Se procuras um desafio onde o rigor técnico encontra a liberdade criativa, este é o teu lugar.`;

export type AIAnalysisResult = {
    archetype: string;
    summary: string;
    traits: {
        category: string;
        description: string;
        score: number; // 0-100
    }[];
    strengths: string[];
    areasToExplore: string[];
    // Internal only - not shown to candidate
    cultureFitScore: number; // 0-100
    cultureFitNotes: string;
};

type QuestionAnswer = {
    category: string;
    question: string;
    selectedOption: string;
};

export async function analyzeCandidate(
    candidateName: string,
    answers: QuestionAnswer[]
): Promise<AIAnalysisResult> {
    // If no API key, return mock result
    if (!OPENROUTER_API_KEY) {
        console.warn('[AI] No OPENROUTER_API_KEY found, using mock analysis');
        return generateMockAnalysis(candidateName, answers);
    }

    try {
        console.log(`[AI] Calling AI via OpenRouter for ${candidateName}...`);

        const prompt = buildAnalysisPrompt(candidateName, answers);

        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': 'http://localhost:3000',
                'X-Title': 'IJC Assessment Platform',
            },
            body: JSON.stringify({
                // Using Llama 3.3 70B Instruct - free
                model: 'meta-llama/llama-3.3-70b-instruct:free',
                messages: [
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
                temperature: 0.7,
            }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('[AI] OpenRouter API error:', response.status, errorText);
            throw new Error(`API error: ${response.status}`);
        }

        const data = await response.json();

        // Check for errors in the response
        const choiceError = data.choices?.[0]?.error;
        if (choiceError) {
            console.error('[AI] Model returned error:', choiceError.message);
            throw new Error(`Model error: ${choiceError.message}`);
        }

        // Debug: log the full response structure
        console.log('[AI] Full API response:', JSON.stringify(data, null, 2).substring(0, 2000));

        const content = data.choices?.[0]?.message?.content || '';

        console.log('[AI] Raw response received, parsing JSON...');
        console.log('[AI] Response length:', content.length, 'chars');

        // Try multiple strategies to extract JSON from the response
        let jsonStr = '';

        // Strategy 1: Look for JSON in markdown code blocks
        const codeBlockMatch = content.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
        if (codeBlockMatch) {
            jsonStr = codeBlockMatch[1];
            console.log('[AI] Found JSON in code block');
        }

        // Strategy 2: Find the last complete JSON object (DeepSeek often has thinking before JSON)
        if (!jsonStr) {
            // Match JSON objects, being careful with nested braces
            const jsonObjects = content.match(/\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g);
            if (jsonObjects && jsonObjects.length > 0) {
                // Take the longest match (most likely to be the full response)
                jsonStr = jsonObjects.reduce((a: string, b: string) => a.length > b.length ? a : b);
                console.log('[AI] Found JSON object, length:', jsonStr.length);
            }
        }

        // Strategy 3: Try to find JSON starting with {"archetype"
        if (!jsonStr) {
            const archetypeMatch = content.match(/\{"archetype"[\s\S]*\}/);
            if (archetypeMatch) {
                jsonStr = archetypeMatch[0];
                console.log('[AI] Found JSON starting with archetype');
            }
        }

        if (!jsonStr) {
            console.error('[AI] Could not find JSON in response. First 1000 chars:', content.substring(0, 1000));
            throw new Error('Could not parse AI response as JSON');
        }

        // Clean up the JSON string
        jsonStr = jsonStr.trim();

        const parsed = JSON.parse(jsonStr) as AIAnalysisResult;

        console.log(`[AI] Analysis complete. Archetype: ${parsed.archetype}, Culture Fit: ${parsed.cultureFitScore}%`);
        return parsed;
    } catch (error) {
        console.error('[AI] DeepSeek API error:', error);
        console.log('[AI] Falling back to mock analysis');
        return generateMockAnalysis(candidateName, answers);
    }
}

function buildAnalysisPrompt(candidateName: string, answers: QuestionAnswer[]): string {
    const formattedAnswers = answers
        .map((a, i) => `Q${i + 1} [${a.category}]: "${a.question}"\nAnswer: "${a.selectedOption}"`)
        .join('\n\n');

    // Group answers by category to help AI understand coverage
    const categoryCounts: Record<string, number> = {};
    answers.forEach(a => {
        categoryCounts[a.category] = (categoryCounts[a.category] || 0) + 1;
    });
    const categoryBreakdown = Object.entries(categoryCounts)
        .map(([cat, count]) => `${cat}: ${count} question(s)`)
        .join(', ');

    return `You are a professional HR analyst evaluating a job candidate's soft skills assessment for ISCTE Junior Consulting.

CANDIDATE NAME: ${candidateName}

COMPANY CULTURE (use this ONLY for the internal cultureFitScore and cultureFitNotes - never mention in candidate-facing content):
${IJC_CULTURE}

ASSESSMENT COVERAGE: ${categoryBreakdown}
TOTAL QUESTIONS ANSWERED: ${answers.length}

ASSESSMENT RESPONSES:
${formattedAnswers}

TASK:
Analyze this candidate BASED SOLELY ON THEIR ACTUAL RESPONSES. Generate a personality profile that is coherent with what they chose.

CRITICAL RULES:
1. **Be honest**: Only evaluate traits where you have evidence from the answers. If there are no questions about a category, set score to -1 and description to "Não avaliado - sem perguntas nesta área"
2. **Be coherent**: The summary, archetype, and traits must directly reflect what the candidate chose. Different answer patterns = completely different profiles
3. **Candidate-facing content** (summary, traits, strengths): Describe WHO THE CANDIDATE IS based on their choices. Never mention company fit
4. **HR-only content** (cultureFitScore, cultureFitNotes): Compare their answers against IJC's 4 pillars (Rigor, Inovação, Transparência, Compromisso)
5. **Use Portuguese** for cultureFitNotes since it's for the Portuguese HR team
6. **Score meaning**: 
   - 0-30: Low/weak demonstration
   - 31-50: Below average
   - 51-70: Average
   - 71-85: Strong
   - 86-100: Exceptional
   - -1: Cannot evaluate (no data)

ARCHETYPE EXAMPLES (choose one that fits or create a new one):
- "The Strategic Thinker" - analytical, methodical
- "The Team Player" - collaborative, supportive
- "The Innovator" - creative, challenges status quo
- "The Executor" - results-focused, action-oriented
- "The Diplomat" - empathetic, conflict resolver
- "The Perfectionist" - detail-oriented, quality-focused

Return ONLY valid JSON (no markdown code blocks, no extra text):
{
  "archetype": "The [Name]", 
  "summary": "2-3 sentences describing their work style based on their actual answers",
  "traits": [
    { "category": "Leadership", "description": "What their answers reveal about leadership", "score": 75 },
    { "category": "Communication", "description": "Based on their communication-related answers", "score": 80 },
    { "category": "Teamwork", "description": "From collaboration-related responses", "score": -1 },
    { "category": "Problem Solving", "description": "How they approach challenges per their answers", "score": 85 },
    { "category": "Adaptability", "description": "Their flexibility as shown in responses", "score": 65 }
  ],
  "strengths": ["Specific strength from answers", "Another observed strength", "Third strength"],
  "areasToExplore": ["Area where answers showed room for growth", "Another area"],
  "cultureFitScore": 78,
  "cultureFitNotes": "Análise interna em português: Como as respostas do candidato se alinham com os 4 pilares da IJC..."
}`;
}

function generateMockAnalysis(candidateName: string, answers: QuestionAnswer[]): AIAnalysisResult {
    // Generate variation based on answer content
    // Create a hash from answer selections to ensure different answers = different results
    let hash = 0;
    const answerText = answers.map(a => a.selectedOption).join('');
    for (let i = 0; i < answerText.length; i++) {
        hash = ((hash << 5) - hash) + answerText.charCodeAt(i);
        hash = hash & hash;
    }

    // Use hash to generate varied scores (between 45-95)
    const scoreVariation = (seed: number) => {
        const val = Math.abs((hash * seed) % 50);
        return 45 + val;
    };

    // Different archetypes based on hash
    const archetypes = [
        "The Strategic Thinker",
        "The Collaborative Leader",
        "The Creative Innovator",
        "The Detail-Oriented Analyst",
        "The Adaptable Problem Solver",
        "The Empathetic Communicator",
        "The Results-Driven Achiever",
        "The Balanced Professional",
    ];
    const archetype = archetypes[Math.abs(hash) % archetypes.length];

    // Different summaries based on archetype
    const summaries: Record<string, string> = {
        "The Strategic Thinker": `${candidateName} demonstrates a methodical approach to challenges, preferring to analyze situations thoroughly before acting. They excel at seeing the big picture while not losing sight of important details.`,
        "The Collaborative Leader": `${candidateName} shows strong interpersonal skills and a natural ability to bring teams together. They prioritize collective success and value open communication in the workplace.`,
        "The Creative Innovator": `${candidateName} approaches problems with fresh perspectives and isn't afraid to challenge conventional thinking. They thrive in dynamic environments that encourage experimentation.`,
        "The Detail-Oriented Analyst": `${candidateName} excels at careful examination and structured problem-solving. They bring precision and thoroughness to every task, ensuring high-quality outcomes.`,
        "The Adaptable Problem Solver": `${candidateName} shows remarkable flexibility when facing challenges. They adapt quickly to changing circumstances while maintaining focus on achieving results.`,
        "The Empathetic Communicator": `${candidateName} prioritizes understanding others' perspectives and building strong relationships. They excel at creating environments where everyone feels heard and valued.`,
        "The Results-Driven Achiever": `${candidateName} demonstrates strong focus on outcomes and measurable success. They set ambitious goals and maintain persistence in achieving them.`,
        "The Balanced Professional": `${candidateName} demonstrates a well-rounded approach to work, balancing analytical thinking with interpersonal skills. They adapt their style to meet the needs of each situation.`,
    };

    const leadershipScore = scoreVariation(1);
    const communicationScore = scoreVariation(2);
    const teamworkScore = scoreVariation(3);
    const problemSolvingScore = scoreVariation(4);
    const adaptabilityScore = scoreVariation(5);

    // Generate strengths based on highest scores
    const allStrengths = [
        { trait: "Leadership", score: leadershipScore, strengths: ["Strategic decision-making", "Team motivation", "Vision setting"] },
        { trait: "Communication", score: communicationScore, strengths: ["Clear articulation", "Active listening", "Persuasive presentation"] },
        { trait: "Teamwork", score: teamworkScore, strengths: ["Collaborative mindset", "Conflict resolution", "Inclusive approach"] },
        { trait: "Problem Solving", score: problemSolvingScore, strengths: ["Analytical thinking", "Creative solutions", "Root cause analysis"] },
        { trait: "Adaptability", score: adaptabilityScore, strengths: ["Flexibility under pressure", "Quick learning", "Change management"] },
    ];
    allStrengths.sort((a, b) => b.score - a.score);
    const topStrengths = allStrengths.slice(0, 3).map(s => s.strengths[Math.abs(hash) % 3]);

    // Areas to explore from lower scores
    const areasToExplore = allStrengths.slice(-2).map(s => `Developing ${s.trait.toLowerCase()} skills`);

    const cultureFitScore = Math.round((leadershipScore + communicationScore + teamworkScore + problemSolvingScore + adaptabilityScore) / 5);

    console.log(`[Mock Analysis] Generated profile for ${candidateName}: ${archetype} (scores: L${leadershipScore} C${communicationScore} T${teamworkScore} P${problemSolvingScore} A${adaptabilityScore})`);

    return {
        archetype,
        summary: summaries[archetype],
        traits: [
            { category: "Leadership", description: leadershipScore > 70 ? "Shows strong initiative and natural leadership qualities" : "Comfortable in supportive roles, can step up when needed", score: leadershipScore },
            { category: "Communication", description: communicationScore > 70 ? "Excellent communicator who articulates ideas clearly" : "Effective communicator who values clarity", score: communicationScore },
            { category: "Teamwork", description: teamworkScore > 70 ? "Highly collaborative with strong team-building skills" : "Works well with others and respects team dynamics", score: teamworkScore },
            { category: "Problem Solving", description: problemSolvingScore > 70 ? "Exceptional analytical skills with creative solutions" : "Methodical problem-solver with attention to detail", score: problemSolvingScore },
            { category: "Adaptability", description: adaptabilityScore > 70 ? "Thrives in changing environments and embraces new challenges" : "Adapts to change while maintaining core principles", score: adaptabilityScore },
        ],
        strengths: topStrengths,
        areasToExplore,
        cultureFitScore,
        cultureFitNotes: `[Mock Analysis] Based on simulated analysis, ${candidateName} shows ${cultureFitScore > 70 ? 'strong' : 'moderate'} alignment with IJC values. Key strengths in ${allStrengths[0].trait.toLowerCase()} and ${allStrengths[1].trait.toLowerCase()}.`,
    };
}
