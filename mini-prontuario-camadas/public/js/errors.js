/**
 * Extrai mensagem e detalhes do contrato padronizado de erro da API:
 *   { error: { message, statusCode, details } }
 */
export function formatApiError(body, fallback = "Ocorreu um erro na requisição.") {
  const message =
    body?.error?.message ??
    (typeof body?.error === "string" ? body.error : fallback);
  const details =
    body?.error?.details && typeof body.error.details === "object"
      ? body.error.details
      : null;

  if (!details) {
    return message;
  }

  const fieldSummary = Object.entries(details)
    .filter(([, msgs]) => Array.isArray(msgs) && msgs.length > 0)
    .map(([field, msgs]) => `${field}: ${msgs.join(", ")}`)
    .join(" | ");

  return fieldSummary ? `${message} (${fieldSummary})` : message;
}

export function renderApiError(body, applyError) {
  const formatted = formatApiError(body);
  applyError(formatted, body?.error?.statusCode ?? null);
}
