---
title: "Chrome Local Network Access"
description: "Chrome 147 dan boshlab sayt 127.0.0.1 dagi E-IMZO ga ulanishdan oldin ruxsat soʻraydi. Foydalanuvchiga tushuntirish, rad etilganda tiklash va korporativ siyosat."
---

Chrome 142 (2025-yil oktyabr) mahalliy tarmoqqa soʻrovlar uchun ruxsat soʻrashni boshladi, Chrome 147 (2026-yil aprel) buni WebSocket larga ham qoʻlladi. E-IMZO `127.0.0.1` da ishlaydi, shuning uchun har bir ommaviy sayt endi ruxsat soʻraydi. Foydalanuvchi rad etsa, E-IMZO shu saytda ishlamay qoladi.

<<< @/../snippets/code/lna.ts
1. Ulanishdan oldin ruxsat holatini tekshiring va nima uchun soʻralishini qisqa tushuntiring.
2. `permission-denied` holatida qoʻllanma koʻrsating: manzil satridagi qulf belgisi → Sayt sozlamalari → “Local network” (Mahalliy tarmoq) → Ruxsat berish, soʻng sahifani yangilang.
3. Korporativ kompyuterlar uchun administrator saytingizni Chrome siyosati orqali oldindan ruxsat berilganlar roʻyxatiga qoʻshishi mumkin.
<<< @/../snippets/code/lnaPolicy.html [iframe]
