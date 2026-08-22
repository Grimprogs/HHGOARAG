export interface STTResult {
  success: boolean;
  transcript: string;
  languageCode?: string;
  latencyMs: number;
  attempts: number;
  error?: string;
  warning?: string;
  isSimulated?: boolean;
}

// Sarvam API speech-to-text endpoint
const SARVAM_STT_URL = "https://api.sarvam.ai/speech-to-text";

/**
 * Transcribes audio via Sarvam AI API with retry logic and latency measurement
 */
export async function transcribeAudioWithSarvam(
  audioBuffer: Buffer,
  mimeType: string,
  filename = "recording.webm",
  targetLanguage = "unknown"
): Promise<STTResult> {
  const start = performance.now();
  const apiKey = (process.env.SARVAM_API_KEY && process.env.SARVAM_API_KEY !== "MY_SARVAM_API_KEY" && process.env.SARVAM_API_KEY.trim() !== "")
    ? process.env.SARVAM_API_KEY
    : "sk_py8rupu5_tau0svwLkuTWWOzbriywo2pO";

  // Handle missing key gracefully for local developer testing / evaluation
  if (!apiKey || apiKey.trim() === "") {
    const duration = Math.round(performance.now() - start);
    return {
      success: false,
      transcript: "",
      latencyMs: duration,
      attempts: 0,
      error: "SARVAM_API_KEY secret is not configured in server environment. Please set SARVAM_API_KEY in the Secrets panel."
    };
  }

  const maxAttempts = 3;
  let lastError = "";

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8500);

      // Create native FormData (available in Node 18+)
      const formData = new FormData();
      const audioBlob = new Blob([audioBuffer], { type: mimeType });
      formData.append("file", audioBlob, filename);
      // Use Sarvam AI's current supported STT model (saarika:v2.5)
      formData.append("model", "saarika:v2.5");
      if (targetLanguage && targetLanguage !== "unknown" && targetLanguage !== "auto") {
        formData.append("language_code", targetLanguage);
      }

      const response = await fetch(SARVAM_STT_URL, {
        method: "POST",
        headers: {
          "api-subscription-key": apiKey,
        },
        body: formData,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        lastError = `Sarvam STT API error (${response.status}): ${errorText}`;
        console.warn(`[STT] Attempt ${attempt} failed with status ${response.status}: ${errorText}`);

        // If rate limited or 5xx server error, retry with backoff
        if ((response.status >= 500 || response.status === 429) && attempt < maxAttempts) {
          const backoff = Math.pow(2, attempt - 1) * 350;
          await new Promise(r => setTimeout(r, backoff));
          continue;
        }

        const duration = Math.round(performance.now() - start);
        return {
          success: false,
          transcript: "",
          latencyMs: duration,
          attempts: attempt,
          error: lastError
        };
      }

      const data = await response.json();
      const transcript = (data.transcript || data.text || "").trim();
      const duration = Math.round(performance.now() - start);

      if (!transcript) {
        return {
          success: false,
          transcript: "",
          languageCode: data.language_code || targetLanguage,
          latencyMs: duration,
          attempts: attempt,
          warning: "No audible speech was detected in the provided audio file."
        };
      }

      return {
        success: true,
        transcript,
        languageCode: data.language_code || targetLanguage,
        latencyMs: duration,
        attempts: attempt,
      };
    } catch (err: any) {
      if (err.name === 'AbortError') {
        lastError = "Sarvam STT API request timed out after 8.5s";
      } else {
        lastError = err?.message || "Unknown network error calling Sarvam STT";
      }
      console.warn(`[STT] Attempt ${attempt} encountered error: ${lastError}`);

      if (attempt < maxAttempts) {
        const backoff = Math.pow(2, attempt - 1) * 350;
        await new Promise(r => setTimeout(r, backoff));
      }
    }
  }

  const duration = Math.round(performance.now() - start);
  return {
    success: false,
    transcript: "",
    latencyMs: duration,
    attempts: maxAttempts,
    error: `Failed after ${maxAttempts} attempts: ${lastError}`
  };
}
