const WebSocket = require('ws');
const fs = require('fs');

const port = process.env.PORT || 8080;
const wss = new WebSocket.Server({ port });

const FILE_PATH = './messages.json';

// đọc dữ liệu từ file
let messages = [];
if (fs.existsSync(FILE_PATH)) {
  try {
    messages = JSON.parse(fs.readFileSync(FILE_PATH));
  } catch (err) {
    messages = [];
  }
}

// hàm lưu file
function saveMessages() {
  fs.writeFileSync(FILE_PATH, JSON.stringify(messages, null, 2));
}

wss.on('connection', (ws) => {
  // gửi lịch sử khi user vào
  ws.send(JSON.stringify({
    type: 'history',
    data: messages
  }));

  ws.on('message', (message) => {
    const msgObj = {
      text: message.toString(),
      time: Date.now()
    };

    // lưu vào mảng
    messages.push(msgObj);

    // giới hạn 100 tin
    if (messages.length > 100) messages.shift();

    // lưu file
    saveMessages();

    // gửi cho tất cả client
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify({
          type: 'message',
          data: msgObj
        }));
      }
    });
  });
});

console.log(`WS Server running on port ${port}`);