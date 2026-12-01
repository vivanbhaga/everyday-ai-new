
export default async (request) => {
    if (request.method !== "POST") {
        return Response.json(
            { error: "Method not allowed" },
            { status: 405 }
        );
    }

    try {
        const token = Netlify.env.get("HF_TOKEN");

        if (!token) {
            return Response.json(
                { error: "AI connection is not configured yet." },
                { status: 503 }
            );
        }

        const body = await request.json();
        const question = String(body.message || "").trim();

        if (!question || question.length > 1000) {
            return Response.json(
                { error: "Please enter a message under 1000 characters." },
                { status: 400 }
            );
        }

        const response = await fetch(
            "https://router.huggingface.co/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: "openai/gpt-oss-120b:cheapest",
                    messages: [
                        {
                            role: "system",
                            content: "You are EVERYDAY AI, a friendly and helpful assistant. Help users with learning, writing, ideas, planning, productivity and general questions. Be clear, respectful and accurate."
                        },
                        {
                            role: "user",
                            content: question
                        }
                    ],
                    max_tokens: 300
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            return Response.json(
                { error: "The AI service could not answer. Please try again later." },
                { status: 502 }
            );
        }

        return Response.json({
            answer: data.choices?.[0]?.message?.content
                || "Sorry, I couldn't generate an answer."
        });

    } catch (error) {
        return Response.json(
            { error: "Something went wrong. Please try again." },
            { status: 500 }
        );
    }
};
