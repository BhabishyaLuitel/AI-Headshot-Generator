// =================================================================
//                 Headshot AI Configuration File
// =================================================================
// This file centralizes all the main settings for the application.
// By changing these values, you can easily update the app's
// behavior without touching the main logic in script.js.
// =================================================================

export const config = {
    // --- Gemini API Settings ---
    // The specific Gemini model used for image generation.
    // 'gemini-2.5-flash-image-preview' is optimized for this type of task.
    model: 'gemini-2.5-flash-image-preview',
    
    // The base URL for the Gemini API.
    apiUrl: 'https://generativelanguage.googleapis.com/v1beta/models/',

    // --- Image Generation Prompt ---
    // This is the detailed instruction given to the AI.
    // Modifying this text will change the style of the generated headshots.
    // For example, you could change "business attire" to "casual attire" 
    // or the background to "a solid, dark background".
    generationPrompt: `Generate a professional, high-quality, photorealistic corporate-style headshot of the person in this image. The background should be a simple, out-of-focus office or studio setting with neutral tones (like light gray or soft blue). The lighting should be soft and flattering, typical of a professional photoshoot. The person should be wearing professional business attire. The final image should be suitable for a LinkedIn profile or CV. Maintain the person's likeness and core features.`,

    // --- Application Settings ---
    // The maximum allowed file size for uploads, in bytes.
    // 10 * 1024 * 1024 equals 10MB.
    maxFileSize: 10485760, // 10 MB

    // --- Placeholder Image URLs ---
    // URL for the initial placeholder image in the result box.
    initialResultImage: 'https://placehold.co/600x600/f1f5f9/94a3b8?text=Your+Result',
    
    // URL for the placeholder image shown when generation fails.
    errorResultImage: 'https://placehold.co/600x600/fecaca/991b1b?text=Generation+Failed'
};
