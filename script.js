
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");

const sourceLanguage = document.getElementById("sourceLanguage");
const targetLanguage = document.getElementById("targetLanguage");

const translateBtn = document.getElementById("translateBtn");
const swapBtn = document.getElementById("swapBtn");
const copyBtn = document.getElementById("copyBtn");
const clearBtn = document.getElementById("clearBtn");
const listenBtn = document.getElementById("listenBtn");
const themeBtn = document.getElementById("themeBtn");

const charCount = document.getElementById("charCount");
const status = document.getElementById("status");

const placeholder = "Your translation will appear here...";

// Character counter

inputText.addEventListener("input", () => {
    charCount.textContent = `${inputText.value.length} / 500`;
});

// TRANSLATION API

async function translateText() {

    const text = inputText.value.trim();

    if (!text) {
        status.textContent = "Please enter some text.";
        inputText.focus();
        return;
    }

    const source = sourceLanguage.value;
    const target = targetLanguage.value;

    if (source === target) {
        status.textContent = "Select two different languages.";
        return;
    }

    translateBtn.disabled = true;
    translateBtn.innerHTML = "Translating...";

    outputText.textContent = "Your translation is on its way...";
    status.textContent = "Connecting to translation service...";

    try {

        const url = new URL(
            "https://api.mymemory.translated.net/get"
        );

        url.searchParams.set("q", text);
        url.searchParams.set("langpair", `${source}|${target}`);

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Translation service is unavailable.");
        }

        const data = await response.json();

        if (data.responseStatus !== 200) {
            throw new Error(
                data.responseDetails || "Translation failed."
            );
        }

        const translated =
            data.responseData.translatedText;

        if (!translated) {
            throw new Error("No translated text received.");
        }

        outputText.textContent = translated;
        status.textContent = "Successfully translated ✓";

    } catch (error) {

        outputText.textContent =
            "Unable to translate right now. Please check your internet connection and try again.";

        status.textContent = "Translation unsuccessful";

        console.error(error);

    } finally {

        translateBtn.disabled = false;
        translateBtn.innerHTML = "<span>✧</span> Translate Now <span>→</span>";

    }
}

translateBtn.addEventListener("click", translateText);

// KEYBOARD SHORTCUT

document.addEventListener("keydown", (event) => {

    if (event.ctrlKey && event.key === "Enter") {
        translateText();
    }

});

// SWAP LANGUAGES

swapBtn.addEventListener("click", () => {

    const oldSource = sourceLanguage.value;

    sourceLanguage.value = targetLanguage.value;
    targetLanguage.value = oldSource;

    const oldInput = inputText.value;
    const oldOutput = outputText.textContent;

    if (oldOutput !== placeholder &&
        !oldOutput.startsWith("Unable to translate") &&
        oldOutput !== "Your translation is on its way...") {

        inputText.value = oldOutput;
        outputText.textContent = oldInput || placeholder;

    }

    charCount.textContent =
        `${inputText.value.length} / 500`;

    status.textContent = "Languages swapped";

});

// COPY TRANSLATION

copyBtn.addEventListener("click", async () => {

    const translated = outputText.textContent;

    if (
        !translated ||
        translated === placeholder ||
        translated === "Your translation is on its way..." ||
        translated.startsWith("Unable to translate")
    ) {
        status.textContent = "Nothing to copy yet.";
        return;
    }

    try {

        await navigator.clipboard.writeText(translated);

        status.textContent = "Copied to clipboard ✓";
        copyBtn.textContent = "✓ Copied";

        setTimeout(() => {
            copyBtn.textContent = "▢ Copy";
        }, 1800);

    } catch (error) {

        status.textContent = "Unable to copy. Copy manually.";

    }

});

// CLEAR TEXT

clearBtn.addEventListener("click", () => {

    inputText.value = "";
    outputText.textContent = placeholder;

    charCount.textContent = "0 / 500";
    status.textContent = "Ready when you are";

    inputText.focus();

});

// TEXT TO SPEECH

listenBtn.addEventListener("click", () => {

    const translated = outputText.textContent;

    if (
        !translated ||
        translated === placeholder ||
        translated === "Your translation is on its way..." ||
        translated.startsWith("Unable to translate")
    ) {
        status.textContent = "Translate some text first.";
        return;
    }

    if (!("speechSynthesis" in window)) {
        status.textContent = "Speech is not supported in this browser.";
        return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(translated);

    speech.lang = targetLanguage.value;
    speech.rate = 0.9;

    speech.onstart = () => {
        status.textContent = "Playing audio...";
        listenBtn.textContent = "♫ Playing";
    };

    speech.onend = () => {
        status.textContent = "Audio completed";
        listenBtn.textContent = "♫ Listen";
    };

    speech.onerror = () => {
        status.textContent = "Audio could not be played.";
        listenBtn.textContent = "♫ Listen";
    };

    window.speechSynthesis.speak(speech);

});

// DARK MODE

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    themeBtn.textContent = isDark ? "☀" : "☾";

    themeBtn.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
    );

});
