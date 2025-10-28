// DOM element references
const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const chatMessages = document.getElementById("chat-messages");
const exampleButtons = document.querySelectorAll(".example-btn");
const sendButton = document.getElementById("send-button");

marked.use({
  gfm: true,
  renderer: {
    table(token) {
      const defaultTable = marked.Renderer.prototype.table.call(this, token);

      // Wrap it with a div
      return `<div class="data-table-container">\n${defaultTable}</div>\n`;
    },
  },
});

// Event listeners
chatForm.addEventListener("submit", handleSubmit);
exampleButtons.forEach((btn) =>
  btn.addEventListener("click", handleExampleClick)
);

/**
 * Handle form submission
 */
async function handleSubmit(e) {
  e.preventDefault();
  const query = userInput.value.trim();

  if (!query) return;

  await sendQuery(query);
}

/**
 * Handle example button clicks
 */
function handleExampleClick(e) {
  const query = e.target.getAttribute("data-query");
  if (query) {
    userInput.value = query;
    userInput.focus();
    sendQuery(query);
  }
}

/**
 * Send query to the API and handle response
 */
async function sendQuery(query) {
  // Disable input while processing
  userInput.disabled = true;
  sendButton.disabled = true;

  // Add user message to chat
  addUserMessage(query);

  // Clear input field
  userInput.value = "";

  // Show loading indicator
  const loadingId = addLoadingIndicator();

  try {
    // Make API request
    const response = await fetch("/api/query", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
    });

    // Remove loading indicator
    removeLoadingIndicator(loadingId);

    // Parse response
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to process query");
    }

    // Add assistant response to chat
    addAssistantMessage(data.answer);
  } catch (error) {
    console.error("Error sending query:", error);
    removeLoadingIndicator(loadingId);
    addErrorMessage(
      error.message || "Failed to process your query. Please try again."
    );
  } finally {
    // Re-enable input
    userInput.disabled = false;
    sendButton.disabled = false;
    userInput.focus();
  }
}

/**
 * Add user message to chat
 */
function addUserMessage(message) {
  const messageDiv = document.createElement("div");
  messageDiv.className = "message user-message";
  messageDiv.innerHTML = `
    <div class="message-content">
      <p>${escapeHtml(message)}</p>
    </div>
  `;
  chatMessages.appendChild(messageDiv);
  scrollToBottom();
}

/**
 * Add assistant message to chat with optional data visualization
 */
function addAssistantMessage(answer) {
  const messageDiv = document.createElement("div");
  messageDiv.className = "message assistant-message";

  // Parse markdown in the answer
  let contentHtml = marked.parse(answer);

  messageDiv.innerHTML = `<div class="message-content markdown-content">${contentHtml}</div>`;
  chatMessages.appendChild(messageDiv);
  scrollToBottom();
}

/**
 * Add error message to chat
 */
function addErrorMessage(message) {
  const messageDiv = document.createElement("div");
  messageDiv.className = "message error-message";
  messageDiv.innerHTML = `
    <div class="message-content">
      <p>❌ ${escapeHtml(message)}</p>
    </div>
  `;
  chatMessages.appendChild(messageDiv);
  scrollToBottom();
}

/**
 * Add loading indicator
 */
function addLoadingIndicator() {
  const loadingId = "loading-" + Date.now();
  const loadingDiv = document.createElement("div");
  loadingDiv.id = loadingId;
  loadingDiv.className = "message assistant-message loading-message";
  loadingDiv.innerHTML = `
    <div class="message-content">
      <div class="loading-dots">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  `;
  chatMessages.appendChild(loadingDiv);
  scrollToBottom();
  return loadingId;
}

/**
 * Remove loading indicator
 */
function removeLoadingIndicator(loadingId) {
  const loadingDiv = document.getElementById(loadingId);
  if (loadingDiv) {
    loadingDiv.remove();
  }
}

/**
 * Scroll chat to bottom
 */
function scrollToBottom() {
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
