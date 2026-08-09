export function appendPayload(
  formData: FormData,
  payload: Record<string, string>,
) {
  for (const [key, value] of Object.entries(payload)) {
    if (value) formData.append(`payload[${key}]`, value);
  }
}
