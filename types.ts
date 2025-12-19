
export enum Role {
  USER = 'user',
  LUMINA = 'lumina'
}

export interface MessagePart {
  text?: string;
  imageUrl?: string;
}

export interface ChatMessage {
  id: string;
  role: Role;
  parts: MessagePart[];
  timestamp: Date;
}
