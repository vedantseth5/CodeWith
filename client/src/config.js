
export const config = {
  
  serverUrl: process.env.REACT_APP_SERVER_URL || 
            window.location.hostname === 'localhost' 
              ? 'http:
              : 'https:
  
  
  wsUrl: process.env.REACT_APP_WS_URL || 
         window.location.hostname === 'localhost'
           ? 'ws:
           : 'wss:
};

console.log('App configuration:', config);