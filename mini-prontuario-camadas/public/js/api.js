const PATIENTS_URL = "/api/patients";

async function parseJsonSafe(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function createApiError(response, body, fallbackMessage) {
  const normalized = body?.error
    ? body
    : { error: { message: fallbackMessage, statusCode: response.status, details: null } };
  const err = new Error(normalized.error.message ?? fallbackMessage);
  err.status = response.status;
  err.apiError = normalized;
  return err;
}

export async function listPatients() {
  const response = await fetch(PATIENTS_URL);
  const body = await parseJsonSafe(response);
  if (!response.ok) {
    throw createApiError(response, body, `Falha ao carregar pacientes (HTTP ${response.status})`);
  }
  return body;
}

export async function getPatient(id) {
  const response = await fetch(`${PATIENTS_URL}/${id}`);
  const body = await parseJsonSafe(response);
  if (!response.ok) {
    throw createApiError(
      response,
      body,
      response.status === 404 ? "Paciente não encontrado." : `Falha ao buscar paciente (HTTP ${response.status})`
    );
  }
  return body;
}

export async function createPatient(patient) {
  const response = await fetch(PATIENTS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patient),
  });
  const body = await parseJsonSafe(response);
  if (!response.ok) {
    throw createApiError(response, body, `Não foi possível cadastrar o paciente (HTTP ${response.status})`);
  }
  return body;
}

export async function uploadPatientPhoto(patientId, file) {
  const formData = new FormData();
  if (file) {
    formData.append("photo", file);
  }
  const response = await fetch(`${PATIENTS_URL}/${patientId}/photo`, {
    method: "POST",
    body: formData,
  });
  const body = await parseJsonSafe(response);
  if (!response.ok) {
    throw createApiError(response, body, `Não foi possível enviar a foto (HTTP ${response.status})`);
  }
  return body;
}

export async function listEncounters(patientId) {
  const response = await fetch(`${PATIENTS_URL}/${patientId}/encounters`);
  const body = await parseJsonSafe(response);
  if (!response.ok) {
    throw createApiError(
      response,
      body,
      response.status === 404 ? "Paciente não encontrado." : `Falha ao carregar atendimentos (HTTP ${response.status})`
    );
  }
  return body;
}

export async function createEncounter(patientId, encounter) {
  const response = await fetch(`${PATIENTS_URL}/${patientId}/encounters`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(encounter),
  });
  const body = await parseJsonSafe(response);
  if (!response.ok) {
    throw createApiError(response, body, `Não foi possível registrar o atendimento (HTTP ${response.status})`);
  }
  return body;
}
