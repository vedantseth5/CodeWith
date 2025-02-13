const express = require("express");
const app = express();
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const ACTIONS = require("./Actions");
const CodeExecutor = require("./codeExecutor");


app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));
app.use(express.json());


app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running' });
});


app.get('/', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    message: 'CodeWith C++ Editor Server',
    endpoints: {
      health: '/health',
      socketio: '/socket.io/'
    }
  });
});

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
  },
  allowEIO3: true,
  transports: ['polling', 'websocket'],
  pingTimeout: 60000,
  pingInterval: 25000
});


const codeExecutor = new CodeExecutor();

const userSocketMap = {};
const getAllConnectedClients = (roomId) => {
  return Array.from(io.sockets.adapter.rooms.get(roomId) || []).map(
    (socketId) => {
      return {
        socketId,
        username: userSocketMap[socketId],
      };
    }
  );
};

io.on("connection", (socket) => {
  
  socket.on(ACTIONS.JOIN, ({ roomId, username }) => {
    userSocketMap[socket.id] = username;
    socket.join(roomId);
    const clients = getAllConnectedClients(roomId);
    
    clients.forEach(({ socketId }) => {
      io.to(socketId).emit(ACTIONS.JOINED, {
        clients,
        username,
        socketId: socket.id,
      });
    });
  });

  
  socket.on(ACTIONS.CODE_CHANGE, ({ roomId, code }) => {
    socket.in(roomId).emit(ACTIONS.CODE_CHANGE, { code });
  });
  
  socket.on(ACTIONS.SYNC_CODE, ({ socketId, code }) => {
    io.to(socketId).emit(ACTIONS.CODE_CHANGE, { code });
  });

  
  socket.on(ACTIONS.RUN_CODE, async ({ roomId, code, language }) => {
    console.log(` Code execution request received:`, {
      roomId,
      language,
      codeLength: code ? code.length : 0,
      socketId: socket.id,
      username: userSocketMap[socket.id]
    });

    try {
      let result;
      
      if (language === 'cpp') {
        console.log('️ Executing C++ code...');
        result = await codeExecutor.executeCppCode(code, roomId);
        console.log(' C++ execution result:', {
          success: result.success,
          type: result.type,
          outputLength: result.output ? result.output.length : 0,
          errorLength: result.error ? result.error.length : 0
        });
      } else {
        console.log(` Unsupported language: ${language}`);
        result = {
          success: false,
          output: `Language '${language}' is not supported yet. Currently supported: C++`,
          type: 'unsupported-language'
        };
      }

      
      const responsePayload = {
        output: result.output,
        error: result.error,
        success: result.success,
        type: result.type
      };
      
      console.log(' Sending execution result to room:', roomId, responsePayload);
      io.in(roomId).emit(ACTIONS.CODE_OUTPUT, responsePayload);

    } catch (error) {
      console.error(' Code execution error:', error);
      const errorPayload = {
        output: '',
        error: `Server error: ${error.message}`,
        success: false,
        type: 'server-error'
      };
      
      console.log(' Sending error result to room:', roomId, errorPayload);
      io.in(roomId).emit(ACTIONS.CODE_OUTPUT, errorPayload);
    }
  });

  
  socket.on("disconnecting", () => {
    const rooms = [...socket.rooms];
    
    rooms.forEach((roomId) => {
      socket.in(roomId).emit(ACTIONS.DISCONNECTED, {
        socketId: socket.id,
        username: userSocketMap[socket.id],
      });
    });

    delete userSocketMap[socket.id];
    socket.leave();
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`Server is running on port ${PORT}`));