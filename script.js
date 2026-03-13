const API_KEY_INPUT = document.getElementById("api-key");
const MODE_SELECT = document.getElementById("mode");
const FORM = document.getElementById("form");
const INPUT = document.getElementById("input");
const CHAT = document.getElementById("chat");
const SUBMIT_BTN = FORM.querySelector("button");

let apiKey = localStorage.getItem("geminiKey") || "";

FORM.onsubmit = async (e) => {
	e.preventDefault();
	const text = INPUT.value.trim();
	if (!text) return;

	const mode = MODE_SELECT.value;
	const prompt = getPrompt(mode, text);

	appendMessage(
		"user",
		`<strong>${mode.toUpperCase()}:</strong><br>${escapeHtml(text)}`,
	);
	INPUT.value = "";
	SUBMIT_BTN.disabled = true;
	SUBMIT_BTN.textContent = "⏳ Thinking...";

	try {
		const reply = await callGemini(prompt);
		appendMessage("bot", formatResponse(reply));
	} catch (err) {
		appendMessage(
			"bot",
			`<strong>❌ Error:</strong><br>${escapeHtml(err.message)}`,
		);
	} finally {
		SUBMIT_BTN.disabled = false;
		SUBMIT_BTN.textContent = "✨ Analyze";
		INPUT.focus();
	}
};

function getPrompt(mode, text) {
	const prompts = {
		summary: `Provide a concise 3-4 sentence summary of this text:\n\n${text}`,
		bullets: `Convert this into 5-8 clear bullet points:\n\n${text}`,
		keypoints: `Extract the 5 most important insights/key takeaways:\n\n${text}`,
		sentiment: `Analyze sentiment, tone, emotions, and key themes:\n\n${text}`,
		"code-review": `Review this code: identify bugs, optimize time/space complexity, suggest improvements:\n\n${text}`,
		improve: `Improve this writing: make clearer, more concise, professional:\n\n${text}`,
	};
	return prompts[mode];
}

async function callGemini(prompt) {
	const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
	const res = await fetch(url, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			contents: [{ parts: [{ text: prompt }] }],
			generationConfig: { temperature: 0.3 },
		}),
	});
	if (!res.ok) {
		const err = await res.text();
		throw new Error(`API Error ${res.status}: ${err.slice(0, 100)}`);
	}
	const data = await res.json();
	return data.candidates[0].content.parts[0].text;
}

function appendMessage(role, html) {
	const div = document.createElement("div");
	div.className = `message ${role}`;
	div.innerHTML = html;
	CHAT.appendChild(div);
}

function formatResponse(text) {
	return text
		.replace(/```(\w+)?\n([\s\S]*?)```/g, "<pre><code>$2</code></pre>")
		.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
		.replace(/\*(.*?)\*/g, "<em>$1</em>")
		.replace(/\n/g, "<br>");
}

function escapeHtml(text) {
	const div = document.createElement("div");
	div.textContent = text;
	return div.innerHTML;
}

function clearChat() {
	CHAT.innerHTML = "";
}
