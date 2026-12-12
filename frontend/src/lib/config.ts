export const config = {
  useMocks: import.meta.env.VITE_USE_MOCKS !== 'false',
  keycloak: {
    url: import.meta.env.VITE_KEYCLOAK_URL ?? 'http://localhost:8180',
    realm: import.meta.env.VITE_KEYCLOAK_REALM ?? 'shopflow',
    clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID ?? 'shopflow-frontend',
  },
} as const;
