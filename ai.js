
/* =================================
   URALBEK AI — JAVASCRIPT
================================= */

// AI server manzili
// Keyinchalik Netlify Functions orqali ishlaydi.
const AI_ENDPOINT = "/.netlify/functions/ai";

// HTML elementlar
const input = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const history = document.getElementById("history");
const sidebar = document.getElementById("sidebar");

// Suhbatlar
let chats = JSON.parse(
  localStorage.getItem("uralbek_ai_chats") || "[]"
);

let currentChatId = null;
let loading = false;

// Saqlash
function saveChats() {
  localStorage.setItem(
    "uralbek_ai_chats",
    JSON.stringify(chats)
  );
}

// Yangi suhbat
function newChat() {
  currentChatId = Date.now().toString();

  chats.unshift({
    id: currentChatId,
    title: "Yangi suhbat",
    messages: []
  });

  saveChats();
  renderChat();
  renderHistory();
}

// Joriy suhbat
function getCurrentChat() {
  return chats.find(chat => chat.id === currentChatId);
}

// Tarixni chiqarish
function renderHistory() {
  history.replaceChildren();

  chats.forEach(chat => {
    const item = document.createElement("div");

    item.className = "history-item";
    if (chat.id === currentChatId) {
      item.classList.add("active");
    }

    item.textContent = "◷ " + chat.title;

    item.addEventListener("click", () => {
      currentChatId = chat.id;
      renderChat();
      renderHistory();
      sidebar.classList.remove("open");
    });

    history.appendChild(item);
  });
}

// Xabar yaratish
function createMessage(role, text) {
  const wrapper = document.createElement("div");
  wrapper.className = "message " + role;

  const label = document.createElement("div");
  label.className = "message-label";
  label.textContent =
    role === "user" ? "Siz" : "Uralbek AI";

  const content = document.createElement("div");
  content.className = "message-content";
  content.textContent = text;

  wrapper.append(label, content);

  if (role === "assistant") {
    const copy = document.createElement("button");
    copy.className = "copy-btn";
    copy.textContent = "Nusxalash";

    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(text);
        copy.textContent = "Nusxalandi ✓";
      } catch {
        copy.textContent = "Nusxalash imkonsiz";
      }
    });

    wrapper.appendChild(copy);
  }

  return wrapper;
}

// Suhbatni ko'rsatish
function renderChat() {
  messages.replaceChildren();

  const chat = getCurrentChat();

  if (!chat || chat.messages.length === 0) {
    welcome.hidden = false;
    return;
  }

  welcome.hidden = true;

  chat.messages.forEach(message => {
    messages.appendChild(
      createMessage(message.role, message.text)
    );
  });

  scrollToBottom();
}

// Pastga tushirish
function scrollToBottom() {
  const area = document.getElementById("chatArea");

  area.scrollTop = area.scrollHeight;
}

// Xabar qo'shish
function addMessage(role, text) {
  const chat = getCurrentChat();

  if (!chat) return;

  chat.messages.push({ role, text });

  if (chat.messages.length === 1 && role === "user") {
    chat.title = text.slice(0, 35);
  }

  saveChats();
  renderChat();
  renderHistory();
}

// Yuklanish holati
function setLoading(value) {
  loading = value;
  sendBtn.disabled = value;

  if (value) {
    sendBtn.textContent = "…";
  } else {
    sendBtn.textContent = "↑";
  }
}

// AI bilan muloqot
async function askAI(message) {
  const response = await fetch(AI_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      message: message
    })
  });

  if (!response.ok) {
    throw new Error(
      "AI server javob bermadi. HTTP: " + response.status
    );
  }

  const data = await response.json();

  if (!data.answer) {
    throw new Error("AI javobi olinmadi.");
  }

  return data.answer;
}

// Xabar yuborish
async function sendMessage(text = input.value) {
  text = text.trim();

  if (!text || loading) return;

  if (!currentChatId) {
    newChat();
  }

  input.value = "";
  input.style.height = "auto";

  welcome.hidden = true;

  addMessage("user", text);

  setLoading(true);

  const typing = document.createElement("div");
  typing.className = "message assistant";

  const typingText = document.createElement("div");
  typingText.className = "message-content";
  typingText.textContent = "Uralbek AI javob tayyorlamoqda...";

  typing.appendChild(typingText);
  messages.appendChild(typing);

  scrollToBottom();

  try {
    const answer = await askAI(text);

    typing.remove();
    addMessage("assistant", answer);

  } catch (error) {
    typing.remove();

    addMessage(
      "assistant",
      "Xatolik: " + error.message +
      "\n\nAI serveri hozircha ulanmagan yoki ishlamayapti."
    );

  } finally {
    setLoading(false);
    input.focus();
  }
}

// Tugmalar
sendBtn.addEventListener("click", () => {
  sendMessage();
});

input.addEventListener("keydown", event => {
  if (
    event.key === "Enter" &&
    !event.shiftKey &&
    !event.isComposing
  ) {
    event.preventDefault();
    sendMessage();
  }
});

// Matn maydonini avtomatik kattalashtirish
input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height =
    Math.min(input.scrollHeight, 180) + "px";
});

// Yangi suhbat
document.getElementById("newChat")
  .addEventListener("click", newChat);

// Menyu
document.getElementById("menuBtn")
  .addEventListener("click", () => {
    sidebar.classList.add("open");
  });

document.getElementById("closeSidebar")
  .addEventListener("click", () => {
    sidebar.classList.remove("open");
  });

// Rejim
const savedTheme = localStorage.getItem("uralbek_ai_theme");

if (savedTheme === "dark") {
  document.body.classList.add("dark");
}

document.getElementById("themeBtn")
  .addEventListener("click", () => {
    document.body.classList.toggle("dark");

    const theme = document.body.classList.contains("dark")
      ? "dark"
      : "light";

    localStorage.setItem("uralbek_ai_theme", theme);
  });

// Tavsiya savollari
document.querySelectorAll(".suggestion")
  .forEach(button => {
    button.addEventListener("click", () => {
      sendMessage(button.dataset.prompt);
    });
  });

// Dastlabki holat
if (chats.length > 0) {
  currentChatId = chats[0].id;
  renderChat();
  renderHistory();
} else {
  welcome.hidden = false;
}
