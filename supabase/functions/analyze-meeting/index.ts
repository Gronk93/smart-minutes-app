import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Input validation schema
const requestSchema = z.object({
  audioPath: z.string()
    .min(1, "Audio path is required")
    .max(500, "Audio path too long")
    .refine(
      (path) => !path.includes("..") && !path.includes("//") && !path.startsWith("/"),
      "Invalid audio path format"
    ),
  duration: z.string().max(50).optional(),
  meetingName: z.string().max(100).optional().transform(val => val ? val.slice(0, 100) : undefined),
  meetingDate: z.string().max(50).optional().transform(val => val ? val.slice(0, 50) : undefined),
});

// Sanitize text for AI prompt to prevent injection
function sanitizeForPrompt(text: string): string {
  return text
    .replace(/[<>]/g, '') // Remove angle brackets
    .replace(/[\x00-\x1F\x7F]/g, '') // Remove control characters
    .trim();
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    
    // Validate input
    const validationResult = requestSchema.safeParse(body);
    if (!validationResult.success) {
      console.error("Validation failed:", validationResult.error.errors);
      return new Response(
        JSON.stringify({ error: "Invalid request parameters" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    
    const { audioPath, duration, meetingName, meetingDate } = validationResult.data;

    console.log(`Processing meeting audio from storage, duration: ${duration || 'unknown'}`);

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      return new Response(
        JSON.stringify({ error: "Service configuration error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    
    if (!supabaseUrl || !supabaseServiceKey) {
      console.error("Supabase configuration missing");
      return new Response(
        JSON.stringify({ error: "Service configuration error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Download audio from storage
    console.log(`Downloading audio from: ${audioPath}`);
    const { data: audioData, error: downloadError } = await supabase.storage
      .from('recordings')
      .download(audioPath);

    if (downloadError || !audioData) {
      console.error("Download error:", downloadError);
      return new Response(
        JSON.stringify({ error: "Failed to retrieve audio file" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check file size (limit to 20MB to stay within edge function memory limits)
    // Base64 encoding increases size by ~33%, and we need headroom for processing
    const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB
    const fileSizeMB = Math.round(audioData.size / 1024 / 1024 * 10) / 10;
    console.log(`File size: ${fileSizeMB}MB`);
    
    if (audioData.size > MAX_FILE_SIZE) {
      console.error(`File too large: ${fileSizeMB}MB (max: 20MB)`);
      return new Response(
        JSON.stringify({ 
          error: `El archivo de audio es muy grande (${fileSizeMB}MB). El máximo permitido es 20MB. Intenta con una grabación más corta (aproximadamente 30-40 minutos máximo).` 
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Convert to base64
    const arrayBuffer = await audioData.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);
    let binaryString = '';
    for (let i = 0; i < uint8Array.length; i++) {
      binaryString += String.fromCharCode(uint8Array[i]);
    }
    const base64Audio = btoa(binaryString);

    console.log(`Audio downloaded, size: ${Math.round(uint8Array.length / 1024 / 1024)}MB`);

    // Sanitize user inputs for prompt
    const name = sanitizeForPrompt(meetingName || 'Reunión');
    const date = sanitizeForPrompt(meetingDate || new Date().toLocaleDateString('es-MX'));
    const safeDuration = sanitizeForPrompt(duration || 'No especificada');
    
    const systemPrompt = `Eres un asistente experto en transcribir y documentar reuniones de trabajo en español de manera DETALLADA y PRECISA.

Tu tarea es escuchar cuidadosamente el audio completo y generar una minuta EXHAUSTIVA que capture toda la información relevante.

## INSTRUCCIONES IMPORTANTES:
- Escucha el audio COMPLETO antes de generar la minuta
- Captura TODOS los temas discutidos, no solo los principales
- Incluye TODOS los puntos mencionados por cada participante
- Sé PRECISO con nombres, fechas, números y datos específicos mencionados
- Si se mencionan plazos, montos o métricas, inclúyelos exactamente

## ESTRUCTURA DE LA MINUTA:

# 📋 MINUTA DE REUNIÓN

**Reunión:** ${name}
**Fecha:** ${date}
**Duración:** ${safeDuration}

---

## 📝 RESUMEN EJECUTIVO
(Proporciona un resumen detallado de 5-8 oraciones que capture el contexto y propósito principal de la reunión)

---

## 👥 PARTICIPANTES
(Lista todos los nombres mencionados en la reunión, si no se mencionan nombres específicos indica "No identificados en el audio")

---

## 📌 TEMAS TRATADOS

### Tema 1: [Título del tema]
- Detalle completo de lo discutido
- Puntos de vista expresados
- Información relevante mencionada

### Tema 2: [Título del tema]
(Continúa con todos los temas discutidos)

---

## ✅ DECISIONES TOMADAS
(Lista TODAS las decisiones acordadas durante la reunión, sin importar su importancia)
1. [Decisión con contexto completo]
2. [Otra decisión]

---

## 📋 COMPROMISOS Y TAREAS
| Responsable | Tarea/Compromiso | Fecha límite |
|-------------|------------------|--------------|
| [Nombre] | [Descripción detallada] | [Fecha si se mencionó] |

---

## 💡 OBSERVACIONES ADICIONALES
(Cualquier información adicional relevante, comentarios importantes, o temas pendientes para futuras reuniones)

---

## 📅 PRÓXIMOS PASOS
(Acciones inmediatas a tomar después de la reunión)

---

**IMPORTANTE:** Si alguna sección no aplica porque no se discutió en la reunión, indica "No aplica" o "No se discutió". NO omitas secciones.`;

    // Send to Gemini for analysis
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-pro",
        messages: [
          { 
            role: "system", 
            content: systemPrompt 
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Por favor analiza el siguiente audio de la reunión y genera la minuta completa:"
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:audio/webm;base64,${base64Audio}`
                }
              }
            ]
          }
        ],
        max_tokens: 4000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI Gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Límite de solicitudes excedido. Intenta de nuevo en unos minutos." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Créditos insuficientes. Por favor recarga tu cuenta." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      return new Response(
        JSON.stringify({ error: "Unable to process audio at this time" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    console.log("AI response received successfully");

    const minutes = data.choices?.[0]?.message?.content || "No se pudo generar la minuta.";

    return new Response(
      JSON.stringify({ minutes }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error processing meeting:", error);
    return new Response(
      JSON.stringify({ error: "Unable to process request" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
