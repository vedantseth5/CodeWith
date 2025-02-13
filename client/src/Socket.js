import {io} from 'socket.io-client';
import { config } from './config';

export const initSocket = async () =>{
    const options = {
        'force new connection': true,
        reconnectionAttempts : 'Infinity',
        timeout: 30000, 
        transports: ['polling', 'websocket'], 
        upgrade: true,
        rememberUpgrade: false,
        forceNew: true,
        'connect timeout': 30000,
        
        reconnectionDelay: 1000,
        maxReconnectionDelay: 5000,
        reconnection: true
    };
    
    
    const serverUrl = config.wsUrl || config.serverUrl;
    console.log('Connecting to server:', serverUrl); 
    
    const socket = io(serverUrl, options);
    
    
    socket.on('connect', () => {
        console.log(' Socket connected successfully:', socket.id);
    });
    
    socket.on('connect_error', (error) => {
        console.error(' Socket connection error:', error);
    });
    
    socket.on('disconnect', (reason) => {
        console.log(' Socket disconnected:', reason);
    });
    
    return socket;
}