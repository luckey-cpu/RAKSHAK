import { NextRequest, NextResponse } from 'next/server';
import { parseEmergencyVoiceText } from '@/lib/rakshak2-data';
import { checkRateLimit, getClientIdentifier, sanitizeText } from '@/lib/security';

export async function POST(request: NextRequest) {
  const clientIp = getClientIdentifier(request);
  const limit = checkRateLimit(`voice-parse:${clientIp}`, 30, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: 'Rate limit exceeded for voice parsing.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const transcript = sanitizeText(body.transcript, 1500);

    if (!transcript || transcript.length < 4) {
      return NextResponse.json(
        { success: false, error: 'Please speak or type at least a short description of the issue or emergency.' },
        { status: 400 }
      );
    }

    const parsed = parseEmergencyVoiceText(transcript);
    const geminiKey = process.env.GEMINI_API_KEY;

    if (geminiKey && !geminiKey.startsWith('your_')) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      text: `Extract structured JSON for an Indian public safety / civic report from this English/Hindi/Hinglish text.
Return ONLY raw JSON with keys: reportType ("civic" | "accident"), category (string), urgency ("low" | "medium" | "high" | "critical"), city (string), state (string), address (string), title (string).
Do NOT claim emergency services were dispatched.
Text: "${transcript}"`
                    }
                  ]
                }
              ]
            })
          }
        );

        if (res.ok) {
          const data = await res.json();
          const rawJsonText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
          const match = rawJsonText.match(/\{[\s\S]*\}/);
          if (match) {
            const aiParsed = JSON.parse(match[0]);
            if (aiParsed.category && aiParsed.title) {
              parsed.reportType = aiParsed.reportType === 'accident' ? 'accident' : parsed.reportType;
              parsed.category = sanitizeText(aiParsed.category, 120) || parsed.category;
              parsed.urgency = ['low', 'medium', 'high', 'critical'].includes(aiParsed.urgency)
                ? aiParsed.urgency
                : parsed.urgency;
              parsed.city = sanitizeText(aiParsed.city, 80) || parsed.city;
              parsed.state = sanitizeText(aiParsed.state, 80) || parsed.state;
              parsed.address = sanitizeText(aiParsed.address, 220) || parsed.address;
              parsed.title = sanitizeText(aiParsed.title, 180) || parsed.title;
              parsed.confidenceNote =
                'AI-assisted extraction complete. Please review and confirm every field before submission. AI never dispatches emergency responders.';
            }
          }
        }
      } catch {
        // Fallback to deterministic parser already computed
      }
    }

    return NextResponse.json({
      success: true,
      data: parsed
    });
  } catch (error) {
    console.error('API Voice Parse error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process voice input' },
      { status: 500 }
    );
  }
}
