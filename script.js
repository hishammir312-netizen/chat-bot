const chatBox   = document.getElementById('chatBox');
const userInput = document.getElementById('userInput');
const micBtn    = document.getElementById('micBtn');
const statusEl  = document.getElementById('status');
const stopBtn   = document.getElementById('stopBtn');

let recognition;
let isListening = false;
let currentUtterance = null; // Track current spoken text

// Basic conversation + Ireland content
const topics = {
  basic: "Hello! I am Sci-6B, a chatbot made by Class 6B as a part of SPIXL 2025. Say 'Ireland' or click topics to learn!",
  name:  "My name is Sci-6B. I am Class 6B's science project chatbot about Ireland and science topics.",
  how:   "I am doing great, thank you! Ready to tell you about Ireland, science, and landmarks.",
  hello: "Hello! Welcome to Sci-6B. Iam a chatbot made by 6B as a part of SPIXL 2025. Ask about Ireland or click any topic button!",
  hi:    "Hi! You can say 'Tell me about Ireland' or click buttons for places and science topics.",

  ireland: "Ireland is an island nation in Europe. Population: 5.3 million. Capital: Dublin. President: Michael D. Higgins. Official languages: Irish Gaelic and English. Irish culture is famous for music, dance, storytelling, St. Patrick's Day, and Guinness beer. In science, Ireland leads in pharmaceuticals, software technology, and medical devices.",

  killarney: "Killarney National Park is in County Kerry, southwest Ireland. It covers 10,000 hectares with lakes, mountains, oak forests, and Muckross Abbey. Famous for red deer, waterfalls, and scenic drives.",
  bunratty:  "Bunratty Castle is a 15th-century stone castle in County Clare. It offers medieval banquets and a folk park that shows traditional Irish life.",
  stpatrick: "St Patrick's Cathedral in Dublin is the largest church in Ireland, built in 1191. It honors Ireland's patron saint and houses Jonathan Swift's tomb.",
  phoenix:   "Phoenix Park is Europe's largest enclosed city park, located in Dublin. Home to Dublin Zoo and wild deer, it is a popular recreational space.",
  blarney:   "Blarney Castle near Cork is famous for the Blarney Stone, said to grant the gift of eloquence when kissed.",
  dingle:    "The Dingle Peninsula offers stunning cliffs, beaches, and Gaelic-speaking villages on Ireland's west coast.",
  glanveagh: "Glenveagh National Park in County Donegal has beautiful mountains, lakes, forests, and a Victorian castle.",
  burren:    "The Burren is a unique limestone landscape in County Clare, home to rare flora and ancient tombs.",
  Hill:  "The Hill of Tara was the ancient seat of Irish kings, featuring mounds and ancient monuments.",
  wildlife:  "Ireland hosts red deer, Irish hare, pine martens, puffins, and various protected bird species.",
  darkhedges:"The Dark Hedges is a famous road in Northern Ireland lined with twisted beech trees, featured in Game of Thrones.",
  gaelic:    "Gaelic stadiums like Croke Park host traditional Irish sports such as hurling and Gaelic football.",

  wind:      "Wind energy uses turbines to convert wind into electricity. Ireland has many offshore wind farms providing clean energy.",
  solar:     "Solar panels convert sunlight into electricity. Though Ireland is cloudy, solar energy is growing as a clean source.",
  bulb:      "An electric bulb works by passing current through a filament that heats and produces light inside a glass bulb.",
  conductors:"Conductors allow electricity flow. Experiment shows salt water conducts electricity better than clean water.",
  landforms: "Ireland's landforms include mountains, plains, cliffs, peninsulas, valleys, islands, and lakes.",

  wellington:"The Wellington Statue is a monument to Duke of Wellington, located in many parts of the world including Ireland.",
  liberty:   "The Statue of Liberty is a famous American monument in New York, symbolizing freedom and friendship between nations. Its replica in Ireland is a one of the important tourist attractions",
  Stadium: "Gaelic stadiums in Ireland are large sports grounds mainly used for traditional games like Gaelic football and hurling, and the most famous example is Croke Park in Dublin." 
};

// Add message (user or bot)
function addMessage(text, sender) {
  const div = document.createElement('div');
  div.className = 'message ' + sender;
  div.textContent = text;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
  if (sender === 'bot') {
    currentUtterance = speakText(text);
  }
}

// Speak text in Indian English accent
function speakText(text) {
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-IN';
  utterance.rate = 0.9;
  utterance.pitch = 1.0;
  speechSynthesis.speak(utterance);
  return utterance;
}

// Stop any speech
function stopSpeaking() {
  speechSynthesis.cancel();
  statusEl.textContent = 'Speech stopped.';
}

// Basic conversation responses
function basicResponse(text) {
  const t = text.toLowerCase();
  if (t.includes('name') || t.includes('who are you')) return topics.name;
  if (t.includes('how are') || t.includes('how r u')) return topics.how;
  if (t.includes('hello') || t.includes('hi')) return topics.hello;
  if (t.includes('sci-6b') || t.includes('sci 6b')) return topics.basic;
  return null;
}

// Get topic or conversation response
function getTopicResponse(text) {
  const basic = basicResponse(text);
  if (basic) return basic;

  const t = text.toLowerCase();
  if (t.includes('ireland') || t.includes('tell me about ireland')) return topics.ireland;

  for (const key in topics) {
    if (t.includes(key)) return topics[key];
  }
  return "Hi! Say 'Tell me about Ireland' or ask about Killarney, solar energy, or basic questions like 'how are you?'";
}

// Handle topic button click
function askTopic(key) {
  addMessage("Tell me about " + key.replace(/^[a-z]/, c => c.toUpperCase()), 'user');
  const reply = topics[key] || "Sorry, I don't have info on that topic.";
  addMessage(reply, 'bot');
}

// Handle typing and sending a message
function sendMessage() {
  const text = userInput.value.trim();
  if (!text) return;
  addMessage(text, 'user');
  userInput.value = '';
  const reply = getTopicResponse(text);
  addMessage(reply, 'bot');
}

userInput.addEventListener('keypress', e => {
  if (e.key === 'Enter') sendMessage();
});

// Speech recognition setup for Chrome
if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SpeechRecognition();
  recognition.lang = 'en-IN';
  recognition.continuous = false;

  recognition.onstart = () => {
    isListening = true;
    micBtn.classList.add('listening');
    statusEl.textContent = '🎤 Listening… say "Ireland" or a topic!';
  };
  recognition.onend = () => {
    isListening = false;
    micBtn.classList.remove('listening');
    statusEl.textContent = 'Click mic or type!';
  };
  recognition.onerror = () => {
    statusEl.textContent = 'Could not hear. Try again!';
    micBtn.classList.remove('listening');
  };
  recognition.onresult = e => {
    const speechText = e.results[0][0].transcript;
    addMessage(speechText, 'user');
    const reply = getTopicResponse(speechText);
    addMessage(reply, 'bot');
  };
}

function toggleListening() {
  if (!recognition) {
    statusEl.textContent = 'Speech not supported. Use buttons!';
    return;
  }
  if (isListening) recognition.stop();
  else recognition.start();
}

// Welcome message
addMessage("Hello! Welcome to SPIXL 2025. I'm Sci-6B from Class 6B, a chat bot developed for giving you information about Ireland! Ask me about Ireland or click any topic! 🗣️", 'bot');
// PWA Service Worker Registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => console.log('✅ Sci-6B PWA Active!'))
            .catch(err => console.log('SW Error:', err));
    });
}