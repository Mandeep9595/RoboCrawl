
export class SerialService {
  private port: any | null = null;
  private writer: WritableStreamDefaultWriter | null = null;
  private encoder = new TextEncoder();
  private isVirtual: boolean = false;

  async requestPort(forceVirtual: boolean = false): Promise<{ success: boolean; virtual: boolean }> {
    if (forceVirtual || !('serial' in navigator)) {
      this.isVirtual = true;
      return { success: true, virtual: true };
    }

    try {
      // @ts-ignore
      this.port = await navigator.serial.requestPort();
      await this.port.open({ baudRate: 9600 });
      this.writer = this.port.writable.getWriter();
      this.isVirtual = false;
      return { success: true, virtual: false };
    } catch (error) {
      console.error('Serial port connection failed:', error);
      return { success: false, virtual: false };
    }
  }

  async sendCommand(command: string): Promise<string> {
    if (this.isVirtual) {
      return `[VIRTUAL_LINK] Sending: ${command}`;
    }

    if (!this.writer) return 'Error: Link severed';
    
    try {
      await this.writer.write(this.encoder.encode(command));
      return `[SERIAL_LINK] Sent: ${command}`;
    } catch (error) {
      console.error('Failed to send command:', error);
      return 'Error: Transfer failed';
    }
  }

  async disconnect(): Promise<void> {
    try {
      if (this.writer) {
        await this.writer.releaseLock();
        this.writer = null;
      }
      if (this.port) {
        await this.port.close();
        this.port = null;
      }
      this.isVirtual = false;
    } catch (error) {
      console.error('Error during disconnect:', error);
    }
  }

  isConnected(): boolean {
    return this.isVirtual || !!this.writer;
  }
}

export const serialService = new SerialService();
