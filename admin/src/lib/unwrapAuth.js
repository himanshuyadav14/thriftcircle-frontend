export function unwrapAuthPayload(data) {
  const body = data?.data !== undefined ? data.data : data
  const user = body?.user ?? null
  const token =
    body?.accessToken ?? body?.token ?? body?.access_token ?? null
  return { user, token }
}
