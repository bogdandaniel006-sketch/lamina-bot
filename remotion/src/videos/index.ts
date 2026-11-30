// Registro de vídeos: añade aquí cada vídeo nuevo (el id debe coincidir con voz/guiones/<id>.json).
import { DefVideo } from "../marco";
import { tales_piramide } from "./tales_piramide";
import { torre_eiffel } from "./torre_eiffel";
import { abejas_hexagono } from "./abejas_hexagono";
import { eratostenes_tierra } from "./eratostenes_tierra";

export const VIDEOS: DefVideo[] = [tales_piramide, torre_eiffel, abejas_hexagono, eratostenes_tierra];
