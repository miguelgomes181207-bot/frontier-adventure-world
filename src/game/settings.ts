import { useEffect, useState } from "react";

export type Lang = "pt" | "en" | "es";
export type Settings = { music: number; sfx: number; lang: Lang };
export const DEFAULT_SETTINGS: Settings = { music: 70, sfx: 80, lang: "pt" };
const KEY = "cronicas-settings";

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(raw) });
    } catch { /* ignore */ }
  }, []);
  const update = (patch: Partial<Settings>) =>
    setSettings((s) => {
      const next = { ...s, ...patch };
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  return [settings, update] as const;
}

export const T = {
  pt: { tagline: "CÂMARA DE GÊNESE · SETOR 07", intro: "Você ainda não está no reino. Aqui, entre tubos e luz fria, um novo ser está prestes a ganhar vida. Esse ser é você.", play: "Jogar", settings: "Configurações", status: "STATUS: AGUARDANDO MATÉRIA-PRIMA", music: "Volume da música", sfx: "Efeitos sonoros", language: "Idioma", close: "Fechar" },
  en: { tagline: "GENESIS CHAMBER · SECTOR 07", intro: "You are not in the realm yet. Here, among tubes and cold light, a new being is about to come alive. That being is you.", play: "Play", settings: "Settings", status: "STATUS: AWAITING RAW MATTER", music: "Music volume", sfx: "Sound effects", language: "Language", close: "Close" },
  es: { tagline: "CÁMARA DE GÉNESIS · SECTOR 07", intro: "Aún no estás en el reino. Aquí, entre tubos y luz fría, un nuevo ser está a punto de cobrar vida. Ese ser eres tú.", play: "Jugar", settings: "Configuración", status: "ESTADO: ESPERANDO MATERIA PRIMA", music: "Volumen de la música", sfx: "Efectos de sonido", language: "Idioma", close: "Cerrar" },
} as const;
export const LANGS: { id: Lang; label: string }[] = [
  { id: "pt", label: "Português" }, { id: "en", label: "English" }, { id: "es", label: "Español" },
];
