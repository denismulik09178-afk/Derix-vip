const { Telegraf, Markup } = require('telegraf');
const express = require('express');
const bodyParser = require('body-parser');

const BOT_TOKEN = process.env.BOT_TOKEN;
const WEBAPP_URL = process.env.WEBAPP_URL;

if (!BOT_TOKEN || !WEBAPP_URL) {
  console.error("Missing BOT_TOKEN or WEBAPP_URL");
  process.exit(1);
}

const bot = new Telegraf(BOT_TOKEN);

// /start — кнопка Mini App
bot.start(async (ctx) => {
  await ctx.reply(
    "Нажми, чтобы открыть Mini App:",
    Markup.keyboard([
      [Markup.button.webApp("Открыть Mini App", WEBAPP_URL)]
    ])
    .resize()
  );
});

// Устанавливаем кнопку Mini App в меню бота
(async () => {
  try {
    await bot.telegram.setChatMenuButton({
      menu_button: {
        type: "web_app",
        web_app: { url: WEBAPP_URL }
      }
    });
    console.log("Menu button установлен ✔️");
  } catch (e) {
    console.log("Ошибка установки меню:", e.message);
  }
})();

// Express + Webhook
const app = express();
app.use(bodyParser.json());

app.get("/", (req, res) => res.send("Derix Mini App Bot работает ✔️"));

app.post(`/webhook/${BOT_TOKEN}`, (req, res) => {
  bot.handleUpdate(req.body);
  res.sendStatus(200);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  console.log("Bot сервер запущен на порту", PORT);

  if (process.env.PUBLIC_URL) {
    const url = `${process.env.PUBLIC_URL}/webhook/${BOT_TOKEN}`;
    try {
      await bot.telegram.setWebhook(url);
      console.log("Webhook установлен:", url);
    } catch (e) {
      console.log("Ошибка установки webhook:", e.message);
    }
  } else {
    console.log("PUBLIC_URL отсутствует — включен long polling");
    bot.launch();
  }
});
