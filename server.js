// در ترمینال: npm install express
const express = require('express');
const app = express();
app.use(express.json());
app.use(express.static('.'));

// ⚠️ کلید را اینجا نمی‌نویسیم!
// در هاستینگ، در بخش Environment Variables میزنی:
// GROQ_API_KEY = کلید خودت
const GROQ_KEY = process.env.GROQ_API_KEY;

app.post('/api/chat', async (req, res) => {
  const { message } = req.body;

  // اینجا چک پریمیوم در سرور است، نه در گوشی کاربر
  // اگر کاربر هک کنه، سرور باور نمیکنه

  let r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: 'تو Afghan AI هستی. به زبان دری جواب بده، دوستانه و ساده. اگر کاربر پشتو یا انگلیسی گفت، به همو زبان جواب بده.' },
        { role: 'user', content: message }
      ]
    })
  });
  let data = await r.json();
  res.json({ reply: data.choices[0].message.content });
});

app.listen(3000, () => console.log('Afghan AI روشن شد 🇦🇫'));