import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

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
    const { audioPath, duration, meetingName, meetingDate } = body;

    if (!audioPath) {
      throw new Error("No audio path provided");
    }

    console.log(`Processing meeting audio from storage, duration: ${duration}`);

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Supabase configuration missing");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Download audio from storage
    console.log(`Downloading audio from: ${audioPath}`);
    const { data: audioData, error: downloadError } = await supabase.storage
      .from('recordings')
      .download(audioPath);

    if (downloadError || !audioData) {
      console.error("Download error:", downloadError);
      throw new Error("Failed to download audio from storage");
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

    // Send to Gemini for analysis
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
