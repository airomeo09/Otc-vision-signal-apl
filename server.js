require('dotenv').config();
const express = require('express');
const multer = require('multer');
const Groq = require('groq-sdk');
const path = require('path');

const app = express();
const upload = multer({ storage: multer.memoryStorage() });
const groq = new Groq({ GROQ-API-KEY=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 );

app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/analyze', upload.single('chart'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'দয়া করে একটি চার্টের স্ক্রিনশট আপলোড করুন।' });
    }

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({ error: 'GROQ_API_KEY সেট করা নেই।' });
    }

    const base64Image = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype || 'image/png';
    const dataUrl = `data:${mimeType};base64,${base64Image}`;

    const chatCompletion = await groq.chat.completions.create({
      model: 'meta-llama/llama-4-scout-17b-16e-instruct',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Analyze this OTC trading chart screenshot. Identify trend direction, key support/resistance or candle patterns visible, and give a clear UP or DOWN bias along with confidence percentage and a brief risk note. Respond in clear Bengali.'
            },
            {
              type: 'image_url',
              image_url: {
                url: dataUrl
              }
            }
          ]
        }
      ],
      temperature: 0.2,
      max_completion_tokens: 700
    });

    const analysis = chatCompletion.choices?.[0]?.message?.content || 'কোনো বিশ্লেষণ পাওয়া যায়নি।';
    res.json({ analysis });
  } catch (err) {
    console.error('Groq Vision Error:', err);
    res.status(500).json({ error: err.message || 'চার্ট বিশ্লেষণে সমস্যা হয়েছে।' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
