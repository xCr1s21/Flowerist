import type { CreateKeepsakeErrors, CreateKeepsakePayload } from "@/types/flower";

type Draft = {
  flowerId: unknown;
  senderUsername: unknown;
  senderDisplayName: unknown;
  message: unknown;
};

/** Validación compartida entre el formulario y la ruta de servidor. */
export function validateCreateKeepsake(draft: Draft): CreateKeepsakeErrors {
  const errors: CreateKeepsakeErrors = {};
  if (
    typeof draft.flowerId !== "string" ||
    !/^[0-9a-f]{24}$/i.test(draft.flowerId.trim())
  ) {
    errors.flowerId = "La flor elegida no tiene un ID válido para crear el recuerdo.";
  }
  const username = typeof draft.senderUsername === "string" ? draft.senderUsername.trim() : "";
  if (!username) errors.senderUsername = "Escribe tu nombre de usuario.";
  else if (username.length < 3 || username.length > 25) {
    errors.senderUsername = "El nombre de usuario debe tener entre 3 y 25 caracteres.";
  }

  const displayName = typeof draft.senderDisplayName === "string" ? draft.senderDisplayName.trim() : "";
  if (!displayName) errors.senderDisplayName = "Escribe tu nombre visible.";
  else if (displayName.length > 60) {
    errors.senderDisplayName = "El nombre visible no puede superar 60 caracteres.";
  }

  const message = typeof draft.message === "string" ? draft.message.trim() : "";
  if (!message) errors.message = "Escribe un mensaje para acompañar el recuerdo.";
  else if (message.length > 300) {
    errors.message = "El mensaje no puede superar 300 caracteres.";
  }
  return errors;
}
