import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { encodeBase64 } from "https://deno.land/std@0.224.0/encoding/base64.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Sanitiza texto para evitar inyección al prompt
function sanitizeForPrompt(text: string): string {
  return text
    .replace(/[<>]/g, "")
    .replace(/[\x00-\x1F\x7F]/g, "")
    .trim();
}

const metaSchema = z.object({
  duration: z.string().max(50).optional(),
  meetingName: z.string().max(100).optional().transform((val) => (val ? val.slice(0, 100) : undefined)),
  meetingDate: z.string().max(50).optional().transform((val) => (val ? val.slice(0, 50) : undefined)),
});

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      return new Response(JSON.stringify({ error: "Service configuration error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const contentType = req.headers.get("content-type") || "";
    if (!contentType.includes("multipart/form-data")) {
      return new Response(JSON.stringify({ error: "Invalid content type" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const formData = await req.formData();
    const audioFile = formData.get("audio");
    const durationRaw = formData.get("duration");
    const meetingNameRaw = formData.get("meetingName");
    const meetingDateRaw = formData.get("meetingDate");

    if (!(audioFile instanceof File)) {
      return new Response(JSON.stringify({ error: "Audio file is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const metaParsed = metaSchema.safeParse({
      duration: typeof durationRaw === "string" ? durationRaw : undefined,
      meetingName: typeof meetingNameRaw === "string" ? meetingNameRaw : undefined,
      meetingDate: typeof meetingDateRaw === "string" ? meetingDateRaw : undefined,
    });

    if (!metaParsed.success) {
      console.error("Validation failed:", metaParsed.error.errors);
      return new Response(JSON.stringify({ error: "Invalid request parameters" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { duration, meetingName, meetingDate } = metaParsed.data;

    // Límite: 25MB para evitar timeouts/memoria
    const MAX_FILE_SIZE = 25 * 1024 * 1024;
    const fileSizeMB = Math.round((audioFile.size / 1024 / 1024) * 10) / 10;
    console.log(`Received audio file: ${audioFile.name}, ${fileSizeMB}MB`);

    if (audioFile.size > MAX_FILE_SIZE) {
      return new Response(
        JSON.stringify({
          error:
            `El archivo de audio es muy grande (${fileSizeMB}MB). El máximo permitido es 25MB. Con la calidad actual, puedes grabar hasta 3.5 horas aproximadamente.`,
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const arrayBuffer = await audioFile.arrayBuffer();
    const base64Audio = encodeBase64(new Uint8Array(arrayBuffer));

    const name = sanitizeForPrompt(meetingName || "Reunión");
    const date = sanitizeForPrompt(meetingDate || new Date().toLocaleDateString("es-MX"));
    const safeDuration = sanitizeForPrompt(duration || "No especificada");

    const systemPrompt = `Eres un asistente experto en transcribir y documentar reuniones de trabajo en español de manera DETALLADA y PRECISA.

OBJETIVO: genera una minuta EXHAUSTIVA basándote ÚNICAMENTE en la transcripción que obtengas del audio.

INSTRUCCIONES:
- Primero transcribe el audio COMPLETO con la mejor fidelidad posible.
- Después, usando ESA transcripción como fuente, redacta una minuta MUY detallada y bien segmentada.
- No inventes información: si algo no se entiende, indícalo como "[inaudible]" o "No se entendió".
- Incluye nombres, fechas, números, montos y acuerdos tal como aparezcan.

FORMATO DE SALIDA (solo entrega la minuta, sin explicar el proceso):

# 📋 MINUTA DE REUNIÓN

**Reunión:** ${name}
**Fecha:** ${date}
**Duración:** ${safeDuration}

---

## 🧾 CONTEXTO Y OBJETIVO
(2-4 oraciones)

---

## 📝 RESUMEN EJECUTIVO (DETALLADO)
(5-10 oraciones)

---

## 👥 PARTICIPANTES
- (Lista de participantes identificados; si no, "No identificados en el audio")

---

## 🧩 AGENDA / TEMAS TRATADOS (SEGMENTADO)
### 1) [Tema]
- Qué se dijo (con detalle)
- Decisiones / acuerdos dentro del tema
- Riesgos / dependencias

### 2) [Tema]
(continúa con todos los temas)

---

## ✅ DECISIONES TOMADAS
1. ...

---

## 📋 COMPROMISOS Y TAREAS
| Responsable | Tarea/Compromiso | Fecha límite | Evidencia/Entregable |
|------------|-------------------|-------------|----------------------|
| ... | ... | ... | ... |

---

## 🔎 PUNTOS ABIERTOS / PENDIENTES
- ...

---

## 📅 PRÓXIMOS PASOS
1. ...

---

## 🧾 NOTAS / CITAS RELEVANTES
(incluye frases clave textuales si ayudan a justificar decisiones)`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-pro",
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: [
              {
                type: "text",
                text:
                  "Transcribe el audio completo y genera la minuta usando únicamente esa transcripción.",
              },
              {
                type: "image_url",
                image_url: { url: `data:audio/webm;base64,${base64Audio}` },
              },
            ],
          },
        ],
        max_tokens: 4000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI Gateway error:", response.status, errorText);

      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Límite de solicitudes excedido. Intenta de nuevo en unos minutos." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Créditos insuficientes. Por favor recarga tu cuenta." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(JSON.stringify({ error: "Unable to process audio at this time" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const minutes = data.choices?.[0]?.message?.content || "No se pudo generar la minuta.";

    return new Response(JSON.stringify({ minutes }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error processing meeting:", error);
    return new Response(JSON.stringify({ error: "Unable to process request" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});