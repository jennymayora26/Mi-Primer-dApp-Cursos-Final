# Guía de Despliegue en Vercel para Scaffold-ETH 2

Tu proyecto tiene una estructura de "monorepo" (múltiples carpetas en un solo repositorio). Para que Vercel sepa qué carpeta desplegar, necesitas configurar el **Root Directory**.

## Pasos para corregir el error:

1.  Ve a tu panel de control en **Vercel** y selecciona tu proyecto.
2.  Ve a la pestaña **Settings** (Configuración) en la parte superior.
3.  En el menú de la izquierda, asegúrate de estar en **General**.
4.  Busca la sección **Root Directory**.
5.  Haz clic en **Edit** y escribe:
    
    `packages/nextjs`

6.  Haz clic en **Save**.
7.  Ve a la pestaña **Deployments** y haz clic en los tres puntos (⋮) del último despliegue fallido -> **Redeploy**.

## ¿Por qué pasa esto?
Vercel intenta buscar la aplicación en la carpeta raíz (`/`), pero tu aplicación Next.js está dentro de la carpeta `packages/nextjs`. Al cambiar esta configuración, Vercel sabrá dónde buscar tu código frontend.
