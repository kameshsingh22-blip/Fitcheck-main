// No dotenv
const Groq = require('groq-sdk');

const apiKey = process.env.GROQ_API_KEY;
if (!apiKey) {
  console.error("GROQ_API_KEY is missing from .env.local");
  process.exit(1);
}

const groq = new Groq({ apiKey });

async function main() {
  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: 'Say hello' }],
      model: 'llama-3.3-70b-versatile',
    });
    console.log("Success:", chatCompletion.choices[0]?.message?.content);
  } catch (err) {
    console.error("Groq Error:", err.name, err.message);
  }
}

main();
