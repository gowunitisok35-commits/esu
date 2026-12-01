// Telegram bot webhook: replies to /start with a button that opens the mini app.
export default async function handler(req, res) {
  const token = process.env.BOT_TOKEN;
  if (req.method !== 'POST' || !token) return res.status(200).send('ok');
  const msg = req.body?.message;
  if (msg?.text?.startsWith('/start')) {
    const url = `https://${req.headers.host}`;
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: msg.chat.id,
        text: 'እንኳን ወደ ጦና ገበያ በደህና መጡ! 🛍️\nዕቃዎችን ለማየት ከታች ያለውን ቁልፍ ይጫኑ።',
        reply_markup: { inline_keyboard: [[{ text: '🛒 ገበያውን ክፈት', web_app: { url } }]] }
      })
    }).catch(() => {});
  }
  res.status(200).send('ok');
}
