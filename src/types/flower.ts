export type FlowerId = string | number;

/** Flor ya normalizada para la UI. */
export interface Flower {
  id: FlowerId;
  name: string;
  imageUrl?: string;
  spriteUrl?: string;
  description?: string;
  /** Cualquier otro atributo simple que entregue la API (precio, color, etc.). */
  attributes: Record<string, string>;
}

/** Datos que se envían al backend para crear un recuerdo pendiente. */
export interface CreateKeepsakePayload {
  flowerId: string;
  senderUsername: string;
  senderDisplayName: string;
  message: string;
}

/** Respuesta pública del backend para que el destinatario reclame el recuerdo. */
export interface KeepsakeClaim {
  claimToken: string;
  claimExpiresAt?: string;
  titleSnapshot?: string;
}

export type CreateKeepsakeField = "flowerId" | "senderUsername" | "senderDisplayName" | "message";
export type CreateKeepsakeErrors = Partial<Record<CreateKeepsakeField, string>>;
