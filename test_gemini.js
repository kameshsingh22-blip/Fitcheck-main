const { GoogleGenerativeAI } = require('@google/generative-ai')

const apiKey = process.env.GEMINI_API_KEY
console.log('Using API key:', apiKey ? apiKey.substring(0, 10) + '...' : 'undefined')

const genAI = new GoogleGenerativeAI(apiKey || '')

async function test() {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })
    console.log('Calling gemini-2.5-flash...')
    const result = await model.generateContent('Say hello!')
    console.log('Result (gemini-2.5-flash):', result.response.text())
  } catch (err) {
    console.error('Error with gemini-2.5-flash:', err.message)
    try {
      console.log('Retrying with gemini-1.5-flash...')
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })
      const result = await model.generateContent('Say hello!')
      console.log('Result (gemini-1.5-flash):', result.response.text())
    } catch (err2) {
      console.error('Error with gemini-1.5-flash:', err2.message)
    }
  }
}

test()
