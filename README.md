# 🎄 Балканска коледна картичка за здраве за Баба

Празнична коледна картичка в балкански стил с българска шевица, пожелания за здраве, интерактивна свещичка, непрекъсната коледна музика и красиво визуално превю при споделяне във Viber, WhatsApp, Messenger и Facebook.

## Стартиране локално

```bash
npm start
```

Отвори `http://localhost:3000`.  
Health endpoint за Render и UptimeRobot: `http://localhost:3000/health`.

## Добавяне на собствена коледна песен (MP3)

Картичката има вградена нежна коледна мелодия („Тиха нощ“), която се върти постоянно веднага щом баба натисне печата „Отвори“.

Ако искаш вместо нея да звучи конкретна песен (например *„Сурва, весела година“*, *„Тиха нощ, свята нощ“* или *„Коледа е“*), просто сложи MP3 файла като:

```text
public/music.mp3
```

Сървърът и плеърът ще го разпознаят автоматично и ще го въртят в безкраен цикъл (`loop`).

## Качване в Render (безплатно)

1. Качи тази папка в ново GitHub хранилище.
2. В [Render.com](https://render.com) избери **New → Blueprint** (или **New → Web Service**) и свържи GitHub хранилището.
3. Render ще разпознае автоматично `render.yaml`:
   - **Runtime**: Node
   - **Start Command**: `npm start`
   - **Health Check Path**: `/health`
   - **Plan**: Free
4. След деплой ще получиш линк, например `https://koledna-kartichka-za-baba.onrender.com`.

> Open Graph метаданните (`og:image`, `og:url`) се генерират автоматично с реалния HTTPS адрес от Render, така че превюто във Viber / Messenger / WhatsApp да се зарежда винаги коректно.

## Настройка на UptimeRobot (за да не „заспива“ сайтът)

Безплатният план на Render приспива уеб услугите след 15 минути без трафик. С UptimeRobot картичката остава будна постоянно:

1. Влез в [UptimeRobot.com](https://uptimerobot.com) (безплатен акаунт).
2. Натисни **Add New Monitor**:
   - **Monitor Type**: `HTTP(s)`
   - **Friendly Name**: `Коледна картичка за баба`
   - **URL**: `https://<твоят-адрес>.onrender.com/health`
   - **Monitoring Interval**: `5 minutes`
3. Запази — UptimeRobot ще проверява `/health` на всеки 5 минути и картичката ще се отваря мигновено.
