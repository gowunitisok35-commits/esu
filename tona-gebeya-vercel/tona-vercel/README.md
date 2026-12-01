# ጦና ገበያ on Vercel (free)

Files:
- `index.html` the store page
- `api/` backend functions (login, products, Telegram bot)
- `lib/util.js` shared code
- `package.json`

Products and photos are saved in **Vercel Blob**, so nothing is lost when Vercel restarts.

## 1. Put the code on GitHub
1. Create a free account at github.com and make a new repository called `tona-gebeya`.
2. Upload all the files, keeping the folders exactly as they are (`api/products/[id].js` must stay inside `api/products/`).
   - On a computer: unzip, then drag the files and folders onto the repository page.
   - On a phone: use "Add file → Create new file" and type the full path as the name, e.g. `api/products/[id].js`, then paste the code.

## 2. Deploy on Vercel
1. Go to vercel.com and sign in with GitHub.
2. "Add New → Project", choose `tona-gebeya`, press **Deploy**. Leave the settings as they are.

## 3. Turn on photo and product storage
1. In your project, open **Storage → Create → Blob**.
2. Choose **Public** access and connect it to this project.

## 4. Set your password and bot token
Open **Settings → Environment Variables** and add:
- `ADMIN_PASSWORD` your own strong password
- `BOT_TOKEN` your bot token from @BotFather

Then go to **Deployments**, open the menu (⋯) on the newest one and press **Redeploy**. Variables only take effect after a redeploy.

## 5. Connect your Telegram bot
Open this link in any browser, with your token and your Vercel address filled in:

```
https://api.telegram.org/bot<BOT_TOKEN>/setWebhook?url=https://<your-project>.vercel.app/api/telegram
```

You should see `"ok":true`. Now /start in your bot shows the "🛒 ገበያውን ክፈት" button.

Optional: in @BotFather send `/setmenubutton`, choose your bot, and paste `https://<your-project>.vercel.app` so the menu button opens the store too.

## Use it
Open the store, tap "⚙️ Admin" at the bottom, enter your password, and add products.
