
export enum MotorState {
  IDLE = 'IDLE',
  FORWARD = 'FORWARD',
  BACKWARD = 'BACKWARD',
  STOPPED = 'STOPPED'
}

export interface SerialStatus {
  connected: boolean;
  isVirtual: boolean;
  portName?: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  type: 'OUT' | 'INFO' | 'ERR';
}
