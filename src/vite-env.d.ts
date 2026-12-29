/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_MEDIA_URL?: string;
  readonly VITE_LEADER_SITE_URL?: string;
  readonly VITE_LANDMARK_SITE_URL?: string;
  readonly VITE_CONTACT_EMAIL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
