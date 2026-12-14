import { z } from "zod";

import { GEMINI_API_KEY, GEMINI_MODEL } from "../constants.js";
import { createError } from "../utils.js";

// AI name and description suggestions for a property, from its photos (Gemini REST API with fetch).

const PROMPT = `Using the initial name and images of properties provided,
generate a better name suggestion using parts of the initial name provided for the property. Images might include both the interiors(kitchen, bathrooms, e.t.c) and exteriors
of the property, so pay detailed attention. Also generate a description of two
paragraphs long for the property by analyzing the images provided. Return the result in json format like this
{
 "name": "",
 "description": ""
}`;

const suggestionSchema = z.object({ name: z.string(), description: z.string() });

export async function suggestPropertyDetails(name: string, images: { mimetype: string; buffer: Buffer }[]) {
    if (!GEMINI_API_KEY) throw createError(503, "AI suggestions aren't set up yet");

    const parts = [
        { text: PROMPT },
        { text: name },
        ...images.map((image) => ({ inline_data: { mime_type: image.mimetype, data: image.buffer.toString("base64") } })),
    ];

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": GEMINI_API_KEY },
        body: JSON.stringify({
            contents: [{ role: "user", parts }],
            generationConfig: { responseMimeType: "application/json" },
        }),
        signal: AbortSignal.timeout(60_000),
    });

    const body = (await response.json().catch(() => null)) as { candidates?: { content?: { parts?: { text?: string }[] } }[] } | null;
    if (!response.ok) {
        console.log("Gemini request failed", response.status, JSON.stringify(body));
        throw createError(502, "Something went wrong on the server.");
    }

    const text = body?.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
    try {
        // some answers still come wrapped in ``` fences
        const parsed = suggestionSchema.parse(JSON.parse(text.replace(/```(?:json)?\n?/g, "").trim()));
        return { name: parsed.name.trim(), description: parsed.description.trim() };
    } catch {
        console.log("Gemini returned an unexpected answer", text);
        throw createError(502, "Something went wrong on the server.");
    }
}
