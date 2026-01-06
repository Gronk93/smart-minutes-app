import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { audio, duration, meetingName, meetingDate } = body;

    if (!audio) {
      throw new Error("No audio data provided");
    }

    console.log(`Processing meeting audio, duration: ${duration}`);

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // For audio analysis, we'll use Gemini's multimodal capabilities
    const name = meetingName || 'Reunión';
    const date = meetingDate || new Date().toLocaleDateString('es-MX');
    
    const systemPrompt = `Eres un asistente experto en crear minutas BREVES y CONCISAS de reuniones en español.

Tu tarea es analizar el audio y generar un RESUMEN EJECUTIVO con solo los puntos más importantes.

La minuta debe ser MUY BREVE e incluir SOLO:
1. 📋 **RESUMEN** (máximo 3-4 oraciones con lo esencial)
2. ✅ **DECISIONES CLAVE** (máximo 3-5 puntos)
3. 📌 **TAREAS** (solo si hay, con responsable)

NO incluyas información redundante ni detalles menores. Sé directo y conciso.
Reunión: ${name}
Fecha: ${date}
Duración: ${duration}`;

    // Since we're working with audio, we'll send it as a data URL to Gemini
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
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
                  url: `data:audio/webm;base64,${audio}`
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
      
      throw new Error(`AI Gateway error: ${response.status}`);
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
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Error desconocido al procesar la reunión" 
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
