const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** As colunas de id são `uuid`: um id em outro formato faria o Postgres responder com erro em vez de "não encontrado". */
export const isUuid = (value: string) => UUID.test(value)
