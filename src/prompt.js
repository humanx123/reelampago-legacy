// The AI recipe's prompt. Shared by the app (direct gateway in the prototype) and the Worker (production).
export const viralPrompt = (tema, cuenta) => `Escribe el guion de un reel vertical de 30 a 40 segundos en español de México sobre: «${tema}».
Reglas: sólo datos reales y verificables; si das una cifra, que sea de un estudio real. Frases cortas, de 6 a 14 palabras, una idea por frase.
Devuelve sólo JSON: {"title":"…","lines":[{"text":"frase","show":"pregunta|titular|palabras|cifra|dato|cita|pausa","headline":"2 a 5 palabras","value":"sólo si show es cifra"}]}
La primera frase es un gancho que detiene el scroll (pregunta o dato sorprendente). Entre 6 y 8 frases. La última invita a seguir a ${cuenta || 'la cuenta'}.`;
