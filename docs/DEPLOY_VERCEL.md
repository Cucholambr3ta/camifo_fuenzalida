# Despliegue en Vercel

Estado: la aplicación compila (`npm run build`) y está lista para desplegar. **No se ha publicado nada ni contratado ningún servicio.** Cada paso externo requiere decisión y cuenta de Camilo.

## 1. Servicios necesarios (a cargo del propietario)
| Servicio | Uso | Nota de costo |
|---|---|---|
| Vercel (Hobby/Pro) | Next.js | Hobby es solo uso no comercial; un negocio requiere Pro (~USD 20). Verificar contra el presupuesto de $30.000 CLP |
| PostgreSQL gestionado (Neon, Supabase u otro) | Datos y auth | Plan gratuito suficiente al inicio. Debe soportar la extensión `btree_gist` (restricción de agenda) |
| Cloudflare R2 | Fotos cifradas (2 buckets privados: privado y portafolio) | Capa gratuita 10 GB |
| Dominio | camilofuenzalida.cl (no verificado) | Registrar a nombre de Camilo |

## 2. Variables de entorno
Ver `.env.example`. En Vercel `STORAGE_DRIVER` debe ser `r2` (el código lo exige). `BETTER_AUTH_URL` debe ser la URL pública definitiva.

## 3. Pasos
1. Importar `Cucholambr3ta/camifo_fuenzalida` en Vercel; framework Next.js (usa `vercel.json`).
2. Cargar las variables de entorno (Production y Preview).
3. Migrar la base **desde tu máquina**, no en el build:
   ```bash
   DATABASE_URL='postgres://…' BETTER_AUTH_SECRET='…' BETTER_AUTH_URL='https://…' npm run migrate:remote
   ```
4. Crear la cuenta del estudio y promoverla (requiere TOTP configurado desde `/cuenta`):
   ```bash
   DATABASE_URL=… BETTER_AUTH_SECRET=… npx tsx scripts/account.ts create correo@dominio Nombre
   ```
   La contraseña inicial se escribe en `.local/credentials/` (no en logs). Luego `promote`.
5. Desplegar y verificar `/api/health`.

## 4. Limitaciones conocidas en Vercel
- **Subidas ≤ 4 MB** por imagen (límite de 4,5 MB del cuerpo de funciones). Para originales de 15 MB+ hay que implementar subida directa a R2 con URL prefirmada (pendiente).
- Descargas ZIP grandes pueden exceder el tiempo de la función; evaluar con galerías reales.
- No hay envío de correo implementado: las cuentas se crean con `scripts/account.ts` (correo ya verificado).
- El sitio mantiene `noindex` hasta que el propietario apruebe fotografías auténticas y publicación.
- Las URLs de Preview tienen otro origen: los POST fallarán el chequeo de origen salvo que `BETTER_AUTH_URL` coincida. Probar en producción/staging con dominio propio.
